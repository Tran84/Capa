---
name: dwg-to-dxf
description: Batch-convert AutoCAD DWG drawings to DXF (whole folders, subfolders included) with ODA File Converter or LibreDWG, choosing the DXF version, keeping the folder tree and writing a CSV report. Use when the user wants to convert DWG to DXF, export DWG files as DXF, "chuyển đổi dwg sang dxf", "đổi đuôi dwg thành dxf", "chuyển hàng loạt file CAD", or needs DXF for a laser/CNC cutter, GIS, Python (ezdxf) or another program that cannot read DWG.
---

# DWG → DXF batch conversion

Script: `.claude/skills/dwg-to-dxf/scripts/dwg2dxf_batch.py` (Python 3.8+, standard library only).
Renaming `.dwg` to `.dxf` does **not** work: DWG is binary, DXF is a different (text) format, so a real converter is needed.

## 1. Make sure a converter is installed

The script finds one automatically, in this order:

| Engine | Quality | Install |
|---|---|---|
| **ODA File Converter** (`--engine oda`) | Best: all DWG versions up to 2018+ format, XREFs, layouts, audit/repair | Free download: https://www.opendesign.com/guestfiles/oda_file_converter (Windows, macOS, Linux .deb/.rpm). Linux without a display also needs `xvfb` (`apt install xvfb`); the script wraps it with `xvfb-run` itself. |
| **LibreDWG `dwg2dxf`** (`--engine libredwg`) | Good for plain 2D geometry; may drop or mangle complex objects (proxy entities, some dynamic blocks, annotative scales) | `apt install libredwg-tools` (Debian), `brew install libredwg` (macOS), Windows zip from https://github.com/LibreDWG/libredwg/releases |

If neither is on `PATH` or in its default install folder, pass `--converter /path/to/ODAFileConverter` (or `dwg2dxf`).
Prefer ODA when the drawings are going back into AutoCAD or must be exact; LibreDWG is fine for quick 2D/CNC work.

Check first with `--dry-run`: it lists every file and the engine found, and converts nothing.

## 2. Run

```bash
S=.claude/skills/dwg-to-dxf/scripts/dwg2dxf_batch.py

python3 $S "D:/Projects/Drawings" -r                        # DXF 2007 next to each DWG, subfolders included
python3 $S ./drawings -r -o ./dxf                           # into ./dxf, same folder tree
python3 $S ./drawings -r -o ./dxf --version 2013 -j 4       # DXF 2013, 4 files at a time
python3 $S a.dwg b.dwg --engine libredwg                    # single files, force LibreDWG
python3 $S ./drawings -r -o ./dxf --audit --verify          # ODA repair + re-open each DXF with ezdxf
```

On Windows use `py` instead of `python3`.

| Option | Meaning |
|---|---|
| `inputs` | `.dwg` files and/or folders (extension matched case-insensitively) |
| `-r` | include subfolders |
| `-o DIR` | output folder; the input folder tree is recreated inside it. Default: next to each DWG |
| `--version` | `R12 R14 2000 2004 2007 2010 2013 2018` (also accepts `ACAD2013`, `R2013`). Default: **2007** (AC1021, opens in AutoCAD 2007+, UTF-8 text so Vietnamese is safe), with either engine. Pick an older one (often `2000` or `R12`) for old CNC/laser software |
| `--overwrite` | replace existing DXF files (otherwise they are skipped, so a run can be resumed) |
| `--audit` | ODA only: audit and repair while converting |
| `--verify` | open every result with `ezdxf` and report the entity count (`pip install ezdxf`) |
| `-j N` | parallel conversions (default up to 4) |
| `--timeout S` | per-file limit, default 300 s |
| `--log FILE` | CSV report; default `dwg2dxf_report.csv` in the output folder (or current folder) |

Exit code: 0 all OK, 1 at least one file failed, 2 no converter found.

## 3. After the run

- Read the summary line and, if anything failed, the `failed` rows of the CSV report; tell the user which drawings failed and why.
- For failures with LibreDWG, retry those files with ODA (`--engine oda --audit`). With ODA, `--audit` usually rescues damaged files; otherwise the DWG may need `RECOVER` in AutoCAD.
- A DXF is several times larger than its DWG; that is normal.
- XREFs are not merged: convert the referenced DWGs too (they are usually in the same folder tree) or bind them in AutoCAD first.

## If AutoCAD is installed

AutoCAD's own `DXFOUT` (or `SAVEAS` → DXF) gives AutoCAD-exact output, and can be scripted with `accoreconsole.exe` or the Batch Save utility.
Use the script above unless the user asks for AutoCAD specifically; if they do, test the AutoCAD script on one file before running it on a folder.
