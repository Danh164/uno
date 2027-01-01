// Each pair has two related words. In each row the word precedes ten independent hints.
const spyLibrary=[
 // Ăn uống
 [
  'Phở|Sợi dẹt|Thích ăn tái|Thoang thoảng mùi quế|Quẩy giòn chấm rất hợp|Húp nóng mới ngon|Có cả bản cuốn|Hay gọi thêm gầu|Chanh cắt miếng|Quán sáng đông người|Nước dùng ninh lâu',
  'Bún|Sợi tròn|Thường đi với chả|Có thể ăn cùng đậu|Gọi thêm rau sống|Làm từ gạo|Mua theo cân|Có món ăn với ốc|Một tô nhiều màu|Sợi trắng mềm|Trộn cùng thịt nướng'
 ],[
  'Bánh mì|Lớp vỏ giòn|Kẹp thịt|Dọc đường hay có xe bán|Vụn rơi đầy áo|Phết pa tê|Kẹp vào túi giấy|Có thể ăn sáng|Vừa ra lò thơm lắm|Thêm đồ chua|Bẻ đôi chia bạn',
  'Bánh bao|Hấp nóng|Dáng tròn|Vỏ trắng mềm|Bóc giấy dưới đáy|Có nhân trứng cút|Hơi nóng bốc lên|Ăn một cái cũng no|Có loại chay|Miệng túm thành nếp|Cầm bằng một tay'
 ],[
  'Cà phê|Có thể pha phin|Giúp tỉnh táo|Hơi đắng|Thêm sữa đặc|Buổi sáng rất cần|Chờ từng giọt|Hay rang xay|Uống muộn khó ngủ|Màu nâu sẫm|Nhớ đến Tây Nguyên',
  'Trà|Lá đem hãm|Có vị chát|Thường dùng với ấm|Mời khách đến nhà|Đôi khi ướp sen|Quán vỉa hè bán rẻ|Có loại túi lọc|Nhâm nhi với mứt|Hương dịu nhẹ|Rót vào chén nhỏ'
 ],[
  'Dưa hấu|Ruột thường đỏ|Vỏ có sọc|Hạt đen nhỏ|Bổ thành miếng tam giác|Có trong mâm Tết|Dây bò trên đất|Gõ thử trước khi mua|Để lạnh rất ngon|Ăn xong hay dính tay|Quả to khá nặng',
  'Dừa|Có lớp xơ|Chặt lấy nước|Mọc thành buồng|Hay cắm ống hút|Gợi nhớ Bến Tre|Nạo lấy phần trắng|Uống ngoài bãi biển|Vỏ cứng khó mở|Làm được kẹo|Cây cao ít cành'
 ],[
  'Chè|Múc bằng vá|Có thể ăn nóng|Thường có đậu|Nhiều màu trong ly|Quán có nhiều nồi|Thêm nước cốt béo|Rắc lạc rang|Thích ăn sau bữa chính|Nhai hạt mềm|Đá bào mát lạnh',
  'Sữa chua|Ủ vài tiếng|Để trong tủ lạnh|Hay ăn bằng thìa|Thường bán theo lốc|Mở nắp giấy bạc|Có lợi khuẩn|Sánh mịn|Ăn kèm trái cây|Có thể uống|Màu trắng ngà'
 ],[
  'Nem rán|Gói nhân thịt|Giòn rụm|Vàng đều các mặt|Hay có trong mâm cỗ|Cuốn chặt tay|Cắt chéo thành khúc|Nghe tiếng xèo xèo|Có miến và mộc nhĩ|Thấm bớt dầu|Chấm nước mắm pha',
  'Gỏi cuốn|Nhìn xuyên thấy nhân|Nhiều rau tươi|Làm ngay tại bàn|Có tôm luộc|Vỏ mỏng hơi dai|Chấm tương đen|Không cần chiên|Xếp nhân thành hàng|Ăn nhẹ buổi chiều|Hay bán theo cái'
 ],[
  'Xôi|Dẻo dính tay|Hay gói lá chuối|Đồ trong chõ|Ăn sáng chắc bụng|Thêm hành phi|Có loại màu đỏ|Dùng gạo nếp|Có cả mặn lẫn ngọt|Thường có trong lễ cúng|Rắc muối vừng',
  'Cháo|Khuấy trong nồi|Có thể thêm thịt băm|Hay ăn lúc ốm|Nấu nhiều nước|Hạt gạo nở bung|Thổi nguội từng thìa|Thêm hành và tiêu|Dễ nuốt|Múc ra bát|Có loại nấu với lòng'
 ],[
  'Kem que|Cầm vào cán|Trời nóng dễ chảy|Mua trong tủ đông|Có loại phủ sô cô la|Cắn vào ê răng|Bóc túi rồi ăn|Ăn xong còn thanh gỗ|Hay mua trước cổng trường|Liếm từ trên xuống|Có vị đậu xanh',
  'Kẹo mút|Ngậm khá lâu|Đầu tròn nhỏ|Có nhiều vị trái cây|Giấy gói xoắn lại|Ăn xong lưỡi đổi màu|Cầm bằng hai ngón tay|Cứng khó cắn|Dính răng|Để được trong túi áo|Trẻ con thích mê'
 ],
 // Âm nhạc, thể thao và giải trí
 [
  'Guitar|Thường ôm trước ngực|Hay mang đi cắm trại|Đầu ngón tay dễ chai|Gảy từng dây|Có thể đeo lên vai|Thân cong hai bên|Vừa chơi vừa hát|Cần lên dây|Dùng miếng gảy nhỏ|Hay gặp ở quán nhạc mộc',
  'Piano|Phím trắng đen|Cần ghế ngồi|Có bàn đạp|Dùng cả mười ngón tay|Rất khó di chuyển|Có loại mở nắp lớn|Một hàng dài trước mặt|Ngón tay lướt nhanh|Thường đặt trong phòng|Hay thấy trên sân khấu'
 ],[
  'Sáo trúc|Thổi ngang|Nhiều lỗ nhỏ|Cần lấy hơi|Tiếng cao trong|Làm bằng thân cây|Đặt sát môi|Bịt từng lỗ|Gợi nhớ đồng quê|Nhẹ dễ mang theo|Cần điều khiển luồng hơi',
  'Đàn tranh|Dùng móng gảy|Có nhiều dây|Thường đặt nằm ngang|Âm thanh réo rắt|Có thể nhấn nhá bằng tay trái|Thân dài bằng gỗ|Gắn với nhạc dân tộc|Hay thấy trong áo dài|Tay phải gảy|Rung lên khi chạm'
 ],[
  'Bóng đá|Sân cỏ|Có thủ môn|Dùng nhiều sức chân|Mỗi bên thường mười một người|Khung thành có lưới|Có những trận kéo dài hơn chín mươi phút|Cổ động viên rất đông|Chấm phạt đền|Có luật việt vị|Cầu thủ đeo băng đội trưởng',
  'Bóng rổ|Ném lên cao|Đích có vành|Dùng tay nhiều|Đập xuống sàn|Có cú ném ba điểm|Chiều cao là lợi thế|Thường chơi trên sân cứng|Nhiều pha bật nhảy|Mỗi đội có năm người trên sân|Quả màu cam có vân'
 ],[
  'Cầu lông|Đánh qua lưới|Đế tròn nhỏ|Vợt khá nhẹ|Gió mạnh là khó chơi|Có thể chơi ở công viên|Cần bước chân nhanh|Hay gặp lúc sáng sớm|Đập từ trên cao|Đường bay chậm dần|Có thể đánh đôi',
  'Bóng bàn|Quả trắng hoặc cam|Đánh bằng vợt ngắn|Phát phải nảy trước|Tiếng lách cách|Chơi trong nhà|Có lưới thấp|Cần phản xạ nhanh|Mặt vợt bọc cao su|Đánh xoáy rất khó đỡ|Có hai màu trên vợt'
 ],[
  'Cờ vua|Có quân mang vương miện|Bàn ô đen trắng|Có thể nhập thành|Quân đứng giữa ô|Một bên đi trước theo màu|Khởi đầu với tám tốt|Có quân đi hình chữ L|Có thể phong cấp|Hay thi đấu với đồng hồ|Bàn có sáu mươi tư ô',
  'Cờ tướng|Có sông ở giữa|Quân tròn dẹt|Có chữ trên mặt|Đặt trên giao điểm|Hay gặp ở quán nước|Có quân cần ngòi để ăn|Đôi bên có cung riêng|Qua sông thì đi ngang được|Đỏ thường đi trước|Chặn chân là đứng yên'
 ],[
  'Karaoke|Đi cùng hội bạn|Chọn bài theo lượt|Màn hình hiện lời|Có lúc tranh nhau mic|Phòng thường cách âm|Có thể chấm điểm|Hát lệch nhịp vẫn vui|Hay đi sau bữa tiệc|Nhiều đèn màu|Có thể song ca',
  'Hòa nhạc|Khán giả vỗ tay|Sân khấu có đèn|Có vé vào cửa|Âm thanh trực tiếp|Nghệ sĩ biểu diễn trực tiếp|Đôi khi có dàn nhạc|Khán phòng đông người|Thường phải đặt chỗ trước|Có thể diễn ngoài trời|Đôi lúc được nghe thêm bài cuối'
 ],[
  'Truyện tranh|Nhiều khung hình|Lời thoại trong bong bóng|Lật từng trang|Có bộ ra hàng chục tập|Thường bán ở hiệu sách|Nhân vật vẽ tay|Có thể đọc từ phải sang trái|Trang bìa nhiều màu|Mang theo trong ba lô|Hay sưu tầm trọn bộ',
  'Hoạt hình|Nhân vật được lồng tiếng|Có nhạc mở đầu|Xem trên màn hình|Chuyển động liên tục|Có thể chiếu ở rạp|Hay có nhân vật biết bay|Cả nhà cùng xem|Có thể làm bằng máy tính|Mỗi tập dài vài phút|Thích nhất đoạn kết phim'
 ],[
  'Sinh nhật|Thường có nến|Ước một điều|Cả nhóm cùng hát|Thêm một tuổi|Thổi một hơi|Có thể tổ chức bất ngờ|Hay nhận quà|Ngày đặc biệt của riêng mình|Cắt bánh mời bạn bè|Thường nhớ ngày của người thân',
  'Đám cưới|Có cô dâu|Hai gia đình gặp nhau|Thiệp mời trang trọng|Trao nhẫn|Chụp ảnh ở cổng hoa|Mừng bằng phong bì|Có bàn tiệc|Bạn bè đến chúc phúc|Có thể mặc áo dài|Cùng nâng ly'
 ],
 // Thiên nhiên
 [
  'Biển|Nước mặn|Sóng vỗ bờ|Bãi cát dài|Nhiều vỏ ốc|Đi nghỉ hè|Có thủy triều|Chân trời rất xa|Tàu lớn đi qua|Gió mang hơi muối|Nước xanh ngắt',
  'Hồ nước|Mặt nước tĩnh|Có bờ bao quanh|Đạp vịt|Thường là nước ngọt|Đôi khi ở giữa phố|Soi bóng cây|Có thể đi bộ một vòng|Đi câu cuối tuần|Đôi nơi có sen|Có thể do con người tạo'
 ],[
  'Mưa|Giọt nước rơi|Cần mang ô|Mây đen kéo đến|Tiếng lộp bộp trên mái|Đường ướt|Đôi khi kèm sấm|Hay gặp lúc chiều hè|Có thể thấy cầu vồng sau đó|Mùi đất bốc lên|Phải chạy vào hiên',
  'Tuyết|Rất lạnh|Trắng xóa|Có thể nặn thành hình|Rơi thành bông|Dễ trượt chân|Thường rơi khi trời rét|Phủ lên mái nhà|Để lại dấu chân|Tan trên lòng bàn tay|Hiếm gặp ở nước ta'
 ],[
  'Mặt trời|Tỏa nhiệt|Nhìn thẳng dễ chói|Gắn với ban ngày|Lên từ phía đông|Giúp phơi khô quần áo|Có thể tạo điện|Chiều xuống chuyển màu cam|Bị mây che khuất|Cần khi cây quang hợp|Ra đường phải che nắng',
  'Mặt trăng|Có lúc khuyết|Thường thấy ban đêm|Gợi nhớ Trung thu|Nhìn rõ vào ngày rằm|Màu bạc nhạt|Có trong chuyện chú Cuội|Liên quan đến thủy triều|Đôi khi như lưỡi liềm|Phản chiếu ánh sáng|Bay quanh Trái Đất'
 ],[
  'Suối|Nước chảy róc rách|Len qua khe đá|Có thể lội qua|Nhiều sỏi nhỏ|Nước mát|Nguồn ở trên cao|Chảy giữa rừng|Hay gặp khi đi núi|Có những đoạn rất cạn|Nghỉ chân bên bờ',
  'Thác|Dòng nước đổ xuống|Âm thanh ầm ầm|Bọt trắng xóa|Có vách đá|Hơi nước bắn xa|Có thể thấy cầu vồng|Đứng dưới nhìn lên|Mùa khô ít nước|Hay làm điểm du lịch|Càng cao càng ấn tượng'
 ],[
  'Hổ|Có vằn|Hay sống một mình|Bơi khá giỏi|Da cam xen đen|Gắn với năm Dần|Ẩn trong bụi rậm|Móng vuốt sắc|Đi săn trong rừng|Chân to có đệm|Có cả loại màu trắng',
  'Sư tử|Con đực có bờm|Sống theo đàn|Hay thấy ở đồng cỏ|Lông vàng nâu|Tiếng gầm vang xa|Đuôi có túm lông|Con cái thường đi săn|Nằm nghỉ dưới bóng cây|Biểu tượng của lòng dũng cảm|Hay xuất hiện trong phim về châu Phi'
 ],[
  'Mèo|Thích cá|Hay leo trèo|Có ria dài|Kêu gừ gừ|Thường tự liếm lông|Thích nằm trong hộp|Đi rất khẽ|Săn chuột|Hay dụi đầu vào chân|Mắt sáng trong tối',
  'Chó|Trông nhà|Vẫy đuôi khi vui|Thích gặm xương|Hay đi dạo với chủ|Đánh hơi rất giỏi|Có thể dạy bắt tay|Chạy theo quả banh|Sủa khi gặp người lạ|Trung thành|Thè lưỡi khi nóng'
 ],[
  'Ong|Làm mật|Chia việc theo bầy|Tổ có ô sáu cạnh|Hay vo ve|Chích rất đau|Mang phấn về tổ|Thợ làm việc chăm chỉ|Có một con chúa|Thân có vằn đen và vàng|Tạo ra sáp',
  'Bướm|Cánh nhiều màu|Bay chập chờn|Có thời kỳ làm sâu|Chui ra từ kén|Hay đậu trên hoa|Có phấn trên cánh|Hai râu nhỏ|Thấy nhiều vào mùa xuân|Họa tiết đối xứng|Bay lượn ở vườn hoa'
 ],[
  'Cá heo|Có vẻ như đang cười|Bơi theo nhóm|Hay nhảy khỏi nước|Có mõm dài|Dùng âm thanh định vị|Rất thông minh|Đôi khi bơi cạnh tàu|Có thể học làm xiếc|Thở trên mặt nước|Thân màu xám',
  'Cá mập|Hàm răng sắc|Vây lưng nhô cao|Hay có trong phim kinh dị|Săn mồi dưới nước|Có nhiều hàng răng|Bộ xương bằng sụn|Bơi rất nhanh|Có loài đầu giống cái búa|Nhạy với mùi|Thường khiến người đi tắm sợ'
 ],
 // Quanh ta
 [
  'Cây tre|Thân có đốt|Mọc thành bụi|Dẻo mà chắc|Non gọi là măng|Gắn với làng quê|Có thể đan rổ|Dùng làm đũa|Thân rỗng|Cao vút|Thường trồng thành lũy',
  'Cây cau|Thân thẳng đứng|Lá mọc ở ngọn|Quả kết thành buồng|Đi đôi với trầu|Hay có trong lễ hỏi|Vườn nhà xưa|Thân có vết vòng|Mo rụng dùng làm đồ chơi|Tàu lá dài|Hoa nhỏ màu trắng'
 ],[
  'Hoa sen|Gần bùn|Lá tròn rộng|Có gương chứa hạt|Cánh hồng phớt|Mùa hè nở rộ|Dùng để ướp trà|Mọc trong đầm|Củ có nhiều lỗ|Có trong họa tiết chùa|Hạt dùng nấu chè',
  'Hoa súng|Lá nổi trên nước|Có màu tím|Thân dài mềm|Hay thấy ở miền Tây|Cuống ăn được|Cánh xếp nhiều lớp|Mùa nước nổi|Thường nở sát mặt nước|Lá có khe khuyết|Có thể trồng trong chum'
 ],[
  'Vịt|Đi lạch bạch|Hay bơi ở ao|Chân có màng|Mỏ bẹt|Hay đi thành đàn|Trứng có thể muối|Bộ lông khó thấm nước|Kêu cạp cạp|Thích mò ốc|Hay ăn cùng măng',
  'Gà|Đánh thức cả xóm từ tinh mơ|Có mào đỏ|Hay bới đất|Thích ăn thóc|Đẻ trứng trong ổ|Ngủ trên sào|Chạy quanh sân nhà|Thường có trên mâm cúng|Con non lông vàng|Chân có móng nhọn'
 ],[
  'Rùa|Mang mai cứng|Bò chậm|Sống rất lâu|Đẻ trứng trên cát|Có thể rụt đầu|Gắn với chuyện trả gươm|Bốn chân ngắn|Dấu chân trên bãi cát|Có loài sống ở biển|Thân dẹt gần mặt đất',
  'Ốc sên|Bò trên lá|Có vỏ xoắn|Để lại vệt nhớt|Thường xuất hiện sau mưa|Có hai cặp râu|Mắt ở đầu râu|Hay ăn rau trong vườn|Thích nơi ẩm|Di chuyển không cần chân|Núp vào vỏ khi bị chạm'
 ],[
  'Bình minh|Lúc bắt đầu ngày mới|Phải dậy sớm|Thường còn sương|Trời sáng dần|Tiếng chim ríu rít|Đón ở hướng đông|Nắng dịu đầu ngày|Nhiều người tập thể dục|Gà vừa gáy|Trước giờ ăn sáng',
  'Hoàng hôn|Trời tối dần|Hay ngắm lúc tan làm|Ánh chiều đỏ rực|Phía tây|Bóng người đổ dài|Chim bay về tổ|Đèn đường sắp bật|Gần giờ ăn tối|Lãng mạn khi đi cùng người yêu|Mây đổi màu cuối ngày'
 ],[
  'Sấm|Nghe từ xa|Thường đến sau tia sáng|Làm rung cửa kính|Tiếng ầm vang|Trẻ nhỏ hay bịt tai|Giật mình lúc ngủ|Có thể kéo dài vài giây|Gợi tiếng trống lớn|Báo trời sắp mưa|Vọng qua nhiều mái nhà',
  'Chớp|Sáng bừng bầu trời|Thoáng qua rất nhanh|Có thể ngoằn ngoèo|Thấy trước khi nghe tiếng động|Nổi bật trên nền mây đen|Khó chụp đúng lúc|Như đèn lóe|Xuất hiện trong cơn giông|Có khi sáng tím|Nhìn được bằng mắt'
 ],[
  'Sương mù|Che khuất tầm nhìn|Hay gặp trên đèo|Giăng trắng lối đi|Lái xe phải chậm|Thường có vào sáng sớm|Tan khi nắng lên|Sát mặt đường|Không khí ẩm lạnh|Đèn xe nhìn lờ mờ|Thường gặp ở Đà Lạt',
  'Mây|Trôi trên trời|Có lúc giống bông gòn|Đổi hình theo gió|Thấy rõ từ cửa sổ khoang hành khách|Che nắng|Màu xám lúc sắp mưa|Có thể săn trên đỉnh núi|In bóng xuống mặt hồ|Có nhiều tầng|Nhuộm hồng lúc chiều'
 ],[
  'Sông|Có bến đò|Chảy qua nhiều tỉnh|Có đôi bờ|Đưa phù sa về đồng bằng|Tàu thuyền qua lại|Có cầu bắc ngang|Đổ ra biển|Uốn lượn trên bản đồ|Nước dâng vào mùa lũ|Có thể chia thành nhiều nhánh',
  'Kênh đào|Do con người tạo ra|Đường nước khá thẳng|Dẫn nước tưới ruộng|Nối hai vùng nước|Có thể rút ngắn đường đi|Bề rộng thường khá đều|Có lúc phải nạo vét|Đi ngang qua cánh đồng|Một số nơi có âu tàu|Phục vụ giao thông đường thủy'
 ],
 // Đi lại và địa điểm
 [
  'Máy bay|Có cánh|Cần đường băng|Ở trên mây|Cất hành lý trên đầu|Thắt dây an toàn|Đi xa rất nhanh|Ngồi sát cửa sổ thích nhất|Có tiếp viên|Dễ bị ù tai|Phải qua cửa kiểm tra',
  'Tàu hỏa|Có nhiều toa|Chạy trên ray|Hay qua hầm|Có giường nằm|Còi hú rất xa|Bánh sắt|Dừng ở nhiều ga|Ngắm cảnh dọc đường|Tiếng xình xịch|Có thể đi xuyên đêm'
 ],[
  'Xe đạp|Dùng sức chân|Đạp chân theo vòng tròn|Không tốn xăng|Có giỏ phía trước|Hay đi tập thể dục|Lên dốc rất mệt|Chuông kính coong|Có thể tuột xích|Yên chỉnh được độ cao|Trẻ em tập đi',
  'Xe máy|Có động cơ|Cần bằng lái|Có tay ga|Phải đội mũ bảo hiểm|Có biển số|Luồn lách giữa phố|Thường có cốp|Chở được hai người lớn|Phải gạt chân chống|Cần chìa khóa'
 ],[
  'Xe buýt|Đón khách ở trạm|Chạy theo tuyến|Có tay vịn|Đi bằng vé tháng|Lên cửa trước|Đôi khi phải đứng|Nhiều người đi chung|Có ghế ưu tiên|Bấm chuông để xuống|Nhận biết qua số',
  'Taxi|Tính tiền theo quãng đường|Có thể gọi qua ứng dụng|Đón tận nơi|Tài xế hỏi điểm đến|Chia tiền với bạn|Hay gặp ở sân bay|Có chỗ để va li|Đi lúc trời mưa|Thường có bốn chỗ|Có thể vẫy tay gọi'
 ],[
  'Thang máy|Bấm số tầng|Cửa tự mở|Có nút báo động|Đứng yên vẫn lên cao|Có giới hạn tải trọng|Đôi khi có gương|Phải đợi cửa|Không gian kín|Nhường người ra trước|Hay dùng ở chung cư',
  'Thang cuốn|Các bậc tự chạy|Có tay vịn di động|Thường đi thành cặp|Hay gặp ở trung tâm thương mại|Bước xuống đúng lúc|Để ý dây giày|Nhìn thấy điểm đến|Có rãnh kim loại|Đi liên tục|Một chiều lên hoặc xuống'
 ],[
  'Thư viện|Cần giữ yên lặng|Có thẻ mượn|Trả đúng hạn|Nhiều bàn đọc|Sinh viên ôn thi|Sắp theo mã|Được mang về rồi trả|Có người quản lý kệ|Đôi khi cần gia hạn|Vào đọc miễn phí',
  'Nhà sách|Có quầy tính tiền|Nhiều đồ văn phòng|Có giá niêm yết|Có thể mua truyện|Đôi khi có giảm giá|Có khu quà tặng|Chọn xong mang ra quầy|Bán cả bút vở|Đông lúc tựu trường|Có mùi giấy mới'
 ],[
  'Sân bay|Có nhà ga|Nhiều màn hình giờ đi|Làm thủ tục trước khi khởi hành|Hành lý trên băng chuyền|Có khu miễn thuế|Người đưa tiễn đứng ngoài|Kiểm tra hộ chiếu|Phòng chờ rộng|Nghe loa gọi tên|Nhiều người kéo va li',
  'Bến xe|Có nhiều quầy vé|Khách đi các tỉnh|Phụ xe xếp hành lý|Thường đông dịp Tết|Nhớ số biển để tìm|Có chuyến giường nằm|Người bán đồ ăn vặt|Nhà chờ ven đường|Chỗ xuất phát của nhiều tuyến|Thường nằm gần đường lớn'
 ],[
  'Chợ truyền thống|Có thể trả giá|Đông từ sáng sớm|Đi từng sạp|Người bán mời chào|Cá thịt tươi|Hay xách làn đi mua|Có nơi họp theo phiên|Nhiều tiếng nói chuyện|Gặp người bán quen|Gần khu dân cư',
  'Siêu thị|Có xe đẩy|Quét mã vạch|Xếp hàng tính tiền|Điều hòa mát|Có thẻ thành viên|Kệ hàng thẳng tắp|Nhạc phát trên loa|Nhiều chương trình khuyến mãi|Nhận hóa đơn dài|Tự chọn cho vào giỏ'
 ],[
  'Khách sạn|Có quầy lễ tân|Đặt phòng trước|Trả theo đêm|Có dịch vụ dọn phòng|Thường gặp khi du lịch|Dùng thẻ mở cửa|Có thể kèm bữa sáng|Phòng có số|Để va li trong phòng|Giường được trải sẵn',
  'Lều trại|Phải dựng lên|Dùng cọc và dây|Có khóa kéo|Ngủ ngoài trời|Có thể gấp gọn|Dựng trên bãi cỏ|Nghe rõ tiếng côn trùng|Hay đi cùng túi ngủ|Che được mưa nhẹ|Đi chơi với nhóm bạn'
 ],
 // Đồ vật hằng ngày
 [
  'Kính râm|Đeo ngoài nắng|Tròng thường màu tối|Hay mang đi biển|Che mắt khỏi tia cực tím|Lên ảnh trông ngầu|Thường tháo khi vào nhà|Bớt chói khi đi đường|Khó thấy mắt người đeo|Có loại tráng gương|Phụ kiện mùa hè',
  'Kính cận|Giúp nhìn rõ bảng|Có số độ|Hay dùng trong lớp|Phải đi đo mắt|Đeo lệch dễ chóng mặt|Gọng đặt trên mũi|Thường tháo trước khi ngủ|Quên ở nhà là nhìn mờ|Có thể phải thay tròng|Hay lau bằng khăn mềm'
 ],[
  'Bút chì|Có thể tẩy|Có lõi than|Cần gọt|Hay dùng để phác thảo|Đầu nhọn dễ gãy|Nét màu xám|Vỏ thường bằng gỗ|Có nhiều độ cứng|Tô ô trắc nghiệm|Ấn mạnh nét càng đậm',
  'Bút bi|Dùng mực|Thường có nút bấm|Dùng để ký|Đầu nhỏ lăn tròn|Màu xanh rất phổ biến|Có loại thay ruột|Khó xóa sạch|Hay cài túi áo|Đôi lúc bị tắc|Viết bài trên lớp'
 ],[
  'Ba lô|Đeo sau lưng|Có hai quai|Mang đi học|Hay có ngăn đựng chai nước|Nhét được nhiều sách|Đi bộ đường dài|Điều chỉnh dây đeo|Đeo nặng dễ mỏi vai|Có ngăn chống sốc|Hai tay được rảnh',
  'Va li|Kéo bằng tay|Có bánh nhỏ|Thường xếp quần áo|Có khóa số|Đôi khi phải ký gửi|Tay cầm kéo dài|Có loại vỏ cứng|Mở ra thành hai nửa|Gắn nhãn tên|Hay được cân trước chuyến đi'
 ],[
  'Bàn chải|Có nhiều sợi nhỏ|Dùng sau khi thức dậy|Cần thay định kỳ|Có loại chạy điện|Cầm ở cán|Để trong cốc|Có loại lông mềm|Dùng với kem|Làm sạch răng|Không dùng chung',
  'Lược|Có nhiều răng|Giúp gỡ rối|Đưa qua tóc|Thường để gần gương|Có loại bằng sừng|Dùng để rẽ ngôi|Mang theo trong túi|Có chiếc gập được|Thợ làm tóc hay dùng|Có thể làm bằng nhựa'
 ],[
  'Quạt điện|Có cánh quay|Có lồng bảo vệ|Bật số lớn thì ồn|Làm tóc bay|Có thể xoay qua lại|Hay dùng mùa hè|Đặt trên bàn|Có loại treo trần|Thổi gió|Tháo ra để lau bụi',
  'Điều hòa|Dùng trong phòng kín|Có thể chỉnh nhiệt độ|Có cục nóng|Cần vệ sinh bộ lọc|Cầm điều khiển từ xa|Dễ khô da|Tốn điện khi trời nóng|Thường gắn trên tường cao|Có chế độ hút ẩm|Đóng cửa trước khi bật'
 ],[
  'Tủ lạnh|Bảo quản thực phẩm|Phải đóng cửa sau khi lấy đồ|Có ngăn đá|Có đèn bên trong|Chạy cả ngày|Để rau ở ngăn dưới|Hay dán nam châm lên cửa|Có thể làm đá viên|Nhiều khay đựng|Đặt ở góc bếp',
  'Máy giặt|Cho quần áo vào|Có chế độ vắt|Cần đường nước|Có loại cửa trước|Lồng xoay nhanh|Rung khi chạy|Dùng nước xả thơm|Có thể hẹn giờ|Phân loại đồ theo màu|Kêu bíp khi xong'
 ],[
  'Nồi cơm điện|Có vạch đong nước|Gạt nút rồi chờ|Tự chuyển sang giữ ấm|Thường dùng hằng ngày|Hơi bốc từ nắp|Có muôi nhựa|Lòng tháo rời|Dùng sau khi vo gạo|Cắm phích vào ổ|Hay có trong phòng trọ',
  'Lò vi sóng|Hâm nóng đồ ăn|Đĩa bên trong quay|Cài vài phút|Không cho bát kim loại vào|Có thể rã đông|Cửa có lớp lưới|Kêu khi hết giờ|Đặt trên kệ bếp|Nhìn qua cửa thấy đồ ăn|Hâm canh rất tiện'
 ],[
  'Gối|Kê dưới đầu|Có thể ôm|Vỏ tháo ra giặt được|Cao quá dễ đau cổ|Thường đặt đầu giường|Có loại nhồi lông|Dùng tựa lưng|Một chiếc cho mỗi người|Mềm và phồng|Đi xa có loại chữ U',
  'Chăn|Đắp lên người|Có thể cuộn tròn|Giữ ấm ban đêm|Gấp lại khi dậy|Mùa đông dùng loại dày|Có thể trùm kín đầu|Nằm chung dễ bị giành|Thường khá rộng|Có loại bằng len|Phơi ngoài nắng'
 ],
 // Nghề nghiệp và công nghệ
 [
  'Bác sĩ|Khám cho người bệnh|Hay đeo ống nghe|Có thể kê đơn|Hỏi về triệu chứng|Xem kết quả xét nghiệm|Có ca trực đêm|Thường mặc áo trắng|Chẩn đoán bệnh|Đôi khi phải phẫu thuật|Người bệnh đặt lịch hẹn',
  'Dược sĩ|Làm việc ở quầy thuốc|Hướng dẫn cách uống|Xem đơn của khách|Nhớ tên nhiều loại thuốc|Xếp hộp lên kệ|Tư vấn liều dùng|Có thể bán theo vỉ|Nhắc uống sau ăn|Kiểm tra hạn sử dụng|Thường đứng sau tủ kính'
 ],[
  'Giáo viên|Đứng trước bảng|Hay chấm bài|Chuẩn bị bài giảng|Gọi tên điểm danh|Gặp phụ huynh|Có thời khóa biểu|Giao bài tập về nhà|Giải đáp thắc mắc|Dùng phấn hoặc bút lông|Thường được tặng hoa tháng mười một',
  'Học sinh|Thường mặc đồng phục|Ngồi theo bàn|Có giờ ra chơi|Phải làm bài kiểm tra|Giơ tay phát biểu|Mang cặp đến lớp|Có kỳ nghỉ hè|Thi thoảng quên vở|Xếp hàng chào cờ|Mong tiếng trống tan trường'
 ],[
  'Đầu bếp|Đội mũ cao|Làm món theo yêu cầu|Nếm trước khi dọn|Dùng dao thành thạo|Đứng gần lửa|Bày biện lên đĩa|Nhớ nhiều công thức|Đeo tạp dề|Bận nhất vào giờ ăn|Chọn nguyên liệu tươi',
  'Phục vụ|Bưng khay|Ghi món khách gọi|Đón khách vào bàn|Nhớ số bàn|Mang thêm khăn giấy|Đi lại rất nhiều|Có thể nhận tiền boa|Dọn đĩa sau bữa ăn|Giới thiệu thực đơn|Mang hóa đơn ra bàn'
 ],[
  'Nhiếp ảnh gia|Cầm máy có ống kính|Canh khoảnh khắc|Chỉnh ánh sáng|Hay nhắc mọi người cười|Đôi khi dùng chân máy|Chụp đám cưới|Chọn góc đẹp|Dùng đèn flash|Bấm nút liên tục|Cần thẻ nhớ',
  'Họa sĩ|Thường cầm cọ|Làm việc với màu sắc|Phác nét đầu tiên|Nhìn mẫu rất lâu|Có thể vẽ chân dung|Tay dễ dính màu|Tác phẩm treo trên tường|Có buổi triển lãm|Hay dùng giá đỡ|Ký tên ở góc tranh'
 ],[
  'Bóng đèn|Bật bằng công tắc|Có loại tiết kiệm điện|Lắp vào đui|Phát sáng|Có thể treo trên trần|Có màu vàng hoặc trắng|Khi cháy phải thay cái khác|Hình vẽ biểu thị ý tưởng|Dùng khi trời tối|Đôi khi nhấp nháy',
  'Nến|Thắp bằng lửa|Có sáp chảy|Càng dùng càng ngắn|Dễ tắt khi có gió|Có tim ở giữa|Thường cắm trên bánh kem|Có loại tạo mùi thơm|Dùng lúc mất điện|Ánh sáng lung linh|Phải thổi để tắt'
 ],[
  'Chuông cửa|Bấm để báo có khách|Nút ở phía ngoài|Hay nghe tiếng kính coong|Người giao hàng hay dùng|Có thể gắn camera|Đứng chờ sau khi bấm|Báo hiệu có người tới|Có loại dùng pin|Thường gắn ở cổng|Không cần gọi to',
  'Đồng hồ báo thức|Đặt giờ trước khi ngủ|Kêu vào sáng sớm|Hay để cạnh giường|Có thể bấm hoãn|Giúp dậy đúng giờ|Cuối tuần hay tắt|Có thể dùng điện thoại thay thế|Có loại hai quả chuông|Lặp lại vào ngày đi làm|Nhiều người đặt vài lần'
 ],[
  'Tai nghe|Đeo khi đi đường|Chỉ mình thưởng thức|Có thể nhét vào hai bên|Dùng lúc họp trực tuyến|Có hai bên trái phải|Giúp cách âm khi đi đường|Có hộp sạc nhỏ|Có thể gắn mic|Hay dùng khi chạy bộ|Để âm lượng vừa phải',
  'Loa|Nhiều người cùng thưởng thức|Có âm trầm|Dùng trong tiệc|Có màng rung|Đôi khi đặt trên sân khấu|Mở lớn hàng xóm sẽ biết|Có phiên bản kéo đi được|Phát thông báo ở trường|Kết nối không dây|Âm thanh lan ra cả phòng'
 ],[
  'Thư tay|Viết trên giấy|Bỏ vào phong bì|Có thể dán tem|Gửi qua bưu điện|Nhìn ra nét chữ|Phải chờ vài ngày|Có thể cất làm kỷ niệm|Ghi địa chỉ người nhận|Gấp lại trước khi gửi|Có chữ ký cuối trang',
  'Email|Cần địa chỉ có ký hiệu đặc biệt|Có thể đính kèm tệp|Có dòng tiêu đề|Gửi đi rất nhanh|Hay dùng trong công việc|Có mục rác|Đọc trên máy tính|Có thể trả lời tất cả|Cần kết nối mạng để gửi|Có thể lưu nháp'
 ],
 // Văn hóa và hoạt động
 [
  'Bánh chưng|Hình vuông|Gói bằng lá dong|Thường cắt bằng lạt|Có nhân đỗ xanh|Luộc nhiều giờ|Gắn với chuyện Lang Liêu|Có thể rán lại|Lớp gạo nếp bên ngoài|Hay gặp ở miền Bắc|Gói xong đem ép',
  'Bánh tét|Hình trụ dài|Thường gói lá chuối|Cắt ra thành khoanh|Một đòn khá nặng|Hay gặp ở miền Nam|Có thể có nhân chuối|Buộc dây nhiều vòng|Dẻo và chắc|Có loại màu tím|Có cả nhân mặn lẫn ngọt'
 ],[
  'Tết Nguyên đán|Lì xì đầu năm|Thường về quê|Có hoa mai hoa đào|Đón giao thừa|Dọn nhà trước dịp này|Chúc ông bà sống lâu|Trẻ con mặc đồ mới|Mâm ngũ quả|Được nghỉ nhiều ngày|Có người đi xông đất',
  'Trung thu|Rước đèn|Có múa lân|Trăng tròn tháng tám|Phá cỗ|Trẻ em mong chờ|Đèn ông sao|Có chị Hằng|Bánh nướng bánh dẻo|Thường tổ chức buổi tối|Có mặt nạ nhiều màu'
 ],[
  'Áo dài|Có hai tà|Thường mặc với quần lụa|Gắn với nữ sinh|Tôn dáng|Hay mặc khi chụp ảnh Tết|Có kiểu cổ cao|Tà bay trong gió|Có đường xẻ hai bên|Trang phục truyền thống|Thường may đo riêng',
  'Áo bà ba|Thường đi với khăn rằn|Có hàng nút phía trước|Gắn với miền Tây|Có túi hai bên|Kiểu dáng giản dị|Thường mặc cùng quần đen|Tiện khi làm việc|Tà ngắn|Cổ thường tròn|Gợi hình ảnh người chèo đò'
 ],[
  'Nón lá|Hình chóp|Có quai buộc dưới cằm|Làm bằng vật liệu tự nhiên|Thường thấy ở đồng quê|Đi cùng tà áo truyền thống|Có những vòng tre nhỏ|Che nắng che mưa|Gắn với hình ảnh Việt Nam|Có loại in thơ|Đan khâu thủ công',
  'Mũ bảo hiểm|Có vỏ cứng|Có khóa cài|Đội khi đi xe|Bên trong có lớp xốp|Có loại che kín mặt|Giúp giảm chấn thương|Thường cất trong cốp|Có kính chắn gió|Phải chọn đúng cỡ đầu|Có loại trùm cả tai'
 ],[
  'Đèn pin|Cầm tay soi đường|Tia sáng tập trung|Hay mang khi cắm trại|Có thể sạc lại|Tìm đồ trong góc tối|Có nút bật tắt|Hướng về phía trước|Điện thoại có thể thay thế|Có loại đeo trán|Hữu ích khi mất điện',
  'Đèn lồng|Treo trước hiên|Nhiều màu rực rỡ|Hay thấy ở Hội An|Có khung bên trong|Làm bằng giấy hoặc vải|Dùng trang trí lễ hội|Có loại xếp gọn|Trẻ con cầm đi rước|Thường có tua rua bên dưới|Sáng dịu cả phố'
 ],[
  'Cầu trượt|Leo lên rồi xuống|Có máng dài|Chân đi trước|Thường có bậc thang|Có loại hình ống|Ngồi xuống trước khi chơi|Thấy nhiều ở công viên nước|Trẻ em xếp hàng|Có thể uốn cong|Chạm đất ở cuối đường',
  'Xích đu|Ngồi trên ghế treo|Bay qua bay lại|Có dây hai bên|Cần người đẩy lúc đầu|Đung đưa theo nhịp|Hai tay nắm chắc|Chân có lúc rời đất|Hay treo dưới gốc cây|Trẻ con thích lên cao|Có thể chơi ở sân nhà'
 ],[
  'Bể bơi|Nước có mùi clo|Có vạch chia làn|Thường lát gạch|Mang kính chống nước|Có thang để lên|Cần thay đồ trước|Có người cứu hộ|Có ghi độ sâu|Vận động cả tay chân|Đông khách ngày nóng',
  'Phòng tập gym|Có nhiều tạ|Gương lớn trên tường|Mang giày thể thao|Có máy chạy bộ|Hay mua thẻ tháng|Nhiều người muốn tăng cơ|Có huấn luyện viên|Đếm số lần tập|Đổ nhiều mồ hôi|Nhớ mang khăn và nước'
 ],[
  'Ống nhòm|Nhìn vật ở xa|Áp vào hai mắt|Có thể đeo trước ngực|Dùng để ngắm chim|Điều chỉnh tiêu cự|Thường mang đi du lịch|Có hai ống song song|Đứng xa vẫn thấy rõ|Hay dùng khi đi rừng|Có thể phóng đại',
  'Kính lúp|Nhìn đồ rất nhỏ|Có cán để cầm|Thường chỉ một thấu kính|Gắn với thám tử|Đưa gần trang sách|Dùng để đọc chữ bé|Có thể hội tụ nắng|Quan sát côn trùng|Mặt tròn trong suốt|Đưa qua đưa lại tìm manh mối'
 ]
].map(pair=>pair.map(row=>row.split('|')))
if(typeof module==='object')module.exports=spyLibrary
