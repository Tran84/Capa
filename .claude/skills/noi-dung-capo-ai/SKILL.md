---
name: noi-dung-capo-ai
description: Quy trình làm nội dung hằng ngày cho trang Facebook Capo AI (tiếng Việt, về Claude AI), từ chọn chủ đề, kiểm chứng, viết bài, dựng Reel, kiểm tra giọng đọc đến giao caption và hashtag. Dùng khi cần làm bài viết, ảnh, Tin hoặc Reel cho Capo AI, làm nội dung hôm nay hay ngày mai, hoặc chạy lịch nội dung tự động.
---

# Nội dung hằng ngày cho Capo AI

Mỗi ngày một nội dung, là **bài viết** (chữ và ảnh) hoặc **Reel** (video dọc, dựng bằng code, không quay phim).
Kết quả cuối là một gói để người đăng chỉ việc dán. Claude không đăng thẳng lên Facebook.

Repo này **công khai**: không commit ảnh chụp màn hình, tên hay thông tin học tập của người thật,
link Notion hoặc tài liệu riêng, số liệu nội bộ của trang, khóa API.

## 1. Chọn chủ đề

1. Có lịch nội dung thì lấy đúng mục của ngày đó. Chữ người đăng đã sửa trong lịch thắng bản nháp cũ.
2. Không có lịch thì chọn theo thứ tự: cập nhật mới của Claude, mẹo dùng được ngay, câu chuyện hoặc ví dụ thực tế.
   Không lặp chủ đề đã đăng gần đây.
3. Một nội dung chỉ nói một ý, và người xem làm theo được ngay.
4. Ý nhiều bước hoặc cần nhìn thấy thao tác thì làm Reel; danh sách, so sánh, link thì làm bài viết.

## 2. Kiểm chứng

- Đối chiếu từng khẳng định với trang chính thức (claude.com/changelog, trang hỗ trợ và tài liệu của Anthropic)
  **trong ngày làm**, kể cả chủ đề đã lên lịch từ trước, vì tính năng và gói thay đổi.
- Nói rõ tính năng đang thử nghiệm và gói nào dùng được.
- Không nói Claude tự làm điều mà thật ra công cụ khác làm (tạo giọng đọc, dựng 3D...).
- Không khẳng định Claude hỗ trợ chính thức giọng nói tiếng Việt nếu danh sách ngôn ngữ chính thức chưa có.
- Repo hay link nhắc trong bài: mở kiểm tra còn tồn tại và chưa bị lưu trữ.
- Không xác nhận được thì bỏ chi tiết đó, hoặc báo người đăng và đề xuất chủ đề thay thế.

## 3. Viết bài

- Tiếng Việt tự nhiên, gọi người đọc là "bạn", không từ thô tục.
- Dòng đầu là câu móc, đọc hiểu được trước chỗ "Xem thêm". Tiếp theo là lợi ích, 3–5 ý ngắn, rồi một câu hỏi hoặc lời mời hành động.
- 5–7 hashtag ở cuối, luôn có `#ClaudeAI` và `#CapoAI`, còn lại theo chủ đề.
- **Không đặt link trong thân bài**: Facebook từng chặn bài vì link GitHub. Để mọi link trong khối "Bình luận đầu tiên".
- Ảnh bài viết 1080×1350, ảnh Tin 1080×1920. Giao diện vẽ lại phải ghi "Hình minh họa, không phải giao diện thật".
  Mẫu: `remotion-demo/src/claude-reels/Stills.tsx`.

## 4. Dựng Reel

Mọi lệnh chạy trong `remotion-demo/`. Cài lần đầu: `npm ci`.

**Kịch bản.** 5–7 nhịp, khoảng 20–60 giây: móc trong 3 giây đầu, các bước làm, lời mời hành động.
Mỗi nhịp là một câu nói ngắn. Video dài hơn hoặc hướng mới thì gửi kịch bản chi tiết cho người đăng duyệt trước khi dựng.

**Chọn mẫu gần nhất rồi làm theo:**

| Mẫu | Hợp với | Mã nguồn | Composition |
| --- | --- | --- | --- |
| Reel ngắn | Tin tính năng, mẹo | `src/claude-reels/` | `ClaudeReel-r1-vi`... |
| Gia sư | Hướng dẫn 4 bước với khung chat | `src/tutor/` | `TutorVideo` |
| Màn hình điện thoại | Cuộc gọi, nhiều giọng, song ngữ | `src/english-tutor/` | `EnglishTutorVideo` |

**Thêm một Reel ngắn** (ví dụ `r5`):

1. Thêm lời đọc `r5-0`, `r5-1`... vào `src/claude-reels/narration-vi.json`.
2. Trong `reels.ts`: thêm `"r5"` vào `ReelId` và một mục `REELS.r5`, mỗi nhịp một dòng `headlines` (cả `vi` và `en`).
3. Trong `visuals.tsx`: viết hình cho Reel và thêm vào `VISUALS`.
4. Trong `src/Root.tsx`: thêm `"r5"` vào danh sách của thư mục `ClaudeReels`.

