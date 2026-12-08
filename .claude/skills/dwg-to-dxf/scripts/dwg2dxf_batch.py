#!/usr/bin/env python3
"""Batch-convert DWG drawings to DXF.

Engines (auto-detected, in this order):
  oda       ODA File Converter (free download from opendesign.com), best fidelity
  libredwg  LibreDWG `dwg2dxf` (GPL, open source), good for simple drawings

Standard library only. Optional: `pip install ezdxf` enables --verify.

Examples:
  python3 dwg2dxf_batch.py ./drawings -r
  python3 dwg2dxf_batch.py ./drawings -o ./dxf -r --version 2013 --jobs 4
  python3 dwg2dxf_batch.py a.dwg b.dwg --engine libredwg
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import csv
import glob
import os
import platform
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass
from pathlib import Path

# version name accepted on the command line -> (ODA name, LibreDWG --as name)
VERSIONS = {
    "R12": ("ACAD12", "r12"),
    "R14": ("ACAD14", "r14"),
    "2000": ("ACAD2000", "r2000"),
    "2004": ("ACAD2004", "r2004"),
    "2007": ("ACAD2007", "r2007"),
    "2010": ("ACAD2010", "r2010"),
    "2013": ("ACAD2013", "r2013"),
    "2018": ("ACAD2018", "r2018"),
}

# DXF version written when --version is not given (AutoCAD 2007, AC1021, UTF-8 text)
DEFAULT_VERSION = "2007"


def norm_version(v: str | None) -> str | None:
    if not v:
        return None
    key = v.upper().replace("ACAD", "").replace("AC", "")
    if key.startswith("R") and key not in ("R12", "R14"):
        key = key[1:]
    if key in ("12", "14"):
        key = "R" + key
    if key not in VERSIONS:
        sys.exit(f"Unknown DXF version '{v}'. Use one of: {', '.join(VERSIONS)}")
    return key


# ---------------------------------------------------------------- engine lookup
def find_oda(explicit: str | None) -> str | None:
    if explicit:
        return explicit
    for name in ("ODAFileConverter", "ODAFileConverter.exe"):
        p = shutil.which(name)
        if p:
            return p
    system = platform.system()
    patterns = []
    if system == "Windows":
        for root in (os.environ.get("ProgramFiles", r"C:\Program Files"),
                     os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")):
            patterns.append(os.path.join(root, "ODA", "ODAFileConverter*", "ODAFileConverter.exe"))
    elif system == "Darwin":
        patterns.append("/Applications/ODAFileConverter*.app/Contents/MacOS/ODAFileConverter")
    else:
        patterns += ["/usr/bin/ODAFileConverter", "/opt/ODAFileConverter*/ODAFileConverter",
                     "/usr/local/bin/ODAFileConverter"]
    for pat in patterns:
        hits = sorted(glob.glob(pat))
        if hits:
            return hits[-1]  # newest version folder
    return None


def find_libredwg(explicit: str | None) -> str | None:
    if explicit:
        return explicit
    return shutil.which("dwg2dxf") or shutil.which("dwg2dxf.exe")


# ---------------------------------------------------------------- converters
@dataclass
class Result:
    src: Path
    dst: Path
    status: str  # ok | skipped | failed
    seconds: float
    message: str = ""


def _run(cmd: list[str], timeout: int) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, errors="replace", timeout=timeout)


def convert_oda(exe: str, src: Path, dst: Path, version: str | None, audit: bool, timeout: int) -> str:
    """ODA works on folders, so give it a private folder holding just this file."""
    oda_ver = VERSIONS[version or DEFAULT_VERSION][0]
    with tempfile.TemporaryDirectory(prefix="dwg2dxf_") as tmp:
        tin, tout = Path(tmp, "in"), Path(tmp, "out")
        tin.mkdir()
        tout.mkdir()
        shutil.copy2(src, tin / src.name)
        cmd = [exe, str(tin), str(tout), oda_ver, "DXF", "0", "1" if audit else "0", "*.DWG"]
        # On a Linux machine without a display ODA needs a virtual X server.
        if platform.system() == "Linux" and not os.environ.get("DISPLAY") and shutil.which("xvfb-run"):
            cmd = ["xvfb-run", "-a"] + cmd
        proc = _run(cmd, timeout)
        produced = list(tout.glob("*.dxf")) + list(tout.glob("*.DXF"))
        if not produced:
            err = (proc.stderr or proc.stdout or "").strip()
            errfile = list(tout.glob("*.err"))
            if errfile:
                err = errfile[0].read_text(errors="replace").strip() or err
            raise RuntimeError(err or f"ODA produced no DXF (exit {proc.returncode})")
        shutil.move(str(produced[0]), dst)
        return (proc.stderr or "").strip()


def convert_libredwg(exe: str, src: Path, dst: Path, version: str | None, audit: bool, timeout: int) -> str:
    cmd = [exe, "-y"]
    if version:
        cmd += ["--as", VERSIONS[version][1]]
    cmd += ["-o", str(dst), str(src)]
    proc = _run(cmd, timeout)
    if proc.returncode != 0 or not dst.exists() or dst.stat().st_size == 0:
        if dst.exists() and dst.stat().st_size == 0:
            dst.unlink()
        err = (proc.stderr or proc.stdout or "").strip().splitlines()
        raise RuntimeError("; ".join(err[-3:]) or f"dwg2dxf exit {proc.returncode}")
    return ""


def verify_dxf(path: Path) -> str:
    try:
        import ezdxf  # type: ignore
        from ezdxf import recover  # type: ignore
    except ImportError:
        return "verify skipped (pip install ezdxf)"
    doc, auditor = recover.readfile(str(path))
    n = len(doc.modelspace())
    note = f"{n} entities in modelspace, DXF {doc.dxfversion}"
    if auditor.has_errors:
        note += f", {len(auditor.errors)} audit errors"
    return note


# ---------------------------------------------------------------- main
def collect(inputs: list[str], recursive: bool) -> list[tuple[Path, Path]]:
    """Return (file, base folder) pairs; base keeps the folder tree in the output."""
    found: list[tuple[Path, Path]] = []
    for item in inputs:
        p = Path(item).expanduser().resolve()
        if p.is_dir():
            it = p.rglob("*") if recursive else p.glob("*")
            found += [(f, p) for f in sorted(it) if f.is_file() and f.suffix.lower() == ".dwg"]
        elif p.is_file() and p.suffix.lower() == ".dwg":
            found.append((p, p.parent))
        else:
            print(f"warning: not a .dwg file or folder: {item}", file=sys.stderr)
    seen, unique = set(), []
    for f, base in found:
        if f not in seen:
            seen.add(f)
            unique.append((f, base))
    return unique


def main() -> int:
    ap = argparse.ArgumentParser(description="Batch-convert DWG files to DXF.")
    ap.add_argument("inputs", nargs="+", help=".dwg files and/or folders")
    ap.add_argument("-o", "--output", help="output folder (default: next to each DWG)")
    ap.add_argument("-r", "--recursive", action="store_true", help="include subfolders")
    ap.add_argument("--version", default=DEFAULT_VERSION,
                    help="DXF version: R12 R14 2000 2004 2007 2010 2013 2018 (default: 2007)")
    ap.add_argument("--engine", choices=["auto", "oda", "libredwg"], default="auto")
    ap.add_argument("--converter", help="path to ODAFileConverter or dwg2dxf, if not found automatically")
    ap.add_argument("--overwrite", action="store_true", help="replace DXF files that already exist")
    ap.add_argument("--audit", action="store_true", help="ODA: audit and repair while converting")
    ap.add_argument("--verify", action="store_true", help="open each DXF with ezdxf afterwards")
    ap.add_argument("-j", "--jobs", type=int, default=max(1, min(4, os.cpu_count() or 1)))
    ap.add_argument("--timeout", type=int, default=300, help="seconds per file (default 300)")
    ap.add_argument("--log", help="CSV report path (default: dwg2dxf_report.csv in the output folder)")
    ap.add_argument("--dry-run", action="store_true", help="list what would be converted")
    a = ap.parse_args()

    version = norm_version(a.version)

    engine, exe = a.engine, None
    if engine in ("auto", "oda"):
        exe = find_oda(a.converter if engine == "oda" else None)
        if exe:
            engine = "oda"
    if not exe and a.engine in ("auto", "libredwg"):
        exe = find_libredwg(a.converter if a.engine == "libredwg" else None)
        if exe:
            engine = "libredwg"
    if not exe and a.engine == "auto" and a.converter:
        exe = a.converter
        engine = "libredwg" if "dwg2dxf" in Path(a.converter).name.lower() else "oda"
    if not exe and not a.dry_run:
        print("No converter found. Install one of:\n"
              "  - ODA File Converter: https://www.opendesign.com/guestfiles/oda_file_converter\n"
              "  - LibreDWG (dwg2dxf):  apt install libredwg-tools | brew install libredwg | "
              "https://github.com/LibreDWG/libredwg/releases\n"
              "or pass --converter PATH.", file=sys.stderr)
        return 2

    files = collect(a.inputs, a.recursive)
    if not files:
        print("No .dwg files found.", file=sys.stderr)
        return 1

    out_root = Path(a.output).expanduser().resolve() if a.output else None
    jobs: list[tuple[Path, Path]] = []
    for f, base in files:
        dst = (out_root / f.relative_to(base) if out_root else f).with_suffix(".dxf")
        jobs.append((f, dst))

    print(f"{len(jobs)} DWG file(s); engine: {engine if exe else 'none found'} ({exe or '-'})"
          + (f"; DXF version {version}" if version else ""))
    if a.dry_run:
        for f, dst in jobs:
            print(f"  {f}  ->  {dst}")
        return 0

    convert = convert_oda if engine == "oda" else convert_libredwg

    def work(pair: tuple[Path, Path]) -> Result:
        src, dst = pair
        t0 = time.time()
        if dst.exists() and not a.overwrite:
            return Result(src, dst, "skipped", 0, "DXF exists (use --overwrite)")
        dst.parent.mkdir(parents=True, exist_ok=True)
        try:
            msg = convert(exe, src, dst, version, a.audit, a.timeout)
            if a.verify:
                msg = verify_dxf(dst)
            return Result(src, dst, "ok", time.time() - t0, msg)
        except subprocess.TimeoutExpired:
            return Result(src, dst, "failed", time.time() - t0, f"timeout after {a.timeout}s")
        except Exception as e:  # noqa: BLE001  (one bad drawing must not stop the batch)
            return Result(src, dst, "failed", time.time() - t0, str(e)[:500])

    results: list[Result] = []
    with cf.ThreadPoolExecutor(max_workers=max(1, a.jobs)) as pool:
        for i, r in enumerate(pool.map(work, jobs), 1):
            results.append(r)
            mark = {"ok": "OK  ", "skipped": "SKIP", "failed": "FAIL"}[r.status]
            show = r.message and (r.status != "ok" or a.verify)
            extra = f"  [{r.message}]" if show else ""
            print(f"[{i}/{len(jobs)}] {mark} {r.src.name} -> {r.dst}  ({r.seconds:.1f}s){extra}")

    log = Path(a.log) if a.log else (out_root or Path.cwd()) / "dwg2dxf_report.csv"
    log.parent.mkdir(parents=True, exist_ok=True)
    with open(log, "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.writer(fh)
        w.writerow(["source", "output", "status", "seconds", "message"])
        for r in results:
            w.writerow([r.src, r.dst, r.status, f"{r.seconds:.2f}", r.message])

    ok = sum(r.status == "ok" for r in results)
    sk = sum(r.status == "skipped" for r in results)
    fl = sum(r.status == "failed" for r in results)
    print(f"\nDone: {ok} converted, {sk} skipped, {fl} failed. Report: {log}")
    return 1 if fl else 0


if __name__ == "__main__":
    sys.exit(main())
