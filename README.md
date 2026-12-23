# TDG script — danh mục

Các script Tampermonkey dùng trong TDG. Tampermonkey trên mỗi máy **tự cập nhật** khi có bản mới tại đây (kiểm tra mỗi 6 tiếng).

**Cài trên máy mới:** cài tiện ích Tampermonkey → bấm link trong cột "Cài" → bấm **Cài đặt**. Máy canh đơn hoả tốc làm theo mục "Cài máy canh đơn hoả tốc" bên dưới. TDG-pancake: key Gemini và link Apps Script nhập trong ⚙ của từng máy. TDG-duoke: key Gemini nhập trong ⚙ của từng máy.

## Cài máy canh đơn hoả tốc (máy nhân sự, MacBook)

Chrome dùng để canh đơn phải đang đăng nhập Shopee Kênh Người bán và/hoặc TikTok Seller của shop cần canh.

1. Cài tiện ích Tampermonkey cho Chrome. Nếu Tampermonkey báo cần quyền: vào chi tiết tiện ích Tampermonkey, bật **Cho phép tập lệnh người dùng** (Allow User Scripts).
2. Bấm từng link rồi bấm **Cài đặt**:
   - Canh đơn Shopee: [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee.user.js)
   - Canh đơn TikTok: [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js)
   - Giữ đăng nhập sàn (chỉ máy để canh cố định, không ai dùng tay): [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/giu-dang-nhap-san.user.js)
   - Nhanh.vn dự phòng (chỉ máy đã đăng nhập Nhanh.vn): [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/nhanh-hoatoc.user.js)
