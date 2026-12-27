# Video gia sư tiếng Anh song ngữ (`EnglishTutorVideo`)

Xuất: `npm run render:english-tutor` (trên cloud thêm `-- --browser-executable=/usr/bin/google-chrome`).

- Mỗi câu thoại là một WAV trong `public/audio/voice-english-tutor/`; lời ở `narration.json`.
  Thay một câu: thay WAV và sửa độ dài (giây) trong `narration-timing.json`, hình tự khớp theo.
- Mã câu: `h2`, `c1`–`c5`, `a1`–`a3` là Claude (đuôi `e` = Anh, `v` = Việt); `h1`, `m0`–`m4` là Minh; `n2`–`n9` là Trúc Ly.
- Giọng VieNeu-TTS: Claude = Adam, Minh = Quốc Tuấn, dẫn = Trúc Ly. `a1` và `a3` chỉnh nhịp, cao độ bằng ffmpeg rubberband.
- `spoken-spelling.json` ghi những chữ được đọc khác với chữ viết.
