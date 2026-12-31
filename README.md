# Sắc Bài

Chạy npm start rồi mở http://localhost:3000 trong hai trình duyệt. Tạo phòng và nhập mã ở trình duyệt thứ hai. Phòng chạy cục bộ mất khi tắt máy chủ.

## Vercel

Import dự án với preset Other. vercel.json chọn thư mục public và lệnh npm run build. API chạy tại /api/game. Kết nối Upstash Redis và đặt UPSTASH_REDIS_REST_URL cùng UPSTASH_REDIS_REST_TOKEN trong Environment Variables hoặc dùng cặp KV_REST_API_URL và KV_REST_API_TOKEN. Deploy lại sau khi cấu hình. Phòng Redis hết hạn sau hai giờ không có thao tác.

Chạy npm test trong môi trường cục bộ không cấu hình Redis.