Phần quan trọng nằm trong `SAFE` của `ClaudeReel.tsx`, để không bị nút và caption của Facebook che.
Thời lượng cảnh luôn lấy từ file `narration-timing`, không gõ số khung hình bằng tay.

## 5. Giọng đọc và kiểm tra

Dùng giọng Trúc Ly. Cách cài và tạo giọng: skill `voice-truc-ly`. (Bản tiếng Anh, khi được yêu cầu: skill `voice-leo`.)

```bash
.venv-vieneu/bin/python scripts/generate-voice-vieneu.py r5-0 r5-1 r5-2 \
  --narration src/claude-reels/narration-vi.json \
  --timing src/claude-reels/narration-timing-vi.json --out public/audio/voice-claude-reels-vi
```

Cách viết để đọc đúng (chỉ đổi lời đọc, chữ trên hình giữ nguyên):

- "mic", "micro" bị đọc sai: viết "nút thu âm".
- "Claude" đọc không đều: viết "Cờ Lốt". Với "prompt": viết "prom".
- Phụ đề của `ClaudeReel` lấy thẳng từ file lời đọc. Nếu phải viết theo âm, tạo giọng từ một bản sao của file
  lời đọc và giữ file gốc đúng chính tả.

Kiểm tra **mọi** đoạn bằng cả hai cách, rồi đọc bản chép chứ không chỉ nhìn phần trăm:

```bash
.venv-asr/bin/pip install -r requirements-asr.txt -r requirements-asr-ctc.txt   # lần đầu
.venv-asr/bin/python scripts/check-voice.py r5-0 r5-1 r5-2 --language vi \
  --narration src/claude-reels/narration-vi.json --dir public/audio/voice-claude-reels-vi          # Whisper: thiếu chữ, đảo chữ
.venv-asr/bin/python scripts/check-voice.py r5-0 r5-1 r5-2 --language vi --ctc \
  --narration src/claude-reels/narration-vi.json --dir public/audio/voice-claude-reels-vi          # CTC: sai âm, sai dấu
```

- Whisper hay tự sửa từ sai thành từ đúng, nên lỗi phát âm chỉ lộ ra ở `--ctc`.
- Sai thanh điệu, thiếu hoặc đảo từ là lỗi thật: thu lại 3 lần và chọn bản tốt nhất (`--pick`, xem `voice-truc-ly`).
  Vẫn lỗi thì đổi cách viết câu. Số viết bằng chữ và tên tiếng Anh ghi theo âm không phải lỗi.
- Hugging Face có thể giới hạn lượt tải (lỗi 429). Nếu một cách kiểm không chạy được, dùng cách còn lại và
  ghi rõ trong gói giao rằng đoạn nào chưa kiểm đủ.
- Mô hình `--ctc` có giấy phép CC BY-NC 4.0 (phi thương mại). Nó chỉ dùng để kiểm tra, không có gì của nó nằm trong
  video; nếu trang bắt đầu kiếm tiền thì xem lại giấy phép.

## 6. Xuất và soát video

```bash
npm run lint
npx remotion render ClaudeReel-r5-vi out/reel.mp4        # trên cloud thêm --browser-executable=/usr/bin/google-chrome
ffprobe -v error -show_entries stream=codec_type,width,height:format=duration -of compact out/reel.mp4
ffmpeg -i out/reel.mp4 -af ebur128 -f null - 2>&1 | grep "I:" | tail -1
```

Chỉ giao khi đạt đủ:

- [ ] 1080×1920, có cả hình và tiếng, độ to từ -16 đến -14 LUFS.
- [ ] Đã xem ít nhất một khung hình mỗi nhịp: không chữ tràn, che, sai chính tả; chữ khớp lời đọc.
- [ ] Nhịp cuối có dòng minh họa và ghi công `Giọng đọc: VieNeu-TTS · Trúc Ly`.
- [ ] Không có tên, ảnh hay dữ liệu của người thật.

## 7. Giao nội dung

Gửi trước giờ đăng, giờ Việt Nam (GMT+7), kèm file ảnh hoặc video:

```markdown
**<Bài viết | Reel> · <thứ, ngày/tháng> · đăng lúc <giờ>**

Caption (dán nguyên khối):
<câu móc>

<nội dung>

<câu hỏi hoặc lời mời>

#ClaudeAI #CapoAI #...

Bình luận đầu tiên (nếu có link):
<link>

Lưu ý: <beta, gói áp dụng, đoạn chưa kiểm đủ; bỏ dòng này nếu không có>
```

Reel cần thời gian dựng, nên làm trước ít nhất một ngày. Nếu không kịp hoặc không đạt mục 6, báo sớm và
gửi một bài viết thay thế, không giao video lỗi. Mã nguồn Reel mới đưa vào repo bằng pull request, để lần sau dùng lại;
file MP4 trong `out/` không commit.
