# Board Game

Chạy npm start rồi mở http://localhost:3000 trong hai trình duyệt. Tạo phòng và nhập mã ở trình duyệt thứ hai. Phòng chạy cục bộ mất khi tắt máy chủ.

## Trò chơi

Chọn trò ở sảnh rồi chơi với máy hoặc tạo phòng. Mã phòng và liên kết mời tự mở đúng trò chơi.

- Uno FO cho 2–10 người.
- Mèo Nổ cho 2–10 người. Mỗi người có 7 lá ngẫu nhiên và 1 lá Gỡ bom. Soi tối đa 3 lá, rút từ một chồng chung và bí mật đặt lại bom sau khi gỡ.
- Ma Sói cho 5–10 người. Bảo vệ, tiên tri và sói hành động trong đêm. Ban ngày cả làng có thể trò chuyện, bỏ phiếu và xem kết quả trong nhật ký. Khi hết thời gian, máy chủ xử lý giai đoạn tiếp theo ở lần cập nhật phòng kế tiếp.

## Vercel

Import dự án với preset Other. vercel.json chọn thư mục public và lệnh npm run build. API chạy tại /api/game. Kết nối Neon với môi trường Production để Vercel cung cấp DATABASE_URL hoặc POSTGRES_URL. API tự tạo bảng sac_bai_rooms. Phòng hết hạn sau hai giờ không có thay đổi và được dọn khi tạo phòng mới.

Chạy npm ci rồi npm test để kiểm thử cục bộ. Khi không cấu hình Neon, npm start lưu phòng trong bộ nhớ máy chủ.

## Liên kết mở đúng trò

- `/?game=uno` — Uno FO
- `/?game=cats` — Mèo Nổ
- `/?game=wolves` — Ma Sói

Các liên kết chọn sẵn trò chơi, không tự bắt đầu ván. Mã phòng `/#ABC123` vẫn mở theo trò của phòng; khi về sảnh giữ trò đang chơi.