3. Tắt hẳn 4 bản cũ nếu còn trong Tampermonkey: "Canh đơn SMH 🟠", "Canh đơn THHX 🟠", "Canh đơn SMH ⚫", "Canh đơn THHX ⚫".
4. Mở tab [Shopee đơn hàng](https://banhang.shopee.vn/portal/sale/order) và tab [TikTok đơn hàng](https://seller-vn.tiktok.com/order). Lần đầu hiện bảng **Đặt tên cho máy này**:
   - Tên máy: đặt 1 tên, gõ **giống hệt nhau ở mọi script** của máy đó (VD: "MacBook phòng live").
   - Ô **Mã ghép**: gõ mã dự phòng Cao đưa. Hoặc để trống và nhờ Cao bấm Tampermonkey → "Mở ghép máy mới (15 phút)" trên máy Cao.
   - Ô "Máy này hiện bảng đầy đủ": máy nhân sự để trống (chỉ máy Cao tick).
   - Bấm **Lưu**. Shop (SMH hay THHX) script tự nhận theo tài khoản đang đăng nhập.
5. Giữ đăng nhập sàn: Tampermonkey → "Cài đặt giữ đăng nhập sàn" → tên máy, tài khoản sàn, Gmail nhận mã. Mật khẩu do người phụ trách tự gõ trên máy, không gửi qua tin nhắn.
6. Nhanh.vn dự phòng: mở [Nhanh.vn](https://nhanh.vn/) → Tampermonkey → "Cài đặt Nhanh.vn dự phòng" → tên máy + mã ghép.
7. Kiểm tra: mở [trang nơi tổng](https://script.google.com/macros/s/AKfycby0UVAKWlJjNywXoP8iC68d7bcz4FV99xOpZ370Rc0gU13E7t4dS4Qxpxbq5OJUb5Sy4A/exec), tìm dòng tên máy. Mỗi script có dấu ✓ là đúng bản mới; ✗ là chưa lên bản (Tampermonkey → Tiện ích → Kiểm tra cập nhật).

Từ bản Shopee/TikTok 1.1.5 và Nhanh.vn 1.0.4, máy tự nạp bản mới từ đây mỗi 10 phút, không cần bấm cập nhật.

Cập nhật lần cuối: 20/12/2026

| Việc | Script | Bản | Ngày | Máy dùng | Cài | Thay đổi gần nhất |
|---|---|---|---|---|---|---|
| Canh đơn | **Canh đơn Shopee 🟠 (1 bản cho 2 shop)** | 1.1.6 | 18/12/2026 | Máy canh đơn (mọi profile Shopee) | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee.user.js) | Thay 2 bản Shopee SMH/THHX: tự nhận shop theo tài khoản đang đăng nhập; tab Shopee đóng/treo thì chạy ké trên trang TikTok/Duoke/Pancake/Nhanh.vn. Cài xong tắt 2 bản cũ |
| Canh đơn | **Canh đơn TikTok ⚫ (1 bản cho 2 shop)** | 1.1.6 | 18/12/2026 | Máy canh đơn (mọi profile TikTok) | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js) | Thay 2 bản TikTok SMH/THHX: tự nhận shop theo tài khoản đang đăng nhập; tab TikTok đóng/treo thì chạy ké thận trọng trên trang Shopee/Duoke/Pancake/Nhanh.vn (hỏng nghỉ 30 phút, TikTok bắt xác minh nghỉ 6 giờ). Cài xong tắt 2 bản cũ |
| Canh đơn | **Giữ đăng nhập sàn (Shopee + TikTok + Lazada)** | 1.0.7 | 17/12/2026 | Máy canh đơn cố định | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/giu-dang-nhap-san.user.js) | Gõ cửa giữ phiên, 30–40 phút tự làm mới trang sàn; bị văng thì tự đăng nhập lại ngay trên tab đang mở (TikTok bấm "Đăng nhập bằng email" trước); gặp hộp xác minh thì tải lại trang tối đa 2 lần, vẫn còn mới báo nhóm |
| Canh đơn | **Nhanh.vn dự phòng** | 1.0.5 | 18/12/2026 | Máy đã đăng nhập Nhanh.vn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/nhanh-hoatoc.user.js) | Tự bấm "Tải dữ liệu" Shopee/TikTok mỗi 5 phút, Lazada 10 phút; báo đơn hoả tốc khi Chrome canh đơn không báo |
| Canh đơn | ~~Canh đơn SMH 🟠 (Shopee)~~ (bản cũ, đã thay, tắt đi) | 9.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee-SMH.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | ~~Canh đơn SMH ⚫ (TikTok)~~ (bản cũ, đã thay, tắt đi) | 6.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok-SMH.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | ~~Canh đơn THHX 🟠 (Shopee)~~ (bản cũ, đã thay, tắt đi) | 9.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee-THHX.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | ~~Canh đơn THHX ⚫ (TikTok)~~ (bản cũ, đã thay, tắt đi) | 6.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok-THHX.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| In đơn | Smh in don shopee | 8.9 | 19/11/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/in-don/shopee.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| In đơn | Cao - In don tiktok | 1.7 | 19/11/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/in-don/tiktok.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Note fulfillment | Note fulfillment shopee | 3.8 | 19/11/2026 | Máy Fulfillment | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/note-fulfillment/shopee.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Note fulfillment | Note fulfillment tiktok | 1.7 | 19/11/2026 | Máy Fulfillment | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/note-fulfillment/tiktok.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Chatbot | TDG-pancake (Zalo SMH + THHX trên Pancake) | 1.4.2 | 17/12/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js) | Tự gửi số shipper cho khách khi SPX báo chuẩn bị giao (bật bằng công tắc SHIP_TU_GUI); ghi ô Thông tin ngầm ngay khi nhân viên gửi khung đơn trong chat; bỏ dòng Đóng gói, không sửa ghi chú cũ; ô 🚚 Đơn cần xử lý; đọc ngầm mã khách. Tampermonkey tự lên bản mới (mặc định 1 ngày/lần) |
| Chatbot | TDG-duoke (gợi ý trả lời khách trên Duoke, máy Cao) | 1.3.8 | 17/12/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke.user.js) | Tự cập nhật từ GitHub, GitHub lỗi thì lấy từ Sheet bộ não. ⚙ Cấu hình có bảng "Máy đang chạy" (đọc tab DUOKE – MÁY), máy chưa lên bản mới hiện đỏ |
| Chatbot | TDG-duoke chat (bản máy nhân sự) | 1.3.8 | 17/12/2026 | Máy nhân sự | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke-chat.user.js) | Giống bản máy Cao nhưng gọn hơn; tự cập nhật từ GitHub, mỗi máy tự báo bản đang chạy vào tab DUOKE – MÁY |
| Chatbot | SPX doc don (đọc trang quản lý SPX cho bot TDG-pancake) | 1.0.7 | 17/12/2026 | Máy CAO PC | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js) | Đọc danh sách đơn 5–8 phút/lần lúc 7h–12h, 15–20 phút giờ khác; lấy lý do SPX ghi và số tài xế khi đơn chuẩn bị giao. Bấm ô 🚚 góc trái dưới để dán link Apps Script |
| Chatbot | SPX canh (tự đọc SPX trên tab Pancake / Duoke) | 1.1.2 | 17/12/2026 | Máy CAO PC | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js) | Tự đọc đơn SPX bằng tài khoản đang đăng nhập rồi gửi về Apps Script, SPX văng tài khoản thì tự mở tab SPX để tự đăng nhập lại và báo nhóm Cao hệ thống |
| Web SMH | **Giữ đăng nhập sonmochuong.com admin** | 1.0.4 | 24/12/2026 | Chỉ Chrome Quatang (máy CAO PC) | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/web/giu-dang-nhap-smh-admin.user.js) | Gõ cửa 2,5–3,5 phút/lần từ mọi tab đang mở để phiên quản trị không hết hạn; bị văng thì dùng tài khoản Chrome đã lưu để vào lại (xin Chrome tài khoản đã lưu, tự điền, không lưu mật khẩu; Chrome không đưa thì anh bấm 1 lần) rồi quay về đúng trang đang làm. Mất phiên khi tab không soạn thì tự vào lại; kiểm lại 1 và 5 phút sau khi vào; nhật ký từng bước tại máy. Không lưu, không ghi mật khẩu |
| Lark | **SMH Voice (tạo giọng Vbee trên Lark MKT 10)** | 1.0.3 | 20/12/2026 | Máy Cao + Máy Giao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/lark/smh-voice.user.js) | Thay extension SMH Voice 3.2.3. Tự chuyển: máy xử lý (máy ADMIN) → API Vbee → trang Vbee (chỉ máy Cao). Tốc độ 0,75–1,5×. Lần đầu: ⚙ chọn tên máy + dán mã cài đặt SMHV1 (Cao giữ, không gửi nhóm). Tắt extension cũ |
| Đăng bài FB | Smh dang bai fb kenh 1 | 6.37 | 07/11/2026 | Máy Cao + Máy Giao | [kho riêng](https://github.com/phanbacao/smh-dang-bai-fb) | (đang ở kho smh-dang-bai-fb) |

## Công cụ web (mở bằng trình duyệt, không cần cài)

| Công cụ | Link |
|---|---|
| Chèn chữ lên ảnh vòng trầm | https://phanbacao.github.io/tdg-script/chen-chu-anh/ |

Không có mã bí mật nào trong kho này.
