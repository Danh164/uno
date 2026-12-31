# Sắc Bài

Chạy npm start rồi mở http://localhost:3000 trong hai trình duyệt. Tạo phòng và nhập mã ở trình duyệt thứ hai. Phòng chạy cục bộ mất khi tắt máy chủ.

## Vercel

Import dự án với preset Other. vercel.json chọn thư mục public và lệnh npm run build. API chạy tại /api/game. Kết nối Neon với môi trường Production để Vercel cung cấp DATABASE_URL hoặc POSTGRES_URL. API tự tạo bảng sac_bai_rooms. Phòng hết hạn sau hai giờ không có thay đổi và được dọn khi tạo phòng mới.

Chạy npm ci rồi npm test để kiểm thử cục bộ. Khi không cấu hình Neon, npm start lưu phòng trong bộ nhớ máy chủ.
