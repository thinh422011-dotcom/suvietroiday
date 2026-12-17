# Sử Việt Rối Dây

Game rối dây điều khiển bằng **2 bàn tay qua webcam** (MediaPipe Hands), lấy cảm hứng từ truyền thuyết và lịch sử Việt Nam. Phong cách hoạt hình dân gian Giấy Dó · Gỗ Mít · Sơn Mài · Đông Sơn.

## Tính năng hiện có
- Sảnh chờ 18 màn theo dòng lịch sử (Sơn Tinh – Thủy Tinh → Không gian số)
- 18 anh hùng, 18 boss, 72 chiêu thức, bối cảnh 2.5D
- Phim hoạt hình kể chuyện (Hồi I mở đầu, Hồi II hồi kết) kèm nhạc ngũ cung và giọng kể
- Phòng tập 2 tay (tay trái điều khiển rối, tay phải ra 4 thủ ấn) và cẩm nang hướng dẫn
- Thư viện art

## Chạy trên máy (Windows)
1. Chạy `start-art-preview.bat` (hoặc `powershell -ExecutionPolicy Bypass -File server.ps1`).
2. Mở http://localhost:8780/ rồi nhấn `Ctrl + F5`.
3. Cho phép camera khi vào **Phòng Tập 2 Tay**.

> Giọng kể Nam miền Bắc dùng route `/api/tts` của `server.ps1`, nên cần chạy bằng server này. Nếu chỉ host tĩnh (GitHub Pages), game vẫn chạy nhưng giọng đọc sẽ dùng giọng có sẵn của trình duyệt (Edge có giọng `NamMinh`).

## Chạy bằng server khác
Chỉ cần phục vụ thư mục này như web tĩnh, ví dụ `python -m http.server 8780`. Webcam yêu cầu `localhost` hoặc HTTPS.

## Cấu trúc
- `index.html`, `style.css`: giao diện
- `src/mainApp.js`: điều hướng các màn hình
- `src/art/`: nhân vật, boss, bối cảnh, hiệu ứng
- `src/story/`: kịch bản 126 phân cảnh, bối cảnh kể chuyện, âm thanh
- `src/ui/`: sảnh chờ, phim sử, hướng dẫn, phòng tập
- `src/input/handTracker.js`: nhận diện tay
- `server.ps1`: server cục bộ và proxy giọng đọc

## Trạng thái
Phần 1–3 đã xong (art, sảnh chờ, phòng tập, phim sử). Phần 4 (chiến đấu thực chiến 18 màn) chưa làm.
