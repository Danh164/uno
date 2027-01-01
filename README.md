# Board Game

Chạy `npm ci` và `npm start` rồi mở http://localhost:3000 trong hai trình duyệt. Tạo phòng và nhập mã ở trình duyệt thứ hai. Phòng chạy cục bộ mất khi tắt máy chủ.

## Trò chơi

Chọn trò ở sảnh rồi chơi với máy hoặc tạo phòng. Mã phòng và liên kết mời tự mở đúng trò chơi.

- Uno FO cho 2–10 người. Mỗi người có 7 lá và 20 giây mỗi lượt. Lá 0 cho đi tiếp, lá 9 cho chọn màu. Ai quên báo UNO và bị bắt phải rút 1 lá. Bạn có thể xếp bài theo màu hoặc số, xem gợi ý riêng và theo dõi số lá đã đánh, đã rút và số lá phạt đối thủ phải rút khi kết thúc ván.
- Mèo Nổ cho 2–10 người. Mỗi người có 7 lá ngẫu nhiên và 1 lá Gỡ bom. Soi tối đa 3 lá, rút từ một chồng chung và bí mật đặt lại bom sau khi gỡ.
- Ma Sói cho 5–10 người. Bảo vệ, tiên tri và sói hành động trong đêm. Ban ngày cả làng có thể trò chuyện, bỏ phiếu và xem kết quả trong nhật ký. Khi hết thời gian, máy chủ xử lý giai đoạn tiếp theo ở lần cập nhật phòng kế tiếp.

- Ai là nội gián cho 3–10 người. Mỗi phòng lần lượt dùng hết 64 cặp từ trước khi lặp lại. Đánh dấu nghi vấn riêng, hỏi thêm một lần mỗi vòng và bỏ phiếu kín. Khi đấu máy có thể bật Máy ×3 để rút ngắn thời gian chờ máy mô tả.
- Vẽ hình đoán chữ cho 2–10 người. Họa sĩ có 12 giây chọn từ và 30–120 giây vẽ, mặc định 60 giây. Mỗi người đoán đúng nhận 40 điểm cộng số giây còn lại, thưởng thêm cho người nhanh nhất và chuỗi đoán đúng. Họa sĩ được 25 điểm mỗi người đoán đúng. Xin gợi ý riêng giảm 10 điểm khi đoán đúng từ có ít nhất 4 chữ cái. Tranh đồng bộ tối đa 120 nét, có thể xem lại và tải PNG cuối ván. Khi chơi cùng 1–9 máy, bạn có thể chuyển nhanh sang tranh tiếp theo sau khi đoán đúng.
- Cờ cá ngựa cho 2–4 người. Mỗi người đưa 4 quân đi ngược chiều kim đồng hồ qua 56 ô chung và về đích đúng ô 6 trong chuồng cùng màu.
- Cờ tỉ phú cho 2–8 người. Bàn cờ 3D có 32 ô, camera theo quân, chế độ ngày đêm và hiệu ứng thời tiết. Trình duyệt thiếu WebGL 2 sẽ dùng bàn cờ nhẹ.

Kho vẽ gồm 500 từ thuộc 10 chủ đề, chia ba mức dễ, vừa và khó. Trong đó 200 từ có tranh mẫu. 156 mẫu được chuyển từ Lucide 0.552.0 sang nét vẽ, giấy phép ISC và MIT nằm ở đầu tập tin public/paint-library.js.

### Cờ tỉ phú

Chọn chế độ trước khi tạo phòng hoặc chơi với máy. Tiêu chuẩn, Đại gia và Đấu đội có 20 vòng. Đấu nhanh có 10 vòng. Sinh tồn không giới hạn số vòng và bắt đầu thu phí tăng dần từ vòng 11. Đấu đội xếp 4, 6 hoặc 8 người xen kẽ vào đội Lam và Cam. Khi chơi với máy có ba mức dễ, vừa và khó.

Bàn chơi có 18 khu đất thuộc 6 nhóm. Mỗi khu có 5 cấp công trình. Trước khi tung có thể dùng một trong 8 kỹ năng và thực hiện một giao dịch. Các lựa chọn gồm bán, thế chấp, chuộc, mua và đổi đất. Bấm vào ô để xem giá từng cấp. Mỗi 4 vòng có một sự kiện thị trường. Mục Thống kê cuối ván hiển thị bục xếp hạng, các danh hiệu và biểu đồ tài sản tối đa 50 vòng gần nhất.

### Phòng vẽ online

Trong phòng chờ, chủ phòng mở Tùy chỉnh phòng và lưu trước khi bắt đầu. Có thể chọn 1–10 vòng, 30–120 giây, chủ đề, độ khó và thêm máy vào ghế trống. Muốn dùng 3–200 từ riêng, chọn 0 máy và bỏ bộ lọc. Phòng có máy dùng bộ 200 tranh mẫu.

Người đầu tiên đoán đúng nhận thêm 15 điểm. Từ lần đoán đúng thứ hai liên tiếp, điểm thưởng tăng 10 mỗi lượt và dừng ở 40. Lượt làm họa sĩ giữ nguyên chuỗi. Thư viện cuối ván cho phát lại các nét còn trên bảng theo thứ tự, tải PNG và xem điểm từng tranh. Tranh nhiều nét được giảm số điểm vẽ để giới hạn dung lượng. Hãy tải tranh trước khi chủ phòng bắt đầu ván mới.

## Vercel

Import dự án với preset Other. vercel.json chọn thư mục public và lệnh npm run build. Bước build và máy chủ cục bộ sao chép các mô-đun Three.js cùng giấy phép vào `public/three/`. Trình duyệt chỉ tải Three.js khi vào trận Cờ tỉ phú. API chạy tại /api/game. Kết nối Neon với môi trường Production để Vercel cung cấp DATABASE_URL hoặc POSTGRES_URL. API tự tạo bảng sac_bai_rooms. Phòng hết hạn sau hai giờ không có thay đổi và được dọn khi tạo phòng mới.

Chạy npm ci rồi npm test để kiểm thử cục bộ. Khi không cấu hình Neon, npm start lưu phòng trong bộ nhớ máy chủ.

## Liên kết mở đúng trò

- `/?game=uno` — Uno FO
- `/?game=cats` — Mèo Nổ
- `/?game=wolves` — Ma Sói
- `/?game=spy` — Ai là nội gián
- `/?game=paint` — Vẽ hình đoán chữ
- `/?game=horse` — Cờ cá ngựa
- `/?game=city` — Cờ tỉ phú

Các liên kết chọn sẵn trò chơi, không tự bắt đầu ván. Mã phòng `/#ABC123` vẫn mở theo trò của phòng; khi về sảnh giữ trò đang chơi.

