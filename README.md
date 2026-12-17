# TDG script — danh mục

Các script Tampermonkey dùng trong TDG. Tampermonkey trên mỗi máy **tự cập nhật** khi có bản mới tại đây (kiểm tra mỗi 6 tiếng).

**Cài trên máy mới:** cài tiện ích Tampermonkey → bấm link trong cột "Cài" → bấm **Cài đặt**. Riêng 4 script canh đơn: lần đầu phải cài **bản cài tay** Claude gửi (có sẵn link nhóm Lark), vì bản trên đây không chứa link bí mật. TDG-pancake: key Gemini và link Apps Script nhập trong ⚙ của từng máy. TDG-duoke: key Gemini nhập trong ⚙ của từng máy.

Cập nhật lần cuối: 17/12/2026

| Việc | Script | Bản | Ngày | Máy dùng | Cài | Thay đổi gần nhất |
|---|---|---|---|---|---|---|
| Canh đơn | **Canh đơn Shopee 🟠 (1 bản cho 2 shop, mới)** | 1.1 | 17/12/2026 | Máy canh đơn (mọi profile Shopee) | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee.user.js) | Thay 2 bản Shopee SMH/THHX: tự nhận shop theo tài khoản đang đăng nhập; tab Shopee đóng/treo thì chạy ké trên trang TikTok/Duoke/Pancake/Nhanh.vn. Cài xong tắt 2 bản cũ |
| Canh đơn | **Canh đơn TikTok ⚫ (1 bản cho 2 shop, mới)** | 1.1 | 17/12/2026 | Máy canh đơn (mọi profile TikTok) | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js) | Thay 2 bản TikTok SMH/THHX: tự nhận shop theo tài khoản đang đăng nhập; tab TikTok đóng/treo thì chạy ké thận trọng trên trang Shopee/Duoke/Pancake/Nhanh.vn (hỏng nghỉ 30 phút, TikTok bắt xác minh nghỉ 6 giờ). Cài xong tắt 2 bản cũ |
| Canh đơn | Canh đơn SMH 🟠 (Shopee) | 9.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee-SMH.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | Canh đơn SMH ⚫ (TikTok) | 6.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok-SMH.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | Canh đơn THHX 🟠 (Shopee) | 9.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/shopee-THHX.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| Canh đơn | Canh đơn THHX ⚫ (TikTok) | 6.8 | 19/11/2026 | Máy canh đơn | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok-THHX.user.js) | Giờ canh 7h40–21h; 7h40 gửi 1 tin gộp đơn hoả tốc đã xử lý ngoài giờ canh |
| In đơn | Smh in don shopee | 8.9 | 19/11/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/in-don/shopee.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| In đơn | Cao - In don tiktok | 1.7 | 19/11/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/in-don/tiktok.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Note fulfillment | Note fulfillment shopee | 3.8 | 19/11/2026 | Máy Fulfillment | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/note-fulfillment/shopee.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Note fulfillment | Note fulfillment tiktok | 1.7 | 19/11/2026 | Máy Fulfillment | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/note-fulfillment/tiktok.user.js) | Xem ngay ngang hàng mã đơn, chỉ lọc (không tick); viền quanh ô tick; ✕ Note có Hoàn tác 5 giây |
| Chatbot | TDG-pancake (Zalo SMH + THHX trên Pancake) | 1.4.1 | 17/12/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/pancake.user.js) | Tự gửi số shipper cho khách khi SPX báo chuẩn bị giao (bật bằng công tắc SHIP_TU_GUI); ghi ô Thông tin ngầm ngay khi nhân viên gửi khung đơn trong chat; bỏ dòng Đóng gói, không sửa ghi chú cũ; ô 🚚 Đơn cần xử lý; đọc ngầm mã khách. Tampermonkey tự lên bản mới (mặc định 1 ngày/lần) |
| Chatbot | TDG-duoke (gợi ý trả lời khách trên Duoke, máy Cao) | 1.3.8 | 17/12/2026 | Máy Cao | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke.user.js) | Tự cập nhật từ GitHub, GitHub lỗi thì lấy từ Sheet bộ não. ⚙ Cấu hình có bảng "Máy đang chạy" (đọc tab DUOKE – MÁY), máy chưa lên bản mới hiện đỏ |
| Chatbot | TDG-duoke chat (bản máy nhân sự) | 1.3.8 | 17/12/2026 | Máy nhân sự | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/tdg-duoke-chat.user.js) | Giống bản máy Cao nhưng gọn hơn; tự cập nhật từ GitHub, mỗi máy tự báo bản đang chạy vào tab DUOKE – MÁY |
| Chatbot | SPX doc don (đọc trang quản lý SPX cho bot TDG-pancake) | 1.0.6 | 17/12/2026 | Máy CAO PC | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-doc-don.user.js) | Đọc danh sách đơn 5–8 phút/lần lúc 7h–12h, 15–20 phút giờ khác; lấy lý do SPX ghi và số tài xế khi đơn chuẩn bị giao. Bấm ô 🚚 góc trái dưới để dán link Apps Script |
| Chatbot | SPX canh (tự đọc SPX trên tab Pancake / Duoke) | 1.1.2 | 17/12/2026 | Máy CAO PC | [cài](https://raw.githubusercontent.com/phanbacao/tdg-script/main/chatbot/spx-canh.user.js) | Tự đọc đơn SPX bằng tài khoản đang đăng nhập rồi gửi về Apps Script, SPX văng tài khoản thì tự mở tab SPX để tự đăng nhập lại và báo nhóm Cao hệ thống |
| Đăng bài FB | Smh dang bai fb kenh 1 | 6.37 | 07/11/2026 | Máy Cao + Máy Giao | [kho riêng](https://github.com/phanbacao/smh-dang-bai-fb) | (đang ở kho smh-dang-bai-fb) |

## Công cụ web (mở bằng trình duyệt, không cần cài)

| Công cụ | Link |
|---|---|
| Chèn chữ lên ảnh vòng trầm | https://phanbacao.github.io/tdg-script/chen-chu-anh/ |

Không có mã bí mật nào trong kho này.
