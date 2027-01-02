// ==UserScript==
// @name         Canh đơn TikTok ⚫
// @namespace    sonmochuong
// @version      1.3.4
// @description  1 bản cho cả 2 shop TikTok (SMH, THHX), tự nhận shop theo tài khoản đang đăng nhập. Canh đơn hoả tốc + quá hạn → nơi tổng → Lark. Tab TikTok đóng/treo thì chạy ké trên trang mượn (Shopee, Duoke, Pancake, Nhanh.vn…) bằng phiên đăng nhập sẵn của Chrome.
// @match        https://seller-vn.tiktok.com/*
// @match        https://banhang.shopee.vn/*
// @match        https://ai.duoke.com/*
// @match        https://pancake.vn/*
// @match        https://nhanh.vn/*
// @match        https://sellercenter.lazada.vn/*
// @match        https://www.facebook.com/*
// @match        https://mail.google.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_deleteValue
// @grant        GM_openInTab
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @connect      seller-vn.tiktok.com
// @connect      open.larksuite.com
// @connect      hc-ping.com
// @connect      raw.githubusercontent.com
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @run-at       document-idle
// @noframes
// @updateURL    https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js
// @downloadURL  https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js
// ==/UserScript==

/* ============================================================================
   CANH ĐƠN TIKTOK — 1 BẢN CHO CẢ 2 SHOP (Sơn Mộc Hương = SMH, Trầm Hương Hà Xá = THHX)
   Cài 1 lần vào Tampermonkey của mỗi profile, KHÔNG cần sửa gì: script tự biết profile đang đăng
   nhập shop nào. Thay cho 2 bản cũ "Canh đơn SMH ⚫" và "Canh đơn THHX ⚫" (tắt 2 bản cũ sau khi cài).

   ---------------------------------------------------------------------------
   BẢN 1.2.7 (27/12/2026) — CÔNG TẮC TIN QUÁ HẠN / CÒN 15 PHÚT (anh Cao 27/12 10:42–10:44, nơi tổng 1.3.1): máy đọc cai.qh / cai.gap
     trong mọi trả lời của nơi tổng, nhớ ở GM 'cai_noi_tong'. Chưa nhận lần nào: quá hạn TẮT, còn 15 phút BẬT. Tắt thì tin không vào
     nhóm (cả đường gửi thẳng Lark), máy báo im nơi tổng "CÔNG TẮC TẮT: (GẤP) …" để trang tổng vẫn ghi.
     Ngày nghỉ lễ/Tết anh nhập ở trang tổng (cai.nghi, nơi tổng 1.3.2): hạn rơi ngày đó bỏ GẤP/QUÁ HẠN như Chủ nhật.
   BẢN 1.2.7 (26/12/2026) — DẤU ✖ BÁO NHẦM (anh Cao 26/12 19:10 "Dấu này tôi thấy từ lâu rồi ấy, check xem"):
     - Tab phụ không gửi tin nên trước đây chỉ đếm "tin chưa gửi" 1 lần lúc mở -> mở đúng lúc còn tin chờ thì ✖ mãi.
       Nay tab phụ đếm lại mỗi nhịp, và chỉ ghi "tab chính còn N tin chờ gửi" (dấu ⏸), không hiện ✖ thay tab chính.
     - Tên tab: gỡ hết dấu cũ ở đầu (trang nhẹ robots.txt không có tên, Chrome cắt dấu cách cuối nên dấu cũ dồn lại).
     - Gặp khoá gửi của trang khác (thường là trang cũ bị tải lại giữa lúc gửi) thì 20 giây sau thử lại, không chờ cả vòng.
     - Ghi nhật ký mỗi lần tab hiện dấu ✖ và khi hết, kèm lý do (tin chưa gửi / quá N phút chưa kiểm / lỗi / quá hạn lỗi).

   BẢN 1.2.6 (26/12/2026) — TRANG NHẸ NỀN TRẮNG (anh Cao 26/12 18:25 "kiểm tra 2 chrome canh đơn xem bị gì mà màn hình đen thui",
   18:39 "Hãy làm nền trắng"). Chrome bật giao diện tối nên trang robots.txt đen. Nay trang nhẹ: nền trắng, chữ to
   "Đang canh đơn <shop>" (chỉ khi ô trạng thái là đang canh), trạng thái thật, giờ kiểm gần nhất, câu "trang nhẹ,
   không phải lỗi", nút mở trang đơn ở tab mới. Chỉ chữ + CSS; vẽ hỏng thì bỏ qua, không ảnh hưởng vòng canh.
   ---------------------------------------------------------------------------
   BẢN 1.2.5 (26/12/2026) — TAB CANH Ở TRANG NHẸ CHO ĐỠ RAM (anh Cao 26/12 15:30 "4 tab canh đơn đang ăn quá nhiều ram",
   15:42 "Đồng ý" đổi sang trang nhẹ). Đo 15:40 bằng Trình quản lý tác vụ Chrome: tab canh thật 673–964 MB; trang danh sách
   đơn mở mới 436 MB; trang robots.txt cùng tên miền 256 MB. Vòng canh đọc đơn qua API nên không cần trang danh sách.
   - Tab canh tự tải lại lúc tab đang ẨN -> về trang nhẹ (robots.txt#canh-don). Tab đang hiện trước mắt -> trang đơn như cũ.
   - Phương án B: ở trang nhẹ mà đọc hỏng / mất phiên / bị bắt xác minh -> tự lui về trang đơn 60 phút (TRANG_NHE_LUI_PHUT).
   Cách quay lại: TRANG_NHE: false trong CAU_HINH (= như 1.2.4), hoặc lùi số bản trên GitHub.
   ---------------------------------------------------------------------------
   BẢN 1.2.4 (26/12/2026) — BỚT THẺ ĐỎ NHẦM (anh Cao 26/12 15:11: "vì sao nó nhìn rất giống khi chrome smh hoả tốc bị đăng xuất")
   - 13:57 và 14:05 nhóm Cao hệ thống nhận thẻ đỏ "❌ SMH · cần kiểm tra — nạp nhanh: trang www.facebook.com chặn chạy mã
     tải về": canh đơn TikTok chạy ké trên Facebook (bản cài cũ) không chạy được mã tải từ GitHub, trong khi tab canh thật đã lên bản mới.
     Nay trang chặn chạy mã tải về CHỈ ghi nhật ký máy; vừa cất bản mới là đặt sẵn cờ để bản cài cũ trên trang chạy ké không xếp
     tin; chỗ lấy tin cũng bỏ tin kiểu này (chặn cả tin do bản cài cũ xếp). Máy thật chưa lên bản vẫn được báo: tin "GitHub đã
     có bản … hơn 8 tiếng" (thẻ cam) và bảng "Bản script" trên trang nơi tổng.
   - Tin ⚠ (thông tin, máy đã tự chạy tiếp) dùng thẻ VÀNG "⚠ … · lưu ý"; thẻ đỏ ❌ chỉ cho lỗi cần người.
   Cách quay lại: cài lại bản trước, hoặc lùi số bản trên GitHub (máy tự bỏ bản cất).
   BẢN 1.2.3 (26/12/2026) — ĐỠ TỐN RAM (anh Cao: "việc mở quá nhiều tab cũng tốn ram", 26/12 10:55)
   - Đo 26/12 11:44: tab TikTok ở 2 Chrome canh đơn ăn 0,6–1,1 GB vì chỉ tự làm mới trong giờ làm, ngoài giờ
     trang cứ phình. Nay ngoài giờ cũng tự làm mới khi trang đã mở đủ 3 giờ (LAM_MOI_NGOAI_GIO_PHUT) và không
     có ô đang gõ dở. Vẫn qua taiLaiAnToan: mất mạng / sàn không trả lời thì không tải lại; đang chạy vòng
     kiểm thì hoãn; hàng chờ tin đã lưu sẵn nên không mất tin. Chạy ké (trang mượn) không tự tải lại như cũ.
   Cách quay lại: đặt LAM_MOI_NGOAI_GIO_PHUT: 0 trong CAU_HINH (= như 1.2.2), hoặc cài lại bản 1.2.2.

   BẢN 1.2.2 (25/12/2026) — THEO DÕI 72 GIỜ + THÔI TRA ĐƠN TIKTOK ĐÃ GIAO (anh Cao chọn B, 25/12 12:02)
   - Sổ theo dõi đơn đã báo nhóm giữ 72 giờ (trước 48): kiểm 25/12 thấy đơn thật giao thất bại sau 43,2 giờ
     (584211089778640735) và 47,7 giờ (583503691949900909). Sổ đơn đã thấy (daThay, cờ 1 tin/đơn) giữ 4 ngày.
   - Đơn TikTok 102 mà dòng vận chuyển cuối là "Đã giao kiện hàng" -> bỏ khỏi sổ, không tin (TikTok giữ 102 nhiều
     ngày chờ người mua xác nhận; 9 đơn thật 25/12). Không đọc được dòng vận chuyển -> giữ như cũ (phương án B).
     Ông kiểm: nơi tổng 1.2.3 vẫn theo dõi đơn qua Nhanh.vn 72 giờ, có thất bại / hoàn thì báo thay.
   ---------------------------------------------------------------------------
   BẢN 1.2.1 (25/12/2026) — BÁO 1 TIN KHI ĐƠN GIAO THẤT BẠI / HOÀN HÀNG (anh Cao chọn 25/12, câu 2B)
   - Đơn đã báo nhóm, ĐVVC đã lấy hàng: sổ theo dõi GIỮ đơn (trước bỏ ngay) tới khi giao xong hoặc thất bại.
     Thất bại / hoàn (Shopee: huỷ khi ĐVVC đã cầm hàng, hoặc logistics 6 giao thất bại / 8 COD bị từ chối;
     TikTok: 104 do giao thất bại, huỷ khi đang giao) -> 1 tin "GIAO THẤT BẠI 1 đơn hoả tốc …" (thân 3 dòng như
     tin ĐÃ HUỶ), thẻ đỏ "↩️ Giao thất bại · <hàng>". Mỗi đơn tối đa 1 tin (cờ gtb trong daThay, giữ 3 ngày).
   - Đơn đang giao tra thưa hơn (~5 phút 1 lần). Đơn cũ trước bản này không báo bù. Nơi tổng 1.2.2 báo thay
     (mã đơn, " · dự phòng") khi máy không báo.
   ---------------------------------------------------------------------------
   BẢN 1.2 (25/12/2026) — MÁY TỰ BÁO HUỶ SAU KHI XỬ LÝ + BÁO KHÁCH XIN HUỶ
   Vì sao: đơn đã báo nhóm mà kho xử lý xong (rời "chờ vận chuyển") thì máy xoá hồ sơ, không theo dõi nữa.
     Khách/sàn huỷ sau đó máy KHÔNG báo, chỉ nơi tổng báo thay (khác mẫu, ghi tên hàng Nhanh.vn) — vd đơn
     587899426440251329 (THHX): báo 14:26, xử lý 15:03, khách huỷ 15:57; 587129410557871284 (SMH): sàn huỷ sau xử lý.
     Khách XIN huỷ thì không có tin nào.
   Làm gì:
   - SỔ THEO DÕI (state.theoDoi, lưu cùng state + 1 bản sao riêng): đơn đã có tin trong nhóm (tin đơn, tin
     "ĐÃ XỬ LÝ trong vòng N phút", tin gộp đầu ngày) mà rời "chờ vận chuyển" vì đã xử lý -> vào sổ, giữ tối đa
     48 giờ hoặc tới khi đang giao / giao xong. Mỗi vòng:
       · đơn còn trong tab Cần gửi (đã xử lý, chờ lấy hàng) đọc thẳng từ danh sách vừa hỏi (không tốn lượt gọi);
       · đơn không còn trong tab đó -> gọi 1 lần danh sách hoả tốc TẤT CẢ (delivery_option 5, 50 đơn, sort_info '6')
         rồi tìm đơn trong sổ:
         104 + reverse_module.canceled_during_status 'RTS' (hoặc trước khi giao) -> 1 tin "ĐÃ HUỶ SAU KHI XỬ LÝ 1 đơn
           hoả tốc …" (thân 3 dòng như tin ĐÃ HUỶ), thẻ xám "❌ Đã huỷ sau khi xử lý · <hàng>";
         104 mà lý do giao thất bại / huỷ khi đang giao -> bỏ khỏi sổ, KHÔNG báo (luật 4);
         102 (đang giao) / 103 (xong) -> bỏ khỏi sổ, im lặng; không thấy trong 50 đơn -> giữ tới 48 giờ.
       · gọi danh sách tất cả lỗi -> phương án B: danh sách tab Đã huỷ (layDonHoaTocDaHuy); vẫn lỗi -> giữ, vòng sau tra lại.
   - KHÁCH XIN HUỶ (luật 3): đơn đã báo (còn chờ vận chuyển hoặc trong sổ) mà có reverse_module (yêu cầu huỷ) trong
     khi main_order_status chưa 104 -> 1 tin "KHÁCH XIN HUỶ 1 đơn hoả tốc …", thẻ cam "⚠️ Khách xin huỷ · <hàng>",
     dòng "Khách xin huỷ lúc HH:MM — kiểm tra trước khi giao". Mỗi đơn 1 lần.
     CHƯA KIỂM TRÊN ĐƠN THẬT: chưa bắt được đơn TikTok nào đang xin huỷ (90 ngày không tra được giờ xin huỷ), cách
     nhận này dựa vào cấu trúc reverse_module của đơn ĐÃ huỷ. Cần xem nhật ký khi có đơn xin huỷ đầu tiên.
   - Đơn rời danh sách chờ mà có trong tab Đã huỷ: canceled_during_status 'RTS' -> "ĐÃ HUỶ SAU KHI XỬ LÝ", còn lại
     "ĐÃ HUỶ" như cũ. Tra huỷ lỗi 3 vòng mà đơn đã báo nhóm -> vào sổ (trước bỏ luôn, có thể mất tin huỷ).
   - Chống trùng: mỗi đơn tối đa 1 tin huỷ + 1 tin xin huỷ (cờ trong sổ daThay, mọi đường cùng xét). Đơn quay lại
     danh sách chờ mà nhóm chưa từng thấy -> huỷ chỉ báo im nơi tổng (luật 1; trước có thể báo "ĐÃ HUỶ" — mục E14).
   - Tự kiểm (luật 6): mỗi lần lưu state, đơn daThay ghi "đang theo dõi" mà mất khỏi sổ -> thêm lại; bản sao sổ
     (khoá …_theodoi) khôi phục khi state bị ghi đè. Mỗi vòng xét lại TOÀN BỘ sổ (1 lần gọi phủ hết), nên máy bật lại
     sau đêm thì vòng đầu báo ngay đơn đã báo mà huỷ trong đêm (luật 2).
   - Tin nhóm Hoả tốc gửi THẲNG Lark (nơi tổng không trả lời / bận) -> báo im nơi tổng cùng nội dung (thử 3 lần,
     cách 2 phút) để nơi tổng đánh dấu mã, Nhanh.vn / đối soát không báo thay trùng (mục E4).
   Không thêm @grant/@connect (bản nạp nhanh từ GitHub lên được ngay, không phải bấm cài tay).
   Quay lại: bản 1.1.9 ở commit 591cb54 (canh-don/tiktok.user.js) — dán lại vào Tampermonkey. State 1.2 chỉ thêm
     trường mới (theoDoi, lanTheoDoi, cờ trong daThay); bản 1.1.9 đọc được, không cần xoá gì.

   ---------------------------------------------------------------------------
   BẢN 1.1.5 (17/12/2026) — NẠP NHANH BẢN MỚI TỪ GITHUB, MÁY KHÔNG PHẢI BẤM GÌ
   - Trước: Tampermonkey tự cập nhật rất chậm, nhiều giờ sau khi gộp bản mới máy vẫn chạy bản cũ.
   - Nay: script tự hỏi GitHub 10 phút 1 lần (1 tab/máy, file không đổi thì không tải lại), thấy bản mới
     hợp lệ thì cất vào kho Tampermonkey; mở/tải lại trang là chạy bản mới ngay. Tab canh tự tải lại lúc
     rảnh để lên bản (trang mượn chờ lần mở trang sau). Nơi tổng thấy đúng số bản đang chạy.
   - Phương án B: bản tải về lỗi khi chạy -> tự quay về bản cài sẵn + báo nhóm Cao hệ thống; trang chặn
     chạy mã tải về -> chờ Tampermonkey tự cập nhật như cũ (@updateURL vẫn giữ). Bản mới đổi quyền
     (@grant/@connect) thì chỉ lên qua Tampermonkey. Chi tiết: khối "NẠP NHANH" đầu mã.
   - Kiểm bản mới (cảnh báo 8 tiếng) đọc kết quả của bộ nạp, không tự hỏi GitHub riêng nữa.

   ---------------------------------------------------------------------------
   BẢN 1.1.4 (17/12/2026) — TỔNG KIỂM TRA, SỬA LỖI
   - Máy Main (máy Cao) chạy ké trên trang mượn: menu Tampermonkey có "Mở ghép máy mới (15 phút)"
     và "Đặt mã dự phòng (máy Cao)" ngay khi mở trang (trước chỉ có trên tab TikTok).
   - Chạy ké: phần quá hạn hỏi TikTok hỏng thì cũng nghỉ 30 phút (bắt xác minh: 6 giờ) và nhả khoá
     như phần hoả tốc (trước cứ 2 phút hỏi lại 3 lần, dễ làm TikTok siết). Trang mượn không đăng ký
     lại nơi tổng mỗi lần mở trang khi máy đã nối sẵn.
   - Đơn rời danh sách chờ mà lượt tra "đã huỷ" bị lỗi: giữ lại tra tiếp tối đa 3 vòng (trước bỏ luôn,
     sót tin "ĐÃ HUỶ" / "ĐÃ XỬ LÝ"). Danh sách chờ quá 50 đơn (TikTok chỉ trả 1 trang) thì không coi
     đơn ngoài trang là đã xử lý (tránh báo "ĐÃ XỬ LÝ" sai).
   - Khách thanh toán trễ: cửa sổ nhận biết nới theo nhịp hỏi thật (4–6 phút), trước chỉ 5 phút nên
     hay hụt -> tin GẤP/QUÁ HẠN tính hạn từ giờ đặt, báo sớm sai.
   - Trang đăng nhập: đang có người/script giữ đăng nhập gõ dở thì KHÔNG tự tải lại; đăng nhập xong mà
     trang chuyển đi không tải lại thì tự về trang đơn, không còn báo "đăng xuất" nhầm.
   - Hẹn giờ đẩy hàng chờ Lark không còn chồng nhiều nhịp; chờ nơi tổng trả lời tới 25 giây trước khi
     gửi thẳng Lark (giảm tin trùng khi nơi tổng chậm). Máy đặt sai múi giờ (không phải giờ Việt
     Nam) thì báo nhóm Hệ thống 1 lần/ngày.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 1.1 (17/12/2026)
   - GỘP 2 SHOP: script đọc tài khoản TikTok đang đăng nhập là shop nào (mã người bán / tên shop) rồi tự
     chạy đúng shop đó. Phương án B: không nhận ra được thì hiện ô chọn SMH / THHX (chọn 1 lần, nhớ
     luôn); đổi tay: menu Tampermonkey → "Đổi shop của profile này".
   - Nhắc size 108 hạt 8li chỉ chạy cho shop SMH (như bản cũ).
   - CHẠY KÉ: tab TikTok đóng hoặc treo quá 3 phút thì script chạy ngầm trên trang mượn đang mở
     (Shopee, Duoke, Pancake, Nhanh.vn, Lazada, Facebook, Gmail) và đọc đơn TikTok bằng phiên đăng
     nhập sẵn của Chrome; không hiện gì, không tải lại trang mượn. Tab TikTok mở lại là tự giành lại.
     Lưu ý: TikTok kiểm tra kỹ hơn Shopee (lượt hỏi từ trang mượn không có mã ký của trang TikTok),
     nên chạy ké TikTok rất thận trọng: hỏng 1 lần nghỉ 30 phút; TikTok bắt xác minh thì nghỉ hẳn
     6 giờ để không làm tài khoản bị siết. Chỉ ghi nhật ký (không nhắn nhóm). Lưới an toàn cuối
     vẫn là nơi tổng: báo khi shop không còn máy nào canh, và tự đọc đơn TikTok qua Nhanh.vn.
   - Bản cũ còn bật trên cùng profile thì bản mới tự nhường (đứng chờ), tránh báo trùng.
   - Dữ liệu (đơn đã báo, hàng chờ, nhật ký) chuyển sang kho chung của Tampermonkey, tự chép từ bản cũ.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 6.5 (13/11/2026)
   - NHẮC SIZE 108 HẠT 8LI: đơn có món "108 … 8li" -> tự gửi 1 tin nhắc khách kiểm tra cổ tay qua khung
     chat của sàn (script thao tác như người gõ, trong 1 tab nền tự mở rồi tự đóng). Mỗi đơn 1 lần, tối đa
     20 tin/ngày, chạy cả ban đêm. Hỏng 2 lần -> báo nhóm Cao hệ thống kèm câu mẫu để nhắn tay.
   - Nút ✏ Tin nhắc dưới ô trạng thái: sửa câu tin (giữ khi cài bản mới), xem số tin đã gửi; mở trang chi
     tiết 1 đơn rồi bấm "🧪 Gửi thử" để gửi thật câu này cho khách đơn đó.

   MỚI Ở BẢN 6.4.4 (07/11/2026)
   - Tin ✅ / ❌ hoả tốc ghi đủ: "✅ Đã xử lý trong 2 phút · <hàng>" / "<mã> · SPX Instant · hoả tốc · THHX 🟠";
     "❌ Đã huỷ · <hàng>" / "<mã> · <ĐVVC> · hoả tốc · <shop>".
   - Đọc dữ liệu sàn hỏng: tự tải lại trang 2 lần (trước 1 lần), vẫn hỏng mới báo nhóm Hệ thống.
   - Hết lỗi: bỏ các tin lỗi còn kẹt chưa gửi (mất mạng / đăng xuất), chỉ gửi 1 tin "✅ đã canh lại · gián
     đoạn N phút (mất mạng / đăng xuất)"; không gửi trùng tin đã canh lại.
   - Nút 🔄 Tải lại trang: mất mạng thì bấm lần 2 trong 10 giây là tải lại luôn.

   MỚI Ở BẢN 6.4.3 (04/11/2026)
   - Mốc 11:30 "chưa quét": liệt kê TOÀN BỘ đơn đang chờ lấy hàng (để khớp số hộp, shipper bắn 1 lượt),
     mỗi hãng 1 tin, chia nhóm mỗi nhóm 1 dòng:
       Hạn 12h (7): mã, …  ·  Tồn từ hôm qua (1): mã  ·  Hạn trong ngày (8): mã, …
     Không có đơn quá hạn vẫn gửi, kèm dòng "Không có đơn quá hạn". Đơn "Hạn trong ngày" chưa tính
     là đã báo -> 20:00 còn chưa quét vẫn báo. Mỗi nhóm ghi tối đa 20 mã.

   MỚI Ở BẢN 6.4.2 (27/10/2026)
   - Mốc 11:30 "chưa quét": tính chung cả đơn 0:00–8:00 sáng (in lúc 8h cùng đơn tối qua); các mã
     này ghi sau cùng, kèm "(hạn trong ngày)". Mốc 10:00 "chưa xử lý" giữ như cũ.
   - Tin 🚚 gọn: "🚚 BEST có 7 đơn chưa quét THHX ⚫" / mã (tối đa 20 mã); BEST Express ghi "BEST" (hãng khác giữ nguyên), bỏ chữ
     hạn trên tiêu đề. CẦN bot nhóm Quá hạn có từ khoá "quét".

   MỚI Ở BẢN 6.4.1 (23/10/2026)
   - Quá hạn buổi chiều "🚚 ĐVVC chưa quét": chỉ báo 1 lần lúc 20:00 (bỏ 19:30 và 20:30),
     hạn quét cũng dời thành 20:00.

   MỚI Ở BẢN 6.4 (23/10/2026)
   - Lượt hỏi danh sách đơn đi qua ĐƯỜNG CỦA TRANG: code TikTok tự gắn mã ký tên mới như lượt hỏi của
     chính trang -> TikTok khó phân biệt script, ít bị chặn hơn. Máy nào không dùng được thì tự quay về
     đường cũ (nhật ký ghi "gọi sàn: …").
   - Thấy hộp xác minh trên trang: tự F5 thêm 3 lần, cách 1 phút; hộp vẫn còn mới báo "cần xác minh".
   - Bị chặn: báo ở phút thứ 5, nhắc sau 10 phút, 15 phút, 20 phút (tối đa 3 lần nhắc) rồi thôi;
     vẫn tự thử lại 5 phút/lần, hết chặn báo "✅ đã canh lại".
   - Hàng nút dưới ô: 🔄 Tải lại trang (to) + 📋 Xem nhật ký + ⬇ Tải nhật ký (file 7 ngày, đầu file có tóm tắt từng ngày).
   - Tin thử khi cài bản mới: chỉ 1 tin vào nhóm Cao hệ thống ("🧪 bản 6.4 · Hệ thống OK").

   MỚI Ở BẢN 6.3 (23/10/2026)
   - NHẬT KÝ 7 NGÀY: bấm CHUỘT PHẢI vào ô trạng thái -> hiện 50 dòng mới nhất + nút tải file .txt
     (7 ngày). Ghi: lỗi, mã lỗi, tự tải lại, tin Lark đã gửi / bị từ chối, mốc quá hạn, đổi trạng
     thái ô; các vòng kiểm ổn thì mỗi giờ gộp 1 dòng tóm tắt.
   - TikTok trả mã 10000 (từ chối): tự F5 2 lần (ngay, sau 1 phút), rồi TỰ XEM TRANG để gọi đúng bệnh:
       có hộp xác minh            -> "cần xác minh" (bấm xác minh trên trang)
       chính trang cũng bị từ chối -> "TikTok chặn tải đơn" trên máy này
       trang vẫn tải đơn được      -> "TikTok chặn script"
     Báo nhóm Hệ thống sau 5 phút, nhắc lại sau 10 phút, rồi 15 phút/lần; cứ 5 phút thử lại 1 lần.
   - Đọc thông số trang mới nhất liên tục (trước đây trình duyệt ngừng ghi sau 250 lượt tải,
     script phải dùng thông số cũ).

   MỚI Ở BẢN 6.2 (22/10/2026)
   - Bị đăng xuất / mất phiên: báo nhóm Hệ thống NGAY sau vòng đầu (script không tự sửa được).
   - Thêm mốc 20:30 nhắc lại đơn ĐVVC chưa quét đã báo ở 19:30 ("🚚 GHN vẫn còn 2 đơn chưa quét").
   - Tin chưa in (Shopee): "🖨 Mục "Tạo phiếu" có 1 đơn SMH 🟠 chưa in" / mã — quá 15 phút là báo,
     bot nhóm Quá hạn đã thêm từ khoá "in".
   - Dán xong gửi lại tin 🧪 thử kết nối.

   MỚI Ở BẢN 6.1 (22/10/2026)
   - Ô trạng thái to 1,5 lần, luôn 2 dòng: dòng 2 "kiểm cách đây N giây" nhảy từng giây
     + mốc quá hạn kế + số chưa in. Ký hiệu ✔ ổn · 🔥 có đơn · ⚠ đang sửa · ✖ lỗi · ⏸ nghỉ
     (bỏ chấm tròn vì lẫn với 🟠/⚫ của sàn); tên tab dùng cùng bộ ký hiệu.
   - TikTok hỏi sàn 4–6 phút/lần (trước 2–3), tối thiểu 220 giây giữa 2 lần. Gặp hộp xác
     minh: tự F5 4 lần (ngay, 30 giây, 1 phút, 2 phút), vẫn kẹt mới báo nhóm; các lần F5
     này không tính vào giới hạn 3 lần tự tải lại/giờ.
   - Lâu không có đơn: 14 ngày mới nhắc, nhắc lại 14 ngày/lần (trước 5 ngày, 24 giờ/lần).
   - Tin Lark: GẤP đổi 🚨, tên shop ghi "SMH 🟠"; "✅ … đã xử lý trong N phút" ghi đúng số
     phút từ lúc phát sinh. Nhóm Quá hạn đổi từ khoá bot thành "hạn", bỏ chữ "Quá hạn":
       ⏰ SMH 🟠 · 3 đơn chưa xử lý · hạn 12h / mã, mã, mã
       🚚 GHN có 3 đơn chưa quét · hạn 12h · SMH 🟠 / mã, mã (mỗi hãng 1 tin, SPX gửi cuối)
       🖨 GHN có 1 đơn chưa in · hạn in 15 phút · SMH 🟠 / mã (chỉ Shopee)
   - Mốc chiều 19:00 đổi thành 19:30. Chủ nhật im lặng cả phần chưa in.

   MỚI Ở BẢN 6.0 — GỘP SCRIPT "CẢNH BÁO ĐƠN QUÁ HẠN" VÀO ĐÂY (21/10/2026)
   - Tên script đổi thành "Canh đơn SMH ⚫". Phải TẮT/XOÁ 2 script cũ của shop này:
     "Cảnh báo đơn hoả tốc … SMH → Lark" và "Cảnh báo đơn quá hạn … SMH → Lark".
   - Phần quá hạn: 4 mốc 10h00/11h30/18h30/19h00, mỗi đơn báo 1 lần, chủ nhật im lặng,
     bỏ đơn "Đang Điều Phối ĐVVC".
     Tin về nhóm Lark "Quá hạn" (từ khoá bot: Quá hạn). Giữ khoá bộ nhớ cũ nên không báo lại.
   - Tin Lark rút gọn, nhìn biểu tượng là biết: 🔥 đơn hoả tốc · ⛔ quá hạn hoả tốc · ❌ đã huỷ
     · ✅ đã xử lý/đã canh lại · ⏰ chưa xử lý · 🚚 ĐVVC chưa lấy · 🖨 chưa in · ❌ lỗi hệ thống.
     Tên shop ghi ngắn "SMH 🟠" (Shopee) / "SMH ⚫" (TikTok). Thẻ GẤP giữ nguyên.
   - Ô trạng thái nhỏ bằng nửa, bấm giữ kéo được (tải lại trang về giữa trên):
     🟢 SMH 🟠 · đang canh / 🔥 2 đơn · SMH 🟠 / 🔴 đăng xuất · SMH 🟠 / 🟡 khi đang tự sửa.
   - Bỏ báo cáo cuối ngày. Lark từ chối tin 3 lần -> báo nhóm Hệ thống (1 lần/ngày).
   - Sau khi cài: gửi 1 tin thử vào nhóm Quá hạn và 1 tin nghiệm thu vào nhóm Hệ thống
     (KHÔNG gửi gì vào nhóm Hoả tốc).
   MỚI Ở BẢN 5.3 (phương án B)
   1. Ô trạng thái mới: giữa phía trên, tự phóng theo bề rộng cửa sổ (thu
      trang 33% vẫn đọc được), chớp theo nhịp của chính script (đứng yên =
      script đã đứng), 5 màu: xanh canh / cam có đơn / đỏ lỗi / vàng đang tự
      sửa / xám ngoài giờ. Tên tab có 🟢🔴🟡🔥⚪ ở đầu.
   2. Mỗi lượt chỉ hỏi TikTok 1 lần thay vì 2 (gộp chờ vận chuyển + đã xử lý).
   3. Báo nhóm Hệ thống NGAY khi script đã tự tải lại mà vẫn hỏng (xác minh
      thật, không đọc được dữ liệu) hoặc bị đăng xuất — không chờ 15 phút.
      Bị bắt xác minh vẫn nghỉ 5 phút/lần như cũ.
   4. Sau 21h gửi 1 tin thống kê trong ngày: số lượt OK, lỗi, tự tải lại, cần
      xác minh, đăng xuất, số đơn — để biết tab nào hay bệnh.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 5.2
   1. Đơn hoả tốc báo sau 1 PHÚT kể từ khi phát sinh (trước là treo 5 phút).
      TikTok vẫn hỏi 2–3 phút/lần nên thực tế tin tới sau khoảng 1–3 phút.
   2. Đơn được xử lý xong ngay trong lúc treo -> thay tin báo đơn bằng 1 tin:
        ĐÃ XỬ LÝ trong vòng 1 phút (1 đơn hoả tốc SMH TikTok: 108 CHUẨN RÂU ĐỎ 7li SMH x1 | 586423828017547130 (BeDelivery))
      Kể cả đơn xử lý nhanh tới mức script chưa kịp thấy (đọc thêm danh sách
      "Cần gửi" mỗi lần kiểm tra). Khách huỷ trong lúc treo vẫn im lặng.
   3. Đơn từng rời danh sách chờ rồi quay lại thì không báo lại như đơn mới.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 5.1
   1. Tin báo đơn có thêm đơn vị vận chuyển, 2 dòng:
        1 đơn hoả tốc SMH TikTok: TRÒN ĐƠN CHUẨN TUỔI TÝ 14li SMH x4
        20:37 - 21/09/2026 - 586185849970656439 (BeDelivery)
      Tin "ĐÃ HUỶ" giữ nguyên mẫu đã chốt.
   2. BỎ tin tóm tắt cuối ngày: tự tải lại mà chạy lại được thì im lặng hẳn.
      Chỉ báo khi tự sửa KHÔNG được (3 lần/giờ vẫn hỏng).
   3. Mỗi lần đọc tối đa 50 đơn hoả tốc chờ xử lý (trước là 20).

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 5.0 — LỚP TỰ KIỂM & TỰ PHỤC HỒI (chạy thử bằng mô phỏng trước khi giao)
   1. SỬA LỖI GỐC "trang vẫn hiện bình thường mà script không chạy, phải F5":
      một lần gọi sàn bị treo (không bao giờ trả lời) làm vòng kiểm tra đứng
      mãi -> ngừng điểm danh (Healthchecks báo NGỪNG), NGỪNG CANH ĐƠN, và chặn
      luôn việc làm mới trang định kỳ. Nay mọi lần gọi sàn có hạn chót 25 giây.
   2. Lớp tự kiểm chạy riêng, mỗi phút soát 1 lượt; thấy script đứng / không
      điểm danh được thì TỰ tải lại trang trước khi Healthchecks kịp báo.
      Tối đa 3 lần/giờ; quá thì báo nhóm Hệ thống. Không bao giờ tự tải lại
      lúc máy mất mạng (tránh ra trang lỗi, script chết hẳn).
   3. Gửi Lark: có hạn chót riêng (không còn kẹt mãi), tin bị Lark từ chối
      không còn chặn các tin đơn phía sau.
   4. Chỉ MỘT tab canh cho mỗi shop — lỡ mở thêm tab (vd. chi tiết đơn) cũng
      không hỏi TikTok gấp đôi (dễ bị bắt xác minh), không báo trùng.
   5. Hết giờ canh gửi 1 tin tóm tắt các lần tự sửa trong ngày (chỉ khi có).

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 4.11 — sửa báo động giả "cần xác minh": nhiều lần TikTok trả mã
   này KHÔNG kèm ô captcha thật (mở trang lên không thấy gì), chỉ cần F5 là
   canh lại được ngay. Nay script TỰ tải lại trang 1 lần trước khi báo vào
   nhóm — nếu tải lại xong lại canh được bình thường thì im lặng, không báo
   gì cả (giống hệt như tự tay bấm F5). Nếu tải lại rồi vẫn lỗi mới chắc là
   captcha thật và báo vào nhóm như cũ.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 4.10 — tối ưu cách xác minh đơn huỷ ở bản 4.9: thay vì tra riêng
   từng đơn theo mã (tốn nhiều lượt gọi nếu nhiều đơn cùng biến mất 1 lúc),
   nay gom lại và tra 1 LẦN DUY NHẤT mỗi vòng bằng đúng bộ lọc (tab Đã huỷ +
   Hoả tốc) mà trang TikTok vẫn dùng — vừa ít lượt gọi API hơn, vừa giống
   thao tác người dùng bình thường hơn.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 4.9 — đơn ĐÃ báo vào nhóm mà sau đó biến mất khỏi danh sách chờ
   (do khách huỷ) nay tra lại đúng đơn đó bằng chính API danh sách đơn (lọc
   theo mã đơn), rồi báo thêm 1 tin "ĐÃ HUỶ ..." nhắc lại nguyên văn tin cũ —
   nhân sự khỏi phải mở máy tính kiểm tra tay. Đơn CHƯA kịp báo mà đã huỷ
   trong lúc treo 5 phút vẫn im lặng như cũ, không có tin nào cả.

   ---------------------------------------------------------------------------
   MỚI Ở BẢN 4.1 — gọn lại: bỏ nhật ký lỗi không ai đọc được, bỏ nhánh chết,
   gộp hai danh sách theo dõi đơn làm một, thêm @Tất cả vào tin GẤP còn hạn.

   TỪ BẢN 4.0
   ---------------------------------------------------------------------------
   1. TIN BÁO ĐƠN ĐỔI SANG 3 DÒNG, MỖI ĐƠN MỘT TIN RIÊNG
        1 đơn hoả tốc SMH TikTok
        108 TRẦM CHUẨN 6li SMH x1
        17:25 - 17/09/2026 - 586116802144995125
   2. ĐIỂM DANH VỚI HEALTHCHECKS mỗi vòng, để khi máy tắt / Chrome chết /
      đứt mạng thì Healthchecks bắn tin vào nhóm thay cho script.
   3. SỬA LỖI: mất phiên đăng nhập trước đây không đặt cờ báo lỗi nên đăng nhập
      lại xong KHÔNG có tin "đã canh lại bình thường". Nay có.
   4. CẢNH BÁO IM LẶNG 5 NGÀY và CẢNH BÁO LỆCH ĐỒNG HỒ quá 10 phút.
   5. GIẢM DẤU VẾT TỰ ĐỘNG — quan trọng riêng với TikTok:
      - Nhịp quét giãn còn khoảng 2 phút/lần (trước là 1 phút).
      - Gửi kèm ĐÚNG bộ tham số mà chính trang TikTok dùng khi gọi API này
        (aid, locale, oec_seller_id, seller_id). Bản cũ gọi trỏng không tham số
        nào — một request như vậy rất dễ bị lọc ra là máy tự động.
   6. Khung giờ canh 7h45–21h.
   7. Mọi tin KHÔNG phải báo đơn đều mở đầu bằng "(Thông báo hệ thống)".
      Riêng tin GẤP giữ nguyên vì là tin về đơn, không phải tin máy móc.

   GIỮ TỪ BẢN TRƯỚC: lọc quà tặng bằng cờ is_gift trong fulfill_line_module;
   mã 10000 = TikTok bắt xác minh captcha, KHÔNG phải mất phiên đăng nhập.
   ============================================================================ */

(function () {
  'use strict';

  const PHIEN_BAN = '1.3.4'; // 1.3.4 (2/1/2027): phần QUÁ HẠN gửi danh sách đơn của mốc (kể cả 0 đơn) về nơi tổng 1.3.8 để gom 1 tin chung 4 shop chia theo đơn vị vận chuyển (anh Cao: "bot quá hạn cần báo chung theo đơn vị vận chuyển", "dvvc đầu tiên"); nơi tổng lỗi thì tự gửi tin riêng shop cùng mẫu. // 1.3.3 (1/1/2027): ngày nghỉ nhập ở trang nơi tổng tính như chủ nhật cho cả phần QUÁ HẠN (im cả ngày, hạn dời sang ngày làm việc kế, nhắc chưa in) — trước chỉ phần hoả tốc. // 1.3.2 (1/1/2027): máy không phải Main không gửi thẳng tin hệ thống vào nhóm khi nơi tổng lỗi (anh Cao: chỉ 2 Chrome canh đơn chính báo nhóm, còn lại chỉ báo nơi tổng; nơi tổng 1.3.7). // 1.3.1 (29/12): mẫu tin Lark mới anh Cao chốt (thẻ ngắn, dòng phụ chữ to, [shop] SMH⚫/THHX⚫); canh + báo đơn từ 7h30; 7h00–7h30 đọc thử sàn để nơi tổng báo lỗi sớm; ngoài giờ gửi tín hiệu để nơi tổng biết CAO PC mất mạng cả đêm. // 1.3 (29/12): tên tab ghép một nơi với Note fulfillment (cùng trang không còn dài dần); nút Lưu bảng tên máy ép màu đọc được. // 1.2.9 (29/12): NHỊP DÀY — có đơn hoả tốc cần theo dõi (chưa giao shipper) thì đọc 10 giây/lần, sổ theo dõi tra 10 giây; vòng lỗi thì tự lùi 60 giây trong 30 phút, lỗi tiếp thì về nhịp thường tới hết ngày + báo nhóm hệ thống. // 1.2.8 (28/12): tab đứng sẵn ở trang nhẹ tải lại bằng location.reload() (trước gán lại cùng địa chỉ #canh-don nên trang không tải lại, khoá kẹt, bản mới không vào); 60 giây chưa tải lại thì mở khoá + thử lại. // 1.2.7 (26–27/12): nhận công tắc nơi tổng 1.3.1 (tin ĐÃ QUÁ HẠN mặc định tắt, tin còn 15 phút mặc định bật; tắt thì không gửi nhóm kể cả gửi thẳng, chỉ báo im nơi tổng); sửa dấu ✖ báo nhầm: tab phụ đếm lại tin chờ gửi và không hiện ✖ thay tab chính; tên tab gỡ hết dấu cũ (trang nhẹ không có tên); gặp khoá gửi của trang cũ thì hẹn thử lại sau 20 giây thay vì chờ cả vòng; ghi nhật ký mỗi lần tab hiện / hết dấu ✖ kèm lý do. // 1.2.6 (26/12): trang nhẹ nền trắng, chữ to tên shop + trạng thái thật + nút mở trang đơn ở tab mới (Chrome giao diện tối làm trang nhẹ đen, nhìn như hỏng). // 1.2.5 (26/12): tab canh ẩn đứng ở trang nhẹ cùng tên miền (robots.txt) thay trang danh sách đơn cho đỡ RAM; đọc hỏng / xác minh / mất phiên thì tự lui về trang đơn 60 phút; tab đang hiện trước mắt vẫn ở trang đơn. // 1.2.4 (26/12): trang chạy ké chặn chạy mã tải về (CSP) chỉ ghi nhật ký, không báo nhóm; tin ⚠ thông tin dùng thẻ vàng, thẻ đỏ chỉ cho lỗi cần người. // 1.2.3 (26/12): ngoài giờ cũng tự làm mới tab khi trang đã mở đủ 3 giờ (đỡ RAM). // 1.2.2 (25/12): sổ theo dõi giữ 72 giờ (trước 48) ; TikTok: dòng vận chuyển "Đã giao kiện hàng" thì thôi tra. // 1.2.1 (25/12): báo 1 tin khi đơn giao thất bại / hoàn hàng. // 1.2 (25/12): sổ theo dõi đơn đã báo nhóm sau khi xử lý -> máy tự báo "ĐÃ HUỶ SAU KHI XỬ LÝ" + "KHÁCH XIN HUỶ"; chống trùng tin huỷ; báo im nơi tổng tin gửi thẳng Lark (xem BẢN 1.2 đầu file). 1.1.9 (tổng kiểm tra 24/12): nơi tổng không trả lời lần đầu thì giữ tin hỏi lại (trước gửi thẳng ngay dễ trùng); khoá gửi dùng chung nhiều tab; hàng chờ đầy bỏ tin hệ thống trước; nhật ký ghi đường gửi (nơi tổng / gửi thẳng), lần thử, thời gian, vòng kiểm lâu, tên máy; ngoại lệ lặp lại báo nơi tổng + nhóm Hệ thống; không chép đoạn chat khách vào nhật ký. 1.1.8: nơi tổng không trả lời liền 10 phút trong giờ canh -> máy Main báo thẳng nhóm hệ thống (trước chỉ báo khi nơi tổng còn trả lời mà ngừng kiểm). 1.1.7: báo nơi tổng (im lặng, không gửi nhóm) khi đơn ĐÃ báo được xử lý xong và khi khách huỷ lúc đơn còn treo -> nơi tổng hết nhãn "quá giờ hạn" sai, Nhanh.vn không báo thay đơn đã huỷ. 1.1.6: tín hiệu gửi kèm tên trang đang chạy (nơi tổng 1.1.3 ghi rõ chạy ké trên trang nào). 1.1.5: nạp nhanh bản mới từ GitHub (xem khối NẠP NHANH). 1.1.4: tổng kiểm tra (menu máy Main khi chạy ké, chạy ké quá hạn biết nghỉ, tra huỷ có dự phòng…). 1.1.3: menu mở trang nơi tổng + Apps Script nơi tổng. 1.1.2: mã dự phòng cố định (máy Main đặt qua menu "Đặt mã dự phòng")

  /* ==========================================================================
     BẢN 1.1.5 — NẠP NHANH BẢN MỚI TỪ GITHUB (máy không phải bấm gì)
     Vì sao: Tampermonkey tự cập nhật rất chậm (có máy trễ nhiều giờ sau khi GitHub có bản mới).
     Cách chạy:
     - Bản Tampermonkey đang cài ("bản cài") làm BỘ NẠP. Cứ 10 phút, 1 tab trên máy hỏi GitHub (file không
       đổi thì GitHub chỉ trả "không đổi", không tải lại cả file). Thấy bản MỚI HƠN bản cài, đúng tên script,
       đủ đuôi file, số bản khớp, dịch thử không lỗi cú pháp, không đổi quyền (@grant/@connect/@require)
       thì cất vào kho Tampermonkey (1 bản duy nhất, ~200 KB).
     - Mở / tải lại trang: có bản cất mới hơn bản cài thì CHẠY BẢN CẤT ngay trong script (vẫn dùng được
       GM_*), bỏ phần còn lại của bản cài. Bản cất báo nơi tổng đúng số bản của nó.
     - Tab canh tự tải lại (lúc rảnh, mỗi bản tối đa 3 lần, cách nhau 10 phút) để lên bản cất.
       Trang mượn (Facebook, Gmail, Duoke…) KHÔNG tự tải lại: lần mở trang sau mới lên bản.
     PHƯƠNG ÁN B:
     - Bản cất lỗi ngay lúc chạy -> ghi "hỏng" (trang đó không chạy lại bản này; hỏng ở 2 trang thì bỏ hẳn),
       chạy tiếp bản cài, báo nhóm Cao hệ thống 1 lần.
     - Trang chặn chạy mã tải về (CSP) -> chạy bản cài như cũ, chờ Tampermonkey tự cập nhật (@updateURL).
     - Bộ nạp luôn là bản cài, không phải bản cất: bản mới có lỗi ngầm thì bản sửa sau vẫn về máy được.
     - GitHub lùi bản (revert về số bản cũ) -> 10 phút sau bỏ bản cất, chạy lại bản cài.
     - Bản cài bằng hoặc mới hơn bản cất (Tampermonkey đã tự cập nhật) -> bỏ bản cất.
     ========================================================================== */
  const NAP = (function () {
    const TEN = 'tiktok';
    const LINK = 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/tiktok.user.js';
    const DAU = 'TDG_NAP_NHANH_1';                 // dấu "bản này có bộ nạp nhanh" (thiếu dấu thì không cất)
    const CHU_KY = 10 * 60000;                     // 10 phút hỏi GitHub 1 lần cho cả máy (mọi tab chung)
    const G = typeof globalThis !== 'undefined' ? globalThis : window;
    const CO = '__tdg_nap_' + TEN;                  // cờ chống nạp lồng nhau (phòng khi eval không cùng phạm vi)
    // Bản cất được bộ nạp chạy thì thấy biến __TDG_NAP_CHA__ của bộ nạp -> không nạp tiếp, không hỏi GitHub.
    const LA_CON = typeof __TDG_NAP_CHA__ !== 'undefined';
    const lay = function (k, d) { try { const v = GM_getValue(k); return v === undefined || v === null || v === '' ? d : v; } catch (e) { return d; } };
    const dat = function (k, v) { try { GM_setValue(k, v); } catch (e) {} };
    function ghi(m) {
      const a = lay('nap_nk', []); const ds = Array.isArray(a) ? a : [];
      ds.push({ t: Date.now(), m: String(m).slice(0, 300) }); while (ds.length > 30) ds.shift(); dat('nap_nk', ds);
      try { console.log('[nạp nhanh ' + TEN + '] ' + m); } catch (e) {}
    }
    function soSanh(a, b) {   // >0: a mới hơn b
      const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
      for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p > q ? 1 : -1; }
      return 0;
    }
    function khoiDau(src) { const m = /\/\/ ==UserScript==([\s\S]*?)\/\/ ==\/UserScript==/.exec(String(src || '')); return m ? m[1] : ''; }
    function the(meta, k) { const m = new RegExp('^\\s*//\\s*@' + k + '[ \\t]+(.+?)\\s*$', 'm').exec(String(meta || '')); return m ? m[1] : ''; }
    function quyen(meta) {
      return (String(meta || '').match(/^\s*\/\/\s*@(grant|connect|require|resource)[ \t]+.+$/gm) || [])
        .map(function (s) { return s.replace(/^\s*\/\/\s*/, '').replace(/\s+/g, ' ').trim(); }).sort().join('|');
    }
    function metaCai() { try { return (typeof GM_info !== 'undefined' && GM_info && GM_info.scriptMetaStr) || ''; } catch (e) { return ''; } }
    // Kiểm 1 bản tải về. Trả '' nếu dùng được; lỗi "lâu dài" (file trên GitHub sai) có dấu * đầu.
    function kiemMa(src) {
      src = String(src || '');
      const m = khoiDau(src);
      if (!m) return 'thiếu khối ==UserScript==';
      const mc = metaCai();
      if (!mc) return 'không đọc được thông tin bản cài (GM_info)';
      if (the(m, 'name') !== the(mc, 'name')) return '*sai tên script';
      const ban = the(m, 'version');
      if (!/^\d+(\.\d+)*$/.test(ban)) return '*không đọc được số bản';
      if (src.indexOf("const PHIEN_BAN = '" + ban + "'") < 0) return '*số bản trong mã khác @version';
      if (src.indexOf(DAU) < 0) return '*bản này không có bộ nạp nhanh';
      if (!/\}\)\(\);?\s*$/.test(src)) return 'file tải về bị cụt';
      if (quyen(m) !== quyen(mc)) return '*bản mới đổi quyền (@grant/@connect/@require) — chờ Tampermonkey tự cập nhật';
      return '';
    }
    function dichThu(src) {
      try { new Function(src); return ''; }   // chỉ dịch, không chạy
      catch (e) { return e && e.name === 'EvalError' ? 'trang này chặn dịch mã tải về (CSP)' : '*lỗi cú pháp: ' + (e && e.message); }
    }
    // Trang/Tampermonkey cho chạy mã tải về không, và eval có thấy biến + GM_* của script không (eval trực tiếp)
    const EVAL_DUOC = (function () { try { const __thu = 2; return eval('__thu + typeof GM_getValue') === '2function'; } catch (e) { return false; } })();
    function docCat() { const c = lay('nap_cat', null); return c && typeof c === 'object' && typeof c.ma === 'string' && c.ban ? c : null; }
    function docHong() { const h = lay('nap_hong', {}); return h && typeof h === 'object' ? h : {}; }
    function hong(ban) {
      const x = docHong()[ban]; if (!x) return false;
      const ds = Array.isArray(x.host) ? x.host : [];
      return !!x.tat || ds.length >= 2 || ds.indexOf(location.host) >= 0;
    }
    function danhDauHong(ban, loi, tat) {
      const h = docHong(); const x = h[ban] || { host: [] };
      if (!Array.isArray(x.host)) x.host = [];
      x.t = Date.now(); x.loi = String(loi).slice(0, 200); if (tat) x.tat = 1;
      if (!tat && x.host.indexOf(location.host) < 0) x.host.push(location.host);
      h[ban] = x;
      Object.keys(h).sort(soSanh).slice(0, -5).forEach(function (k) { delete h[k]; });   // giữ 5 bản gần nhất
      dat('nap_hong', h);
    }
    function baoCao(m) { dat('nap_bao', String(m).slice(0, 400)); }
    function luuEtag(hd, ban, kq) { const m = /^etag:\s*(.+?)\s*$/im.exec(String(hd || '')); if (m) dat('nap_etag', { e: m[1], ban: ban, kq: kq }); }

    // Nhận kết quả hỏi GitHub. Trả mã kết quả (để thử).
    function nhan(status, src, hd) {
      if (status === 304) return 'khong_doi';
      if (status !== 200 || !src) { ghi('GitHub trả mã ' + status); return 'loi_mang'; }
      src = String(src);
      const ban = the(khoiDau(src), 'version');
      if (!ban) { ghi('GitHub trả nội dung lạ (không có @version)'); return 'khong_hop_le'; }
      const gh = lay('nap_gh', {}); if (!gh || gh.ban !== ban) dat('nap_gh', { ban: ban, t: Date.now() });
      const c = docCat();
      if (soSanh(ban, PHIEN_BAN) <= 0) {
        // GitHub không mới hơn bản cài: bỏ bản cất (GitHub lùi bản). Chờ 10 phút phòng GitHub (CDN) trả bản cũ chốc lát.
        if (c && Date.now() - c.t >= CHU_KY) { dat('nap_cat', null); ghi('GitHub đang là bản ' + ban + ' (không mới hơn bản cài ' + PHIEN_BAN + ') -> bỏ bản cất ' + c.ban); }
        if (!c || Date.now() - c.t >= CHU_KY) luuEtag(hd, ban, 'khong_moi');
        return 'khong_moi';
      }
      if (c && c.ban === ban) { luuEtag(hd, ban, 'da_cat'); return 'da_co'; }
      if (c && soSanh(ban, c.ban) < 0 && Date.now() - c.t < CHU_KY) return 'cho_cdn';
      const x = docHong()[ban]; if (x && x.tat) { luuEtag(hd, ban, 'hong'); return 'hong'; }
      const ly = kiemMa(src) || dichThu(src);
      if (ly) {
        const lauDai = ly.charAt(0) === '*';
        ghi('chưa cất bản ' + ban + ': ' + ly.replace(/^\*/, ''));
        if (/^\*lỗi cú pháp/.test(ly)) { danhDauHong(ban, ly.slice(1), true); baoCao('bản ' + ban + ' trên GitHub lỗi cú pháp, máy giữ bản ' + PHIEN_BAN + ': ' + ly.slice(1)); }
        if (lauDai) luuEtag(hd, ban, 'khong_hop_le');   // lỗi tạm (cụt, CSP) thì lần sau tải lại cả file
        return 'khong_hop_le';
      }
      dat('nap_cat', { ban: ban, t: Date.now(), ma: src });
      dat('nap_bao_csp', ban);   // 1.2.4: bản cài cũ trên trang chạy ké (Facebook, Gmail…) thấy cờ này thì không xếp tin "chặn chạy mã tải về"
      luuEtag(hd, ban, 'da_cat');
      ghi('đã cất bản ' + ban + ' (' + Math.round(src.length / 1024) + ' KB) — mở/tải lại trang là chạy bản này');
      return 'da_cat';
    }
    function kiemGitHub(ngay) {
      if (!ngay && Date.now() - Number(lay('nap_kiem', 0) || 0) < CHU_KY) return false;
      dat('nap_kiem', Date.now());   // nhận lượt: các tab khác thấy mốc mới thì thôi
      const et = lay('nap_etag', {}) || {}, c = docCat(), hd = { 'Cache-Control': 'no-cache' };
      // chỉ hỏi "đổi chưa" khi kết quả lần trước còn nguyên (bản cất bị xoá thì tải lại cả file)
      if (et.e && (et.kq !== 'da_cat' || (c && c.ban === et.ban))) hd['If-None-Match'] = et.e;
      try {
        GM_xmlhttpRequest({ method: 'GET', url: LINK + '?t=' + Date.now(), timeout: 30000, headers: hd,
          onload: function (r) { try { nhan(r.status, r.responseText, r.responseHeaders); } catch (e) { ghi('lỗi đọc GitHub: ' + e.message); } },
          onerror: function () { ghi('mất kết nối GitHub'); },
          ontimeout: function () { ghi('GitHub quá lâu không trả lời'); } });
      } catch (e) { ghi('lỗi gọi GitHub: ' + e.message); }
      return true;
    }
    function batDau() {
      setTimeout(function () { kiemGitHub(false); }, (60 + Math.random() * 60) * 1000);
      setInterval(function () { kiemGitHub(false); }, (120 + Math.random() * 60) * 1000);
    }
    // Chạy bản cất (eval trực tiếp: bản cất thấy GM_* như bản cài). Trả null nếu chạy xong, lỗi nếu ném lỗi.
    function chayMa(ma, ban) {
      const __TDG_NAP_CHA__ = { ban: ban, cai: PHIEN_BAN };
      try { eval(ma + '\n//# sourceURL=nap-nhanh-' + TEN + '-' + ban + '.user.js'); return null; }
      catch (e) { return e || new Error('lỗi không rõ'); }
    }
    // true = đã chạy bản cất, bản cài dừng tại đây
    function chayBanCat() {
      if (LA_CON) return false;
      try { batDau(); } catch (e) {}
      const c = docCat();
      if (!c) return false;
      if (soSanh(c.ban, PHIEN_BAN) <= 0) { dat('nap_cat', null); ghi('bản cài ' + PHIEN_BAN + ' đã bằng/mới hơn bản cất ' + c.ban + ' -> bỏ bản cất'); return false; }
      if (hong(c.ban) || G[CO]) return false;
      const ly = kiemMa(c.ma);
      if (ly) { ghi('bản cất ' + c.ban + ' không chạy: ' + ly.replace(/^\*/, '')); return false; }
      if (!EVAL_DUOC) {
        ghi('trang ' + location.host + ' chặn chạy mã tải về -> chạy bản cài ' + PHIEN_BAN);
        dat('nap_bao_csp', c.ban);   // 1.2.4: chỉ ghi nhật ký, KHÔNG báo nhóm (anh Cao 26/12: thẻ đỏ 13:57/14:05 giống đăng xuất). Máy thật chưa lên bản thì tin "GitHub đã có bản … hơn 8 tiếng" + bảng bản script ở nơi tổng vẫn báo.
        return false;
      }
      G[CO] = c.ban;
      const loi = chayMa(c.ma, c.ban);
      if (!loi) return true;
      G[CO] = 0;
      const chu = (loi.name || 'Lỗi') + ': ' + (loi.message || loi);
      if (loi.name === 'EvalError') { ghi('trang ' + location.host + ' chặn eval (' + chu + ') -> chạy bản cài ' + PHIEN_BAN); return false; }
      danhDauHong(c.ban, chu);
      ghi('bản cất ' + c.ban + ' lỗi khi chạy trên ' + location.host + ' (' + chu + ') -> chạy bản cài ' + PHIEN_BAN);
      baoCao('bản ' + c.ban + ' tải từ GitHub lỗi khi chạy trên ' + location.host + ' (' + chu.slice(0, 150) + '), máy chạy lại bản cài ' + PHIEN_BAN);
      return false;
    }
    return {
      laCon: LA_CON,
      chayBanCat: chayBanCat,
      // bản GitHub đang có: { ban, t = lúc máy thấy bản đó lần đầu }
      github: function () { const g = lay('nap_gh', {}); return g && typeof g === 'object' ? g : {}; },
      // bản cất mới hơn bản đang chạy, chạy được trên trang này -> nên tải lại tab canh (mỗi bản tối đa 3 lần, cách 10 phút)
      banChoTaiLai: function (banDangChay) {
        const c = docCat();
        if (!c || !EVAL_DUOC || soSanh(c.ban, banDangChay) <= 0 || hong(c.ban)) return '';
        const r = lay('nap_tai_lai', {}) || {};
        if (r.ban === c.ban && ((r.lan || 0) >= 3 || Date.now() - (r.t || 0) < CHU_KY)) return '';
        return c.ban;
      },
      ghiTaiLai: function (ban) { const r = lay('nap_tai_lai', {}) || {}; dat('nap_tai_lai', { ban: ban, t: Date.now(), lan: r.ban === ban ? (r.lan || 0) + 1 : 1 }); },
      // tin cần báo nhóm Cao hệ thống (lấy 1 lần rồi xoá)
      layBao: function () { const b = lay('nap_bao', ''); if (b) dat('nap_bao', ''); return b; },
      nhatKy: function () { const a = lay('nap_nk', []); return Array.isArray(a) ? a : []; },
      _thu: { nhan: nhan, kiemMa: kiemMa, kiemGitHub: kiemGitHub, soSanh: soSanh, quyen: quyen }
    };
  })();
  if (NAP.chayBanCat()) return;   // đã chạy bản mới tải từ GitHub -> bản cài dừng ở đây

  /* ==========================================================================
     BẢN 1.1 — 1 BẢN CHO 2 SHOP + CHẠY KÉ TRÊN TRANG MƯỢN
     ========================================================================== */
  const TRANG_SAN = location.host === 'seller-vn.tiktok.com';
  const KE = !TRANG_SAN;                       // đang chạy ké trên trang mượn
  const SHOP_HOP_LE = ['SMH', 'THHX'];
  const SHOP_ID_BIET = { '7494975343457503909': 'SMH' };  // mã người bán TikTok đã biết (oec_seller_id)
  const LS_GOC = (function () { try { return window.localStorage; } catch (e) { return null; } })();

  // Kho chung: thay localStorage (mỗi tên miền 1 kho riêng) để tab TikTok và trang mượn dùng chung
  // danh sách đơn đã báo, hàng chờ, khoá tab canh.
  const KHO = {
    getItem: function (k) { try { const v = GM_getValue('ls:' + k, null); return (v === null || v === undefined) ? null : String(v); } catch (e) { return null; } },
    setItem: function (k, v) { GM_setValue('ls:' + k, String(v)); },
    removeItem: function (k) { try { GM_deleteValue('ls:' + k); } catch (e) { try { GM_setValue('ls:' + k, null); } catch (x) {} } },
  };

  function shopTuTen(ten) {
    const t = String(ten || '').normalize('NFC');
    if (/s[ơo]n\s*m[ộọo]c\s*h[ưu][ơo]ng/i.test(t) || /\bSMH\b/.test(t)) return 'SMH';
    if (/h[àa]\s*x[áa]/i.test(t) || /\bTHHX\b/i.test(t)) return 'THHX';
    return '';
  }
  function shopTuId(id) {
    id = String(id || '');
    if (!id) return '';
    if (SHOP_ID_BIET[id]) return SHOP_ID_BIET[id];
    try { const m = JSON.parse(GM_getValue('shop_id_map', '{}') || '{}'); if (SHOP_HOP_LE.indexOf(m[id]) >= 0) return m[id]; } catch (e) {}
    return '';
  }
  function docShop() {
    let v = '';
    try { v = String(GM_getValue('shop_profile', '') || ''); } catch (e) {}
    return SHOP_HOP_LE.indexOf(v) >= 0 ? v : '';
  }
  function luuShop(v, lyDo, shopId) {
    if (SHOP_HOP_LE.indexOf(v) < 0) return false;
    try {
      GM_setValue('shop_profile', v);
      if (shopId) { const m = JSON.parse(GM_getValue('shop_id_map', '{}') || '{}'); m[String(shopId)] = v; GM_setValue('shop_id_map', JSON.stringify(m)); }
      const ls = JSON.parse(GM_getValue('shop_nhat_ky', '[]') || '[]');
      ls.push({ t: Date.now(), shop: v, ly_do: lyDo || '' }); GM_setValue('shop_nhat_ky', JSON.stringify(ls.slice(-20)));
    } catch (e) { return false; }
    return true;
  }
  // Đọc tài khoản TikTok đang đăng nhập là shop nào: mã người bán (trong các lượt trang gọi API)
  // + tên shop ở góc phải thanh trên cùng. Trả về { shop, id, ten } hoặc { loi }.
  function idNguoiBan() {
    try {
      const ds = performance.getEntriesByType('resource');
      for (let i = ds.length - 1; i >= 0; i--) {
        const n = ds[i].name;
        if (n.indexOf('seller-vn.tiktok.com/api/') === -1) continue;
        const u = new URL(n);
        const v = u.searchParams.get('oec_seller_id') || u.searchParams.get('seller_id');
        if (v) return v;
      }
    } catch (e) {}
    return '';
  }
  function tenShopTrenTrang() {
    try {
      const ds = document.querySelectorAll('body *');
      for (const e of ds) {
        if (e.children.length || e.closest('#__hoatoc_badge,#__hoatoc_nk,#__hoatoc_chon_shop')) continue;
        const t = (e.textContent || '').trim();
        if (!t || t.length > 60) continue;
        const b = e.getBoundingClientRect();
        if (b.top > 70 || b.width <= 0 || b.left < (window.innerWidth || 1200) * 0.5) continue;   // chỉ thanh trên, bên phải
        if (shopTuTen(t)) return t;
      }
    } catch (e) {}
    return '';
  }
  function hoiShop() {
    return new Promise(function (ok) {
      if (location.host !== 'seller-vn.tiktok.com' || /^\/account\/(login|register)/.test(location.pathname)) { ok({ loi: 'chưa vào được trang người bán' }); return; }
      const bd = Date.now();
      (function thu() {
        const id = idNguoiBan(), ten = tenShopTrenTrang();
        const shop = shopTuId(id) || shopTuTen(ten);
        if (shop) { ok({ shop: shop, id: id, ten: ten }); return; }
        if (Date.now() - bd > 20000) { ok({ loi: id ? 'không nhận ra mã người bán ' + id : 'chưa thấy tên shop trên trang', id: id, ten: ten }); return; }
        setTimeout(thu, 1000);
      })();
    });
  }
  // Phương án B: ô chọn shop bằng tay (chỉ hiện trên tab TikTok)
  function hienChonShop(lyDo, shopId) {
    try {
      if (KE || document.getElementById('__hoatoc_chon_shop')) return;
      const p = document.createElement('div');
      p.id = '__hoatoc_chon_shop';
      p.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fff;color:#222;border:3px solid #111;border-radius:12px;padding:14px 16px;font:600 15px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);max-width:360px';
      p.innerHTML = '<div style="font-weight:800;margin-bottom:6px">⚫ Canh đơn TikTok: profile này canh shop nào?</div>'
        + '<div style="font-weight:400;font-size:13px;margin-bottom:10px">' + String(lyDo || '').replace(/[<>&]/g, '') + '</div>'
        + '<button data-s="SMH" style="margin-right:8px;padding:8px 14px;font-weight:700;cursor:pointer">SMH · Sơn Mộc Hương</button>'
        + '<button data-s="THHX" style="padding:8px 14px;font-weight:700;cursor:pointer">THHX · Hà Xá</button>';
      p.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () { if (luuShop(b.getAttribute('data-s'), 'chọn tay', shopId)) location.reload(); });
      });
      (document.body || document.documentElement).appendChild(p);
    } catch (e) {}
  }
  // Chưa biết shop: tab TikTok tự đọc, không được thì hiện ô chọn.
  async function timShop(lan) {
    lan = lan || 1;
    const kq = await hoiShop();
    if (kq.shop) { luuShop(kq.shop, 'tự nhận (' + (kq.ten || kq.id) + ')', kq.id); location.reload(); return; }
    console.log('[canh đơn TikTok] chưa biết shop:', kq.loi);
    if (lan >= 3 || kq.id) hienChonShop('Không tự nhận ra được (' + kq.loi + '). Chọn 1 lần, script nhớ luôn.', kq.id);
    if (lan < 20) setTimeout(function () { timShop(lan + 1); }, Math.min(5, lan) * 60000);
  }
  // Đã biết shop: mỗi lần mở tab TikTok kiểm lại 1 lần, tài khoản đổi shop thì tự đổi theo.
  async function kiemShop(shopDangChay) {
    const kq = await hoiShop();
    if (!kq.shop || kq.shop === shopDangChay) return;
    const lan = Number(GM_getValue('shop_doi_luc', 0) || 0);
    if (Date.now() - lan < 10 * 60000) return;   // chống tải lại liên tục
    GM_setValue('shop_doi_luc', Date.now());
    console.log('[canh đơn TikTok] tài khoản đang đăng nhập là ' + kq.shop + ', không phải ' + shopDangChay + ' → đổi theo');
    luuShop(kq.shop, 'tài khoản đổi shop (' + (kq.ten || kq.id) + ')', kq.id);
    location.reload();
  }
  try {
    GM_registerMenuCommand('Đổi shop của profile này', function () {
      if (KE) { alert('Mở trang seller-vn.tiktok.com rồi chọn ở đó.'); return; }
      hienChonShop('Đang chạy: ' + (docShop() || 'chưa chọn') + '. Chọn shop đúng của profile này.');
    });
  } catch (e) {}

  const SHOP = docShop();
  if (!SHOP) {
    // Chưa biết shop: trang mượn đứng yên; tab TikTok tự tìm (phương án B: chọn tay).
    if (location.host === 'seller-vn.tiktok.com') setTimeout(timShop, 5000);
    return;
  }
  // Chạy ké: đang trong giờ nghỉ sau lần đọc hỏng thì thôi (kho chung cho mọi trang mượn).
  function keDangNghi() { try { return Date.now() < Number(GM_getValue('ke_nghi_den', 0) || 0); } catch (e) { return false; } }
  // 1.1.4: chạy ké đọc TikTok hỏng (phần hoả tốc hay phần quá hạn) -> chỉ ghi nhật ký, nghỉ, nhả khoá
  // cho trang khác / tab TikTok. Bắt xác minh thì nghỉ 6 giờ cho TikTok khỏi siết tài khoản.
  function keNghiSauLoi(chiTiet, xacMinh) {
    const phut = xacMinh ? 360 : 30;
    log('chạy ké: đọc đơn TikTok hỏng (' + chiTiet + ') -> nghỉ ' + phut + ' phút');
    try { GM_setValue('ke_nghi_den', Date.now() + phut * 60000); GM_setValue('ke_loi_cuoi', JSON.stringify({ t: Date.now(), loi: chiTiet, trang: location.host })); } catch (e) {}
    try { hubSong('loi', 'chạy ké hỏng: ' + chiTiet); } catch (e) {}   // nơi tổng chỉ ghi nhật ký
    try { nhaTabChinh(); } catch (e) {}
    laChinhTruocDo = false;
  }

  /* ==========================================================================
     PHẦN CẤU HÌNH
     ========================================================================== */

  // Bản 6.8: link bí mật (nhóm Lark, Healthchecks) KHÔNG nằm trong bản GitHub.
  // Bản cài tay có sẵn link -> cất vào máy; các bản tự cập nhật sau dùng link đã cất.
  const BI_MAT_GOC = {};
  const BI_MAT = (function () {
    let m = {}; try { m = JSON.parse(GM_getValue('bi_mat_lark', '{}') || '{}') || {}; } catch (e) { m = {}; }
    let doi = false;
    for (const k in BI_MAT_GOC) { if (BI_MAT_GOC[k] && m[k] !== BI_MAT_GOC[k]) { m[k] = BI_MAT_GOC[k]; doi = true; } }
    if (doi) { try { GM_setValue('bi_mat_lark', JSON.stringify(m)); } catch (e) {} }
    return m;
  })();

  const CAU_HINH = {
    WEBHOOK_URL: BI_MAT.WEBHOOK_URL || '',

    // >>> WEBHOOK NHÓM "CẢNH BÁO HỆ THỐNG" <<<
    // Mọi tin [Hệ thống] đi về đây, nhóm Hoả tốc chỉ còn tin báo đơn.
    // Bot của nhóm này đặt từ khoá: Hệ thống
    WEBHOOK_URL_HE_THONG: BI_MAT.WEBHOOK_URL_HE_THONG || '',

    // >>> WEBHOOK NHÓM "QUÁ HẠN" (bản 9.0/6.0: gộp từ script "Cảnh báo đơn quá hạn") <<<
    // Bot nhóm này đặt từ khoá: Hạn / hạn
    WEBHOOK_URL_QUA_HAN: BI_MAT.WEBHOOK_URL_QUA_HAN || '',
    TU_KHOA_BAT_BUOC_QUA_HAN: 'hạn',   // bản 9.1/6.1: bot đặt "Hạn"/"hạn"; mọi tin đều có "hạn …"

    // ===== PHẦN QUÁ HẠN: 4 mốc trong ngày, mỗi đơn báo đúng 1 lần, chủ nhật im lặng =====
    QUA_HAN: {
      BAT: true,
      MOC: [
        { gio: 10, phut: 0,  loai: 'xuly',    han: 'hạn 12h' },
        { gio: 11, phut: 30, loai: 'bangiao', han: 'hạn 12h', tatCa: true },   // bản 6.4.3: toàn bộ đơn chờ lấy hàng, chia nhóm
        { gio: 18, phut: 30, loai: 'xuly',    han: 'hạn hôm nay' },
        { gio: 20, phut: 0,  loai: 'bangiao', han: 'hạn hôm nay' },   // bản 6.4.1: chỉ 1 lần lúc 20:00 (bỏ 19:30 + 20:30)
      ],
      BO_CHU_NHAT: true,
      NHIP_KIEM_GIAY: 120,
      SO_LAN_THU_LAI: 2,
      CHO_THU_LAI_GIAY: 8,
      PHUT_KIEN_NHAN_KHI_LOI: 60,   // mốc lỗi liên tục bấy nhiêu phút mới báo nhóm Hệ thống
      SO_MA_TOI_DA: 10,             // ghi tối đa bấy nhiêu mã đơn (dòng nhỏ), còn lại "…"
      SO_MA_TOI_DA_QUET: 20,        // bản 6.4.2: tin 🚚 chưa quét ghi tối đa 20 mã
    },

    // Đường điểm danh Healthchecks của ĐÚNG mục "SMH TikTok"
    PING_URL: BI_MAT.PING_URL || '',

    // >>> TÊN SHOP CỦA PROFILE NÀY <<<
    VIET_TAT: SHOP,                  // bản 1.1: tự nhận theo tài khoản đang đăng nhập
    TEN_SAN: 'TikTok',

    // ===== TIN BÁO ĐƠN — mỗi đơn một tin riêng =====
    // {dvvc} = tên đơn vị vận chuyển trong ngoặc; sàn chưa có tên thì tự bỏ trống
    MAU_TIN: '{n} đơn hoả tốc {ten}: {hang}\n{moc}{dvvc}',
    CHUA_DOC_DUOC_HANG: '(chưa đọc được mặt hàng — mở Trung tâm nhà bán hàng xem)',

    NGAN_CACH_HANG: ', ',
    DO_DAI_TOI_DA_TEN: 40,

    BO_QUA_QUA_TANG: true,   // bỏ mặt hàng TikTok đánh dấu is_gift — bộ lọc chính
    BO_QUA_HANG_0D: true,    // lưới an toàn, phòng khi TikTok đổi cấu trúc
    XEP_THEO_GIA_GIAM: true,

    // ===== CẢNH BÁO GẤP =====
    BAT_CANH_BAO_GAP: true,
    SLA_PHUT: 90,
    GIO_SLA_BAT_DAU: 8,
    GIO_SLA_KET_THUC: 18,
    GIO_HAN_DEM: 9,
    PHUT_HAN_DEM: 30,
    CANH_BAO_TRUOC_PHUT: 15,
    BO_GAP_KHI_HAN_CHU_NHAT: true,
    NGAY_NGHI: [], // ngày lễ muốn tắt GẤP, dạng 'dd/mm'. Để trống = vẫn báo như ngày thường
    // Chỉ tin GẤP còn hạn mới gọi @Tất cả để điện thoại nhân sự kêu.
    // Tin QUÁ HẠN cố tình KHÔNG gọi: lúc đó chỉ số đã mất, đánh thức cả nhóm
    // không cứu được gì mà chỉ làm người ta quen bị gọi vô ích rồi tắt tiếng.
    MAU_TIN_GAP: '(GẤP) {ma} {ten} chỉ còn {phut} phút để xử lý đơn hoả tốc'
      + ' <at user_id="all">Tất cả</at>',
    MAU_TIN_QUA_HAN: '(GẤP) {ma} {ten} ĐÃ QUÁ HẠN xử lý đơn hoả tốc',

    // ===== GIỮ ĐƠN TRƯỚC KHI BÁO =====
    // Đơn mới phát hiện phải "treo" đủ bấy nhiêu phút TÍNH TỪ GIỜ PHÁT SINH
    // ĐƠN mới được báo vào nhóm. Khách đặt xong huỷ ngay trong lúc treo thì
    // im lặng bỏ qua, không có tin nào cả.
    PHUT_GIU_TRUOC_KHI_BAO: 1,
    // Đơn được xử lý XONG ngay trong lúc treo (trước khi kịp báo nhóm) thì
    // thay tin báo đơn bằng 1 tin này. Khách huỷ trong lúc treo thì vẫn im lặng.
    MAU_TIN_DA_XU_LY: 'ĐÃ XỬ LÝ trong vòng {phut} phút ({n} đơn hoả tốc {ten}: {hang} | {ma}{dvvc})',

    // ===== KHUNG GIỜ CANH: 7h45 -> 21h00 =====
    GIO_KIEM_LOI: 7, PHUT_KIEM_LOI: 0,   // 1.3.1 (anh Cao 29/12): từ 7h00 đọc thử sàn để báo sớm lỗi đăng xuất / không đọc được (chưa báo đơn)
    GIO_BAT_DAU: 7, PHUT_BAT_DAU: 30,   // 1.3.1 (anh Cao 29/12): canh và báo đơn từ 7h30;   // bản 6.8: 7h40 (trước là 7h45)
    GIO_KET_THUC: 21, PHUT_KET_THUC: 0,
    NGAY_TRONG_TUAN: null, // null = mọi ngày, kể cả Chủ nhật

    // Nhịp hỏi: mỗi lần một khoảng NGẪU NHIÊN trong quãng dưới đây, không bao
    // giờ đều tăm tắp. Hỏi thưa và không đều là cách rẻ nhất để TikTok bớt coi
    // tab này là máy quét — mà 2–3 phút vẫn quá sớm so với hạn xử lý 90 phút.
    CHU_KY_GIAY: 300,             // bản 6.1: thưa đi một nửa (4–6 phút) cho TikTok đỡ nghi
    CHU_KY_DAO_DONG_GIAY: 60,
    // Tự tải lại trang mỗi khoảng ngẫu nhiên trong quãng này (phút). Một lần
    // F5 bình thường giúp TikTok gia hạn phiên đăng nhập và dọn luôn ô xác
    // minh còn treo — đỡ bị đá ra màn đăng nhập giữa ngày.
    LAM_MOI_TRANG_PHUT_MIN: 60,
    LAM_MOI_TRANG_PHUT_MAX: 120,
    LAM_MOI_NGOAI_GIO_PHUT: 180,            // 1.2.3: ngoài giờ làm mới khi trang đã mở ≥ 180 phút (0 = không làm mới ngoài giờ)
    TRANG_NHE: true,                       // 1.2.5: tab canh ẩn đứng ở trang nhẹ (robots.txt cùng tên miền) cho đỡ RAM; false = như 1.2.4
    TRANG_NHE_LUI_PHUT: 60,               // 1.2.5: trang nhẹ đọc hỏng thì về trang đơn bấy nhiêu phút rồi mới thử lại
    NHAC_DANG_XUAT_PHUT: 30,
    // Khoảng cách TỐI THIỂU giữa hai lần kiểm tra thật. Chuyển tab hay có mạng
    // lại đều gọi kiểm tra thêm; không chặn thì các lần gọi đó dồn sát nhau,
    // vừa tốn request với sàn vừa làm bộ đếm lỗi nhảy vọt trong vài giây.
    NHIP_TOI_THIEU_GIAY: 220,

    // ===== CHỐNG BÁO ĐỘNG GIẢ =====
    SO_LAN_THU_LAI: 2,
    CHO_THU_LAI_GIAY: 6,
    LOI_LIEN_TIEP_TAI_LAI: 3, // hỏng bấy nhiêu lượt liền thì tự tải lại trang
    LOI_LIEN_TIEP_BAO: 4,     // vẫn hỏng tới lượt này (sau khi đã tải lại) thì báo nhóm
    // MỘT QUY TẮC CHUNG CHO MỌI TIN (Thông báo hệ thống): sự cố phải kéo dài
    // liên tục đủ bấy nhiêu phút mới được bắn tin vào nhóm. Nhóm này chủ yếu
    // để báo đơn — trục trặc thoáng qua thì script tự lo, không làm phiền ai.
    PHUT_TRUOC_KHI_BAO: 15,
    BAO_KHI_PHUC_HOI: true,

    // ===== KHI TIKTOK BẮT XÁC MINH (CAPTCHA) =====
    LOI_LIEN_TIEP_BAO_XAC_MINH: 1,   // bản 6.1: nhịp đã thưa (5 phút) nên 1 vòng là F5 ngay // phải hỏng đủ bấy nhiêu vòng liên tiếp
    NGHI_KHI_XAC_MINH_PHUT: 5,
    LICH_F5_XAC_MINH_GIAY: [0, 60],   // bản 6.3: F5 2 lần (ngay, sau 1 phút) rồi mới tự xem trang
    BAO_CHAN_SAU_PHUT: 5,             // bản 6.3: bị từ chối liên tục bấy nhiêu phút thì báo nhóm Hệ thống
    THU_LAI_KHI_CHAN_PHUT: 5,         // bản 6.3: trong lúc bị chặn, cứ bấy nhiêu phút thử lại 1 lần
    NHAC_KHI_CHAN_PHUT: [10, 15, 20], // bản 6.4: nhắc sau 10, 15, 20 phút (mỗi lần dãn thêm 5 phút)
    SO_LAN_NHAC_KHI_CHAN: 3,          // bản 6.4: nhắc tối đa bấy nhiêu lần rồi thôi (vẫn tự thử lại)
    F5_KHI_THAY_HOP: 3,               // bản 6.4: thấy hộp xác minh -> tự F5 bấy nhiêu lần, cách 1 phút
    MAU_TIN_XAC_MINH: 'đang bị chặn bởi yêu cầu xác minh (hộp "Xác minh để tiếp tục")'
      + ' nên KHÔNG đọc được đơn.'
      + ' Mở tab TikTok trên máy canh đơn và bấm xác minh, script sẽ tự chạy lại.',

    // ===== HAI LỚP TỰ KIỂM =====
    BAT_CANH_BAO_IM_LANG: true,
    SO_NGAY_IM_LANG: 14,
    BAT_KIEM_LECH_GIO: true,
    LECH_GIO_TOI_DA_PHUT: 10,


    HIEN_THI_TREN_TRANG: true,
    CO_CHU_O_TRANG_THAI: 18,   // cỡ gốc; ô tự phóng theo bề rộng cửa sổ nên thu trang 33% vẫn đọc được
    BAO_CAO_CUOI_NGAY: false,  // bản 6.0: Cao bỏ báo cáo ngày   // sau 21h gửi 1 tin thống kê trong ngày (số lượt OK/lỗi/tự tải lại…)
    NHAP_NHAY_KHI_CO_DON: true,

    // ===== TỰ KIỂM & TỰ PHỤC HỒI =====
    // Lớp này chạy RIÊNG với vòng kiểm tra đơn, mỗi phút tự soát 1 lượt. Thấy
    // script "đứng" thì tự tải lại trang (như bấm F5) — TRƯỚC khi Healthchecks
    // kịp báo "NGỪNG hoạt động" (Healthchecks báo sau 15 phút).
    HAN_GOI_MANG_GIAY: 25,          // gọi sàn quá bấy nhiêu giây chưa trả lời = coi như hỏng
    HAN_GUI_LARK_GIAY: 30,          // gửi Lark quá bấy nhiêu giây chưa xong = coi như hỏng
    TREO_VONG_PHUT: 4,              // vòng kiểm tra đứng im quá bấy nhiêu phút = bị treo
    NGUNG_VONG_PHUT: 8,             // quá bấy nhiêu phút không có vòng nào chạy xong = ngừng
    MAT_DIEM_DANH_PHUT: 9,          // quá bấy nhiêu phút Healthchecks không nhận điểm danh
    TU_TAI_LAI_TOI_DA_MOI_GIO: 3,   // tự tải lại tối đa bấy nhiêu lần/giờ, quá thì gọi người
    GIU_TAB_CHINH_GIAY: 180,        // tab chính im quá bấy nhiêu giây thì tab khác canh thay

    TIEN_TO_HE_THONG: '[Hệ thống] ',
    // Tên hệ thống này, in ngay sau [Hệ thống]. Sau này nhiều hệ thống cùng báo
    // về một nhóm thì nhân sự nhìn dòng đầu là biết phải đi xử lý ở đâu.
    TEN_HE_THONG: 'Canh đơn hoả tốc',
    // Tin gửi vào Lark dạng THẺ màu (mẫu C). Đặt false để quay về tin chữ như cũ.
    GUI_DANG_THE: true,
    TU_KHOA_BAT_BUOC: 'hoả tốc',
    // Từ khoá bắt buộc của bot trong nhóm "Cảnh báo hệ thống". Mọi tin hệ thống
    // đều mở đầu bằng "[Hệ thống]" nên chỉ cần đặt đúng hai chữ này bên Lark.
    TU_KHOA_BAT_BUOC_HE_THONG: 'Hệ thống',
  };

  /* ==========================================================================
     TỪ ĐÂY TRỞ XUỐNG KHÔNG CẦN SỬA
     ========================================================================== */

  const KEY = 'tiktok_hoatoc_state_' + CAU_HINH.VIET_TAT;
  const KEY_HANG_CHO = 'tiktok_hoatoc_hangcho_' + CAU_HINH.VIET_TAT;
  const KEY_TAB_CHINH = KEY + '_tabchinh';   // tab nào đang canh
  const KEY_TU_SUA = KEY + '_tusua';         // sổ các lần tự tải lại

  // 1.2: sổ theo dõi đơn đã báo nhóm sau khi xử lý (xem BẢN 1.2 đầu file)
  const KEY_THEO_DOI = KEY + '_theodoi';   // bản sao sổ theo dõi (tự kiểm: state bị ghi đè / mất thì khôi phục)
  const TD = {
    GIU_MS: 72 * 3600000,          // 1.2.2: giữ tối đa 72 giờ (trước 48; đơn thật giao thất bại sau 43,2 và 47,7 giờ)
    NHIP_TRA_MS: 2 * 60000,        // Shopee: mỗi đơn ~2 phút tra 1 lần
    NHIP_LICH_SU_MS: 5 * 60000,    // Shopee: đọc lịch sử trạng thái (khách xin huỷ) ~5 phút 1 lần mỗi đơn
    NHIP_GIAO_MS: 5 * 60000,       // 1.2.1: đơn ĐVVC đang giao tra ~5 phút 1 lần (chờ giao xong / thất bại)
    TOI_DA_MOI_VONG: 4,            // Shopee: tối đa 4 đơn/vòng lúc bình thường
    TOI_DA_TOAN_BO: 15,            // Shopee: tra lại toàn bộ sổ (sau gián đoạn) tối đa 15 đơn/vòng
    GIAN_DOAN_MS: 10 * 60000,      // gián đoạn quá 10 phút (đêm, tắt máy) -> tra lại toàn bộ sổ
    TOI_DA_SO: 200,                // sổ quá 200 đơn thì bỏ đơn cũ nhất
    HAN_VONG_MS: 90000,            // 1 vòng tra sổ tối đa 90 giây, còn lại để vòng sau
  };

  // Bản 1.1: chép dữ liệu của bản cũ (localStorage của seller-vn.tiktok.com) sang kho chung, 1 lần
  (function chepDuLieuCu() {
    try {
      if (location.host !== 'seller-vn.tiktok.com' || !LS_GOC) return;
      const k = 'ls_da_chep_' + CAU_HINH.VIET_TAT;
      if (GM_getValue(k, '')) return;
      const duoi = '_' + CAU_HINH.VIET_TAT;
      let n = 0;
      for (let i = 0; i < LS_GOC.length; i++) {
        const ten = LS_GOC.key(i);
        if (!ten) continue;
        const cuaShop = (ten.indexOf('hoatoc') >= 0 && ten.indexOf(duoi) >= 0) || ten.indexOf('nhatky_7ngay' + duoi) === 0 || ten === 'nhacsize_tin';
        if (!cuaShop || /_tabchinh$|_nghiemthu$/.test(ten)) continue;
        if (GM_getValue('ls:' + ten, null) !== null) continue;
        GM_setValue('ls:' + ten, String(LS_GOC.getItem(ten)));
        n++;
      }
      GM_setValue(k, String(Date.now()));
      console.log('[canh đơn TikTok] đã chép ' + n + ' mục dữ liệu của bản cũ sang kho chung');
    } catch (e) { console.log('[canh đơn TikTok] chép dữ liệu cũ lỗi', e); }
  })();
  const KEY_THAM_SO = 'tiktok_hoatoc_thamso_' + CAU_HINH.VIET_TAT;
  const TRANG_DON = '/order?order_status[]=1&selected_sort=11&tab=to_ship';
  const API_LIST = '/api/fulfillment/order/list';

  const TRANG_THAI_CAN_GUI = '1';  // order_status
  const TAB_CAN_GUI = '101';       // search_tab
  const GIAO_HOA_TOC = '5';        // delivery_option = Hoả tốc
  // TikTok trả mã này khi đang bắt xác minh captcha (phiên đăng nhập VẪN còn)
  const MA_CAN_XAC_MINH = [10000];
  // Bản 6.3: mỗi kiểu bị chặn một câu trên ô (o) và một tin nhóm Hệ thống (tin)
  const TIN_CHAN = {
    captcha: { o: 'TIKTOK BẮT XÁC MINH, cần bấm xác minh trên trang', tin: CAU_HINH.MAU_TIN_XAC_MINH },
    trang: { o: 'TIKTOK CHẶN TẢI ĐƠN trên máy này (trang cũng bị từ chối)',
      tin: 'TikTok chặn tải danh sách đơn trên máy canh đơn (chính trang TikTok cũng bị từ chối, không có hộp để bấm) nên KHÔNG đọc được đơn. Cần vào máy canh đơn kiểm tra, có thể phải đăng xuất rồi đăng nhập lại TikTok. Trong lúc này cần tự xem đơn hoả tốc.' },
    script: { o: 'TIKTOK CHẶN SCRIPT (trang vẫn tải đơn bình thường)',
      tin: 'TikTok từ chối lượt hỏi của script (mã 10000) dù trang vẫn tải đơn bình thường, nên script KHÔNG đọc được đơn. Script tự thử lại 5 phút/lần; trong lúc này cần tự xem đơn hoả tốc trên trang.' },
    khong_ro: { o: 'TIKTOK TỪ CHỐI lượt hỏi (mã 10000), không thấy hộp xác minh',
      tin: 'TikTok từ chối lượt hỏi (mã 10000), không thấy hộp xác minh trên trang, nên KHÔNG đọc được đơn. Cần mở tab TikTok trên máy canh đơn kiểm tra; trong lúc này cần tự xem đơn hoả tốc.' },
  };
  // search_tab của tab "Đã huỷ" trên trang TikTok (đối chiếu thực tế: mở tab
  // này lên, mọi đơn trong đó đều trả về đúng search_tab = 104).
  const TAB_DA_HUY = '104';
  const SO_DON_MOI_TRANG = 50;   // số đơn mỗi lượt hỏi danh sách hoả tốc (giống trang TikTok)

  const TEN = CAU_HINH.VIET_TAT + ' ' + CAU_HINH.TEN_SAN;
  const TEN_NGAN = CAU_HINH.VIET_TAT + ' ⚫';
  const SHOP_THE = CAU_HINH.VIET_TAT + '⚫';   // 1.3.1: [shop] trong thẻ Lark mẫu mới (viết liền)   // bản 6.0: tên ngắn trong tin Lark và ô trạng thái
  const logGoc = (...a) => console.log('%c[hoả tốc ' + TEN + ']', 'color:#0a8;font-weight:bold', ...a);
  const log = (...a) => { logGoc(...a); try { nkGhiLog(a); } catch (e) {} };   // bản 6.3: kèm nhật ký 7 ngày
  // 1.2.9 (29/12, anh Cao: "Shopee 10s, tiktok 10s và phần này chỉ check sau khi có đơn hoả tốc cần theo dõi (nghĩa là
  // phát sinh đơn mới và chưa chuyển trạng thái là đang đi giao, tức chưa đưa cho shipper)", chọn "thử 10s 1 ngày rồi xem").
  // NHỊP DÀY: có đơn cần theo dõi (đơn trong danh sách chờ, hoặc đơn đã báo nhóm đã xử lý mà ĐVVC chưa lấy) -> vòng kiểm
  // 10 giây/lần, sổ theo dõi tra mỗi đơn 10 giây/lần. Hết đơn -> về nhịp cũ.
  // Tự lùi (phương án B): đang dày mà vòng lỗi (sàn lỗi, bắt xác minh, đăng xuất, mạng) -> lùi 60 giây trong 30 phút; lỗi tiếp
  // trong lúc lùi -> tắt nhịp dày tới hết ngày + 1 tin nhóm hệ thống. Nhật ký ghi lúc bật / tắt nhịp dày kèm số vòng.
  const NHIP_DAY = (function () {
    const C = { BAT: true, GIAY: 10, LUI_GIAY: 60, LUI_PHUT: 30 };
    const K = KEY + '_nhipday';
    function doc() { try { return JSON.parse(KHO.getItem(K) || '{}') || {}; } catch (e) { return {}; } }
    function ghi(x) { try { KHO.setItem(K, JSON.stringify(x)); } catch (e) {} }
    function homNay() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    function soDon() {
      try {
        const st = docState(); let n = st && st.hoSo ? Object.keys(st.hoSo).length : 0;
        const td = (st && st.theoDoi) || {}; for (const k in td) { if (td[k] && !td[k].giao) n++; }
        return n;
      } catch (e) { return 0; }
    }
    function muc() {   // 0 = nhịp thường, 1 = dày 10 giây, 2 = đang lùi 60 giây
      if (!C.BAT) return 0;
      const x = doc();
      if (x.tat === homNay()) return 0;
      if (!soDon()) return 0;
      if (x.luiDen && Date.now() < x.luiDen) return 2;
      return 1;
    }
    let mucTruoc = 0, vong = 0, tu = 0;
    return {
      C: C,
      muc: muc,
      // giây tới vòng sau (gọi mỗi lần hẹn vòng); ghi nhật ký lúc đổi mức
      giay: function (thuong) {
        const m = muc();
        if (m !== mucTruoc) {
          if (m && !mucTruoc) { tu = Date.now(); vong = 0; log('nhịp dày: BẬT (' + soDon() + ' đơn cần theo dõi) -> ' + (m === 1 ? C.GIAY : C.LUI_GIAY) + ' giây/vòng'); }
          else if (!m) log('nhịp dày: TẮT sau ' + vong + ' vòng / ' + Math.max(1, Math.round((Date.now() - tu) / 60000)) + ' phút -> về ' + Math.round(thuong) + ' giây/vòng');
          else log('nhịp dày: đổi sang ' + (m === 1 ? C.GIAY : C.LUI_GIAY) + ' giây/vòng');
          mucTruoc = m;
        }
        if (m) vong++;
        return m === 1 ? C.GIAY : m === 2 ? Math.min(thuong, C.LUI_GIAY) : thuong;
      },
      nhipToiThieu: function (thuong) { const m = muc(); return m === 1 ? Math.min(thuong, C.GIAY - 2) : m === 2 ? Math.min(thuong, C.LUI_GIAY - 5) : thuong; },
      traMs: function (thuong) { return muc() === 1 ? C.GIAY * 1000 : thuong; },
      loi: function (ket) {
        try {
          const m = muc(); if (!m) return;
          const x = doc(), now = Date.now(), ly = String((ket && (ket.chiTiet || ket.loi)) || '?').slice(0, 120);
          if (m === 1) { x.luiDen = now + C.LUI_PHUT * 60000; x.lui = (x.lui || 0) + 1; ghi(x); log('nhịp dày: vòng lỗi (' + ly + ') -> lùi ' + C.LUI_GIAY + ' giây/vòng trong ' + C.LUI_PHUT + ' phút'); return; }
          x.tat = homNay(); x.luiDen = 0; ghi(x);
          log('nhịp dày: lỗi tiếp khi đang lùi (' + ly + ') -> tắt nhịp dày tới hết hôm nay');
          tinHeThong('⚠ nhịp dày 10 giây: sàn báo lỗi khi đang đọc dày (' + ly + '), máy đã tự về nhịp thường tới hết hôm nay');
        } catch (e) {}
      },
    };
  })();
  const nghi = (ms) => new Promise((r) => setTimeout(r, ms));
  const hai = (n) => (n < 10 ? '0' : '') + n;

  // ---------- NHẬT KÝ 7 NGÀY (bản 6.3) ----------
  // Ghi sự kiện (lỗi, tự tải lại, tin Lark, mốc quá hạn, đổi trạng thái ô) + mỗi giờ 1 dòng tóm tắt
  // các vòng kiểm ổn. Lưu ở bộ nhớ riêng của Tampermonkey (không chiếm bộ nhớ trang), giữ 7 ngày.
  // Xem: bấm CHUỘT PHẢI vào ô trạng thái.
  var NK = { cho: [], dem: null, donCuoi: null, oCuoi: '', henGhi: 0 };
  const NK_KHOA = 'nhatky_7ngay_' + CAU_HINH.VIET_TAT + (KE ? '_ke' : '');   // bản 1.1: chạy ké ghi sổ riêng
  const NK_GIU_MS = 7 * 86400000;
  const NK_TOI_DA_KY_TU = 2500000;
  function nkGio(t) {
    const d = new Date(t);
    return hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + ' ' + hai(d.getHours()) + ':' + hai(d.getMinutes()) + ':' + hai(d.getSeconds());
  }
  function nkChuoi(a) {
    return a.map(function (x) {
      if (typeof x === 'string') return x;
      if (x instanceof Error) return 'Lỗi: ' + x.message;
      try { return JSON.stringify(x); } catch (e) { return String(x); }
    }).join(' ')
      // không bao giờ ghi địa chỉ webhook / điểm danh vào nhật ký
      .replace(/https?:\/\/[^\s"']+/g, function (u) { return /lark|hc-ping|hook/i.test(u) ? '[địa chỉ ẩn]' : u.replace(/\?.*$/, '?…'); })
      .slice(0, 600);
  }
  function nkGet() {
    try {
      const v = (typeof GM_getValue === 'function') ? GM_getValue(NK_KHOA, '') : KHO.getItem(NK_KHOA);
      const o = v ? (typeof v === 'string' ? JSON.parse(v) : v) : null;
      return (o && Array.isArray(o.ds)) ? o : { ds: [] };
    } catch (e) { return { ds: [] }; }
  }
  function nkSet(o) {
    const v = JSON.stringify(o);
    if (typeof GM_setValue === 'function') GM_setValue(NK_KHOA, v); else KHO.setItem(NK_KHOA, v);
  }
  function nkLuu() {
    clearTimeout(NK.henGhi); NK.henGhi = 0;
    try {
      const o = nkGet(), cat = Date.now() - NK_GIU_MS;
      const ds = o.ds.concat(NK.cho).filter(function (x) { return x && x[0] >= cat; });
      let tong = 0;
      for (const x of ds) tong += String(x[1]).length + 20;
      while (tong > NK_TOI_DA_KY_TU && ds.length) { tong -= String(ds[0][1]).length + 20; ds.shift(); }
      nkSet({ ds: ds, dem: NK.dem });
      NK.cho = [];
    } catch (e) { try { console.log('[nhật ký] không ghi được', e); } catch (x) {} }
  }
  function nkDemGio(now) {
    const g = new Date(now);
    const khoa = g.getFullYear() * 1000000 + (g.getMonth() + 1) * 10000 + g.getDate() * 100 + g.getHours();
    if (!NK.dem) { NK.dem = { khoa: khoa, ok: 0, loi: 0 }; return; }
    if (NK.dem.khoa !== khoa) {
      const d = NK.dem, h = d.khoa % 100;
      if (d.ok || d.loi) NK.cho.push([now, '⏱ tóm tắt ' + hai(h) + ':00–' + hai((h + 1) % 24) + ':00 · ' + d.ok + ' vòng kiểm ổn · ' + d.loi + ' vòng lỗi']);
      if (!NK.henGhi) NK.henGhi = setTimeout(nkLuu, 15000);
      NK.dem = { khoa: khoa, ok: 0, loi: 0 };
    }
  }
  function nkThem(s) {
    const now = Date.now();
    nkDemGio(now);
    NK.cho.push([now, String(s)]);
    if (!NK.henGhi) NK.henGhi = setTimeout(nkLuu, 15000);
  }
  // Mọi dòng log() đều qua đây: dòng lặp lại mỗi vòng thì chỉ đếm, còn lại ghi nguyên
  function nkGhiLog(a) {
    const s = nkChuoi(a);
    if (/^(vòng trước chưa xong|vừa kiểm tra xong)/.test(s)) return;
    let m;
    if ((m = /^đơn hoả tốc (?:cần gửi|chưa xử lý): (\d+) \| đơn mới: (\d+)/.exec(s))) {
      nkDemGio(Date.now()); NK.dem.ok++;
      if (m[1] === NK.donCuoi && m[2] === '0') return;   // không đổi gì -> chỉ đếm vào tóm tắt giờ
      NK.donCuoi = m[1];
    }
    if (/^lỗi:/.test(s)) { nkDemGio(Date.now()); NK.dem.loi++; }
    nkThem(s);
  }
  // Ô trạng thái đổi màu / đổi nội dung lỗi -> ghi 1 dòng (cùng nội dung thì không ghi lại)
  function nkO(tt, d2) {
    try {
      const goc = String(d2 || '').replace(/^\d\d:\d\d:\d\d — /, '');
      const khoa = tt + '|' + ((tt === 'ok' || tt === 'canh_bao') ? '' : goc.replace(/\d+/g, 'N'));
      if (khoa === NK.oCuoi) return;
      NK.oCuoi = khoa;
      const ten = { ok: '✔ đang canh', canh_bao: '🔥 có đơn', cho: '⚠ đang tự sửa', loi: '✖ lỗi', ngoai_gio: '⏸ nghỉ' }[tt] || tt;
      nkThem('ô trạng thái → ' + ten + (goc && tt !== 'ok' ? ': ' + goc : ''));
    } catch (e) {}
  }

  // Bản 6.4: phần tóm tắt từng ngày ở đầu file nhật ký
  function nkTomTat(ds) {
    const ngay = {}, thuTu = [];
    for (const x of ds) {
      const k = nkGio(x[0]).slice(0, 5), s = String(x[1]);
      if (!ngay[k]) { ngay[k] = { ban: {}, loi: 0, tuChoi: 0, f5: 0, f5Tay: 0, larkTuChoi: 0, hop: 0, baoNhom: 0 }; thuTu.push(k); }
      const d = ngay[k];
      let m;
      if ((m = /^▶ khởi động bản (\S+)/.exec(s))) d.ban[m[1]] = 1;
      if (/^lỗi:/.test(s)) { d.loi++; if (/can_xac_minh/.test(s)) d.tuChoi++; }
      if (/^TẢI LẠI TRANG/.test(s)) { d.f5++; if (/Cao bấm/.test(s)) d.f5Tay++; }
      if (/^Lark từ chối/.test(s)) d.larkTuChoi++;
      if (/^chẩn đoán TikTok từ chối: captcha/.test(s)) d.hop++;
      if (/^đã gửi Lark \(he_thong\)/.test(s) && !/🧪/.test(s)) d.baoNhom++;
    }
    return ['TÓM TẮT THEO NGÀY'].concat(thuTu.map(function (k) {
      const d = ngay[k];
      return '  ' + k + ': bản ' + (Object.keys(d.ban).join(', ') || '—') + ' · ' + d.loi + ' vòng lỗi'
        + (d.tuChoi ? ' (TikTok từ chối ' + d.tuChoi + ')' : '')
        + ' · ' + d.f5 + ' lần tải lại' + (d.f5Tay ? ' (Cao bấm ' + d.f5Tay + ')' : '')
        + (d.hop ? ' · thấy hộp xác minh ' + d.hop + ' lần' : '')
        + ' · ' + d.baoNhom + ' tin báo nhóm Hệ thống · Lark từ chối ' + d.larkTuChoi;
    }));
  }
  function nkTatCa() { nkLuu(); return nkGet().ds; }
  function taiNhatKy() {
    const ds = nkTatCa(), d = new Date();
    const dau = ['NHẬT KÝ CANH ĐƠN ' + TEN + ' — bản ' + PHIEN_BAN,
      'Xuất lúc: ' + nkGio(Date.now()) + '/' + d.getFullYear() + ' · ' + ds.length + ' dòng (7 ngày gần nhất)',
      'Máy: ' + (MAY.ten || 'chưa đặt tên') + ' · ' + (KE ? 'chạy ké trên ' + location.hostname : 'tab TikTok') + ' · nơi tổng: ' + (HUB.token ? 'đã nối' : 'chưa nối'),
      'Trình duyệt: ' + navigator.userAgent, ''];
    const txt = dau.concat(nkTomTat(ds), ['', 'CHI TIẾT (cũ ở trên, mới ở dưới)'], ds.map(function (x) { return nkGio(x[0]) + '  ' + x[1]; })).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/plain;charset=utf-8' }));
    a.download = 'nhat-ky-canh-don-' + CAU_HINH.VIET_TAT + '-' + CAU_HINH.TEN_SAN.toLowerCase() + '-ban' + PHIEN_BAN + '-'
      + d.getFullYear() + hai(d.getMonth() + 1) + hai(d.getDate()) + '-' + hai(d.getHours()) + hai(d.getMinutes()) + '.txt';
    document.body.appendChild(a); a.click();
    setTimeout(function () { try { URL.revokeObjectURL(a.href); a.remove(); } catch (e) {} }, 3000);
  }
  function moNhatKy() {
    try {
      let p = document.getElementById('__hoatoc_nk');
      if (p) { p.remove(); return; }
      const ds = nkTatCa();
      p = document.createElement('div');
      p.id = '__hoatoc_nk';
      p.style.cssText = 'position:fixed;top:12%;left:50%;transform:translateX(-50%);z-index:2147483647;'
        + 'width:min(780px,92vw);max-height:72vh;display:flex;flex-direction:column;background:#1e2128;color:#e8e8e8;'
        + 'border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.55);font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif';
      const dau = document.createElement('div');
      dau.style.cssText = 'display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid #3a3d45';
      const td = document.createElement('div');
      td.style.cssText = 'flex:1;font-weight:800;font-size:15px';
      td.textContent = '📋 Nhật ký ' + TEN_NGAN + ' · ' + ds.length + ' dòng / 7 ngày · 50 dòng mới nhất ở trên cùng';
      function nut(chu, nen, lam) {
        const b = document.createElement('button');
        b.textContent = chu;
        b.style.cssText = 'border:0;border-radius:6px;padding:6px 12px;font-weight:700;cursor:pointer;color:#fff;background:' + nen;
        b.addEventListener('click', function (e) { e.stopPropagation(); lam(b); });
        return b;
      }
      dau.appendChild(td);
      dau.appendChild(nut('⬇ Tải file .txt (7 ngày)', '#14853b', function (b) { b.textContent = '⏳ Đang tạo file…'; taiNhatKy(); b.textContent = '✔ Đã tải — xem thư mục Tải về'; }));
      dau.appendChild(nut('Đóng', '#5b5f68', function () { p.remove(); }));
      const than = document.createElement('div');
      than.style.cssText = 'overflow:auto;padding:8px 12px;font-family:ui-monospace,Consolas,monospace;font-size:12px;white-space:pre-wrap;user-select:text';
      than.textContent = ds.slice(-50).reverse().map(function (x) { return nkGio(x[0]) + '  ' + x[1]; }).join('\n') || '(chưa có dòng nào)';
      p.appendChild(dau); p.appendChild(than);
      document.body.appendChild(p);
    } catch (e) { log('không mở được nhật ký', e); }
  }
  (function nkKhoiDong() {
    try { const o = nkGet(); if (o.dem) NK.dem = o.dem; } catch (e) {}
    nkThem('▶ khởi động bản ' + PHIEN_BAN + ' · ' + (NAP.laCon ? 'nạp nhanh từ GitHub · ' : '') + location.hostname + location.pathname);
    window.addEventListener('pagehide', nkLuu);
    window.addEventListener('beforeunload', nkLuu);
  })();

  let dangChay = false;
  let soNgoaiLe = 0;               // 1.1.9: số vòng kiểm liền bị ngoại lệ
  let lanChayCuoi = 0;
  let dangGui = false;
  let soTinTonDong = 0;
  // Các mốc thời gian cho lớp tự kiểm (xem hàm giamSat)
  let lanTienTrien = Date.now();   // lần gần nhất vòng kiểm tra còn "nhúc nhích"
  let lanXongVong = Date.now();    // lần gần nhất một vòng kiểm tra chạy xong
  let lanDiemDanhOk = Date.now();  // lần gần nhất Healthchecks nhận được điểm danh
  let lanBatDauGui = 0;
  let dangTaiLai = false;
  let stateBoNho = null;           // bản state mới nhất giữ trong bộ nhớ trang
  let hangChoBoNho = null;         // bản hàng chờ Lark mới nhất giữ trong bộ nhớ trang
  let lanBaoKhoDay = 0;
  let khoDay = false;              // đã có lần không ghi được bộ nhớ trình duyệt
  let laChinhTruocDo = false;
  let nghiDenKhi = 0; // đang bị bắt xác minh thì nghỉ tới mốc này mới hỏi lại

  // ---------- trạng thái ----------

  function stateMacDinh() {
    return {
      hoSo: {},            // mã đơn -> { ma, tao, han, daGap }
      daThay: {},          // sổ các đơn đã từng thấy (3 ngày) — chống báo trùng
      lanDocOk: 0,         // lần gần nhất đọc được danh sách đơn đã xử lý
      lanCuoiThayDon: 0,   // mốc gần nhất thấy có ít nhất 1 đơn hoả tốc
      lanBaoImLang: 0,
      lanDauLechGio: 0,
      lanBaoLechGio: 0,
      loiLienTiep: 0,
      lanLoiDau: 0,
      lanBaoLoiCuoi: 0,
      dangBaoLoi: false,
      daThuLamMoiXacMinh: false,
      soLanF5XacMinh: 0,          // bản 6.1: đã F5 mấy lần trong đợt xác minh này
      theoDoi: {},         // 1.2: sổ theo dõi đơn đã báo nhóm sau khi xử lý (mã đơn -> {ma, vao, tinHuy, …})
      lanTheoDoi: 0,       // 1.2: lần gần nhất chạy sổ theo dõi
    };
  }

  function docState() {
    if (stateBoNho) return JSON.parse(JSON.stringify(stateBoNho));
    try {
      const raw = KHO.getItem(KEY);
      if (!raw) { const s0 = stateMacDinh(); khoiPhucTheoDoi(s0); return s0; }   // 1.2: state mất hẳn -> vẫn khôi phục sổ theo dõi từ bản sao
      const s = Object.assign(stateMacDinh(), JSON.parse(raw));
      if (!s.hoSo || typeof s.hoSo !== 'object') s.hoSo = {};
      // Chuyển tiếp từ bản cũ: đơn từng báo nhưng chưa có hồ sơ thì tạo hồ sơ
      // rỗng, để sau khi nâng cấp không bị báo lại một lượt.
      if (Array.isArray(s.ids)) {
        for (const k of s.ids) {
          if (k && !s.hoSo[k]) s.hoSo[k] = { ma: k, han: 0, daGap: false, thieuChiTiet: true, daBao: true };
        }
        delete s.ids;
      }
      // SỬA Ở BẢN 4.8: thêm cờ daBao (đã báo vào nhóm hay chưa). Hồ sơ lập từ
      // bản cũ chưa có cờ này -> coi như đã báo rồi, khỏi bị giữ lại/báo lại.
      for (const k of Object.keys(s.hoSo)) {
        const h = s.hoSo[k];
        if (h && h.daBao === undefined) h.daBao = true;
      }
      // 1.2: sổ theo dõi — thiếu thì tạo; bản sao riêng còn đơn mà state mất -> khôi phục (tự kiểm, luật 6)
      if (!s.theoDoi || typeof s.theoDoi !== 'object' || Array.isArray(s.theoDoi)) s.theoDoi = {};
      khoiPhucTheoDoi(s);
      return s;
    } catch (e) { return stateMacDinh(); }
  }

  // Giữ thêm 1 bản trong bộ nhớ trang: lỡ bộ nhớ trình duyệt đầy / ghi hỏng
  // thì trong phiên này vẫn nhớ đơn nào đã báo — không bị báo lặp mỗi vòng.
  function luuState(s) {
    kiemSoTheoDoi(s);   // 1.2: tự kiểm sổ theo dõi trước khi ghi
    stateBoNho = JSON.parse(JSON.stringify(s));
    try { KHO.setItem(KEY, JSON.stringify(s)); }
    catch (e) { baoKhoDay(e); }
    try { KHO.setItem(KEY_THEO_DOI, JSON.stringify(s.theoDoi || {})); } catch (e) {}   // 1.2: bản sao sổ theo dõi
  }

  // ---------- hàng chờ gửi Lark: không để rơi tin ----------

  // SỬA Ở BẢN MỚI: hàng chờ cũng giữ 1 bản trong bộ nhớ trang. Trước đây nếu
  // bộ nhớ trình duyệt đầy (không ghi được) thì hàng chờ luôn rỗng -> KHÔNG
  // tin nào được gửi, kể cả tin báo đơn, mà không có dấu hiệu gì.
  function docHangCho() {
    if (hangChoBoNho) return JSON.parse(JSON.stringify(hangChoBoNho));
    try { const a = JSON.parse(KHO.getItem(KEY_HANG_CHO) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function luuHangCho(a) {
    // 1.1.9: quá 50 tin thì bỏ tin hệ thống cũ nhất trước (trước: cắt tin cũ nhất bất kể loại, không ghi gì -> có thể mất tin báo đơn)
    let bo = 0;
    while (a.length > 50) { let i = a.findIndex(function (t) { return t && t.dich === 'he_thong'; }); if (i < 0) i = 0; a.splice(i, 1); bo++; }
    if (bo) log('hàng chờ Lark quá 50 tin: bỏ ' + bo + ' tin cũ');
    hangChoBoNho = JSON.parse(JSON.stringify(a));
    try { KHO.setItem(KEY_HANG_CHO, JSON.stringify(a)); } catch (e) { baoKhoDay(e); }
    soTinTonDong = a.length;
  }

  // Bộ nhớ trình duyệt của trang đầy: script vẫn chạy nhờ bản trong bộ nhớ
  // trang, nhưng tải lại trang thì mất bản đó -> báo người biết (6 tiếng/lần).
  function baoKhoDay(e) {
    log('KHÔNG ghi được vào bộ nhớ trình duyệt', e);
    khoDay = true;
    if (Date.now() - lanBaoKhoDay < 6 * 3600000) return;
    lanBaoKhoDay = Date.now();
    tinHeThong('bộ nhớ trình duyệt của trang bị đầy, không ghi được dữ liệu. Script vẫn canh bình thường,'
      + ' nhưng mỗi lần tải lại trang có thể báo lặp đơn cũ. Cần báo người phụ trách kỹ thuật.');
  }

  // HAI NHÓM LARK TÁCH RIÊNG:
  //   dich = 'don'      -> nhóm Hoả tốc, chỉ có tin báo đơn
  //   dich = 'he_thong' -> nhóm Cảnh báo hệ thống, mọi tin (Thông báo hệ thống)
  // Mỗi tin trong hàng chờ mang theo đích của nó, nên lúc gửi lại vẫn về đúng nhóm.
  function diaChiGui(dich) {
    if (dich === 'qua_han' && (CAU_HINH.WEBHOOK_URL_QUA_HAN || '').indexOf('http') === 0) return CAU_HINH.WEBHOOK_URL_QUA_HAN;
    const u = CAU_HINH.WEBHOOK_URL_HE_THONG || '';
    // Chưa dán webhook nhóm mới thì tạm về nhóm cũ, thà báo nhầm nhóm còn hơn mất tin
    if (dich === 'he_thong' && u.indexOf('http') === 0) return u;
    return CAU_HINH.WEBHOOK_URL;
  }

  function guiLark(text, dich, tienToId, them) {
    const heThong = dich === 'he_thong', quaHan = dich === 'qua_han';
    const tuKhoa = heThong ? CAU_HINH.TU_KHOA_BAT_BUOC_HE_THONG
      : quaHan ? CAU_HINH.TU_KHOA_BAT_BUOC_QUA_HAN : CAU_HINH.TU_KHOA_BAT_BUOC;
    if (tuKhoa && text.indexOf(tuKhoa) === -1 && !(quaHan && /chưa in|chưa quét/.test(text))) text = text + ' [' + tuKhoa + ']';   // bot Quá hạn có cả từ khoá "in"
    const a = docHangCho();
    const tinMoi = {
      id: (tienToId || '') + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
      text: text, thu: 0, dich: heThong ? 'he_thong' : quaHan ? 'qua_han' : 'don',
    };
    if (them && them.gioXin) tinMoi.gioXin = String(them.gioXin);   // 1.2: giờ khách xin huỷ (dòng thân thẻ cam)
    if (them && them.gom) tinMoi.gom = them.gom;   // 1.3.4: danh sách đơn quá hạn để nơi tổng gom 1 tin
    if (them && them.goc) tinMoi.goc = String(them.goc).slice(0, 600);   // 1.3.1: tin gốc của đơn (hàng, giờ đặt, ĐVVC) cho thẻ mẫu mới
    a.push(tinMoi);
    luuHangCho(a);
    log('xếp hàng gửi Lark:', text);
    dayHangCho();
  }

  // Tin về tình trạng máy móc, không phải tin báo đơn -> luôn về nhóm hệ thống.
  // Dạng tin:  [Hệ thống] Canh đơn hoả tốc · SMH TikTok — <chuyện gì đang xảy ra>
  function tinHeThong(noiDung) {
    if (KE && !/^đã canh lại bình thường/.test(String(noiDung))) { log('chạy ké: chỉ ghi nhật ký, không nhắn nhóm — ' + noiDung); return; }
    // Bản 6.4.4: hết lỗi -> bỏ tin lỗi còn kẹt trong hàng chờ, ghi nguyên nhân, không gửi trùng "đã canh lại"
    if (/^đã canh lại bình thường/.test(noiDung)) {
      try {
        const a = docHangCho(), giu = [];
        let boDangXuat = false, soBo = 0;
        for (const t of a) {
          const loi = t.dich === 'he_thong' && !/🧪|đã canh lại/.test(t.text)
            && /đăng xuất|mất phiên|không đọc được dữ liệu|xác minh|chặn|từ chối lượt hỏi|tự khởi động lại/.test(t.text);
          if (loi) { soBo++; if (/đăng xuất|mất phiên/.test(t.text)) boDangXuat = true; } else giu.push(t);
        }
        if (giu.some(function (t) { return /đã canh lại bình thường/.test(t.text); })) { if (soBo) luuHangCho(giu); log('bỏ tin "đã canh lại" trùng'); return; }
        const truoc = Number(KHO.getItem(KEY + '_canhlai') || 0);
        if (Date.now() - truoc < 3 * 60000) { if (soBo) luuHangCho(giu); log('bỏ tin "đã canh lại" trùng'); return; }
        KHO.setItem(KEY + '_canhlai', String(Date.now()));
        if (soBo) { luuHangCho(giu); soTinTonDong = giu.length; log('hết lỗi: bỏ ' + soBo + ' tin lỗi còn kẹt chưa gửi'); }
        const m = /gián đoạn khoảng (\d+) phút/.exec(noiDung), soPhut = m ? Number(m[1]) : 0;
        const mh = Number(KHO.getItem(KEY + '_manghong') || 0);
        const lyDo = (mh && Date.now() - mh < (soPhut + 2) * 60000) ? 'mất mạng' : (boDangXuat ? 'đăng xuất' : '');
        if (lyDo) noiDung = noiDung.replace(/\.$/, '') + ' · ' + lyDo + '.';
      } catch (e) {}
    }
    guiLark(CAU_HINH.TIEN_TO_HE_THONG + CAU_HINH.TEN_HE_THONG + ' · ' + TEN + (MAY.ten ? ' · ' + MAY.ten : '')
      + ' — ' + noiDung, 'he_thong');
  }

  // ---------- DỰNG THẺ LARK (message card, mẫu C — tối giản) ----------
  // Script vẫn soạn tin chữ như cũ (giữ nguyên mọi logic), tới lúc gửi mới
  // "đóng khung" thành thẻ: tiêu đề màu nói ý chính, thân 1–2 dòng, chân thẻ
  // ghi chú nhỏ. Tin nào không nhận ra mẫu thì vẫn thành thẻ chung, không mất.
  // lon = dòng chữ to (tên hàng / mã đơn), than = dòng thường, chan = dòng nhỏ xám
  function the(mau, tieuDe, than, chan, lon) {
    const el = [];
    if (lon) el.push({ tag: 'markdown', content: '**' + lon + '**', text_size: 'heading' });
    if (than) el.push({ tag: 'markdown', content: than });
    if (chan) el.push({ tag: 'markdown', content: "<font color='grey'>" + boMd(chan) + '</font>', text_size: 'notation' });
    return { msg_type: 'interactive', card: { schema: '2.0',
      header: { template: mau, title: { tag: 'plain_text', content: tieuDe, text_size: 'normal' } },
      body: { elements: el } } };
  }
  function vietHoaDau(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function boMd(s) { return String(s || '').replace(/([*_~`\[\]])/g, '\\$1'); }
  function gioPhut() { const d = new Date(); return hai(d.getHours()) + ':' + hai(d.getMinutes()); }
  // "1 đơn hoả tốc SMH Shopee: HÀNG\n09:33 - 01/10/2026 - MÃ (SPX Instant)"
  function tachTinDon(s) {
    const m = /^(\d+) đơn hoả tốc (.+?): ([\s\S]*?)\n(\d\d:\d\d) - (\d\d\/\d\d)\/\d{4} - (\S+?)(?: \(([^()]+)\))?$/.exec(s);
    return m ? { n: m[1], ten: m[2], hang: m[3].replace(/\n/g, ' '), gio: m[4], ngay: m[5], ma: m[6], vc: m[7] || '' } : null;
  }
  // 1.3.1 (29/12, anh Cao chốt mẫu tin mới — canh-don/mau-tin/MAU-CHOT-2912.md): dòng 1 = tiêu đề thẻ (hiện được trên màn
  // hình khoá). Cỡ chữ (anh Cao 29/12 15:37 sau khi xem thẻ thử): dòng 1 to như bản cũ = tiêu đề cỡ mặc định của Lark (đo thật
  // 16px đậm, bằng dòng hàng 'heading' của thẻ cũ; trước để 'normal' chỉ 14px); dòng phụ ~80% dòng 1 = 'notation' (đo thật 12px,
  // 75% — cỡ có sẵn gần 80% nhất, 'normal' 14px là 87,5%). Không có chữ "hoả tốc" trong thẻ (tin chữ thô vẫn giữ mẫu cũ để nơi
  // tổng chống trùng). [shop] viết liền: SMH🟠 / THHX🟠 (Shopee), SMH⚫ / THHX⚫ (TikTok).
  // nho = dòng phụ đặt trước (vd "@Tất cả", "Khách xin huỷ lúc 14:20"), cùng cỡ dòng phụ.
  function the2(mau, tieuDe, dongTo, nho) {
    const el = [];
    if (nho) el.push({ tag: 'markdown', content: nho, text_size: 'notation' });
    if (dongTo) el.push({ tag: 'markdown', content: dongTo, text_size: 'notation' });
    return { msg_type: 'interactive', card: { schema: '2.0',
      header: { template: mau, title: { tag: 'plain_text', content: tieuDe } },
      body: { elements: el } } };
  }
  // dòng to của tin đơn: "[shop ]HH:mm dd/MM · MÃ · ĐVVC" (d = tachTinDon; thiếu phần nào thì bỏ phần đó, không để " · " thừa)
  function dongDon(d, coShop) {
    if (!d) return '';
    const tm = /(?:^|\s*·\s*)thanh toán (\d\d:\d\d)$/.exec(d.vc || ''), vc = tm ? d.vc.slice(0, tm.index) : (d.vc || '');
    const gio = d.gio ? d.gio + (d.ngay ? ' ' + d.ngay : '') : '';
    const phan = [gio, d.ma, vc, tm ? 'thanh toán ' + tm[1] : ''].filter(Boolean).join(' · ');
    return boMd((coShop ? SHOP_THE + ' ' : '') + phan);
  }
  // tên hàng cho tiêu đề: không đọc được hàng thì dùng mã đơn
  function hangThe(d, ma) {
    const h = d && d.hang && d.hang.indexOf(CAU_HINH.CHUA_DOC_DUOC_HANG) === -1 ? d.hang : '';
    return h || ma || (d && d.ma) || '';
  }
  // tin 3 dòng ("ĐÃ HUỶ …" / "KHÁCH XIN HUỶ …" / tin gốc lưu ở hàng chờ) -> d
  function tachTin3Dong(nd) {
    let x = String(nd || '');
    if (/\n\(/.test(x)) x = x.replace(/\n\(/, '\n').replace(/\)$/, '');   // thân tin huỷ bọc ngoặc: (HÀNG\nmốc (VC))
    let g = x.split('\n');
    if (g.length >= 3 && g[0].indexOf(':') === -1) g = [g[0] + ': ' + g[1]].concat(g.slice(2));
    return tachTinDon(g.join('\n'));
  }
  function dongMay() { return gioPhut() + (MAY.ten ? ' · Máy ' + MAY.ten : ''); }
  // Bản 9.0/6.0: thẻ NGẮN — nhìn biểu tượng là biết. Script vẫn soạn tin chữ như cũ,
  // tới lúc gửi mới dựng thẻ; Lark từ chối thẻ thì gửi lại bằng tin chữ.
  // 1.3.1: bot nhóm hệ thống đòi từ khoá "Hệ thống" (đúng chữ hoa — thử thật 29/12: "hệ thống" thường bị từ chối 19024; Lark đọc cả
  // tiêu đề, thân, nhãn). Thẻ hệ thống mẫu mới không còn chân "[Hệ thống]" -> gắn NHÃN "Hệ thống" nhỏ ở góc tiêu đề.
  function dungThe(text, tin) {
    const c = dungThe0(text, tin);
    try { if (/^\[Hệ thống\] /.test(String(text || '')) && c.card && c.card.header) c.card.header.text_tag_list = [{ tag: 'text_tag', text: { tag: 'plain_text', content: 'Hệ thống' }, color: 'neutral' }]; } catch (e) {}
    return c;
  }
  function dungThe0(text, tin) {   // 1.2: tin = mục hàng chờ (gioXin = giờ khách xin huỷ; 1.3.1: goc = tin gốc của đơn)
    const s = String(text || '').replace(/ \[(hoả tốc|Hệ thống|hạn)\]$/, '');
    const goc = tin && tin.goc ? tachTin3Dong(tin.goc) : null;
    let m;
    // --- tin nhóm Quá hạn / thử kết nối: "⏰ SMH 🟠 · 3 đơn chưa xử lý · hạn 12h · Quá hạn\n<mã>" (nhóm Quá hạn, giữ mẫu cũ) ---
    if ((m = /^(⏰|🚚|🖨|🧪) (.+)(?:\n([\s\S]*))?$/u.exec(s)) && (/hạn/.test(m[2]) || m[1] === '🖨' || m[1] === '🚚')) {
      const mau = m[1] === '⏰' ? 'orange' : m[1] === '🚚' ? 'blue' : m[1] === '🖨' ? 'red' : 'turquoise';
      return the(mau, m[1] + ' ' + m[2], '', m[3] ? m[3] : gioPhut());
    }
    // --- tin hệ thống (nhóm Cao hệ thống): "❌SMH🟠 đăng xuất, cần đăng nhập lại" / "14:11 · Máy CAO PC" ---
    if ((m = /^\[Hệ thống\] (.+?) · (.+?) — ([\s\S]*)$/.exec(s))) {
      const nd = m[3].replace(/\.$/, ''), chan = dongMay();
      let r;
      if ((r = /^đã canh lại bình thường(?: \(gián đoạn khoảng (\d+) phút\))?(?: · (.+))?/.exec(nd)))
        return the2('green', '✅' + SHOP_THE + ' đã canh lại' + (r[1] ? ', nghỉ ' + r[1] + ' phút' : '') + (r[2] ? ' (' + r[2] + ')' : ''), boMd(chan));
      if (/^🧪/.test(nd)) return the2('blue', '🧪' + SHOP_THE + ' ' + nd.replace(/^🧪 /, ''), boMd(chan));
      // bản 9.8: thẻ cho tin nhắc size / tự cập nhật (tin PHỤ, giữ tiêu đề riêng "… · Shop SMH Shopee")
      const shopNs = 'Shop ' + CAU_HINH.VIET_TAT + ' ' + CAU_HINH.TEN_SAN;
      if ((r = /^💬 (\S+) · ([\s\S]+)$/.exec(nd))) return the('green', '💬 Đã nhắn nhắc size 8li · ' + shopNs, boMd(r[2]), chan, boMd(r[1]));
      if ((r = /^✋ (\S+) · ([\s\S]+?) — ([\s\S]+)$/.exec(nd))) return the('yellow', '✋ Nhắc size 8li cần nhắn tay · ' + shopNs, boMd(r[2] + ' — ' + r[3]), chan, boMd(r[1]));
      if ((r = /^nhắc size 8li: chưa gửi được tin cho đơn (\S+) \(([\s\S]+?)\)\. Cần nhắn tay cho khách: ([\s\S]+)$/.exec(nd)))
        return the('yellow', '💬 Nhắc size 8li chưa được gửi · ' + shopNs, boMd('Lý do: ' + r[2] + '\nCần nhắn tay cho khách: ' + r[3]), chan, boMd(r[1]));
      if ((r = /^✅ đã tự cập nhật lên bản ([\d.]+)\s*(.*)$/.exec(nd))) return the2('green', '✅' + SHOP_THE + ' đã lên bản ' + r[1], boMd(chan));
      if (/^⚠ GitHub đã có bản/.test(nd)) return the2('orange', '⚠️' + SHOP_THE + ' chưa tự cập nhật', boMd(chan), boMd(nd.replace(/^⚠ /, '')));
      // 1.2.4: tin ⚠ là tin THÔNG TIN (máy đã tự chạy tiếp) -> thẻ vàng; thẻ đỏ chỉ cho lỗi cần người.
      if (/^⚠ /.test(nd)) return the2('yellow', '⚠️' + SHOP_THE + ' lưu ý', boMd(chan), boMd(vietHoaDau(nd.replace(/^⚠ /, ''))));
      const ds = [
        [/đăng xuất|mất phiên/, function () { return 'đăng xuất, cần đăng nhập lại'; }],
        [/xác minh|captcha/i, function () { return 'cần xác minh'; }],
        [/^không đọc được dữ liệu (\d+) phút/, function (x) { return 'không đọc được ' + x[1] + ' phút'; }],
        [/tự khởi động lại/, function () { return 'tự sửa không được'; }],
        [/chặn tải danh sách đơn/, function () { return 'TikTok chặn tải đơn'; }],   // bản 6.3
        [/từ chối lượt hỏi của script/, function () { return 'TikTok chặn script'; }],
        [/từ chối lượt hỏi \(mã/, function () { return 'TikTok từ chối (mã 10000)'; }],
        [/đồng hồ máy đang lệch khoảng (\d+) phút/, function (x) { return 'lệch giờ ' + x[1] + ' phút'; }],
        [/đã (\d+) ngày không thấy đơn/, function (x) { return x[1] + ' ngày không có đơn'; }],
        [/bộ nhớ/, function () { return 'bộ nhớ trang đầy'; }],
        [/múi giờ (UTC[+-]?[\d.]+)/, function (x) { return 'sai múi giờ (' + x[1] + ')'; }],   // 1.1.4
        [/^(quá hạn mốc \S+ lỗi \d+ phút|không kiểm được chưa in \d+ phút|Lark từ chối tin .+)/, function (x) { return x[1]; }],
      ];
      for (let i = 0; i < ds.length; i++) {
        const x = ds[i][0].exec(nd);
        const nhac = /\(nhắc lần (\d+)\)/.exec(nd);
        if (x) return the2('carmine', '❌' + SHOP_THE + ' ' + ds[i][1](x) + (nhac ? ' · nhắc lần ' + nhac[1] : ''), boMd(chan));
      }
      return the2('carmine', '❌' + SHOP_THE + ' cần kiểm tra', boMd(chan), boMd(vietHoaDau(nd)));
    }
    // --- 2. còn N phút (GẤP còn hạn): gọi @Tất cả ---
    if ((m = /^\(GẤP\) (\S+) (.+?) chỉ còn (\d+) phút để xử lý đơn hoả tốc/.exec(s))) {
      return the2('red', '🚨Còn ' + m[3] + ' phút: ' + hangThe(goc, m[1]), goc ? dongDon(goc, true) : boMd(SHOP_THE + ' ' + m[1]),
        /<at /.test(s) ? '<at id=all></at>' : '');
    }
    // --- 3. quá hạn (công tắc nơi tổng đang tắt) ---
    if ((m = /^\(GẤP\) (\S+) (.+?) ĐÃ QUÁ HẠN/.exec(s))) {
      return the2('red', '⛔Quá hạn: ' + hangThe(goc, m[1]), goc ? dongDon(goc, true) : boMd(SHOP_THE + ' ' + m[1]));
    }
    // --- 9. tin gộp — đơn đặt trong đêm, nhân sự đã xử lý trước giờ canh: mỗi đơn 1 dòng "[SKU] x[số lượng] · [mã đơn]" ---
    if ((m = /^✅ Trước (\S+) đã xử lý (\d+) đơn hoả tốc\n([\s\S]*)$/.exec(s)))
      return the2('green', '✅Trước ' + m[1] + ' đã xử lý ' + m[2] + ' đơn: ' + SHOP_THE, boMd(m[3]));
    // --- 4. đã xử lý ---
    if ((m = /^ĐÃ XỬ LÝ trong vòng (\d+) phút \((\d+) đơn hoả tốc (.+?): ([\s\S]*) \| (\S+?)(?: \(([^()]+)\))?\)$/.exec(s))) {
      const d = goc || { ma: m[5], vc: m[6] || '' };
      if (!d.vc && m[6]) d.vc = m[6];
      const hang = m[4].replace(/\s*\n\s*/g, ', ');
      return the2('green', '✅Đã xử lý sau ' + m[1] + ' phút: ' + (hang.indexOf(CAU_HINH.CHUA_DOC_DUOC_HANG) === -1 && hang ? hang : m[5]), dongDon(d, true));
    }
    // --- 5, 7, 8: khách xin huỷ / huỷ sau khi xử lý / giao thất bại (thân 3 dòng như tin ĐÃ HUỶ) ---
    if ((m = /^(ĐÃ HUỶ SAU KHI XỬ LÝ|KHÁCH XIN HUỶ|GIAO THẤT BẠI) /.exec(s))) {
      const nd = s.slice(m[0].length);
      const d = tachTin3Dong(nd) || goc;
      const ma = d ? '' : ((/\b([0-9A-Z]{14}|\d{18})\b/.exec(nd) || [])[1] || '');
      const to = d ? dongDon(d, true) : boMd(SHOP_THE + ' ' + nd.replace(/\s*\n\s*/g, ' '));
      if (m[1] === 'KHÁCH XIN HUỶ')
        return the2('orange', '⚠️Khách xin huỷ: ' + hangThe(d, ma), to, 'Khách xin huỷ lúc ' + ((tin && tin.gioXin) || gioPhut()));
      if (m[1] === 'GIAO THẤT BẠI') return the2('red', '↩️Giao thất bại: ' + hangThe(d, ma), to);   // 1.2.1
      return the2('grey', '❌Đã huỷ sau xử lý: ' + hangThe(d, ma), to);
    }
    // --- 6. khách huỷ ---
    if (/^ĐÃ HUỶ /.test(s)) {
      const d = tachTin3Dong(s.slice(7)) || goc;
      if (d) return the2('grey', '❌Đã huỷ: ' + hangThe(d), dongDon(d, true));
      return the2('grey', '❌Đã huỷ: ' + SHOP_THE, boMd(s.slice(7).replace(/\s*\n\s*/g, ' ')));
    }
    // --- 1. đơn mới: "🔥SMH🟠CUỘN CHUN MÀU TRẮNG,CÓ KIM x1" / "14:11 29/12 · 2612296KUC5WXF · SPX Instant" ---
    const d = tachTinDon(s);
    if (d) return the2('orange', '🔥' + SHOP_THE + hangThe(d), dongDon(d, false));
    // --- không nhận ra mẫu: vẫn gửi thành thẻ chung ---
    const dong = s.split('\n');
    return the('turquoise', dong[0].slice(0, 90), boMd(dong.slice(1).join('\n')), '');
  }

  // xong(ok, loai): loai = 'tu_choi' (Lark trả lời nhưng không nhận tin) hoặc
  // 'mang' (không liên lạc được). SỬA Ở BẢN MỚI: có hạn chót riêng — trước đây
  // nếu tiện ích Tampermonkey không bao giờ gọi lại thì cờ "đang gửi" kẹt mãi,
  // KHÔNG tin nào (kể cả tin báo đơn) được gửi nữa cho tới khi F5.
  /* ==========================================================================
     NƠI TỔNG (bản 1.0.x — 17/12/2026)
     Mọi máy gửi tin và tín hiệu "còn sống" về 1 nơi tổng (Google Apps Script).
     Nơi tổng chống trùng (2 máy cùng thấy 1 đơn chỉ báo 1 lần), và khi không còn
     máy nào đọc được đơn quá 5 phút trong giờ canh thì nhắn nhóm Cao hệ thống +
     gọi đổ chuông Cao. Nơi tổng lỗi/chậm -> máy tự gửi thẳng Lark như cũ (phương án B).
     Mỗi máy có tên riêng (ô hiện lúc mới cài; sau đó bấm 3 lần vào chấm nhỏ góc
     trái dưới để mở cấu hình). Chỉ máy tick "hiện bảng đầy đủ" mới hiện ô to.
     ========================================================================== */
  const HUB_URL = BI_MAT.HUB_URL || 'https://script.google.com/macros/s/AKfycby0UVAKWlJjNywXoP8iC68d7bcz4FV99xOpZ370Rc0gU13E7t4dS4Qxpxbq5OJUb5Sy4A/exec';
  const FILE_HUB = 'tiktok';   // bản 1.1: 1 bản cho 2 shop
  const SAN_HUB = CAU_HINH.TEN_SAN === 'Shopee' ? 'shopee' : 'tiktok';
  const HUB = { token: String(GM_getValue('hub_token', '') || ''), hong: 0, song: { tt: '', t: 0 }, kt: 0, baoKt: 0, loiTu: 0, thuDangKy: 0, moTam: false, loi: '', choSong: null };
  let MAY = (function () { try { return JSON.parse(GM_getValue('may_canh', '{}') || '{}') || {}; } catch (e) { return {}; } })();
  function luuMay(c) { MAY = c; try { GM_setValue('may_canh', JSON.stringify(c)); } catch (e) {} }
  function coHub() { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(HUB_URL); }

  function hubGoi(d, cb, hanMs) {
    if (!coHub()) { if (cb) cb(null); return; }
    let xong = false;
    const ket = function (j) { if (xong) return; xong = true; if (cb) cb(j); };
    try {
      GM_xmlhttpRequest({
        method: 'POST', url: HUB_URL, headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        data: JSON.stringify(d), timeout: hanMs || 15000,
        onload: function (r) {
          let j = null; try { j = JSON.parse(r.responseText); } catch (e) {}
          if (j && j.kt) { HUB.kt = Number(j.kt); kiemNoiTong(); }
          if (j && j.cai && typeof j.cai === 'object') { try { const cu = GM_getValue('cai_noi_tong', ''), moi = JSON.stringify({ qh: Number(j.cai.qh) === 1 ? 1 : 0, gap: Number(j.cai.gap) === 0 ? 0 : 1, nghi: Array.isArray(j.cai.nghi) ? j.cai.nghi.filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x); }).slice(0, 60) : [] }); if (cu !== moi) { GM_setValue('cai_noi_tong', moi); log('công tắc nơi tổng: ' + moi); } } catch (e) {} }   // 1.2.7
          if (j) HUB.loiTu = 0; else hubKhongTraLoi();
          if (j && j.loi === 'can_dang_ky') { HUB.token = ''; GM_setValue('hub_token', ''); }
          ket(j);
        },
        onerror: function () { hubKhongTraLoi(); ket(null); }, ontimeout: function () { hubKhongTraLoi(); ket(null); },
      });
    } catch (e) { ket(null); }
  }
  // 1.1.8: nơi tổng không trả lời (sập, lỗi mạng Google) liền 10 phút trong giờ canh -> máy Main báo thẳng nhóm hệ thống, 1 lần/giờ.
  function hubKhongTraLoi() {
    try {
      if (!HUB.loiTu) HUB.loiTu = Date.now();
      if (!MAY.cao || !trongGioLamViec()) return;
      const tre = Date.now() - HUB.loiTu;
      if (tre < 10 * 60000 || Date.now() - HUB.baoKt < 60 * 60000) return;
      HUB.baoKt = Date.now();
      tinHeThong('lỗi: nơi tổng không trả lời ' + Math.round(tre / 60000) + ' phút — tin đơn vẫn gửi thẳng Lark, nhưng máy văng sẽ KHÔNG có cảnh báo. Cần mở trang nơi tổng kiểm tra.');
    } catch (e) {}
  }
  async function sha256Hex(s) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('');
  }
  // Đăng ký máy với nơi tổng: máy có link Lark thì tự nhận, máy mới cần mã ghép (tạo trên máy Cao).
  async function hubDangKy(ma) {
    if (!coHub() || !MAY.ten) return { ok: false, loi: 'chua_dat_ten' };
    HUB.thuDangKy = Date.now();
    const d = { loai: 'dang_ky', ten: MAY.ten, cao: !!MAY.cao, token: HUB.token, file: FILE_HUB, ban: PHIEN_BAN };
    if (!HUB.token) {
      if ((CAU_HINH.WEBHOOK_URL_HE_THONG || '').indexOf('https://') === 0) {
        try { d.k = await sha256Hex(CAU_HINH.WEBHOOK_URL_HE_THONG); } catch (e) {}
        d.hooks = { don: CAU_HINH.WEBHOOK_URL, he_thong: CAU_HINH.WEBHOOK_URL_HE_THONG, qua_han: CAU_HINH.WEBHOOK_URL_QUA_HAN };
      }
      if (ma) d.ma = String(ma).trim();
    }
    return new Promise(function (res) {
      hubGoi(d, function (j) {
        if (j && j.ok && j.token) { HUB.token = j.token; GM_setValue('hub_token', j.token); HUB.loi = ''; try { const tb = document.getElementById('__hoatoc_thieu_link'); if (tb) tb.remove(); } catch (e) {} log('nơi tổng: đã nối máy "' + MAY.ten + '"');
          if (d.cao && j.main === false) { luuMay(Object.assign({}, MAY, { cao: false })); HUB.loi = 'máy Main là "' + (j.main_ten || '') + '", máy này chạy như máy phụ'; log('nơi tổng: ' + HUB.loi); try { veO(); } catch (e) {} }
          if (HUB.choSong) { const c = HUB.choSong; HUB.choSong = null; hubSong(c[0], c[1]); } }
        else HUB.loi = j ? (j.loi || 'lỗi') : 'không liên lạc được';
        res(j || { ok: false, loi: 'mang' });
      });
    });
  }
  // Tín hiệu còn sống. tt: 'ok' (vừa đọc được đơn) | 'dang_xuat' | 'xac_minh' | 'loi'. Tối đa 1 lần/55 giây nếu không đổi.
  function hubSong(tt, chiTiet) {
    try {
      if (!coHub()) return;
      if (!HUB.token) { HUB.choSong = [tt, chiTiet]; if (MAY.ten && Date.now() - HUB.thuDangKy > 90000) hubDangKy(); return; }   // 1.1.1: thử lại 90 giây/lần để tự vào khi máy Cao mở ghép
      const now = Date.now();
      if (HUB.song.tt === tt && now - HUB.song.t < 55000) return;
      HUB.song = { tt: tt, t: now };
      hubGoi({ loai: 'song', token: HUB.token, nguon: KE ? 'ke' : 'san', trang: location.hostname, san: SAN_HUB, shop: CAU_HINH.VIET_TAT, tt: tt,
        ck: CAU_HINH.CHU_KY_GIAY, ban: PHIEN_BAN, ct: String(chiTiet || '').slice(0, 80) }, function (j) {
        if (!j || !j.ok) HUB.song.t = 0;   // hỏng thì lần sau gửi lại ngay
      });
    } catch (e) {}
  }
  // 1.3.1 (anh Cao 29/12): (1) từ 7h00 tới giờ canh: 2 phút đọc thử sàn 1 lần, chỉ báo nơi tổng tình trạng (ok / đăng xuất /
  // lỗi) để nơi tổng báo lỗi sớm — KHÔNG xử lý, KHÔNG báo đơn (đơn trước giờ canh vẫn vào tin gộp đầu ngày như cũ).
  // (2) ngoài giờ: 2,5 phút gửi 1 tín hiệu 'ngoai_gio' để nơi tổng biết CAO PC còn mạng (mất mạng quá 10 phút báo cả đêm).
  // Dự phòng: tín hiệu hỏng thì hubSong tự gửi lại lượt sau; đọc thử hỏng thì báo 'loi' như giờ canh.
  function trongGioKiemSom() {
    const d = new Date();
    if (CAU_HINH.NGAY_TRONG_TUAN && CAU_HINH.NGAY_TRONG_TUAN.indexOf(d.getDay()) === -1) return false;
    const p = d.getHours() * 60 + d.getMinutes();
    return p >= ((CAU_HINH.GIO_KIEM_LOI || 7) * 60 + (CAU_HINH.PHUT_KIEM_LOI || 0)) && p < (CAU_HINH.GIO_BAT_DAU * 60 + CAU_HINH.PHUT_BAT_DAU);
  }
  function nhipDem() {
    if (Date.now() - (HUB.demT || 0) < 150000) return;
    HUB.demT = Date.now();
    hubSong('ngoai_gio', 'ngoài giờ canh');
  }
  async function kiemSom() {
    if (KE || Date.now() - (HUB.somT || 0) < 120000) { nhipDem(); return; }
    if (typeof nghiDenKhi !== 'undefined' && Date.now() < nghiDenKhi) { nhipDem(); return; }
    HUB.somT = Date.now(); HUB.demT = Date.now();
    if (dangOTrangDangNhap()) { hubSong('dang_xuat', 'kiểm sớm'); return; }
    if (navigator.onLine === false) return;
    let ket;
    try { ket = await layDonCoThuLai(); } catch (e) { ket = { loi: 'ngoai_le', chiTiet: String(e && e.message || e) }; }
    if (ket && ket.loi) {
      log('kiểm sớm: đọc thử hỏng', ket);
      hubSong(ket.loi === 'khong_co_phien' ? 'dang_xuat' : ket.loi === 'can_xac_minh' ? 'xac_minh' : 'loi', 'kiểm sớm: ' + (ket.chiTiet || ket.loi));
      return;
    }
    hubSong('ok', 'kiểm sớm');
  }
  // Nơi tổng ngừng kiểm (trigger chết) quá 10 phút trong giờ canh -> báo thẳng nhóm hệ thống, 1 lần/giờ.
  function kiemNoiTong() {
    try {
      if (!HUB.kt || !trongGioLamViec() || !MAY.cao) return;
      const tre = Date.now() - HUB.kt;
      if (tre < 10 * 60000 || Date.now() - HUB.baoKt < 60 * 60000) return;
      HUB.baoKt = Date.now();
      tinHeThong('nơi tổng ngừng kiểm ' + Math.round(tre / 60000) + ' phút: máy văng sẽ KHÔNG có cuộc gọi báo. Cần mở trang Apps Script nơi tổng kiểm tra trigger.');
    } catch (e) {}
  }
  // 1.1.7: tin IM LẶNG cho nơi tổng (dich 'im'): nơi tổng chỉ ghi, KHÔNG gửi nhóm Lark.
  // Nơi tổng lỗi thì bỏ qua (không bao giờ gửi thẳng Lark tin này). Cần nơi tổng 1.1.7 trở lên.
  // 1.2.7: công tắc ở nơi tổng 1.3.1 (anh Cao 27/12): tin ĐÃ QUÁ HẠN vào nhóm (qh, mặc định TẮT) và tin còn 15 phút (gap, mặc
  // định BẬT). Máy nhớ giá trị nơi tổng trả về lần gần nhất; chưa nhận lần nào thì qh = tắt, gap = bật. Tắt -> không gửi nhóm
  // (kể cả đường gửi thẳng), chỉ báo im nơi tổng "CÔNG TẮC TẮT: …" để trang tổng vẫn ghi quá hạn / GẤP.
  function congTacNT(k) {
    try { const c = JSON.parse(GM_getValue('cai_noi_tong', '') || '{}'); if (c && (c[k] === 0 || c[k] === 1)) return c[k] === 1; } catch (e) {}
    return k === 'gap';
  }
  function guiGapTheoCongTac(k, text, goc) {
    if (congTacNT(k)) { guiLark(text, undefined, undefined, goc ? { goc: goc } : undefined); return; }
    log((k === 'qh' ? 'quá hạn' : 'còn 15 phút') + ': công tắc nơi tổng TẮT -> không gửi nhóm, chỉ báo nơi tổng · ' + text);
    baoNoiTongIm('CÔNG TẮC TẮT: ' + text);
  }
  function baoNoiTongIm(text) {
    try {
      if (!coHub() || !HUB.token || !text) return;
      hubGoi({ loai: 'tin', token: HUB.token, dich: 'im', text: String(text) }, function (j) { if (!j || !j.ok) log('nơi tổng chưa nhận tin im: ' + (j ? j.loi : 'mạng')); }, 15000);
    } catch (e) {}
  }
  // 1.2 (E4): máy vừa gửi THẲNG Lark 1 tin nhóm Hoả tốc (nơi tổng không trả lời / bận) -> báo im nơi tổng cùng
  // nội dung: nơi tổng ghi mã "đã báo" (tin huỷ thì đánh dấu đã huỷ) để đường dự phòng của nơi tổng (Nhanh.vn,
  // theo dõi huỷ, đối soát) không gửi trùng. Hỏng thì thử lại, tối đa 3 lần, cách 2 phút. Không bao giờ gửi Lark.
  function baoNoiTongDaGuiThang(text, lan) {
    try {
      lan = lan || 1;
      if (!coHub() || !HUB.token || !text) return;
      hubGoi({ loai: 'tin', token: HUB.token, dich: 'im', text: String(text) }, function (j) {
        if (j && j.ok) { log('đã báo im nơi tổng tin vừa gửi thẳng Lark (để nơi tổng không báo thay trùng)'); return; }
        if (lan < 3) setTimeout(function () { baoNoiTongDaGuiThang(text, lan + 1); }, 120000);
        else log('nơi tổng chưa nhận tin im sau 3 lần (tin đã gửi thẳng Lark): ' + String(text).split('\n')[0].slice(0, 80));
      }, 15000);
    } catch (e) {}
  }
  // Gửi 1 tin qua nơi tổng; hỏng/chậm thì gọi guiThang() để gửi thẳng Lark như cũ.
  function hubGuiTin(text, dich, bodyChuoi, xong, guiThangGoc, gom) {
    // 1.3.2 (anh Cao 1/1/2027: "Chỉ 2 chrome canh đơn thì mới báo nhóm thôi, còn tất cả chỉ báo nơi tổng"): máy KHÔNG phải Main
    // (MAY.cao = false, nơi tổng báo main=false) thì tin hệ thống không bao giờ gửi thẳng nhóm khi nơi tổng lỗi — chỉ máy Main gửi
    // thẳng (phương án B). Tin đơn / huỷ / nhắc hạn vẫn gửi thẳng như cũ.
    const guiThang = (dich === 'he_thong' && coHub() && !MAY.cao)
      ? function () { log('máy phụ: nơi tổng chưa nhận tin hệ thống -> không gửi thẳng nhóm (chỉ máy Main gửi) · ' + String(text).slice(0, 80)); xong(true, 'may_phu'); }
      : guiThangGoc;
    if (!coHub() || !HUB.token || Date.now() < HUB.hong) { guiThang(); return; }
    let body = null; try { body = JSON.parse(bodyChuoi); } catch (e) {}
    hubGoi({ loai: 'tin', token: HUB.token, dich: dich === 'he_thong' ? 'he_thong' : dich === 'qua_han' ? 'qua_han' : 'don', text: text, body: body, gom: gom || undefined },
      function (j) {
        if (j && j.ok) { HUB.khongTL = 0; if (j.trung) log('nơi tổng: tin này máy khác đã báo, bỏ trùng'); xong(true, j.trung ? 'hub_trung' : 'hub'); return; }
        if (j && j.tu_choi) { xong(false, 'tu_choi'); return; }
        // 1.1.9: không có trả lời (quá hạn / đứt mạng) lần đầu -> nơi tổng CÓ THỂ đã gửi rồi. Để tin trong hàng chờ,
        // vòng sau hỏi lại nơi tổng (nơi tổng chống trùng theo nội dung) — trước đây gửi thẳng ngay nên dễ báo 2 lần.
        // Lần thứ 2 liền vẫn không trả lời -> phương án B: gửi thẳng Lark như cũ.
        if (!j && !HUB.khongTL) { HUB.khongTL = 1; log('nơi tổng chưa trả lời tin -> giữ trong hàng chờ, vòng sau hỏi lại nơi tổng'); xong(false, 'mang'); return; }
        HUB.khongTL = 0;
        log('nơi tổng không nhận tin (' + (j ? j.loi : 'mạng/quá lâu') + ') -> gửi thẳng Lark');
        if (!j || j.loi !== 'can_dang_ky') HUB.hong = Date.now() + 5 * 60000;
        guiThang();
      }, 25000);   // 1.1.4: 15 -> 25 giây; nơi tổng (Apps Script) khởi động chậm mà máy đã gửi thẳng thì Lark nhận 2 tin
  }
  // 1.1.1: máy Main mở cửa ghép 15 phút -> máy mới chỉ cần đặt tên là tự vào nơi tổng, không cần mã.
  function moGhepMayMoi(xong) {
    const bao = xong || function (t) { alert(t); };
    if (!coHub()) { bao('Máy này chưa cài link nơi tổng.'); return; }
    if (!HUB.token) { bao('Máy này chưa nối nơi tổng nên chưa mở ghép được. Cần nối máy này trước (mã ghép hoặc máy Main khác mở ghép).'); return; }
    hubGoi({ loai: 'mo_ghep', token: HUB.token }, function (j) {
      if (j && j.ok) bao('Đã mở ghép tới ' + new Date(j.het).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + '. Trên máy mới: cài script, đặt tên máy, bấm Lưu. Máy đó tự nối trong 1–2 phút.');
      else bao(j && j.loi === 'chi_may_cao' ? 'Chỉ máy Main (máy Cao) mới mở ghép được.' : 'Chưa mở được ghép (' + (j ? j.loi : 'mạng') + '). Thử lại sau ít phút.');
    });
  }
  // 1.1.2: máy Main đặt/đổi mã dự phòng cố định. Mã do Cao tự gõ, chỉ gửi lên nơi tổng (nơi tổng cất bản băm).
  function datMaDuPhong() {
    if (!coHub()) { alert('Máy này chưa cài link nơi tổng.'); return; }
    if (!HUB.token) { alert('Máy này chưa nối nơi tổng nên chưa đặt mã được.'); return; }
    const ma = String(prompt('Mã dự phòng mới (6–12 chữ số). Máy mới gõ mã này vào ô "Mã ghép" là vào. Mã cũ sẽ hết dùng được.', '') || '').replace(/\D/g, '');
    if (!ma) return;
    if (ma.length < 6 || ma.length > 12) { alert('Mã cần 6–12 chữ số.'); return; }
    hubGoi({ loai: 'dat_ma_du_phong', token: HUB.token, ma: ma }, function (j) {
      if (j && j.ok) alert('Đã đặt mã dự phòng. Nhóm Lark hệ thống có tin báo (không kèm mã).');
      else alert(j && j.loi === 'chi_may_cao' ? 'Chỉ máy Main (máy Cao) mới đặt được mã dự phòng.' : 'Chưa đặt được mã (' + (j ? j.loi : 'mạng') + '). Thử lại sau ít phút.');
    });
  }
  function hubMenu() {
    if (HUB.menu) return;
    // 1.1.4: chạy ké trên trang mượn chỉ máy Main (máy Cao, tick "hiện bảng đầy đủ") có menu ghép máy / mã dự phòng
    if (KE && !MAY.cao) return;
    HUB.menu = true;
    try {
      if (KE) {
        GM_registerMenuCommand('Mở ghép máy mới (15 phút)', function () { moGhepMayMoi(); });
        GM_registerMenuCommand('Đặt mã dự phòng (máy Cao)', function () { datMaDuPhong(); });
        return;
      }
      GM_registerMenuCommand('Mở trang nơi tổng', function () { GM_openInTab(HUB_URL, { active: true }); });
      GM_registerMenuCommand('Mở Apps Script nơi tổng (sửa)', function () { GM_openInTab('https://script.google.com/home/projects/1QellaSnlv0T5sob_wmCWXcOTb5FlQ7YKcemy5jniQ5jr2xKwTXgiy41m/edit', { active: true }); });
      GM_registerMenuCommand('Mở ghép máy mới (15 phút)', function () { moGhepMayMoi(); });
      GM_registerMenuCommand('Đặt mã dự phòng (máy Cao)', function () { datMaDuPhong(); });
      GM_registerMenuCommand('Cấu hình máy này', function () { moCauHinhMay(false); });
    } catch (e) {}
  }
  function hubKhoiDong() {
    hubMenu();
    try {
      if (!MAY.ten) { if (!KE) setTimeout(function () { moCauHinhMay(true); }, 1500); return; }
      // 1.1.4: trang mượn không đăng ký lại mỗi lần mở trang khi máy đã có thẻ nối (tab TikTok lo việc đó);
      // thẻ hỏng thì lượt gửi kế tiếp tự xoá thẻ và hubSong tự đăng ký lại (phương án B).
      if (KE && HUB.token) return;
      hubDangKy();
    } catch (e) { log('nơi tổng: khởi động lỗi', e); }
  }

  // ---------- chấm nhỏ góc trái dưới (máy không hiện bảng) ----------
  // Bấm 1 lần: mở/đóng bảng tạm. Bấm 3 lần: mở cấu hình máy.
  let chamHen = null;
  function veCham(mau) {
    if (KE) return;
    let c = document.getElementById('__hoatoc_cham');
    if (!c) {
      c = document.createElement('div');
      c.id = '__hoatoc_cham';
      c.style.cssText = 'position:fixed;right:4px;bottom:4px;width:9px;height:9px;border-radius:50%;z-index:2147483647;cursor:pointer;opacity:.9;box-shadow:0 0 0 1px rgba(255,255,255,.7)';
      c.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (e.detail >= 3) { clearTimeout(chamHen); chamHen = null; moCauHinhMay(false); return; }
        if (e.detail === 1) {
          clearTimeout(chamHen);
          chamHen = setTimeout(function () { chamHen = null; HUB.moTam = !HUB.moTam; veO(); }, 450);
        } else { clearTimeout(chamHen); chamHen = null; }
      });
      (document.body || document.documentElement).appendChild(c);
    }
    if (c.style.background !== mau) c.style.background = mau;
  }

  // ---------- bảng cấu hình máy ----------
  function moCauHinhMay(lanDau) {
    try {
      const cu = document.getElementById('__hoatoc_may'); if (cu) cu.remove();
      const p = document.createElement('div');
      p.id = '__hoatoc_may';
      p.style.cssText = 'position:fixed;top:12%;left:50%;transform:translateX(-50%);z-index:2147483647;width:min(440px,92vw);box-sizing:border-box;'
        + 'background:#fff;color:#151311;border-radius:12px;padding:18px;font:15px/1.45 system-ui,"Segoe UI",sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.45)';
      const o = 'width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:8px 10px;border:1px solid #bbb;border-radius:8px;margin:4px 0 10px';
      const nut = 'font:600 15px system-ui,sans-serif;padding:9px 14px;border-radius:8px;border:1px solid #151311;cursor:pointer;margin:4px 6px 0 0';
      const coLink = (CAU_HINH.WEBHOOK_URL_HE_THONG || '').indexOf('https://') === 0;
      p.innerHTML = '<div style="font-weight:800;font-size:18px;margin-bottom:6px">' + (lanDau ? 'Đặt tên cho máy này' : 'Cấu hình máy canh đơn') + ' · ' + TEN_NGAN + '</div>'
        + '<label>Tên máy (VD: CAO PC, MacBook phòng live)<input id="__m_ten" style="' + o + '" maxlength="40"></label>'
        + '<label style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><input id="__m_cao" type="checkbox" style="width:18px;height:18px"> Máy này hiện bảng đầy đủ</label>'
        + '<div id="__m_ghep_o" style="display:none"><label>Mã ghép (gõ mã dự phòng; bỏ trống nếu máy Cao đã mở ghép)<input id="__m_ma" inputmode="numeric" style="' + o + '"></label></div>'
        + '<div id="__m_tt" style="font-size:13px;color:#5c5650;margin-bottom:8px"></div>'
        + '<div><button id="__m_luu" style="' + nut + 'background:#151311;color:#fff">Lưu</button>'
        + '<button id="__m_tao" style="' + nut + 'background:#fff;display:none">Mở ghép máy mới (15 phút)</button>'
        + '<button id="__m_ban" style="' + nut + 'background:#fff;display:none">Máy nào đã lên bản mới</button>'
        + '<button id="__m_dong" style="' + nut + 'background:#fff">Đóng</button></div>'
        + '<div id="__m_kq" style="margin-top:10px;font-weight:700"></div>';
      document.body.appendChild(p);
      // 1.3: trang/script khác có thể đè màu nút (Lưu chữ trắng nền trắng) -> ép màu bằng !important
      try { p.querySelectorAll('button').forEach((b) => { const den = b.id === '__m_luu'; b.style.setProperty('background', den ? '#151311' : '#fff', 'important'); b.style.setProperty('color', den ? '#fff' : '#151311', 'important'); b.style.setProperty('opacity', '1', 'important'); }); } catch (e) {}
      const $ = function (id) { return document.getElementById(id); };
      $('__m_ten').value = MAY.ten || '';
      $('__m_cao').checked = !!MAY.cao;
      const ve = function () {
        $('__m_ghep_o').style.display = (!HUB.token && !coLink) ? '' : 'none';
        $('__m_tao').style.display = (HUB.token && MAY.cao) ? '' : 'none';
        $('__m_ban').style.display = (coHub() && MAY.cao) ? '' : 'none';
        $('__m_tt').textContent = !coHub() ? 'Nơi tổng: chưa cài link' : HUB.token ? ('Đã nối nơi tổng' + (HUB.kt ? ' · nơi tổng kiểm lúc ' + new Date(HUB.kt).toLocaleTimeString('vi-VN') : '') + ' · bản ' + PHIEN_BAN)
          : ('Chưa nối nơi tổng' + (HUB.loi ? ' (' + HUB.loi + ')' : '') + ' · bản ' + PHIEN_BAN);
      };
      ve();
      $('__m_dong').onclick = function () { p.remove(); };
      $('__m_ban').onclick = function () { try { GM_openInTab(HUB_URL, { active: true }); } catch (e) { window.open(HUB_URL, '_blank'); } };
      $('__m_luu').onclick = async function () {
        const ten = $('__m_ten').value.trim();
        if (!ten) { $('__m_kq').textContent = 'Cần nhập tên máy.'; return; }
        const doiTen = ten !== MAY.ten || !!$('__m_cao').checked !== !!MAY.cao;
        luuMay(Object.assign({}, MAY, { ten: ten, cao: !!$('__m_cao').checked }));
        veO();
        $('__m_kq').textContent = 'Đang nối nơi tổng…';
        const j = (doiTen || !HUB.token) ? await hubDangKy($('__m_ma').value) : { ok: true };
        $('__m_kq').textContent = j.ok ? '✅ Đã lưu' + (HUB.token ? ' và nối nơi tổng.' : '.')
          : j.loi === 'can_ma_ghep' ? 'Đã lưu tên. Trên máy Cao: bấm biểu tượng Tampermonkey → "Mở ghép máy mới (15 phút)". Máy này tự nối trong 1–2 phút, không cần bấm gì thêm.'
          : j.loi === 'ma_ghep_sai' ? 'Mã ghép sai. Gõ lại mã dự phòng, hoặc bỏ trống mã và nhờ máy Cao mở ghép.'
          : j.loi === 'tam_khoa' ? 'Ghép bằng mã đang tạm khoá 1 giờ vì gõ sai nhiều lần. Bỏ trống mã và nhờ máy Cao mở ghép 15 phút.'
          : 'Đã lưu tên, chưa nối được nơi tổng (' + (j.loi || 'lỗi') + '). Máy vẫn tự gửi thẳng Lark.';
        ve();
        if (j.ok) setTimeout(function () { p.remove(); }, 1500);
      };
      $('__m_tao').onclick = function () {
        $('__m_kq').textContent = 'Đang mở ghép…';
        moGhepMayMoi(function (t) { $('__m_kq').textContent = t; });
      };
      setTimeout(function () { try { $('__m_ten').focus(); } catch (e) {} }, 50);
    } catch (e) { log('mở cấu hình máy lỗi', e); }
  }

  function guiMot(text, dich, xong, tin) {
    const DIA_CHI = diaChiGui(dich);
    const bodyChu = JSON.stringify({ msg_type: 'text', content: { text: text } });
    // Gửi dạng THẺ; nếu Lark từ chối thẻ thì gửi lại ngay bằng tin chữ cũ — không mất tin.
    let body = bodyChu, laThe = false;
    if (CAU_HINH.GUI_DANG_THE !== false) {
      try { body = JSON.stringify(dungThe(text, tin)); laThe = true; } catch (e) { log('dựng thẻ lỗi, gửi tin chữ:', e); }
    }
    let daXong = false;
    let hen = setTimeout(function () {
      log('gửi Lark quá ' + CAU_HINH.HAN_GUI_LARK_GIAY + ' giây không phản hồi, coi như hỏng');
      ketThuc(false, 'mang');
    }, CAU_HINH.HAN_GUI_LARK_GIAY * 1000);
    function ketThuc(ok, loai) {
      if (daXong) return;
      daXong = true;
      clearTimeout(hen);
      xong(ok, loai);
    }
    function guiDi() {
      try {
        if (typeof GM_xmlhttpRequest === 'function') {
          GM_xmlhttpRequest({
            method: 'POST', url: DIA_CHI,
            headers: { 'Content-Type': 'application/json' },
            data: body, timeout: 20000,
            onload: function (r) {
              let ok = false;
              try { ok = JSON.parse(r.responseText).code === 0; } catch (e) {}
              if (!ok) log('Lark từ chối:', r.status, String(r.responseText).slice(0, 160));
              if (!ok && laThe) {
                log('Lark không nhận thẻ, gửi lại bằng tin chữ');
                laThe = false; body = bodyChu; guiDi(); return;
              }
              ketThuc(ok, ok ? 'thang' : 'tu_choi');
            },
            onerror: function () { ketThuc(false, 'mang'); },
            ontimeout: function () { ketThuc(false, 'mang'); },
          });
        } else {
          fetch(DIA_CHI, {
            method: 'POST', mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain' }, body: body,
          }).then(function () { ketThuc(true, ''); }).catch(function () { ketThuc(false, 'mang'); });
        }
      } catch (e) { ketThuc(false, 'mang'); }
    }
    // Bản 1.0.x: đi qua nơi tổng (chống trùng giữa các máy); nơi tổng hỏng thì gửi thẳng như cũ.
    hubGuiTin(text, dich, body, function (ok, loai) { ketThuc(ok, loai); }, (tin && tin.gom && !(tin.gom.ds || []).length) ? function () { ketThuc(true, 'rong'); } : function () {
      if (daXong) return;   // 1.1.9: đã hết hạn chờ / đã kết thúc -> không gửi thẳng nữa (tin còn trong hàng chờ, tránh trùng)
      clearTimeout(hen);   // gia hạn: phần gửi thẳng có đủ thời gian riêng
      hen = setTimeout(function () { log('gửi Lark quá hạn, coi như hỏng'); ketThuc(false, 'mang'); }, CAU_HINH.HAN_GUI_LARK_GIAY * 1000);
      guiDi();
    }, tin && tin.gom);
  }

  let henDayHangCho = 0;   // 1.1.4: chỉ giữ 1 hẹn giờ chờ (trước mỗi lần gọi lại đẻ thêm 1 chuỗi hẹn 30 giây)
  // 1.1.9: khoá gửi dùng chung giữa các tab/trang mượn (cờ dangGui chỉ riêng từng tab -> 2 trang cùng gửi 1 tin đầu hàng)
  const ID_GUI = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const KHOA_GUI = 'tiktok_hoatoc_dang_gui_' + CAU_HINH.VIET_TAT;
  function khoaGuiCuaTabKhac() {
    try { const k = JSON.parse(KHO.getItem(KHOA_GUI) || 'null'); return !!(k && k.id !== ID_GUI && Date.now() - k.t < (CAU_HINH.HAN_GUI_LARK_GIAY + 40) * 1000); } catch (e) { return false; }
  }
  function dayHangCho() {
    if (dangGui) return;
    if (khoaGuiCuaTabKhac()) {   // trang khác đang gửi (hoặc trang cũ bị tải lại giữa lúc gửi)
      // 1.2.7: hẹn thử lại sau 20 giây (trước chờ tới vòng sau: TikTok 5 phút, tab hiện ✖ suốt lúc đó)
      if (!henDayHangCho) henDayHangCho = setTimeout(function () { henDayHangCho = 0; dayHangCho(); }, 20000);
      return;
    }
    const a = docHangCho();
    if (!a.length) { soTinTonDong = 0; return; }
    // Bản 6.4.4: tin lỗi hệ thống đã từng gửi hỏng (thường do mất mạng) thì HOÃN thêm 1 nhịp kiểm đơn —
    // có mạng lại mà đọc được đơn ngay thì tin này bị bỏ (chỉ còn 1 tin "đã canh lại"), không bắn tin lỗi cũ.
    const nowG = Date.now(), hoanMs = (CAU_HINH.CHU_KY_GIAY * 1.2 + 60) * 1000;
    let iG = 0;
    for (; iG < a.length; iG++) {
      const t = a[iG];
      if (t.dich === 'he_thong' && (t.thu || 0) >= 1 && !/🧪|đã canh lại/.test(t.text)
        && /đăng xuất|mất phiên|không đọc được dữ liệu|xác minh|chặn|từ chối lượt hỏi|tự khởi động lại/.test(t.text)) {
        if (nowG - (t.lanHong || 0) < hoanMs) continue;
      }
      break;
    }
    if (iG >= a.length) { clearTimeout(henDayHangCho); henDayHangCho = setTimeout(function () { henDayHangCho = 0; dayHangCho(); }, 30000); return; }
    dangGui = true;
    lanBatDauGui = Date.now();
    try { KHO.setItem(KHOA_GUI, JSON.stringify({ id: ID_GUI, t: Date.now() })); } catch (e) {}
    const m = a[iG];
    const batDauGui = Date.now();
    guiMot(m.text, m.dich, function (ok, loai) {
      const b = docHangCho();
      const i = b.findIndex(function (x) { return x.id === m.id; });
      dangGui = false;
      lanBatDauGui = 0;
      try { KHO.removeItem(KHOA_GUI); } catch (e) {}
      if (ok) {
        if (i !== -1) b.splice(i, 1);
        luuHangCho(b);
        const tId = /(\d{12,})-/.exec(String(m.id));
        log('đã gửi Lark (' + (m.dich || 'don') + '):', String(m.text).split('\n')[0].slice(0, 140),
          '· ' + ({ hub: 'qua nơi tổng', rong: 'mốc 0 đơn, không gửi nhóm', hub_trung: 'nơi tổng bỏ trùng', may_phu: 'máy phụ, chỉ ghi máy (nơi tổng lỗi)', thang: 'gửi thẳng Lark (phương án B)' }[loai] || 'không rõ đường')
          + ' · lần thử ' + ((m.thu || 0) + 1) + (tId ? ' · chờ ' + Math.round((Date.now() - Number(tId[1])) / 1000) + ' giây' : '')
          + ' · gửi mất ' + Math.round((Date.now() - batDauGui) / 1000) + ' giây');
        // 1.2 (E4): tin nhóm Hoả tốc đi THẲNG Lark (nơi tổng không biết) -> báo im nơi tổng cùng nội dung
        if (loai === 'thang' && (m.dich || 'don') === 'don') baoNoiTongDaGuiThang(m.text, 1);
        // Tin thử kết nối nhóm Quá hạn đi được -> báo nghiệm thu vào nhóm Hệ thống
        if (String(m.id).indexOf('nt-') === 0) tinHeThong('🧪 bản ' + PHIEN_BAN + ' · Hệ thống + Quá hạn OK');
        if (docHangCho().length) setTimeout(dayHangCho, 1200);
        return;
      }
      if (i !== -1) {
        const tin = b[i];
        tin.thu = (tin.thu || 0) + 1;
        tin.lanHong = Date.now();   // bản 6.4.4
        // SỬA Ở BẢN MỚI: Lark TỪ CHỐI hẳn tin này (không phải do mạng) thì đẩy
        // nó xuống cuối hàng, để một tin hỏng không chặn mọi tin đơn phía sau.
        // Mất mạng thì giữ nguyên thứ tự (tin nào cũng sẽ hỏng như nhau).
        if (loai === 'tu_choi') {
          b.splice(i, 1);
          if (tin.thu < 30) b.push(tin);
          else log('bỏ hẳn tin sau 30 lần bị Lark từ chối:', tin.text);
          // Bản 6.0: bị từ chối 3 lần liền (sai từ khoá, webhook hỏng…) -> báo nhóm Hệ thống, 1 lần/ngày/nhóm
          if (tin.thu === 3 && tin.dich !== 'he_thong') setTimeout(function () { baoLarkTuChoi(tin.dich); }, 50);   // sau khi hàng chờ đã lưu
        }
        luuHangCho(b);
      }
      if (loai === 'mang') { try { KHO.setItem(KEY + '_manghong', String(Date.now())); } catch (e) {} }   // bản 6.4.4: để ghi nguyên nhân "mất mạng"
      log('gửi hỏng (' + (loai || '?') + '), còn', b.length, 'tin trong hàng chờ');
      if (loai === 'tu_choi' && b.length && !b[0].thu) setTimeout(dayHangCho, 3000);
    }, m);   // 1.2: kèm mục hàng chờ để dựng thẻ (giờ khách xin huỷ)
  }

  function baoLarkTuChoi(dich) {
    try {
      const k = KEY + '_tuchoi_' + dich, hom = ngayHomNay();
      if (KHO.getItem(k) === hom) return;
      KHO.setItem(k, hom);
    } catch (e) {}
    tinHeThong('Lark từ chối tin ' + (dich === 'qua_han' ? 'Quá hạn' : 'Hoả tốc'));
  }

  // ---------- điểm danh với Healthchecks ----------
  // Mỗi vòng trong giờ canh đều điểm danh, BẤT KỂ đọc API có được hay không.
  // Ý nghĩa: "script còn sống". Chuyện đọc API hỏng thì script tự báo lấy, nhờ
  // vậy hai lớp cảnh báo không giẫm chân nhau.
  function diemDanh() {
    if (!CAU_HINH.PING_URL) return;
    try {
      if (typeof GM_xmlhttpRequest === 'function') {
        GM_xmlhttpRequest({
          method: 'GET', url: CAU_HINH.PING_URL, timeout: 15000,
          // Ghi nhận lần điểm danh THÀNH CÔNG để lớp tự kiểm biết Healthchecks
          // có đang nhận được hay không (xem giamSat).
          onload: function (r) { if (r && r.status >= 200 && r.status < 300) lanDiemDanhOk = Date.now(); },
          onerror: function () {}, ontimeout: function () {},
        });
      } else {
        fetch(CAU_HINH.PING_URL, { mode: 'no-cors' })
          .then(function () { lanDiemDanhOk = Date.now(); }).catch(function () {});
      }
    } catch (e) {}
  }

  // ---------- ô trạng thái trên trang ----------
  // Đặt GIỮA PHÍA TRÊN, cỡ chữ tính theo bề rộng cửa sổ nên trang thu 33% hay
  // 100% thì ô vẫn to bằng nhau trên màn hình. Ô "chớp" mỗi giây do chính
  // script điều khiển (xem nhipTim): script đứng thì ô đứng yên — đó là dấu
  // hiệu để biết tab còn sống thật hay chỉ là màn hình cũ.
  const O = { trangThai: 'ok', dong2: '', soDon: 0, sang: true, nhip: 0, qh: { muc: '', chu: '' } };

  function coChuO() {
    const w = Math.max(500, Math.min(6000, window.innerWidth || 1200));
    return Math.round(w * 0.019 * ((CAU_HINH.CO_CHU_O_TRANG_THAI || 18) / 18));
  }

  // Bản 9.0/6.0: ô nhỏ bằng nửa trước, KÉO ĐƯỢC (bấm giữ rồi kéo) để không che nút
  // đăng nhập; tải lại trang thì về lại giữa phía trên.
  function oTrangThai() {
    let el = document.getElementById('__hoatoc_badge');
    if (!el) {
      el = document.createElement('div');
      el.id = '__hoatoc_badge';
      el.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);'
        + 'z-index:2147483647;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;'
        + 'border-radius:10px;opacity:.97;cursor:move;user-select:none;text-align:left;'
        + 'box-shadow:0 0 0 3px rgba(255,255,255,.25),0 4px 12px rgba(0,0,0,.45);'
        + 'transition:filter .25s';
      el.title = 'Bấm giữ rồi kéo để dời ô này · Bấm CHUỘT PHẢI để xem nhật ký 7 ngày';
      el.addEventListener('contextmenu', function (e) { e.preventDefault(); moNhatKy(); });   // bản 6.3
      let keo = null;
      el.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;   // chuột phải để mở nhật ký, không kéo
        const r = el.getBoundingClientRect();
        keo = { dx: e.clientX - r.left, dy: e.clientY - r.top };
        el.style.transform = 'none'; el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
        e.preventDefault();
      });
      document.addEventListener('mousemove', function (e) {
        if (!keo) return;
        el.style.left = Math.max(0, e.clientX - keo.dx) + 'px';
        el.style.top = Math.max(0, e.clientY - keo.dy) + 'px';
      });
      document.addEventListener('mouseup', function () { keo = null; });
      document.body.appendChild(el);
    }
    return el;
  }


  // ---------- bản 6.4: hàng nút luôn hiện dưới ô — 🔄 Tải lại trang (to) + ⬇ Tải nhật ký ----------
  function taoNutO(chu, lam) {
    const b = document.createElement('button');
    b.textContent = chu;
    b.style.cssText = 'cursor:pointer;border:2px solid rgba(255,255,255,.8);background:rgba(0,0,0,.25);color:#fff;'
      + 'border-radius:8px;font-weight:800;padding:.3em .7em;white-space:nowrap;font-family:inherit';
    b.addEventListener('mousedown', function (e) { e.stopPropagation(); });   // bấm nút không kéo ô
    b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); lam(b); });
    return b;
  }
  async function bamTaiLai(b) {
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = '⏳ Đang lưu, sắp tải lại…';
    log('Cao bấm tải lại trang');
    // Bản 6.4.4: lần trước báo mất mạng mà bấm lại trong 10 giây -> tải lại luôn
    if (b._matMang && Date.now() - b._matMang < 10000) {
      log('Cao bấm tải lại lần 2 khi mất mạng — tải lại luôn');
      b.textContent = '⏳ Đang tải lại…';
      try { nkLuu(); } catch (e) {}
      location.href = TRANG_CANH;
      return;
    }
    let ok = false;
    try { ok = await taiLaiAnToan('Cao bấm tải lại trang'); } catch (e) {}
    if (!ok) {
      b._matMang = Date.now();
      b.disabled = false;
      b.textContent = '⚠ Mất mạng — bấm lần nữa để vẫn tải lại';
      setTimeout(function () { if (Date.now() - (b._matMang || 0) >= 9900) { b._matMang = 0; b.textContent = '🔄 Tải lại trang'; } }, 10000);
    }
  }
  function bamTaiNhatKy(b) {
    if (b.disabled) return;
    b.disabled = true;
    b.textContent = '⏳';
    try { taiNhatKy(); b.textContent = '✔'; oBao('✔ Đã tải nhật ký — xem thư mục Tải về'); }
    catch (e) { b.textContent = '⚠'; oBao('⚠ Không tạo được file nhật ký'); log('không tải được nhật ký', e); }
    setTimeout(function () { b.disabled = false; b.textContent = '⬇'; }, 5000);
  }
  // Bản 6.8: hàng nút gọn (phương án A) — 1 nút lớn + 3 nút biểu tượng, rê chuột hiện tên, không lẹm
  function hangNut(el, co) {
    let h = document.getElementById('__hoatoc_nut');
    if (!h) {
      h = document.createElement('div');
      h.id = '__hoatoc_nut';
      h.style.cssText = 'display:flex;gap:6px;margin-top:10px;align-items:stretch';
      const lon = taoNutO('🔄 Tải lại trang', bamTaiLai);
      lon.title = 'Tải lại trang an toàn (giữ hàng chờ tin Lark)';
      lon.style.cssText += ';flex:1;min-width:0;background:#fff;border:0;font-size:14px;padding:7px 10px;white-space:normal;line-height:1.25';
      h.appendChild(lon);
      [['📋', 'Xem nhật ký 7 ngày', function () { moNhatKy(); }],
       ['⬇', 'Tải nhật ký về máy', bamTaiNhatKy],
       ['⚙', 'Cấu hình', moCauHinh]].forEach(function (x) {
        const b = taoNutO(x[0], x[2]);
        b.title = x[1];
        b.style.cssText += ';flex:none;width:38px;padding:6px 0;font-size:16px;line-height:1;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.16)';
        h.appendChild(b);
      });
      el.appendChild(h);
    }
    h.children[0].style.color = el.style.background || '#111';   // chữ nút lớn cùng màu nền ô
  }
  // ⚙ Cấu hình: script có nhắc size thì mở hộp cấu hình đầy đủ; không thì hộp thông tin gọn
  function moCauHinh() {
    if (typeof nsMoSua === 'function' && CAU_HINH.VIET_TAT === 'SMH') { nsMoSua(); return; }
    let p = document.getElementById('__cfg_hop');
    if (p) { p.remove(); return; }
    p = document.createElement('div'); p.id = '__cfg_hop';
    p.style.cssText = 'position:fixed;top:12%;left:50%;transform:translateX(-50%);z-index:2147483647;width:min(420px,92vw);box-sizing:border-box;'
      + 'background:#1e2128;color:#eee;border-radius:12px;padding:16px 18px;box-shadow:0 10px 34px rgba(0,0,0,.55);font:14px/1.5 system-ui,"Segoe UI",sans-serif';
    p.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    p.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><div style="font-weight:800;font-size:17px;flex:1"></div>'
      + '<span style="font-size:12px;font-weight:700;background:#3b3f48;border-radius:10px;padding:2px 9px"></span></div>'
      + '<div style="opacity:.8">Script này chưa có mục nào cần cấu hình. Bản mới tự cập nhật từ GitHub (Tampermonkey kiểm tra mỗi 6 giờ).</div>'
      + '<div style="text-align:right;margin-top:12px"><button style="border:0;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;color:#fff;background:#4b5563">Đóng</button></div>';
    p.querySelector('div div').textContent = '⚙ Cấu hình · ' + TEN_NGAN;
    p.querySelector('div span').textContent = PHIEN_BAN;
    p.querySelector('button').onclick = function () { p.remove(); };
    document.body.appendChild(p);
  }
  // dòng báo ngắn trong ô (VD "✔ Đã tải nhật ký") tự ẩn sau 6 giây
  function oBao(chu) { O.bao = { chu: chu, t: Date.now() }; try { veO(); } catch (e) {} }
  // dòng nhắc size (chỉ script có nhắc size) — chỉ vẽ lại khi nội dung đổi, để nút "Xem chat" bấm được
  function veDongNhacSize(el) {
    if (typeof nsCuoi !== 'function' || CAU_HINH.VIET_TAT !== 'SMH') return;
    let d = document.getElementById('__hoatoc_ns');
    const h = document.getElementById('__hoatoc_nut');
    if (!d) { d = document.createElement('div'); d.id = '__hoatoc_ns'; el.insertBefore(d, h); }
    else if (d.nextSibling !== h) el.insertBefore(d, h);
    const c = nsCuoi(), cfg = nsCfg();
    let chu, id = '';
    if (!cfg.gui) chu = '✋ Đang TẮT tự gửi nhắc size — đơn mới sẽ báo Lark để nhắn tay';
    else if (c.cuoi) {
      const t = new Date(c.cuoi.t), homNay = new Date().toDateString() === t.toDateString();
      chu = '💬 Đã nhắn ' + c.cuoi.ma + ' · ' + (homNay ? '' : hai(t.getDate()) + '/' + hai(t.getMonth() + 1) + ' ') + hai(t.getHours()) + ':' + hai(t.getMinutes()) + ' · hôm nay ' + c.dem + '/' + c.toiDa;
      id = c.cuoi.id;
    } else chu = '💬 Nhắc size 8li · hôm nay ' + c.dem + '/' + c.toiDa + ' · chưa có đơn nào';
    const khoa = chu + '|' + id;
    if (d._khoa === khoa) return;
    d._khoa = khoa; d.textContent = '';
    d.style.cssText = 'margin-top:8px;background:rgba(0,0,0,.18);border-radius:8px;padding:6px 8px;font-size:13px;font-weight:600;display:flex;align-items:center;gap:8px;line-height:1.3';
    const tx = document.createElement('span'); tx.style.cssText = 'flex:1;min-width:0'; tx.textContent = chu; d.appendChild(tx);
    if (id) {
      const b = taoNutO('Xem chat', function () { nsXemChat(id); });
      b.title = 'Mở đơn ' + c.cuoi.ma + ' và bật khung chat với khách';
      b.style.cssText += ';flex:none;background:#fff;color:#14532d;border:0;font-size:12px;padding:3px 10px';
      d.appendChild(b);
    }
  }

  function themCssNhay() {
    if (document.getElementById('__hoatoc_css')) return;
    const st = document.createElement('style');
    st.id = '__hoatoc_css';
    st.textContent = '@keyframes hoatocNhay{0%,100%{opacity:1}50%{opacity:.45}}';
    (document.head || document.documentElement).appendChild(st);
  }

  function nhanDonGanNhat() {
    try {
      const t = docState().lanCuoiThayDon;
      if (!t) return '';
      const d = new Date(t);
      return ' · đơn gần nhất ' + hai(d.getDate()) + '/' + hai(d.getMonth() + 1)
        + ' ' + hai(d.getHours()) + ':' + hai(d.getMinutes());
    } catch (e) { return ''; }
  }

  // Tên tab: thêm 🟢/🔴/🟡/🔥/⚪ ở đầu để nhìn thanh tab là biết, kể cả khi trang bị che
  const DAU_TAB = ['✔', '✖', '⚠', '🔥', '⏸', '🟢', '🔴', '🟡', '⚪'];   // bản 9.1/6.1: bộ ký hiệu mới (vẫn gỡ được dấu cũ)
  // 1.3 (29/12): TÊN TAB GHÉP MỘT NƠI — canh đơn và Note fulfillment cùng chạy một trang (bản gộp máy Ty, hoặc cài
  // riêng 2 script) thì mỗi bên chỉ ghi phần của mình vào <html data-...>, tên tab = dấu canh + phần Note + tên gốc;
  // tên gốc gỡ HẾT dấu cũ của cả hai ở bất kỳ chỗ nào (trước chỉ gỡ ở đầu nên tên dài dần).
  const TDG_DAU_CANH = ['✔', '✖', '⚠', '🔥', '⏸', '🟢', '🔴', '🟡', '⚪'];
  function tdgGocTenTab(t) {
    let s = String(t || '');
    for (let lap = 0; lap < 30; lap++) {
      const cu = s;
      s = s.replace(/\[\d+\](?: ⚡\d+)?(?: 💬\d+)? ·\s*/g, '');
      for (const d of TDG_DAU_CANH) s = s.split(d + ' ').join('').split(' ' + d).join('');
      s = s.trim();
      if (TDG_DAU_CANH.indexOf(s) >= 0) s = '';
      if (s === cu) break;
    }
    return s.trim();
  }
  function tdgGhepTenTab(phan, giaTri, macDinh) {
    try {
      const h = document.documentElement;
      if (!h) return;
      h.setAttribute('data-tdg-tab-' + phan, giaTri || '');
      const canh = h.getAttribute('data-tdg-tab-canh') || '', note = h.getAttribute('data-tdg-tab-note') || '';
      const goc = tdgGocTenTab(document.title) || macDinh || '';
      const moi = ((canh ? canh + ' ' : '') + note + goc).trim();
      if (moi && document.title !== moi) document.title = moi;
    } catch (e) {}
  }
  function datTenTab(dau) {
    if (KE) return;
    tdgGhepTenTab('canh', dau, '');
  }

  // trangThai: 'ok' | 'canh_bao' | 'cho' | 'loi' | 'ngoai_gio'
  function capNhatO(trangThai, dong2, soDon) {
    nkO(trangThai, dong2);   // bản 6.3: nhật ký
    O.trangThai = trangThai; O.dong2 = dong2 || ''; O.soDon = soDon || 0;
    veO();
  }

  // Chữ ngắn cho ô khi lỗi: "🔴 đăng xuất · SMH 🟠"
  function nhanNgan(dong2) {
    const t = String(dong2 || '');
    if (/ĐĂNG XUẤT|đăng xuất|đăng nhập/.test(t)) return 'đăng xuất';
    if (/CHẶN TẢI ĐƠN/.test(t)) return 'TikTok chặn tải đơn';   // bản 6.3
    if (/CHẶN SCRIPT/.test(t)) return 'TikTok chặn script';
    if (/TỪ CHỐI lượt hỏi/.test(t)) return 'TikTok từ chối';
    if (/XÁC MINH|xác minh/.test(t)) return 'cần xác minh';
    if (/mất mạng/.test(t)) return 'mất mạng';
    if (/TỰ SỬA KHÔNG ĐƯỢC/.test(t)) return 'tự sửa không được';
    if (/tự thử lại/.test(t)) return 'đang tự sửa';
    if (/chưa kiểm tra được/.test(t)) return 'không kiểm tra được';
    if (/Tab phụ/.test(t)) return 'tab phụ';
    if (/ngoài giờ/.test(t)) return 'ngoài giờ';
    return 'lỗi';
  }


  // ---------- 1.2.6: TRANG NHẸ NỀN TRẮNG (anh Cao 26/12 18:39 "Hãy làm nền trắng") ----------
  // Chrome bật giao diện tối nên trang robots.txt hiện màu đen, nhìn như hỏng. Ở trang nhẹ: nền trắng, ẩn chữ robots,
  // dòng to tên shop + trạng thái THẬT lấy từ ô trạng thái (đang canh / tab phụ / ngoài giờ / lỗi), giờ kiểm gần nhất,
  // 1 câu "trang nhẹ, không phải lỗi" và nút mở trang đơn ở TAB MỚI (tab canh vẫn ở trang nhẹ). Chỉ chữ + CSS.
  // Vẽ hỏng thì bỏ qua (bọc lỗi riêng), không ảnh hưởng vòng canh.
  let nheKhoa = '';
  function veTrangNhe(dau, nhan, chiTiet, nen) {
    try {
      if (KE || location.pathname !== '/robots.txt') return;
      const goc = document.documentElement;
      let w = document.getElementById('__canh_nhe');
      if (!w) {
        goc.style.colorScheme = 'light';
        const st = document.createElement('style');
        st.textContent = 'html,body{background:#fff!important;color:#1f2328!important;color-scheme:light!important}body>pre{display:none!important}';
        (document.head || goc).appendChild(st);
        w = document.createElement('div'); w.id = '__canh_nhe';
        w.style.cssText = 'font-family:system-ui,"Segoe UI",Arial,sans-serif;max-width:760px;margin:230px auto 0;padding:0 24px;color:#1f2328;background:#fff';
        (document.body || goc).appendChild(w);
        nheKhoa = '';
      }
      const dangCanh = dau === '✔' || dau === '🔥';   // 🔥 = đang canh và đang có đơn chờ
      const khoa = [dau, nhan, chiTiet, nen].join('|');
      if (khoa === nheKhoa) return;
      nheKhoa = khoa;
      w.textContent = '';
      const h = document.createElement('div');
      h.style.cssText = 'font-size:34px;font-weight:800;line-height:1.25';
      h.textContent = (dangCanh ? 'Đang canh đơn ' : 'Canh đơn ') + TEN;
      const s = document.createElement('div');
      s.style.cssText = 'margin-top:14px;display:inline-block;padding:8px 14px;border-radius:10px;color:#fff;font-size:20px;font-weight:700;background:' + nen;
      s.textContent = dau + ' ' + nhan;
      const c = document.createElement('div');
      c.style.cssText = 'margin-top:10px;font-size:16px;color:#57606a';
      c.textContent = String(chiTiet || '').replace(/^\d\d:\d\d:\d\d — /, '');
      const g = document.createElement('div');
      g.style.cssText = 'margin-top:22px;font-size:16px;line-height:1.5;color:#1f2328';
      g.textContent = 'Đây là trang nhẹ để đỡ tốn RAM, không phải lỗi. Script vẫn đọc đơn của sàn như bình thường. Bản ' + PHIEN_BAN + '.';
      const b = document.createElement('button');
      b.textContent = 'Mở trang đơn (tab mới)';
      b.style.cssText = 'margin-top:18px;font-size:16px;font-weight:700;padding:10px 18px;border-radius:8px;border:1px solid #d0d7de;background:#f6f8fa;color:#1f2328;cursor:pointer';
      b.onclick = function () { try { window.open('https://seller-vn.tiktok.com' + TRANG_DON, '_blank'); } catch (e) {} };
      w.appendChild(h); w.appendChild(s); if (c.textContent) w.appendChild(c); w.appendChild(g); w.appendChild(b);
    } catch (e) {}
  }

  // 1.2.7: dấu ✖ do ô tự tính (tin chưa gửi / quá lâu chưa kiểm / quá hạn lỗi) trước đây không ghi nhật ký -> ghi khi hiện và khi hết
  let dauXTu = 0;
  function ghiDauX(dau, tonDong, treo, trangThai, qh, now) {
    try {
      if (dau === '✖' && !dauXTu) {
        dauXTu = now;
        const lyDo = tonDong ? soTinTonDong + ' tin chưa gửi'
          : treo ? 'quá ' + Math.round((now - lanXongVong) / 60000) + ' phút chưa kiểm xong vòng nào'
          : trangThai === 'loi' ? 'lỗi: ' + String(O.dong2 || '').slice(0, 80)
          : (qh && qh.muc === 'loi') ? 'quá hạn lỗi: ' + String(qh.chu || '') : 'không rõ';
        log('tab hiện dấu ✖ — ' + lyDo);
      } else if (dau !== '✖' && dauXTu) {
        log('hết dấu ✖ sau ' + Math.max(1, Math.round((now - dauXTu) / 1000)) + ' giây (nay ' + dau + ')');
        dauXTu = 0;
      }
    } catch (e) {}
  }

  function veO() {
    if (KE) return;   // bản 1.1: trang mượn không hiện gì
    if (!CAU_HINH.HIEN_THI_TREN_TRANG) return;
    try {
      themCssNhay();
      const el = oTrangThai();
      const co = Math.round(coChuO() * 0.75);  // bản 9.1/6.1: to 1,5 lần so với 9.0
      const now = Date.now();
      let trangThai = O.trangThai;
      const laTabPhu = trangThai === 'ngoai_gio' && /^Tab phụ/.test(O.dong2 || '');   // 1.2.7
      const tonDong = soTinTonDong > 0 && !laTabPhu;
      const treo = (trangThai === 'ok' || trangThai === 'canh_bao')
        && (now - lanXongVong) > CAU_HINH.CHU_KY_GIAY * 2.5 * 1000;
      if (treo) trangThai = 'loi';
      const coDon = (trangThai === 'canh_bao');
      const qh = O.qh || {};
      const doHT = trangThai === 'loi' || tonDong;

      let nen, dau, nhan, chiTiet = '';
      if (coDon) {
        nen = '#ff6a00'; dau = '🔥'; nhan = O.soDon + ' đơn · ' + TEN_NGAN;
        chiTiet = (O.dong2 || '').replace(/^Kiểm tra cách đây \d+ giây · /, '').replace(/^\d\d:\d\d:\d\d — /, '');
      } else if (doHT || qh.muc === 'loi') {
        nen = '#c0341d'; dau = '✖';
        nhan = tonDong ? (TEN_NGAN + ' · ' + soTinTonDong + ' tin chưa gửi')
          : doHT ? (nhanNgan(treo ? 'chưa kiểm tra được' : O.dong2) + ' · ' + TEN_NGAN)
          : ('quá hạn lỗi · ' + TEN_NGAN);
        chiTiet = doHT ? (treo ? 'Quá ' + Math.round((now - lanXongVong) / 60000) + ' phút chưa kiểm tra được — đang chờ lớp tự kiểm xử lý' : O.dong2) : '';
      } else if (trangThai === 'cho' || qh.muc === 'cho') {
        nen = '#a87400'; dau = '⚠';
        nhan = (trangThai === 'cho' ? nhanNgan(O.dong2) : 'quá hạn đang thử lại') + ' · ' + TEN_NGAN;
        chiTiet = trangThai === 'cho' ? O.dong2 : '';
      } else if (trangThai === 'ngoai_gio') {
        nen = '#5b5f68'; dau = '⏸'; nhan = TEN_NGAN + ' · ' + nhanNgan(O.dong2);
        if (laTabPhu && soTinTonDong > 0) chiTiet = 'tab chính còn ' + soTinTonDong + ' tin chờ gửi';   // 1.2.7
      } else {
        nen = '#14853b'; dau = '✔'; nhan = TEN_NGAN + ' · đang canh';
      }
      // Bản 9.1/6.1: luôn có dòng 2, đầu dòng là "kiểm cách đây N giây" nhảy từng giây
      const giay = Math.max(0, Math.round((now - lanXongVong) / 1000));
      const dauDong2 = (trangThai === 'ngoai_gio') ? '' : 'kiểm cách đây ' + (giay < 120 ? giay + ' giây' : Math.round(giay / 60) + ' phút');
      const phan = [dauDong2, chiTiet.replace(/^\d\d:\d\d:\d\d — /, ''), qh.chu].filter(Boolean);
      chiTiet = phan.join(' · ');
      if (dau === '✖' || dau === '⚠') chiTiet += ghiChuTuSua() + (tonDong ? ' · ⚠ ' + soTinTonDong + ' tin chưa gửi' : '');

      el.style.background = nen;
      ghiDauX(dau, tonDong, treo, trangThai, qh, now);   // 1.2.7
      veTrangNhe(dau, nhan, chiTiet, nen);   // 1.2.6: trang nhẹ nền trắng
      el.style.display = (MAY.cao || HUB.moTam) ? '' : 'none';   // bản 1.0.x: máy khác chỉ hiện chấm nhỏ
      veCham(nen);
      el.style.padding = '12px 14px';   // bản 6.8: thẻ rộng cố định, không lẹm
      el.style.boxSizing = 'border-box';
      el.style.width = Math.min(420, (window.innerWidth || 1200) - 24) + 'px';
      el.style.animation = (coDon && CAU_HINH.NHAP_NHAY_KHI_CO_DON) ? 'hoatocNhay 0.9s ease-in-out infinite' : 'none';
      el.style.filter = O.sang ? 'brightness(1)' : 'brightness(.62)';

      let nd = document.getElementById('__hoatoc_nd');   // bản 6.4
      if (!nd) { nd = document.createElement('div'); nd.id = '__hoatoc_nd'; el.appendChild(nd); }
      nd.textContent = '';
      hangNut(el, co);
      const t1 = document.createElement('div');
      t1.style.cssText = 'display:flex;align-items:center;gap:8px;font-weight:800;font-size:' + (coDon ? 21 : 18) + 'px;line-height:1.2';
      const tt = document.createElement('span');
      tt.style.cssText = 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
      tt.textContent = dau + ' ' + nhan; tt.title = dau + ' ' + nhan;
      const vb = document.createElement('span');
      vb.textContent = PHIEN_BAN; vb.title = 'Phiên bản đang chạy';
      vb.style.cssText = 'flex:none;font-size:12px;font-weight:700;background:rgba(255,255,255,.22);border-radius:10px;padding:1px 8px';
      t1.appendChild(tt); t1.appendChild(vb);
      nd.appendChild(t1);
      if (chiTiet) {
        const t2 = document.createElement('div');
        t2.style.cssText = 'font-weight:600;font-size:13px;margin-top:3px;opacity:.92;line-height:1.35;overflow-wrap:anywhere';
        t2.textContent = chiTiet.replace(/^\d\d:\d\d:\d\d — /, '');
        nd.appendChild(t2);
      }
      if (O.bao && Date.now() - O.bao.t < 6000) {
        const t3 = document.createElement('div');
        t3.style.cssText = 'font-weight:700;font-size:12px;margin-top:4px';
        t3.textContent = O.bao.chu;
        nd.appendChild(t3);
      }
      veDongNhacSize(el);
      // bản 9.7.2: GitHub có bản mới quá 8 tiếng mà máy chưa lên -> ghi đỏ ngay trên thẻ
      try {
        const th = JSON.parse(GM_getValue('cn_thay', '') || '{}');
        if (th.ban && cnCuHon(PHIEN_BAN, th.ban) && Date.now() - th.t >= 8 * 3600000) {
          const t4 = document.createElement('div');
          t4.style.cssText = 'margin-top:6px;background:#fff;color:#b91c1c;border-radius:8px;padding:5px 8px;font-size:12px;font-weight:800;line-height:1.3';
          t4.textContent = '⚠ Có bản ' + th.ban + ' trên GitHub — máy chưa tự cập nhật → Tampermonkey › Kiểm tra cập nhật';
          nd.appendChild(t4);
        }
      } catch (e) {}
      datTenTab(dau);
    } catch (e) { /* trang chưa sẵn sàng */ }
  }

  // Nhịp tim: mỗi giây đảo sáng/tối một lần (ngoài giờ: 3 giây một lần) và
  // vẽ lại số giây. Chạy bằng setInterval riêng — nếu script bị treo, nhịp
  // này cũng dừng, ô đứng yên.
  function nhipTim() {
    setInterval(function () {
      try {
        O.nhip++;
        const cham = (O.trangThai === 'ngoai_gio');
        if (!cham || O.nhip % 3 === 0) O.sang = !O.sang;
        veO();
      } catch (e) {}
    }, 1000);
  }

  function gioBayGio() {
    const d = new Date();
    return hai(d.getHours()) + ':' + hai(d.getMinutes()) + ':' + hai(d.getSeconds());
  }

  // ---------- khung giờ ----------

  function trongGioLamViec() {
    const d = new Date();
    if (CAU_HINH.NGAY_TRONG_TUAN && CAU_HINH.NGAY_TRONG_TUAN.indexOf(d.getDay()) === -1) return false;
    const p = d.getHours() * 60 + d.getMinutes();
    return p >= (CAU_HINH.GIO_BAT_DAU * 60 + CAU_HINH.PHUT_BAT_DAU)
        && p <  (CAU_HINH.GIO_KET_THUC * 60 + CAU_HINH.PHUT_KET_THUC);
  }

  function nhanKhungGio() {
    return CAU_HINH.GIO_BAT_DAU + 'h' + hai(CAU_HINH.PHUT_BAT_DAU)
      + '–' + CAU_HINH.GIO_KET_THUC + 'h' + hai(CAU_HINH.PHUT_KET_THUC);
  }

  // ---------- HẠN XỬ LÝ & CẢNH BÁO GẤP ----------
  //
  //   phát sinh 08:00 -> trước 18:00 : hạn = giờ phát sinh + 90 phút
  //   phát sinh 18:00 -> trước 08:00 : hạn = 09:30 sáng hôm sau
  // GẤP chỉ tắt khi HẠN rơi vào Chủ nhật, KHÔNG phải khi đơn phát sinh vào
  // Chủ nhật — đơn sinh tối CN có hạn 09:30 T2 thì VẪN phải cảnh báo.

  // Bản 1.0.1: khách đặt sớm nhưng THANH TOÁN TRỄ (vd đặt 09:34, thanh toán 16:56) -> hạn tính từ giờ thanh toán.
  // Chỉ dùng giờ thanh toán khi trễ hơn giờ đặt quá 5 phút.
  function gocHan(c) { const t = Number(c && c.tao) || 0, p = Number(c && c.tt) || 0; return p > t + 300 ? p : t; }
  function chuThanhToan(c) {
    const g = gocHan(c);
    if (!c || !g || g === (Number(c.tao) || 0)) return '';
    const d = new Date(g * 1000);
    return 'thanh toán ' + hai(d.getHours()) + ':' + hai(d.getMinutes());
  }
  function tinhHan(tsGiay) {
    const n = Number(tsGiay);
    if (!n || isNaN(n)) return 0;
    const t = new Date(n * 1000);
    const h = t.getHours();
    if (h >= CAU_HINH.GIO_SLA_BAT_DAU && h < CAU_HINH.GIO_SLA_KET_THUC) {
      return t.getTime() + CAU_HINH.SLA_PHUT * 60000;
    }
    const d = new Date(t.getTime());
    if (h >= CAU_HINH.GIO_SLA_KET_THUC) d.setDate(d.getDate() + 1);
    d.setHours(CAU_HINH.GIO_HAN_DEM, CAU_HINH.PHUT_HAN_DEM, 0, 0);
    return d.getTime();
  }

  function hanDuocMienTre(hanMs) {
    if (!hanMs) return true;
    const d = new Date(hanMs);
    if (CAU_HINH.BO_GAP_KHI_HAN_CHU_NHAT && d.getDay() === 0) return true;
    const nhan = hai(d.getDate()) + '/' + hai(d.getMonth() + 1);
    if ((CAU_HINH.NGAY_NGHI || []).indexOf(nhan) !== -1) return true;
    // 1.2.7: ngày nghỉ lễ/Tết anh Cao nhập ở trang tổng (nơi tổng 1.3.2 trả cai.nghi, máy nhớ lần gần nhất)
    if (laNgayNghiNoiTong(d)) return true;   // 1.3.3: dùng chung với phần quá hạn
    return false;
  }

  function kiemTraGap(state) {
    if (!CAU_HINH.BAT_CANH_BAO_GAP) return;
    const now = Date.now();
    const nguong = CAU_HINH.CANH_BAO_TRUOC_PHUT * 60000;
    for (const k of Object.keys(state.hoSo)) {
      const h = state.hoSo[k];
      if (!h || !h.daBao || h.daGap || !h.han || h.vang) continue;   // 1.1.9: đơn đang vắng khỏi danh sách thì không báo GẤP
      const conLai = h.han - now;
      if (conLai > nguong) continue;
      h.daGap = true;
      if (hanDuocMienTre(h.han)) { log('bỏ qua GẤP (hạn rơi ngày không tính trễ):', h.ma || k); continue; }
      const ma = h.ma || k;
      if (conLai <= 0) {
        guiGapTheoCongTac('qh', CAU_HINH.MAU_TIN_QUA_HAN.replace('{ma}', ma).replace('{ten}', TEN), h.tinHuy || h.tinDon);
      } else {
        const phut = Math.max(1, Math.ceil(conLai / 60000));
        guiGapTheoCongTac('gap', CAU_HINH.MAU_TIN_GAP.replace('{ma}', ma).replace('{ten}', TEN).replace('{phut}', phut), h.tinHuy || h.tinDon);
      }
    }
  }

  // ---------- hai lớp tự kiểm ----------

  // Sàn đổi mã bộ lọc thì script sẽ thấy 0 đơn MÃI MÃI mà không báo lỗi gì —
  // ô trạng thái vẫn xanh, Healthchecks vẫn xanh. Đây là lưới chặn việc đó.
  function kiemTraImLang(state) {
    if (!CAU_HINH.BAT_CANH_BAO_IM_LANG) return;
    const now = Date.now();
    if (!state.lanCuoiThayDon) { state.lanCuoiThayDon = now; return; } // lần chạy đầu
    const soNgay = (now - state.lanCuoiThayDon) / 86400000;
    if (soNgay < CAU_HINH.SO_NGAY_IM_LANG) return;
    if (now - (state.lanBaoImLang || 0) < 14 * 86400000) return;   // bản 9.1/6.1: nhắc lại 14 ngày/lần
    state.lanBaoImLang = now;
    tinHeThong('đã ' + Math.floor(soNgay) + ' ngày không thấy đơn hoả tốc nào. '
      + 'Có thể đúng là không có đơn, nhưng cũng có thể script đọc sai — vào sàn kiểm tra giúp.');
  }

  // Toàn bộ phép tính hạn 1h30 và mốc 09:30 dựa vào đồng hồ máy. Máy lệch giờ
  // là tin GẤP sai giờ mà không ai hay. Giờ máy chủ lấy sẵn từ phản hồi của sàn.
  function kiemTraLechGio(state, gioMayChu) {
    if (!CAU_HINH.BAT_KIEM_LECH_GIO || !gioMayChu) return;
    const t = Date.parse(gioMayChu);
    if (!t || isNaN(t)) return;
    const now = Date.now();
    const lech = Math.abs(now - t);
    if (lech < CAU_HINH.LECH_GIO_TOI_DA_PHUT * 60000) { state.lanDauLechGio = 0; return; }
    // Phải lệch liên tục đủ lâu mới báo — một lần đọc bất thường không tính
    if (!state.lanDauLechGio) { state.lanDauLechGio = now; return; }
    if (now - state.lanDauLechGio < CAU_HINH.PHUT_TRUOC_KHI_BAO * 60000) return;
    if (now - (state.lanBaoLechGio || 0) < 6 * 3600000) return;
    state.lanBaoLechGio = now;
    tinHeThong('đồng hồ máy đang lệch khoảng ' + Math.round(lech / 60000)
      + ' phút so với giờ của sàn, làm sai giờ cảnh báo. Cần chỉnh lại giờ máy.');
  }

  // 1.1.4: mọi giờ hạn / khung canh / mốc quá hạn tính theo giờ máy. Máy đặt múi giờ khác giờ Việt Nam
  // (UTC+7) thì lệch cả loạt mà đồng hồ vẫn "đúng" -> báo nhóm Hệ thống 1 lần/ngày.
  function kiemTraMuiGio(state) {
    try {
      const lech = new Date().getTimezoneOffset();   // giờ Việt Nam = -420
      if (lech === -420) return;
      if (Date.now() - (state.lanBaoMuiGio || 0) < 24 * 3600000) return;
      state.lanBaoMuiGio = Date.now();
      const h = -lech / 60;
      tinHeThong('máy đang đặt múi giờ UTC' + (h >= 0 ? '+' : '') + h + ', không phải giờ Việt Nam (UTC+7), nên giờ hạn xử lý, khung canh và mốc quá hạn bị lệch. Cần đặt lại múi giờ máy: (UTC+07:00) Bangkok, Hà Nội, Jakarta.');
    } catch (e) {}
  }

  // ---------- gọi API TikTok ----------

  // Trang TikTok tự gắn 4 tham số (aid, locale, oec_seller_id, seller_id) khi
  // gọi API này. Bản cũ gọi trỏng nên request của mình khác hẳn request của
  // trang — dấu hiệu rõ ràng của máy tự động. Ở đây đọc lại đúng chuỗi tham số
  // mà trang vừa dùng rồi tái sử dụng, và nhớ vào bộ nhớ trình duyệt phòng khi
  // không đọc được.
  // ---------- bản 6.3: NGHE TRANG + CHẨN ĐOÁN KHI TIKTOK TỪ CHỐI ----------
  // 1) Thông số trang: theo dõi LIÊN TỤC các lượt trang gọi danh sách đơn (trước đây đọc bảng ghi của
  //    trình duyệt, bảng này ngừng ghi sau 250 lượt tải nên script cứ dùng thông số cũ).
  // 2) Nghe kết quả các lượt TRANG tự tải danh sách đơn (mã 0 = trang tải được), để khi script bị
  //    từ chối thì biết là chặn cả trang hay chỉ chặn script.
  let thamSoMoi = '';
  const NGHE = { lan: 0, ma: null, t: 0, scriptDangGoi: 0, daGan: false };
  (function ngheTrang() {
    if (KE) return;   // bản 1.1: không nghe lén fetch của trang mượn
    try {
      new PerformanceObserver(function (l) {
        for (const e of l.getEntries()) {
          if (e.name.indexOf(API_LIST) === -1) continue;
          try { const u = new URL(e.name); if (u.pathname === API_LIST && u.search) thamSoMoi = u.search; } catch (x) {}
        }
      }).observe({ type: 'resource', buffered: true });
    } catch (e) {}
    try {
      const w = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : null;
      if (!w || typeof w.fetch !== 'function' || w.fetch.__hoatocNghe) return;
      const goc = w.fetch;
      const boc = function (input, init) {
        const p = goc.apply(this, arguments);   // giữ nguyên cách gọi của trang
        try {
          const url = String((input && input.url) || input || '');
          if (url.indexOf(API_LIST) !== -1 && !(init && init.__hoatoc) && !NGHE.scriptDangGoi) {
            p.then(function (res) {
              try { res.clone().json().then(function (j) { NGHE.lan++; NGHE.ma = Number(j && j.code); NGHE.t = Date.now(); }).catch(function () {}); } catch (e) {}
            }).catch(function () {});
          }
        } catch (e) {}
        return p;
      };
      boc.__hoatocNghe = true;
      w.fetch = boc;
      NGHE.daGan = true;
    } catch (e) { NGHE.daGan = false; }
  })();

  function coHopXacMinh() {
    try {
      const ds = document.querySelectorAll('[id*="captcha" i],[class*="captcha" i],[id*="verify" i],[class*="verify" i],iframe[src*="captcha"],iframe[src*="verify"]');
      for (const e of ds) {
        if (/^(SCRIPT|STYLE|LINK|META)$/.test(e.tagName) || e.closest('#__hoatoc_badge,#__hoatoc_nk')) continue;
        const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
        if (r.width > 40 && r.height > 40 && cs.visibility !== 'hidden' && cs.display !== 'none') return true;
      }
      const o = document.getElementById('__hoatoc_badge');
      const chu = (document.body ? document.body.innerText : '').replace(o ? o.innerText : '', '');
      return /Xác minh để tiếp tục|Kéo thanh trượt|Verify to continue|Drag the slider/i.test(chu);
    } catch (e) { return false; }
  }
  // Nút ↻ cạnh chữ "Tìm thấy N đơn hàng" (đã đối chiếu thật 23/10: là ảnh reset.svg trong 1 thẻ div)
  function timNutLamMoi() {
    const ds = document.querySelectorAll('div,span,p');
    for (const e of ds) {
      if (e.children.length || !/^Tìm thấy \d+ đơn hàng$/.test((e.textContent || '').trim())) continue;
      let p = e.parentElement;
      for (let k = 0; k < 3 && p; k++, p = p.parentElement) {
        const i = p.querySelector('img[src*="reset"]');
        if (i) return i.parentElement || i;
        const s = p.querySelector('button svg');
        if (s) return s.closest('button');
      }
    }
    return null;
  }
  function soDonTrenTrang() {
    const m = /Tìm thấy (\d+) đơn hàng/.exec(document.body ? document.body.innerText : '');
    return m ? Number(m[1]) : -1;
  }
  // 'captcha' | 'trang' (trang cũng bị từ chối) | 'script' (trang vẫn tải được) | 'khong_ro'
  async function chanDoanChan() {
    if (KE) return 'khong_ro';
    if (coHopXacMinh()) return 'captcha';
    let nut = null;
    try { nut = timNutLamMoi(); } catch (e) {}
    let ketQua = 'khong_ro';
    if (nut) {
      const truoc = NGHE.lan;
      try { nut.click(); } catch (e) {}
      const bd = Date.now();
      while (Date.now() - bd < 10000) { await nghi(500); if (NGHE.lan > truoc) break; }
      if (coHopXacMinh()) ketQua = 'captcha';
      else if (NGHE.lan > truoc) ketQua = (NGHE.ma === 0) ? 'script' : 'trang';
      else if (soDonTrenTrang() > 0) ketQua = 'script';   // không nghe được trang nhưng trang vẫn hiện đơn
    }
    log('chẩn đoán TikTok từ chối: ' + ketQua + ' · nút làm mới ' + (nut ? 'có' : 'không thấy')
      + ' · nghe trang ' + (NGHE.daGan ? 'có' : 'không') + ' · trang trả mã ' + NGHE.ma + ' · trang hiện ' + soDonTrenTrang() + ' đơn');
    return ketQua;
  }
  let henChan = 0;
  function henThuLai(luc) {
    clearTimeout(henChan);
    henChan = setTimeout(function () { lanChayCuoi = 0; motVong(); }, Math.max(1000, luc - Date.now() + 1500));
  }
  function gioPhutCua(t) { const d = new Date(t); return hai(d.getHours()) + ':' + hai(d.getMinutes()); }

  function thamSoTrang() {
    let s = thamSoMoi;   // bản 6.3: thông số mới nhất theo dõi liên tục
    if (!s) try {
      const ds = performance.getEntriesByType('resource');
      for (let i = ds.length - 1; i >= 0; i--) {
        const n = ds[i].name;
        if (n.indexOf(API_LIST) === -1) continue;
        const u = new URL(n);
        if (u.pathname === API_LIST && u.search) { s = u.search; break; }
      }
    } catch (e) {}
    if (s) { try { KHO.setItem(KEY_THAM_SO, s); } catch (e) {} return s; }
    try { return KHO.getItem(KEY_THAM_SO) || ''; } catch (e) { return ''; }
  }

  // 'khong_co_phien' chỉ khi bị đẩy về trang đăng nhập hoặc bị 401/403.
  // Mã 10000 = đang bắt xác minh captcha. Mọi thứ khác là trục trặc tạm thời.
  // Đơn còn "chờ vận chuyển" (chưa xử lý). Không đọc được trường trạng thái
  // thì coi là chưa xử lý — thà báo thừa còn hơn bỏ sót.
  function choVanChuyen(don) {
    const m = don.order_status_module;
    const ds = Array.isArray(m) ? m : (m && typeof m === 'object' ? Object.values(m) : []);
    let coTruong = false;
    for (const x of ds) {
      if (!x || x.main_sub_order_status === undefined || x.main_sub_order_status === null) continue;
      coTruong = true;
      if (Number(x.main_sub_order_status) === 1) return true;
    }
    return !coTruong;
  }

  async function layDonHoaToc() {
    // SỬA Ở BẢN 5.3: hỏi CẢ tab "Cần gửi" (chờ vận chuyển + chờ lấy hàng) trong
    // MỘT lần, rồi tự chia bằng main_sub_order_status (1 = chờ vận chuyển,
    // 2 = chờ lấy hàng — đã đối chiếu thật). Trước đây hỏi 2 lần mỗi lượt.
    const dieuKien = {
      search_tab: { value: [TAB_CAN_GUI] },
      delivery_option: { value: [GIAO_HOA_TOC] },
    };
    const body = {
      search_condition: { condition_list: dieuKien },
      offset: 0, count: SO_DON_MOI_TRANG, sort_info: '11', search_cursor: '', pagination_type: 0,
    };
    const res = await fetchCoHan(API_LIST + thamSoTrang(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'include',
    });
    const gioMayChu = res.headers.get('date');
    if (res.redirected && String(res.url).indexOf('/account/login') !== -1) {
      return { loi: 'khong_co_phien', chiTiet: 'bị chuyển về trang đăng nhập' };
    }
    if (res.status === 401 || res.status === 403) {
      return { loi: 'khong_co_phien', chiTiet: 'HTTP ' + res.status };
    }
    if (!res.ok) return { loi: 'api_loi', chiTiet: 'HTTP ' + res.status };

    let j = null;
    try { j = await docJson(res); } catch (e) { j = null; }
    if (!j) return { loi: 'api_loi', chiTiet: 'không đọc được phản hồi (HTTP ' + res.status + ')' };
    if (typeof j.code === 'undefined') return { loi: 'api_loi', chiTiet: 'phản hồi lạ, thiếu trường code' };
    if (MA_CAN_XAC_MINH.indexOf(Number(j.code)) !== -1) {
      return { loi: 'can_xac_minh', chiTiet: 'TikTok bắt xác minh (mã ' + j.code + ')' };
    }
    if (Number(j.code) !== 0) {
      return { loi: 'api_loi', chiTiet: 'mã ' + j.code + (j.msg || j.message ? ' - ' + (j.msg || j.message) : '') };
    }
    const d = j.data || {};
    const tatCa = d.main_orders || [];
    return { donList: tatCa.filter(choVanChuyen), tatCa: tatCa, tong: d.total_count || 0, gioMayChu: gioMayChu };
  }

  async function layDonCoThuLai() {
    let ket = null;
    for (let i = 0; i <= CAU_HINH.SO_LAN_THU_LAI; i++) {
      if (i > 0) await nghi(CAU_HINH.CHO_THU_LAI_GIAY * 1000);
      try { ket = await layDonHoaToc(); }
      catch (e) { ket = { loi: 'api_loi', chiTiet: 'ngoại lệ: ' + String(e && e.message) }; }
      if (!ket.loi) return ket;
      if (ket.loi === 'khong_co_phien') return ket;
      // Bị bắt xác minh mà bắn thêm request chỉ làm TikTok nghi ngờ hơn
      if (ket.loi === 'can_xac_minh') return ket;
      log('lần thử ' + (i + 1) + ' hỏng:', ket.chiTiet);
    }
    return ket;
  }

  // Gọi tối đa 1 LẦN mỗi vòng (chỉ khi có đơn cần xác minh) để tìm TOÀN BỘ
  // đơn hoả tốc đã huỷ, thay vì tra riêng từng đơn — vừa đỡ tốn lượt gọi API
  // (dồn N đơn biến mất trong 1 vòng thành đúng 1 request), vừa dùng đúng bộ
  // điều kiện tìm kiếm (search_tab + delivery_option) giống hệt trang TikTok
  // hay dùng, tránh kiểu gọi lạ (tra theo từng ID) dễ bị chú ý hơn. Đã kiểm
  // chứng thực tế: lọc đúng 2 điều kiện này trả về ĐÚNG danh sách đơn hoả tốc
  // đã huỷ của cả shop (không lẫn đơn thường), sắp mới huỷ lên đầu — nên chỉ
  // cần 1 trang (50 đơn) là đủ phủ hết các đơn vừa biến mất ở vòng này.
  // Trả về null nếu gọi lỗi (mạng, sàn đổi cấu trúc…) -> coi như chưa xác
  // minh được, KHÔNG báo, để khỏi báo nhầm.
  async function layDonHoaTocDaHuy() {
    try {
      const body = {
        search_condition: { condition_list: {
          search_tab: { value: [TAB_DA_HUY] },
          delivery_option: { value: [GIAO_HOA_TOC] },
        } },
        offset: 0, count: 50, sort_info: '6', search_cursor: '', pagination_type: 0,
      };
      const res = await fetchCoHan(API_LIST + thamSoTrang(), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        credentials: 'include',
      });
      if (!res.ok) return null;
      let j = null;
      try { j = await docJson(res); } catch (e) { return null; }
      if (!j || Number(j.code) !== 0) return null;
      const list = (j.data && j.data.main_orders) || [];
      const bo = {};
      for (const o of list) {
        const id = String(o.main_order_id || '');
        if (id) bo[id] = o;   // 1.2: giữ cả đơn (reverse_module: lúc huỷ, lý do) — vẫn là giá trị "đúng" như trước
      }
      return bo;
    } catch (e) { return null; }
  }

  // ---------- 1.2: ĐỌC TRẠNG THÁI ĐƠN TIKTOK CHO SỔ THEO DÕI ----------
  // order_status_module[].main_order_status: 101 cần gửi, 102 đang giao, 103 xong, 104 huỷ (đối chiếu thật 24/12).
  function trangThaiChinh(don) {
    const m = don && don.order_status_module;
    const ds = Array.isArray(m) ? m : (m && typeof m === 'object' ? Object.values(m) : []);
    for (const x of ds) {
      if (x && x.main_order_status !== undefined && x.main_order_status !== null && String(x.main_order_status) !== '') return Number(x.main_order_status);
    }
    return 0;
  }
  // reverse_module[0]: cancelled_time (giây), canceled_during_status ('RTS' = huỷ sau khi kho xử lý, 'STOCKING' = huỷ
  // lúc còn chờ, '<UNSET>'), reverse_from (1 khách, 4 hệ thống/ĐVVC), reverse_reason (vd "Giao gói hàng thất bại").
  function thongTinHuy(don) {
    const m = don && don.reverse_module;
    const ds = Array.isArray(m) ? m : (m && typeof m === 'object' ? Object.values(m) : []);
    for (const x of ds) { if (x && typeof x === 'object') return x; }
    return null;
  }
  function lucHuyTT(rv) { return String((rv && (rv.canceled_during_status || rv.cancelled_during_status)) || '').toUpperCase(); }
  function huySauXuLyTT(rv) { return /^(RTS|READY_TO_SHIP|AWAITING_COLLECTION)$/.test(lucHuyTT(rv)); }
  // giao thất bại / huỷ khi đang giao -> 1.2.1: tin GIAO THẤT BẠI (trước: không báo). Dữ liệu thật: 3 đơn "Giao gói hàng thất bại", '<UNSET>'.
  function laGiaoThatBai(rv) {
    if (!rv) return false;
    const ly = [rv.reverse_reason, rv.reason, rv.cancel_reason, rv.reverse_reason_text].map(function (x) { return String(x || ''); }).join(' ');
    return /thất bại|hoàn hàng|trả hàng|giao không thành/i.test(ly) || /TRANSIT|SHIPPED|SHIPPING|DELIVER/.test(lucHuyTT(rv));
  }
  // 1.2.2: dòng vận chuyển cuối (logistics_info_module[*].logistics_detail_item.display_msg). daGiao chỉ khi đúng câu
  // "Đã giao kiện hàng" (đo thật 25/12: 48 đơn giao xong đều câu này; giao thất bại là "Đã trả kiện hàng về cho người bán").
  // Không có / câu khác -> daGiao false (giữ sổ như 1.2.1).
  function dongVanChuyenTT(don) {
    try {
      const m = don && don.logistics_info_module;
      const ds = Array.isArray(m) ? m : (m && typeof m === 'object' ? Object.values(m) : []);
      for (const x of ds) {
        const it = x && x.logistics_detail_item;
        if (!it || !it.display_msg) continue;
        let chu = String(it.display_msg).trim();
        try { chu = chu.normalize('NFC'); } catch (e) {}
        return { chu: chu, daGiao: /^đã giao kiện hàng\.?$/i.test(chu) };
      }
    } catch (e) {}
    return { chu: '', daGiao: false };
  }
  // có yêu cầu huỷ thật (không phải ô rỗng): có mã yêu cầu / loại / lý do / lúc tạo
  function laYeuCauHuy(rv) {
    if (!rv) return false;
    const co = function (v) { return v !== undefined && v !== null && String(v).trim() !== '' && String(v) !== '0' && String(v) !== '<UNSET>'; };
    return co(rv.reverse_order_id) || co(rv.reverse_main_order_id) || co(rv.reverse_id) || Number(rv.reverse_type) > 0
      || co(rv.reverse_reason) || Number(rv.create_time) > 0 || Number(rv.apply_time) > 0;
  }
  function gioXinTT(rv) {
    const ds = ['apply_time', 'request_time', 'create_time', 'reverse_create_time', 'apply_cancel_time', 'update_time'];
    for (const k of ds) { const n = Number(rv && rv[k]); if (n > 0) return gioCua(n); }
    return gioPhut();
  }
  // Khách XIN huỷ: còn 101 (chưa huỷ hẳn) mà có reverse_module -> 1 tin. CHƯA kiểm trên đơn thật (xem BẢN 1.2).
  function xetXinHuyTT(state, k, d, goc) {
    if (trangThaiChinh(d) !== 101) return;
    const rv = thongTinHuy(d);
    if (!laYeuCauHuy(rv) || Number(rv.cancelled_time) > 0) return;   // đã huỷ xong mà trạng thái chưa đổi: chờ 104
    const c = state.daThay && state.daThay[k];
    if (c && (c.xin || c.huy)) return;
    log('đơn ' + k + ' có yêu cầu huỷ (reverse_module) mà chưa huỷ -> tin KHÁCH XIN HUỶ · ' + JSON.stringify(rv).slice(0, 200));
    guiTinMotLan(state, k, 'xin', tinXinHuy(goc || tinGocHuy(moTaHang(d), k, gioTaoDon(d), tenDvvc(d))), { gioXin: gioXinTT(rv) });
  }
  // Danh sách hoả tốc TẤT CẢ (mọi trạng thái), 50 đơn mới nhất — như trang ?tab=all&selected_sort=6.
  // Trả { mã: đơn } | 'xac_minh' (bị bắt xác minh: không hỏi tiếp) | null (lỗi).
  async function layDonHoaTocTatCa() {
    try {
      const body = {
        search_condition: { condition_list: { delivery_option: { value: [GIAO_HOA_TOC] } } },
        offset: 0, count: 50, sort_info: '6', search_cursor: '', pagination_type: 0,
      };
      const res = await fetchCoHan(API_LIST + thamSoTrang(), {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'include',
      });
      if (!res.ok) return null;
      let j = null;
      try { j = await docJson(res); } catch (e) { return null; }
      if (j && MA_CAN_XAC_MINH.indexOf(Number(j.code)) !== -1) return 'xac_minh';
      if (!j || Number(j.code) !== 0) return null;
      const bo = {};
      for (const o of ((j.data && j.data.main_orders) || [])) { const id = String((o && o.main_order_id) || ''); if (id) bo[id] = o; }
      return bo;
    } catch (e) { return null; }
  }
  function tinGocTheoDoi(h, d, k) {
    if (h.tinHuy && h.tinHuy.indexOf(CAU_HINH.CHUA_DOC_DUOC_HANG) === -1) return h.tinHuy;
    const hang = moTaHang(d || {});
    if (hang || !h.tinHuy) return tinGocHuy(hang, k, gioTaoDon(d || {}), tenDvvc(d || {}));
    return h.tinHuy;
  }
  function xetDonTheoDoi(state, k, d, la104) {
    const h = state.theoDoi && state.theoDoi[k];
    if (!h) return;
    h.loi = 0; h.khongThay = 0; h.traCuoi = Date.now();
    let st = trangThaiChinh(d);
    if (!st && la104) st = 104;
    const rv = thongTinHuy(d), goc = tinGocTheoDoi(h, d, k);
    if (st === 104) {
      if (laGiaoThatBai(rv)) {   // 1.2.1: giao thất bại / huỷ khi đang giao -> 1 tin GIAO THẤT BẠI
        guiTinMotLan(state, k, 'gtb', tinGiaoThatBai(goc));
        boTheoDoi(state, k, 'giao thất bại / hoàn hàng' + (lucHuyTT(rv) ? ' (lúc ' + lucHuyTT(rv) + ')' : ''));
        return;
      }
      const truocXuLy = h.chuaRo && lucHuyTT(rv) === 'STOCKING';   // chỉ đơn chưa xác minh được mới có thể huỷ lúc còn chờ
      guiTinMotLan(state, k, 'huy', truocXuLy ? tinDaHuy(goc) : tinHuySauXuLy(goc));
      boTheoDoi(state, k, 'đã huỷ' + (lucHuyTT(rv) ? ' (lúc ' + lucHuyTT(rv) + ')' : ''));
      return;
    }
    if (st === 103) { boTheoDoi(state, k, 'đã giao xong'); return; }
    if (st === 102) {   // 1.2.1: đang giao -> giữ trong sổ tới khi 103 (giao xong) / 104 (thất bại)
      const vc = dongVanChuyenTT(d);   // 1.2.2: TikTok giữ 102 nhiều ngày dù đã giao -> dòng vận chuyển "Đã giao kiện hàng" thì thôi tra
      if (vc.daGiao) { boTheoDoi(state, k, 'dòng vận chuyển "' + vc.chu + '" (TikTok còn để đang giao)'); return; }
      if (!h.giao) { h.giao = Date.now(); log('sổ theo dõi: đơn ' + k + ' ĐVVC đã lấy hàng, theo dõi tới khi giao xong / thất bại'); }
      return;
    }
    if (st === 101) xetXinHuyTT(state, k, d, goc);
  }
  // Mỗi vòng xét TOÀN BỘ sổ: đơn còn trong tab Cần gửi đọc thẳng, còn lại gọi danh sách tất cả 1 lần
  // (phương án B: tab Đã huỷ; vẫn lỗi -> giữ, vòng sau tra lại).
  async function theoDoiSauXuLy(state, tatCa) {
    if (!state.theoDoi || typeof state.theoDoi !== 'object' || Array.isArray(state.theoDoi)) state.theoDoi = {};
    const td = state.theoDoi, now = Date.now();
    for (const k of Object.keys(td)) {
      if (!td[k] || typeof td[k] !== 'object') { delete td[k]; continue; }
      if (now - (Number(td[k].vao) || 0) > TD.GIU_MS) boTheoDoi(state, k, 'quá ' + Math.round(TD.GIU_MS / 3600000) + ' giờ chưa thấy giao / huỷ' + (td[k].loi ? ' (tra lỗi ' + td[k].loi + ' vòng liền)' : ''));
    }
    const ds = Object.keys(td);
    if (!ds.length) { state.lanTheoDoi = now; return; }
    if (!state.lanTheoDoi || now - state.lanTheoDoi > TD.GIAN_DOAN_MS) log('sổ theo dõi: vừa gián đoạn / mới mở máy -> tra lại toàn bộ ' + ds.length + ' đơn');
    state.lanTheoDoi = now;
    const theoMa = {};
    for (const d of (tatCa || [])) { const id = String((d && d.main_order_id) || ''); if (id) theoMa[id] = d; }
    const conLai = [];
    for (const k of ds) {
      if (state.hoSo[k]) { boTheoDoi(state, k, 'đơn quay lại danh sách chờ, hồ sơ chờ xử lý theo dõi tiếp'); continue; }
      if (theoMa[k]) xetDonTheoDoi(state, k, theoMa[k], false);
      else if (td[k] && td[k].giao && now - (Number(td[k].traCuoi) || 0) < TD.NHIP_GIAO_MS) continue;   // 1.2.1: đơn đang giao tra ~5 phút 1 lần
      else conLai.push(k);
    }
    if (!conLai.length) return;
    let nguon = await layDonHoaTocTatCa(), la104 = false;
    if (!nguon || nguon === 'xac_minh') {
      if (nguon !== 'xac_minh') { nguon = await layDonHoaTocDaHuy(); la104 = true; } else nguon = null;
      if (!nguon) {
        for (const k of conLai) { if (td[k]) td[k].loi = (td[k].loi || 0) + 1; }
        log('sổ theo dõi: chưa tra được ' + conLai.length + ' đơn (danh sách tất cả' + (la104 ? ' + tab Đã huỷ' : ', TikTok bắt xác minh') + ' lỗi), vòng sau tra lại');
        return;
      }
      log('sổ theo dõi: đọc danh sách tất cả lỗi -> dùng tab Đã huỷ (phương án B)');
    }
    for (const k of conLai) {
      const d = nguon[k];
      if (d && typeof d === 'object') xetDonTheoDoi(state, k, d, la104);
      else if (td[k]) {
        td[k].khongThay = (td[k].khongThay || 0) + 1;
        if (td[k].khongThay === 1 || td[k].khongThay % 12 === 0) log('sổ theo dõi: đơn ' + k + ' không có trong 50 đơn ' + (la104 ? 'đã huỷ' : 'mới nhất') + ', giữ tới ' + Math.round(TD.GIU_MS / 3600000) + ' giờ');
      }
    }
  }

  // Đơn nhân sự xử lý xong NHANH tới mức script chưa kịp thấy nó ở danh sách
  // chờ (giữa 2 lần kiểm tra) -> vẫn báo "ĐÃ XỬ LÝ trong vòng 1 phút".
  // Chỉ báo đơn phát sinh SAU lần đọc trước (tức đúng là đơn vừa mới có).
  async function baoDonXuLyNhanh(state, idHienTai, ds) {
    const truoc = state.lanDocOk || 0;
    const now = Date.now();
    if (!ds) return;
    state.lanDocOk = now;
    const coTheBao = lienMach(truoc, now);
    const dauNgay = !coTheBao && laDauNgay(truoc);   // bản 6.8: đầu ngày -> gộp đơn đã xử lý ngoài giờ canh
    const gop = [];
    for (const d of ds) {
      const k = String(d.main_order_id || '');
      if (!k || idHienTai.indexOf(k) !== -1 || (state.daThay && state.daThay[k])) continue;
      ghiDaThay(state, k, true);
      if (dauNgay) {
        const ts0 = Number(gioTaoDon(d)) || 0;
        if (ts0 * 1000 >= truoc - 90000 && gop.length < 30) {
          gop.push((String(moTaHang(d) || '').replace(/\s*\n\s*/g, ', ') || CAU_HINH.CHUA_DOC_DUOC_HANG) + ' · ' + k);   // 1.3.1: mẫu mới "[SKU] x[số lượng] · [mã đơn]"
          themTheoDoi(state, k, { ma: k, tinHuy: tinGocHuy(moTaHang(d), k, ts0, tenDvvc(d)) }, { lyDo: 'có trong tin gộp đầu ngày' });   // 1.2
        }
        continue;
      }
      if (!coTheBao) continue;
      const ts = Number(gioTaoDon(d)) || 0;
      if (ts * 1000 < truoc - 90000) continue; // đơn cũ, không phải đơn vừa có
      guiLark(ghiPhut(tinDaXuLy(moTaHang(d), k, tenDvvc(d)), ts), undefined, undefined, { goc: tinGocHuy(moTaHang(d), k, ts, tenDvvc(d)) });
      themTheoDoi(state, k, { ma: k, tinHuy: tinGocHuy(moTaHang(d), k, ts, tenDvvc(d)) }, { lyDo: 'xử lý nhanh, đã báo ĐÃ XỬ LÝ' });   // 1.2
    }
    if (gop.length) { log('đầu ngày: ' + gop.length + ' đơn hoả tốc đã xử lý ngoài giờ canh -> gửi 1 tin gộp'); guiLark('✅ Trước ' + nhanTruocGio() + ' đã xử lý ' + gop.length + ' đơn hoả tốc\n' + gop.join('\n')); }
    else if (dauNgay) log('đầu ngày: không có đơn hoả tốc nào xử lý ngoài giờ canh');
  }

  // ---------- đọc hàng hoá trong một đơn ----------

  function donGia(it) {
    const p = it.sku_unit_price;
    if (!p) return null;
    const v = (p.price_val !== undefined && p.price_val !== null) ? p.price_val : p.format_price;
    if (v === undefined || v === null) return null;
    const so = Number(String(v).replace(/[^0-9.]/g, ''));
    return isNaN(so) ? null : so;
  }

  function tenHang(it) {
    let ten = String(it.seller_sku_name || '').trim();
    if (!ten) ten = String(it.sku_name || '').trim();
    if (!ten) ten = String(it.product_name || '').trim().slice(0, CAU_HINH.DO_DAI_TOI_DA_TEN);
    return ten;
  }

  // Đọc từ fulfill_line_module, KHÔNG dùng sku_module: giá ở sku_module đã bị
  // phân bổ khuyến mãi nên quà tặng không còn là 0đ (đo thực tế 1.071đ, 8.032đ)
  // -> lọc theo giá vô tác dụng. fulfill_line_module có giá thật + cờ is_gift,
  // đây cũng là nguồn TikTok dùng để hiện nhãn "Quà" trên trang đơn hàng.
  function layHang(don) {
    const nguon = don.fulfill_line_module || don.sku_module || {};
    const ra = [];
    for (const k of Object.keys(nguon)) {
      const it = nguon[k];
      if (!it || typeof it !== 'object') continue;
      const ten = tenHang(it);
      if (!ten) continue;
      ra.push({ ten: ten, sl: it.quantity || 1, gia: donGia(it), qua: it.is_gift === true });
    }
    return ra;
  }

  function moTaHang(don) {
    const tatCa = layHang(don);
    let dung = tatCa.slice();
    if (CAU_HINH.BO_QUA_QUA_TANG) dung = dung.filter(function (h) { return !h.qua; });
    if (CAU_HINH.BO_QUA_HANG_0D) dung = dung.filter(function (h) { return h.gia !== 0; });
    if (!dung.length) dung = tatCa.slice();
    if (CAU_HINH.XEP_THEO_GIA_GIAM) {
      dung.sort(function (a, b) { return (b.gia || 0) - (a.gia || 0); });
    }
    return dung.map(function (h) { return h.ten + ' x' + h.sl; }).join(CAU_HINH.NGAN_CACH_HANG);
  }


  // Bản 1.0.1: giờ khách thanh toán xong. TikTok: lấy trường giờ thanh toán của đơn nếu có;
  // không có thì: đơn MỚI hiện ra trong lúc script đang canh liên tục mà đã tạo hơn 15 phút -> coi giờ hiện ra là giờ thanh toán.
  let lanVongOk = 0;
  const daGhiTruongTT = {};
  function gioThanhToan(don, tao) {
    const tm = don.trade_order_module || {}, t = Number(tao) || 0;
    for (const k of Object.keys(tm)) {
      if (!/pa(y|id)/i.test(k) || !/time/i.test(k)) continue;
      const v = Number(tm[k]);
      if (v > 1e9 && v < 4e9) { if (!daGhiTruongTT[k]) { daGhiTruongTT[k] = 1; log('giờ thanh toán TikTok lấy từ trường', k); } return v > t ? v : t; }
    }
    const nay = Math.floor(Date.now() / 1000);
    // 1.1.4: cửa sổ "đang canh liên tục" theo nhịp hỏi thật (tối đa CHU_KY + dao động + 2 phút ≈ 8 phút);
    // trước để 5 phút mà nhịp là 4–6 phút nên khoảng nửa số lần không nhận ra khách thanh toán trễ.
    const cuaSo = ((CAU_HINH.CHU_KY_GIAY || 300) + (CAU_HINH.CHU_KY_DAO_DONG_GIAY || 0)) * 1000 + 120000;
    if (t && lanVongOk && Date.now() - lanVongOk < cuaSo && nay - t > Math.max(15 * 60, cuaSo / 1000 + 120)) {
      log('đơn mới hiện ra trễ ' + Math.round((nay - t) / 60) + ' phút sau giờ đặt (khách thanh toán trễ) — tính hạn từ lúc hiện ra');
      return nay;
    }
    return t;
  }
  function gioTaoDon(don) { return (don.trade_order_module || {}).create_time; }

  // Tên ĐVVC: delivery_module[].shipment_provider_info.name (đã kiểm thật trên
  // đơn hoả tốc: Ahamove / BeDelivery). Không có thì để trống.
  function tenDvvc(don) {
    try {
      const dm = don.delivery_module || {};
      for (const k of Object.keys(dm)) {
        const p = dm[k] && dm[k].shipment_provider_info;
        if (p && p.name) return String(p.name).trim();
      }
    } catch (e) {}
    return '';
  }

  // Dòng 3: "17:25 - 17/09/2026 - 586116802144995125"
  function mocDon(tsGiay, ma) {
    const phan = [];
    const n = Number(tsGiay);
    if (n && !isNaN(n)) {
      const d = new Date(n * 1000);
      phan.push(hai(d.getHours()) + ':' + hai(d.getMinutes()));
      phan.push(hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + '/' + d.getFullYear());
    }
    if (ma) phan.push(ma);
    return phan.join(' - ');
  }

  function tinMotDon(hang, ma, tsGiay, dvvc, ct) {
    const vc = [dvvc, chuThanhToan(ct)].filter(Boolean).join(' · ');   // bản 1.0.1: kèm giờ thanh toán khi khác giờ đặt
    return CAU_HINH.MAU_TIN
      .replace('{n}', 1)
      .replace('{ten}', TEN)
      .replace('{hang}', hang || CAU_HINH.CHUA_DOC_DUOC_HANG)
      .replace('{moc}', mocDon(tsGiay, ma))
      .replace('{dvvc}', vc ? ' (' + vc + ')' : '');
  }

  // Nguồn để dựng tin "ĐÃ HUỶ": GIỮ ĐÚNG mẫu 3 dòng đã chốt cho tin huỷ
  //   ĐÃ HUỶ 1 đơn hoả tốc SMH TikTok
  //   (TRÒN ĐƠN CHUẨN TUỔI TÝ 14li SMH x4
  //   20:37 - 21/09/2026 - 586185849970656439)
  // — tin báo đơn đổi mẫu (thêm ĐVVC) không làm thay đổi tin huỷ.
  function tinGocHuy(hang, ma, tsGiay, dvvc) {
    return '1 đơn hoả tốc ' + TEN + '\n' + (hang || CAU_HINH.CHUA_DOC_DUOC_HANG) + '\n' + mocDon(tsGiay, ma) + (dvvc ? ' (' + dvvc + ')' : '');
  }

  // "ĐÃ XỬ LÝ trong vòng 1 phút (1 đơn hoả tốc SMH TikTok: 108 CHUẨN RÂU ĐỎ 7li SMH x1 | 586423828017547130 (BeDelivery))"
  // Bản 9.1/6.1: ghi đúng số phút từ lúc phát sinh đơn tới lúc thấy đã xử lý (ít nhất 1)
  function ghiPhut(tin, taoGiay) {
    const t = Number(taoGiay) || 0;
    const phut = t ? Math.max(1, Math.ceil((Date.now() - t * 1000) / 60000)) : CAU_HINH.PHUT_GIU_TRUOC_KHI_BAO;
    return String(tin || '').replace(/trong vòng \d+ phút/, 'trong vòng ' + phut + ' phút');
  }
  function tinDaXuLy(hang, ma, dvvc) {
    return CAU_HINH.MAU_TIN_DA_XU_LY
      .replace('{phut}', CAU_HINH.PHUT_GIU_TRUOC_KHI_BAO)
      .replace('{n}', 1)
      .replace('{ten}', TEN)
      .replace('{hang}', hang || CAU_HINH.CHUA_DOC_DUOC_HANG)
      .replace('{ma}', ma || '')
      .replace('{dvvc}', dvvc ? ' (' + dvvc + ')' : '');
  }

  // Sổ các đơn đã từng thấy (giữ 3 ngày). roi = đơn đã từng rời danh sách chờ
  // (đã xử lý / đã huỷ) — đơn như vậy mà QUAY LẠI danh sách chờ (vd. sàn đang
  // tìm lại tài xế) thì KHÔNG báo lại như đơn mới.
  function ghiDaThay(state, k, roi) {
    if (!state.daThay || typeof state.daThay !== 'object') state.daThay = {};
    const c = state.daThay[k] || { t: Date.now(), v: 12 };   // 1.2: v = mục lập từ bản 1.2 (cờ bao biết chắc nhóm đã thấy đơn chưa)
    if (roi) c.roi = 1;
    state.daThay[k] = c;
  }
  function donDepDaThay(state) {
    if (!state.daThay) return;
    const han = Date.now() - Math.max(3 * 86400000, TD.GIU_MS + 86400000);   // 1.2.2: giữ lâu hơn sổ theo dõi 1 ngày (4 ngày) để cờ 1 tin/đơn không mất trước sổ
    for (const k of Object.keys(state.daThay)) {
      if (!state.daThay[k] || state.daThay[k].t < han) delete state.daThay[k];
    }
  }
  // Lần đọc trước còn "liền mạch" (không bị gián đoạn) thì mới dám nói đơn
  // được xử lý trong vòng 1 phút; vừa mở máy / vừa gián đoạn thì chỉ ghi sổ.

  // bản 6.8: lần đọc đầu tiên của ngày (lần đọc trước nằm trước giờ bắt đầu canh hôm nay)
  function laDauNgay(truoc) {
    if (!truoc) return false;
    const d = new Date(); d.setHours(CAU_HINH.GIO_BAT_DAU, CAU_HINH.PHUT_BAT_DAU, 0, 0);
    return truoc < d.getTime();
  }
  function nhanTruocGio() {
    const d = new Date(); d.setHours(CAU_HINH.GIO_BAT_DAU, CAU_HINH.PHUT_BAT_DAU, 0, 0);
    if (Date.now() - d.getTime() < 20 * 60000) return CAU_HINH.GIO_BAT_DAU + 'h' + hai(CAU_HINH.PHUT_BAT_DAU);
    const n = new Date(); return hai(n.getHours()) + ':' + hai(n.getMinutes());
  }
  function lienMach(truoc, now) {
    return !!truoc && now - truoc <= Math.max(6, CAU_HINH.CHU_KY_GIAY * 3 / 60) * 60000;
  }

  // Dựng tin "đã huỷ" bằng cách nhắc lại NGUYÊN VĂN tin báo đơn cũ (đã lưu
  // sẵn ở h.tinDon), chỉ thêm "ĐÃ HUỶ" ở đầu dòng 1 và đóng ngoặc quanh 2
  // dòng còn lại — để nhân sự nhìn là nhận ra ngay đúng đơn nào.
  //   ĐÃ HUỶ 1 đơn hoả tốc SMH TikTok
  //   (TRÒN ĐƠN CHUẨN TUỔI TÝ 14li SMH x4
  //   20:37 - 21/09/2026 - 586185849970656439)
  function tinDaHuy(tinGoc) {
    const dong = String(tinGoc || '').split('\n');
    if (dong.length < 2) return 'ĐÃ HUỶ ' + (tinGoc || '');
    const dauDe = 'ĐÃ HUỶ ' + dong[0];
    const than = dong.slice(1);
    than[0] = '(' + than[0];
    than[than.length - 1] = than[than.length - 1] + ')';
    return [dauDe].concat(than).join('\n');
  }

  // ---------- 1.2: TIN HUỶ SAU KHI XỬ LÝ / KHÁCH XIN HUỶ + SỔ THEO DÕI (chung cho cả 2 sàn) ----------
  // Hai mẫu tin mới, CÙNG THÂN 3 dòng như tin "ĐÃ HUỶ" (hợp đồng 25/12):
  //   ĐÃ HUỶ SAU KHI XỬ LÝ 1 đơn hoả tốc SMH Shopee      KHÁCH XIN HUỶ 1 đơn hoả tốc SMH Shopee
  //   (TRÒN ĐƠN CHUẨN 8li SMH x1                          (TRÒN ĐƠN CHUẨN 8li SMH x1
  //   14:30 - 17/12/2026 - 2612179JSJFQ84 (SPX Instant))   14:30 - 17/12/2026 - 2612179JSJFQ84 (SPX Instant))
  function tinHuySauXuLy(tinGoc) { return tinDaHuy(tinGoc).replace(/^ĐÃ HUỶ /, 'ĐÃ HUỶ SAU KHI XỬ LÝ '); }
  function tinXinHuy(tinGoc) { return tinDaHuy(tinGoc).replace(/^ĐÃ HUỶ /, 'KHÁCH XIN HUỶ '); }
  function tinGiaoThatBai(tinGoc) { return tinDaHuy(tinGoc).replace(/^ĐÃ HUỶ /, 'GIAO THẤT BẠI '); }   // 1.2.1
  // giờ HH:MM từ mốc giây (hoặc mili giây); không có thì lấy giờ hiện tại
  function gioCua(ts) {
    const n = Number(ts) || 0;
    if (!n) return gioPhut();
    const d = new Date(n > 1e12 ? n : n * 1000);
    return hai(d.getHours()) + ':' + hai(d.getMinutes());
  }
  // Gửi 1 tin về đơn vào nhóm Hoả tốc, MỖI ĐƠN TỐI ĐA 1 LẦN mỗi loại (loai 'huy' | 'xin'). Cờ nằm trong sổ
  // daThay (giữ 3 ngày) nên mọi đường (đơn rời danh sách chờ, sổ theo dõi, tự kiểm) cùng xét, không báo trùng.
  function guiTinMotLan(state, k, loai, text, them) {
    ghiDaThay(state, k);
    const c = state.daThay[k];
    if (c[loai]) { log('bỏ trùng: đơn ' + k + ' đã có tin ' + (loai === 'huy' ? 'huỷ' : loai === 'gtb' ? 'giao thất bại' : 'khách xin huỷ') + ' rồi, không gửi lại'); return false; }
    if (loai === 'gtb' && c.huy) { log('bỏ tin giao thất bại: đơn ' + k + ' đã có tin huỷ'); return false; }
    if (loai === 'xin' && c.huy) { log('bỏ tin khách xin huỷ: đơn ' + k + ' đã có tin huỷ'); return false; }
    c[loai] = Date.now();
    guiLark(text, 'don', '', them);
    return true;
  }
  // Đưa 1 đơn ĐÃ CÓ TIN TRONG NHÓM (tin đơn / "ĐÃ XỬ LÝ" / tin gộp đầu ngày) vào sổ theo dõi sau khi xử lý.
  // h: { ma, oid, tinHuy } · them: { traNgay (tra ngay vòng này), chuaRo (chưa xác minh được huỷ hay xử lý), lyDo }
  function themTheoDoi(state, k, h, them) {
    if (!k || !state) return;
    them = them || {};
    if (!state.theoDoi || typeof state.theoDoi !== 'object' || Array.isArray(state.theoDoi)) state.theoDoi = {};
    ghiDaThay(state, k, true);
    const c = state.daThay[k];
    c.bao = 1;                              // nhóm đã thấy đơn này (luật 1: chỉ đơn đã báo mới có tin huỷ)
    if (state.theoDoi[k] || c.huy) return;  // đang theo dõi / đã có tin huỷ rồi
    const now = Date.now();
    state.theoDoi[k] = {
      ma: String((h && h.ma) || k), oid: String((h && h.oid) || ''), vao: now, tinHuy: String((h && h.tinHuy) || ''),
      traCuoi: them.traNgay ? 0 : now - Math.round(TD.NHIP_TRA_MS / 2), lsCuoi: 0, loi: 0, loiLs: 0, chuaRo: them.chuaRo ? 1 : 0,
    };
    c.td = 1; c.tdVao = now;                // tự kiểm: daThay ghi "đang theo dõi" -> sổ mất đơn thì thêm lại
    if (h && h.oid) c.oid = String(h.oid);
    log('sổ theo dõi: thêm đơn ' + state.theoDoi[k].ma + (them.lyDo ? ' (' + them.lyDo + ')' : '') + ' · đang theo dõi ' + Object.keys(state.theoDoi).length + ' đơn');
    const ds = Object.keys(state.theoDoi);
    if (ds.length > TD.TOI_DA_SO) {
      ds.sort(function (a, b) { return (Number(state.theoDoi[a].vao) || 0) - (Number(state.theoDoi[b].vao) || 0); });
      for (const x of ds.slice(0, ds.length - TD.TOI_DA_SO)) boTheoDoi(state, x, 'sổ quá ' + TD.TOI_DA_SO + ' đơn, bỏ đơn cũ nhất');
    }
  }
  function boTheoDoi(state, k, lyDo) {
    const h = state.theoDoi && state.theoDoi[k];
    if (state.theoDoi) delete state.theoDoi[k];
    if (state.daThay && state.daThay[k]) state.daThay[k].td = 2;
    if (lyDo) log('sổ theo dõi: thôi theo dõi đơn ' + ((h && h.ma) || k) + ' — ' + lyDo);
  }
  // Tự kiểm (luật 6 — "một ông làm, một ông kiểm"): gọi mỗi lần lưu state. Đơn daThay ghi "đang theo dõi"
  // (td = 1) mà không còn trong sổ (bị ghi đè / lỗi giữa chừng) -> thêm lại, tra ngay vòng tới.
  function kiemSoTheoDoi(s) {
    try {
      if (!s.theoDoi || typeof s.theoDoi !== 'object' || Array.isArray(s.theoDoi)) s.theoDoi = {};
      const dt = s.daThay || {};
      for (const k of Object.keys(dt)) {
        const c = dt[k];
        if (!c || c.td !== 1 || c.huy || s.theoDoi[k] || (s.hoSo && s.hoSo[k])) continue;
        if (Date.now() - (Number(c.tdVao) || 0) > TD.GIU_MS) { c.td = 2; continue; }
        s.theoDoi[k] = { ma: k, oid: String(c.oid || ''), vao: Number(c.tdVao) || Date.now(), tinHuy: '', traCuoi: 0, lsCuoi: 0, loi: 0, loiLs: 0, chuaRo: 0, khoiPhuc: 1 };
        log('tự kiểm: đơn ' + k + ' đang theo dõi mà mất khỏi sổ -> thêm lại, tra ngay vòng tới');
      }
    } catch (e) {}
  }
  // Tự kiểm khi đọc state: bản sao sổ (khoá …_theodoi) còn đơn mà state mất -> khôi phục.
  function khoiPhucTheoDoi(s) {
    try {
      const raw = KHO.getItem(KEY_THEO_DOI);
      if (!raw) return;
      const bk = JSON.parse(raw);
      if (!bk || typeof bk !== 'object') return;
      for (const k of Object.keys(bk)) {
        const x = bk[k];
        if (!x || typeof x !== 'object' || s.theoDoi[k] || (s.hoSo && s.hoSo[k])) continue;
        const c = s.daThay && s.daThay[k];
        if (c && (c.td === 2 || c.huy)) continue;
        if (Date.now() - (Number(x.vao) || 0) > TD.GIU_MS) continue;
        s.theoDoi[k] = Object.assign({}, x, { traCuoi: 0 });
        log('tự kiểm: khôi phục đơn ' + (x.ma || k) + ' vào sổ theo dõi từ bản sao');
      }
    } catch (e) {}
  }

  // ---------- bị đăng xuất ----------

  function dangOTrangDangNhap() {
    if (KE) return false;   // bản 1.1: đường dẫn trang mượn không phải trang đăng nhập TikTok
    return location.pathname.indexOf('/account/login') === 0
        || location.pathname.indexOf('/account/register') === 0;
  }

  // SỬA Ở BẢN 4.0: đặt cờ dangBaoLoi để khi đăng nhập lại còn có tin phục hồi.
  // Bản cũ bắn tin thẳng mà không ghi cờ nên nhóm không bao giờ biết đã xong.
  function canhBaoDangXuat(state) {
    if (!trongGioLamViec()) return;
    const now = Date.now();
    if (!state.lanLoiDau) state.lanLoiDau = now;
    // Chờ đủ giờ như mọi tin hệ thống khác: đôi khi trang chỉ ghé qua màn đăng
    // nhập vài giây rồi tự vào lại, báo ngay là báo nhầm.
    if (now - state.lanLoiDau < 2 * 60000) return; // 2 phút, đủ loại trừ chuyển trang thoáng qua
    if (now - (state.lanBaoLoiCuoi || 0) <= CAU_HINH.NHAC_DANG_XUAT_PHUT * 60000) return;
    state.lanBaoLoiCuoi = now;
    state.dangBaoLoi = true;
    thongKe(state, 'dangXuat');
    tinHeThong('đã bị đăng xuất trên máy canh đơn, hiện KHÔNG canh được đơn. Cần đăng nhập lại ngay.');
  }

  // ---------- xử lý lỗi ----------

  function xuLyLoi(state, ket) {
    NHIP_DAY.loi(ket);   // 1.2.9: đang đọc dày mà lỗi -> tự lùi
    const now = Date.now();
    state.loiLienTiep += 1;
    if (!state.lanLoiDau) state.lanLoiDau = now;
    thongKe(state, 'loi');

    const soPhut = Math.round((now - state.lanLoiDau) / 60000);
    const duVong = state.loiLienTiep >= CAU_HINH.LOI_LIEN_TIEP_BAO;
    // SỬA: không chờ 15 phút nữa. Báo ngay khi script ĐÃ THỬ TỰ SỬA (tải lại
    // trang) mà vẫn hỏng, hoặc lỗi thuộc loại không tự sửa được (mất phiên).
    const duLau = (state.soTaiLaiDot || 0) >= 2 || (now - state.lanLoiDau) >= CAU_HINH.PHUT_TRUOC_KHI_BAO * 60000;   // bản 6.4.4: tự tải lại 2 lần rồi mới báo
    const matPhien = (ket.loi === 'khong_co_phien');
    const xacMinh = (ket.loi === 'can_xac_minh');

    // Captcha KHÔNG tự hết — phải có người bấm. Xác nhận vài vòng là báo ngay,
    // rồi giãn nhịp quét cho nguội thay vì tiếp tục hỏi dồn.
    if (xacMinh) {
      // Bản 6.3: F5 2 lần (ngay, sau 1 phút) — vẫn bị từ chối thì đã tự xem trang (chanDoanChan) để
      // gọi đúng bệnh. Báo nhóm sau 5 phút kể từ lúc bắt đầu, nhắc lại sau 10 phút, rồi 15 phút/lần;
      // trong lúc đó cứ 5 phút thử lại 1 lần. Các lần F5 này KHÔNG tính vào giới hạn 3 lần/giờ.
      const LICH_F5 = CAU_HINH.LICH_F5_XAC_MINH_GIAY || [0, 60];
      const soF5 = state.soLanF5XacMinh || 0;
      if (soF5 < LICH_F5.length) {
        state.soLanF5XacMinh = soF5 + 1;
        if (!soF5) thongKe(state, 'xacMinh');
        luuState(state);
        const cho = LICH_F5[soF5] * 1000;
        capNhatO('cho', gioBayGio() + ' — TikTok báo cần xác minh, tự tải lại lần ' + (soF5 + 1) + '/' + LICH_F5.length
          + (cho ? ' sau ' + LICH_F5[soF5] + ' giây' : ''));
        setTimeout(function () { tuPhucHoi('TikTok báo cần xác minh (lần ' + (soF5 + 1) + ')', true); }, cho);
        return;
      }
      // Bản 6.4: THẤY hộp xác minh -> tự F5 thêm vài lần (cách 1 phút), hộp vẫn còn mới báo
      const tongH = CAU_HINH.F5_KHI_THAY_HOP || 3;
      if (ket.loaiChan === 'captcha' && (state.soF5Hop || 0) < tongH) {
        state.soF5Hop = (state.soF5Hop || 0) + 1;
        state.loaiChan = 'captcha';
        luuState(state);
        const lanH = state.soF5Hop;
        nghiDenKhi = now + 90000;
        capNhatO('cho', gioBayGio() + ' — TikTok hiện hộp xác minh, tự tải lại lần ' + lanH + '/' + tongH + ' sau 1 phút');
        setTimeout(function () { tuPhucHoi('thấy hộp xác minh (F5 ' + lanH + '/' + tongH + ')', true); }, 60000);
        return;
      }
      state.loaiChan = ket.loaiChan || 'khong_ro';
      const mo = TIN_CHAN[state.loaiChan] || TIN_CHAN.khong_ro;
      const mocBao = state.lanLoiDau + CAU_HINH.BAO_CHAN_SAU_PHUT * 60000;
      if (!state.soLanBaoChan && now < mocBao - 30000) {
        nghiDenKhi = mocBao;
        henThuLai(nghiDenKhi);
        capNhatO('cho', gioBayGio() + ' — ' + mo.o + ' · thử lại lúc ' + gioPhutCua(nghiDenKhi) + ', chưa báo nhóm');
        return;
      }
      nghiDenKhi = now + CAU_HINH.THU_LAI_KHI_CHAN_PHUT * 60000;
      henThuLai(nghiDenKhi);
      capNhatO('loi', gioBayGio() + ' — ' + mo.o + ' · thử lại lúc ' + gioPhutCua(nghiDenKhi));
      const n = state.soLanBaoChan || 0;
      const ks = CAU_HINH.NHAC_KHI_CHAN_PHUT || [10, 15, 20];
      const khoang = n ? ks[Math.min(n - 1, ks.length - 1)] * 60000 : 0;
      if (!n || (n <= (CAU_HINH.SO_LAN_NHAC_KHI_CHAN || 3) && now - (state.lanBaoChanCuoi || 0) >= khoang - 30000)) {
        state.soLanBaoChan = n + 1;
        state.lanBaoChanCuoi = now;
        state.lanBaoLoiCuoi = now;
        state.dangBaoLoi = true;
        tinHeThong(mo.tin + (n ? ' (nhắc lần ' + (n + 1) + ')' : ''));
      }
      return;
    }

    // Bản 6.4.4: còn lượt tự tải lại (tối đa 2 lần mỗi đợt lỗi) thì tải lại TRƯỚC, chưa báo nhóm;
    // tải lại 2 lần vẫn hỏng mới báo. (Mất phiên vẫn báo ngay.)
    const soTL = state.soTaiLaiDot || 0;
    if (!matPhien && soTL < 2 && state.loiLienTiep >= CAU_HINH.LOI_LIEN_TIEP_TAI_LAI + soTL
      && (soTL === 0 || now - (state.lanTaiLaiCuoi || 0) > 60000)) {
      state.lanTaiLaiCuoi = now;
      state.daTaiLaiDot = true;
      state.soTaiLaiDot = soTL + 1;
      capNhatO('cho', gioBayGio() + ' — trục trặc, tự tải lại trang lần ' + (soTL + 1) + '/2: ' + (ket.chiTiet || ket.loi));
      luuState(state);
      tuPhucHoi('đọc dữ liệu sàn hỏng ' + state.loiLienTiep + ' lần liền (tự tải lại lần ' + (soTL + 1) + '/2)');
      return;
    }

    // Mất phiên trước đây bắn tin NGAY từ vòng đầu. Nay cũng phải chờ đủ giờ
    // như mọi tin khác — đôi khi chỉ là một lần trả lời bất thường thoáng qua.
    if (matPhien || (duLau && duVong)) {   // bản 6.2: mất phiên báo NGAY vòng đầu
      capNhatO('loi', gioBayGio() + ' — hỏng ' + soPhut + ' phút: ' + (ket.chiTiet || ket.loi));
      if (now - state.lanBaoLoiCuoi > 30 * 60000) {
        state.lanBaoLoiCuoi = now;
        state.dangBaoLoi = true;
        if (matPhien) {
          tinHeThong('mất phiên đăng nhập trên máy canh đơn, KHÔNG còn canh được đơn. Cần đăng nhập lại ngay.');
        } else {
          tinHeThong('không đọc được dữ liệu ' + soPhut + ' phút liền ('
            + (ket.chiTiet || ket.loi)
            + '). Trong lúc này cần tự vào Trung tâm nhà bán hàng kiểm tra đơn hoả tốc.');
        }
      }
    } else {
      capNhatO('cho', gioBayGio() + ' — trục trặc, đang tự thử lại ('
        + state.loiLienTiep + '/' + CAU_HINH.LOI_LIEN_TIEP_BAO + '): ' + (ket.chiTiet || ket.loi));
    }

    // Không đọc được dữ liệu nhiều lượt liền -> tự tải lại trang 1 lần cho đợt
    // lỗi này; sau đó vẫn hỏng thì nhánh trên báo nhóm ngay.
  }

  function xoaLoi(state) {
    if (state.dangBaoLoi && CAU_HINH.BAO_KHI_PHUC_HOI) {
      const soPhut = state.lanLoiDau ? Math.round((Date.now() - state.lanLoiDau) / 60000) : 0;
      tinHeThong('đã canh lại bình thường'
        + (soPhut ? ' (gián đoạn khoảng ' + soPhut + ' phút)' : '') + '.');
    }
    state.dangBaoLoi = false;
    state.loiLienTiep = 0;
    state.lanLoiDau = 0;
    state.daTaiLaiDot = false;
    state.soTaiLaiDot = 0;   // bản 6.4.4
    state.daThuLamMoiXacMinh = false;
    state.soLanF5XacMinh = 0;
    state.soLanBaoChan = 0;   // bản 6.3
    state.soF5Hop = 0;        // bản 6.4
    state.lanBaoChanCuoi = 0;
    state.loaiChan = '';
  }

  // ---------- một vòng kiểm tra ----------

  async function motVong() {
    // Mỗi shop chỉ MỘT tab được canh. Tab phụ (lỡ mở thêm) đứng yên, không gọi
    // sàn, không báo tin — tránh hỏi sàn gấp đôi và báo trùng.
    if (!laTabChinh()) {
      lanXongVong = Date.now();
      lanDiemDanhOk = Date.now();
      // 1.2.7: tab phụ không gửi tin -> đọc lại hàng chờ chung mỗi nhịp (trước chỉ đếm 1 lần lúc mở nên ✖ mãi)
      try { hangChoBoNho = null; soTinTonDong = docHangCho().length; } catch (e) {}
      capNhatO('ngoai_gio', 'Tab phụ — đang có tab khác canh đơn ' + TEN + ', tab này để nghỉ');
      return;
    }
    if (dangChay) { log('vòng trước chưa xong, bỏ qua nhịp này'); return; }
    if (Date.now() - lanChayCuoi < NHIP_DAY.nhipToiThieu(CAU_HINH.NHIP_TOI_THIEU_GIAY) * 1000) {   // 1.2.9
      log('vừa kiểm tra xong, bỏ qua lượt gọi thêm này');
      return;
    }
    lanChayCuoi = Date.now();
    dangChay = true;
    tienTrien();
    try {
      dayHangCho(); // luôn thử đẩy nốt tin còn tồn, kể cả ngoài giờ canh

      if (!trongGioLamViec()) {
        const stNgoai = docState();
        thongKe(stNgoai);
        baoCaoNgay(stNgoai);
        luuState(stNgoai);
        capNhatO('ngoai_gio', 'ngoài giờ canh (' + nhanKhungGio() + ')' + (trongGioKiemSom() ? ' · đang kiểm sớm' : ''));
        if (trongGioKiemSom()) await kiemSom(); else nhipDem();   // 1.3.1
        return;
      }

      // Bản 1.0.x: KHÔNG điểm danh ở đây nữa. Trước đây điểm danh trước khi đọc đơn nên
      // máy đã văng mà Healthchecks vẫn xanh. Nay chỉ điểm danh SAU khi đọc đơn được.

      if (dangOTrangDangNhap()) {
        hubSong('dang_xuat');
        const st = docState();
        capNhatO('loi', 'ĐÃ BỊ ĐĂNG XUẤT — cần đăng nhập lại');
        canhBaoDangXuat(st);
        luuState(st);
        return;
      }
      if (navigator.onLine === false) {
        capNhatO('cho', gioBayGio() + ' — máy đang mất mạng, chờ có mạng lại');
        return;
      }
      // Đang bị bắt xác minh: nghỉ cho nguội, hỏi dồn chỉ làm TikTok siết thêm
      if (Date.now() < nghiDenKhi) {
        const con = Math.ceil((nghiDenKhi - Date.now()) / 60000);
        const st0 = docState(), mo0 = TIN_CHAN[st0.loaiChan] || TIN_CHAN.captcha;
        capNhatO(st0.soLanBaoChan ? 'loi' : 'cho', gioBayGio() + ' — ' + mo0.o + ' (hỏi lại sau ~' + con + ' phút)');
        return;
      }

      const state = docState();
      if (KE && !KHO.getItem(KEY_THAM_SO)) {
        // chưa có bộ tham số của trang TikTok (tab TikTok chưa từng chạy bản 1.1) -> không hỏi trỏng
        try { GM_setValue('ke_nghi_den', Date.now() + 30 * 60000); } catch (e) {}
        log('chạy ké: chưa có tham số trang TikTok, chờ tab TikTok chạy 1 lần');
        nhaTabChinh(); laChinhTruocDo = false;
        return;
      }
      const ket = await layDonCoThuLai();
      if (ket.loi && KE) {
        // Bản 1.1: chạy ké hỏng -> chỉ ghi nhật ký, nghỉ, nhả khoá cho trang khác / tab TikTok
        keNghiSauLoi(ket.chiTiet || ket.loi, ket.loi === 'can_xac_minh');
        return;
      }
      if (ket.loi) {
        if (luiVeTrangDon(ket)) { luuState(state); return; }   // 1.2.5: trang nhẹ đọc hỏng / xác minh -> về trang đơn (có hộp xác minh)
        if (ket.loi === 'can_xac_minh' && (state.soLanF5XacMinh || 0) >= (CAU_HINH.LICH_F5_XAC_MINH_GIAY || [0, 60]).length) {
          try { ket.loaiChan = await chanDoanChan(); } catch (e) { ket.loaiChan = 'khong_ro'; }
        }
        log('lỗi:', ket);
        xuLyLoi(state, ket);
        luuState(state);
        hubSong(ket.loi === 'khong_co_phien' ? 'dang_xuat' : ket.loi === 'can_xac_minh' ? 'xac_minh' : 'loi', ket.chiTiet || ket.loi);
        return;
      }
      nghiDenKhi = 0;
      kiemTraLechGio(state, ket.gioMayChu);
      nheLoiLien = 0;
      kiemTraMuiGio(state);   // 1.1.4
      xoaLoi(state);
      thongKe(state, 'ok');
      diemDanh();          // bản 1.0.x: chỉ điểm danh khi ĐÃ đọc được đơn
      hubSong('ok');       // bản 1.0.x: báo nơi tổng máy này đang canh được
      if (KE) { try { GM_setValue('ke_ok_cuoi', JSON.stringify({ t: Date.now(), trang: location.host })); } catch (e) {} }

      // MỘT NGUỒN DUY NHẤT: state.hoSo vừa là danh sách đơn đang chờ, vừa giữ
      // hạn xử lý. Bản cũ nuôi song song state.ids và state.hoSo — hai danh
      // sách lệch nhau là sinh báo trùng hoặc bỏ sót, nên đã gộp làm một.
      const idHienTai = ket.donList
        .map(function (d) { return String(d.main_order_id || ''); })
        .filter(Boolean);

      if (idHienTai.length) state.lanCuoiThayDon = Date.now();

      // 1) Đơn đã rời danh sách chờ (gom lại, tra danh sách đã huỷ 1 LẦN):
      //    - ĐANG TREO (chưa báo nhóm): khách huỷ -> im lặng; nhân sự đã xử lý
      //      -> 1 tin "ĐÃ XỬ LÝ trong vòng 1 phút (...)" thay cho tin báo đơn.
      //    - ĐÃ báo nhóm: khách huỷ -> tin "ĐÃ HUỶ"; xử lý xong -> im lặng.
      const bienMat = [];
      // 1.1.4: đơn chờ tra "đã huỷ" từ vòng trước (lượt tra lỗi) -> tra tiếp vòng này
      const choXet = Array.isArray(state.choXetHuy) ? state.choXetHuy : [];
      state.choXetHuy = [];
      for (const h of choXet) { if (h && h.ma && idHienTai.indexOf(h.ma) === -1 && !state.hoSo[h.ma]) bienMat.push(h); }
      // 1.1.4: TikTok chỉ trả 1 trang (50 đơn). Danh sách bị cắt thì đơn không có trong trang KHÔNG phải
      // đã rời danh sách chờ — giữ hồ sơ, chỉ xét đơn có trong trang mà đã chuyển trạng thái.
      const soTrang = (ket.tatCa || []).length;   // trang đầy (50) mà tổng không chứng minh là đủ -> coi như bị cắt
      const catTrang = soTrang >= SO_DON_MOI_TRANG && !(Number(ket.tong) > 0 && Number(ket.tong) <= soTrang);
      const trongTrang = {};
      if (catTrang) { for (const d of ket.tatCa) trongTrang[String(d.main_order_id || '')] = 1; log('danh sách cần gửi bị cắt: ' + ket.tatCa.length + '/' + ket.tong + ' đơn, đơn ngoài trang giữ nguyên hồ sơ'); }
      for (const k of Object.keys(state.hoSo)) {
        if (idHienTai.indexOf(k) !== -1) { if (state.hoSo[k] && state.hoSo[k].vang) state.hoSo[k].vang = 0; continue; }
        if (catTrang && !trongTrang[k]) continue;
        const h = state.hoSo[k];
        if (h) { h.vang = (h.vang || 0) + 1; if (h.vang < 2) continue; }   // 1.1.9 (B): vắng 2 lần đọc liền mới coi là rời danh sách (giống Shopee)
        delete state.hoSo[k];
        ghiDaThay(state, k, true);
        if (h) bienMat.push(h);
      }
      if (bienMat.length) {
        const daHuyBo = await layDonHoaTocDaHuy();
        if (daHuyBo) {
          for (const h of bienMat) {
            const donHuy = daHuyBo[h.ma];
            const huy = !!donHuy;
            if (h.daBao && h.chuaBaoNhom) {
              // 1.2 (luật 1): đơn quay lại mà nhóm chưa từng thấy -> chỉ báo im nơi tổng như đơn đang treo
              if (huy) baoNoiTongIm('ĐÃ HUỶ trước khi báo: ' + h.ma);
              else baoNoiTongIm(ghiPhut(h.tinXuLy || tinDaXuLy('', h.ma, ''), h.goc || h.tao));
            } else if (h.daBao) {
              if (huy) {
                // 1.2: huỷ khi kho đã xử lý (canceled_during_status RTS) -> "ĐÃ HUỶ SAU KHI XỬ LÝ"
                const rv = thongTinHuy(donHuy);
                if (laGiaoThatBai(rv)) guiTinMotLan(state, h.ma, 'gtb', tinGiaoThatBai(h.tinHuy || h.tinDon));   // 1.2.1
                else guiTinMotLan(state, h.ma, 'huy', huySauXuLyTT(rv) ? tinHuySauXuLy(h.tinHuy || h.tinDon) : tinDaHuy(h.tinHuy || h.tinDon));
              } else {
                baoNoiTongIm(ghiPhut(h.tinXuLy || tinDaXuLy('', h.ma, ''), h.goc || h.tao));   // 1.1.7: báo im nơi tổng
                themTheoDoi(state, h.ma, h, { lyDo: 'đã báo nhóm, đã xử lý' });                   // 1.2
              }
            } else if (!huy) {
              guiLark(ghiPhut(h.tinXuLy || tinDaXuLy('', h.ma, ''), h.goc || h.tao), undefined, undefined, { goc: h.tinHuy || h.tinDon });
              themTheoDoi(state, h.ma, h, { lyDo: 'đã báo ĐÃ XỬ LÝ' });   // 1.2: nhóm đã thấy đơn qua tin ĐÃ XỬ LÝ
            }
            else baoNoiTongIm('ĐÃ HUỶ trước khi báo: ' + h.ma);                                    // 1.1.7: Nhanh.vn khỏi báo thay
          }
        } else {
          // 1.1.4 phương án B: tra danh sách huỷ lỗi -> giữ lại, vòng sau tra tiếp (tối đa 3 vòng ≈ 15 phút)
          for (const h of bienMat) {
            h.lanXetHuy = (h.lanXetHuy || 0) + 1;
            if (h.lanXetHuy <= 3) state.choXetHuy.push(h);
            else if (h.daBao && !h.chuaBaoNhom) themTheoDoi(state, h.ma, h, { chuaRo: true, lyDo: 'tra đơn huỷ lỗi 3 vòng, chuyển sang sổ theo dõi (phương án B)' });   // 1.2
            else log('tra đơn huỷ lỗi 3 vòng, thôi xét đơn ' + h.ma + ' (chưa báo nhóm)');
          }
          log('tra danh sách đơn huỷ lỗi, ' + state.choXetHuy.length + ' đơn chờ tra lại vòng sau');
        }
      }

      luuState(state);   // 1.1.9: ghi ngay — trang tải lại giữa vòng không báo lại tin huỷ/đã xử lý
      // 1b) Đơn đã xử lý xong trước cả khi script kịp thấy
      for (const k of idHienTai) ghiDaThay(state, k);
      await baoDonXuLyNhanh(state, idHienTai, ket.tatCa);

      // 2) Đơn mới = có trong danh sách mà chưa có hồ sơ
      const donMoi = ket.donList.filter(function (d) {
        const k = String(d.main_order_id || '');
        return k && !state.hoSo[k];
      });

      log('đơn hoả tốc cần gửi:', idHienTai.length, '| đơn mới:', donMoi.length);
      capNhatO(idHienTai.length ? 'canh_bao' : 'ok',
        gioBayGio() + ' — ' + idHienTai.length + ' đơn chờ xử lý', idHienTai.length);

      // 3) Lập hồ sơ cho đơn mới NGAY, nhưng CHƯA báo vào nhóm vội — phải
      //    treo đủ CAU_HINH.PHUT_GIU_TRUOC_KHI_BAO phút tính từ giờ đơn phát
      //    sinh. TikTok trả sẵn giờ phát sinh nên không tốn thêm lần gọi API.
      for (const d of donMoi) {
        const k = String(d.main_order_id || '');
        const ts = gioTaoDon(d);
        const ct = { tao: ts, tt: gioThanhToan(d, ts) };   // bản 1.0.1
        state.hoSo[k] = {
          ma: k, tao: ts, goc: gocHan(ct), han: tinhHan(gocHan(ct)), daGap: false, daBao: false,
          choDenLuc: (Number(gocHan(ct)) || Math.floor(Date.now() / 1000)) * 1000
            + CAU_HINH.PHUT_GIU_TRUOC_KHI_BAO * 60000,
          tinDon: tinMotDon(moTaHang(d), k, ts, tenDvvc(d), ct),
          tinHuy: tinGocHuy(moTaHang(d), k, ts, tenDvvc(d)),
          tinXuLy: tinDaXuLy(moTaHang(d), k, tenDvvc(d)),
        };
        if (state.daThay && state.daThay[k] && state.daThay[k].roi) {
          // Đơn từng rời danh sách chờ (đã xử lý) nay QUAY LẠI — vd. sàn đang
          // tìm lại tài xế. Không báo lại như đơn mới.
          state.hoSo[k].daBao = true;
          state.hoSo[k].quayLai = true;
          state.hoSo[k].daGap = true; // đã xử lý rồi -> không tính trễ, không báo GẤP
          if (state.daThay[k].v && !state.daThay[k].bao) state.hoSo[k].chuaBaoNhom = true;   // 1.2: nhóm chưa từng thấy đơn -> huỷ chỉ báo im (luật 1)
          if (state.theoDoi && state.theoDoi[k]) boTheoDoi(state, k, 'đơn quay lại danh sách chờ, hồ sơ chờ xử lý theo dõi tiếp');
          log('đơn quay lại danh sách chờ, không báo lại:', state.hoSo[k].ma);
        }
      }

      lanVongOk = Date.now();   // bản 1.0.1: vòng đọc trọn vẹn
      // 4) Đơn đã treo đủ giờ và vẫn còn trong danh sách -> báo vào nhóm.
      for (const k of Object.keys(state.hoSo)) {
        const h = state.hoSo[k];
        if (!h || h.daBao || h.vang) continue;   // 1.1.9: đơn đang vắng khỏi danh sách thì chưa báo
        if (Date.now() < h.choDenLuc) continue;
        h.daBao = true;
        thongKe(state, 'don');
        guiLark(h.tinDon || tinMotDon('', h.ma || k, h.tao || 0));
        ghiDaThay(state, k); state.daThay[k].bao = 1;   // 1.2: nhóm đã thấy đơn
      }
      // 1.2: khách XIN huỷ đơn đã báo còn chờ vận chuyển (đọc ngay trong danh sách vừa hỏi, không tốn lượt gọi)
      for (const d of (ket.tatCa || [])) {
        const k = String((d && d.main_order_id) || ''), h = k && state.hoSo[k];
        if (!h || !h.daBao || h.chuaBaoNhom || h.vang) continue;
        xetXinHuyTT(state, k, d, h.tinHuy);
      }
      luuState(state);   // 1.1.9: ghi ngay đơn đã báo trước khi đi hỏi sàn tiếp (kiểm GẤP), lỡ tải lại không báo lại

      kiemTraGap(state);
      // 6) 1.2: sổ theo dõi đơn đã báo nhóm sau khi xử lý (huỷ sau xử lý, khách xin huỷ)
      try { await theoDoiSauXuLy(state, ket.tatCa || []); } catch (e) { log('sổ theo dõi lỗi (vòng sau làm lại):', e); }
      kiemTraImLang(state);
      donDepDaThay(state);
      soNgoaiLe = 0;
      luuState(state);
    } catch (e) {
      log('ngoại lệ ngoài dự kiến trong vòng kiểm tra', e);
      // 1.1.9 (C): lặp lại thì không im — báo nơi tổng "lỗi" (để nơi tổng biết máy không canh được) + 1 tin nhóm Hệ thống
      soNgoaiLe++;
      if (soNgoaiLe >= 3) hubSong('loi', 'ngoại lệ: ' + String(e && e.message).slice(0, 60));
      if (soNgoaiLe === 5) tinHeThong('vòng kiểm đơn gặp lỗi lạ 5 lần liền (' + String(e && e.message).slice(0, 100) + '). Cần vào máy canh đơn kiểm tra.');
    } finally {
      dangChay = false;
      lanXongVong = Date.now();
      // 1.1.9: vòng kiểm lâu bất thường thì ghi lại (vòng bình thường vài giây)
      const msVong = lanXongVong - lanChayCuoi;
      if (msVong > 20000) log('vòng kiểm lâu ' + Math.round(msVong / 1000) + ' giây');
    }
  }

  /* ==========================================================================
     LỚP TỰ KIỂM & TỰ PHỤC HỒI
     --------------------------------------------------------------------------
     Chạy RIÊNG với vòng kiểm tra đơn, mỗi phút tự soát một lượt:
       1. Vòng kiểm tra bị treo (đứng im quá TREO_VONG_PHUT)       -> tự tải lại
       2. Quá NGUNG_VONG_PHUT không có vòng nào chạy xong           -> tự tải lại
       3. Healthchecks không nhận điểm danh quá MAT_DIEM_DANH_PHUT  -> tự tải lại
       4. Gửi Lark bị kẹt                                           -> gỡ kẹt
     Chỉ tự tải lại khi CHẮC trang tải được (máy có mạng, trang sàn đang trả
     lời), tối đa TU_TAI_LAI_TOI_DA_MOI_GIO lần/giờ. Quá số đó mà vẫn hỏng thì
     dừng tự sửa, báo nhóm Hệ thống để người vào xem.
     ========================================================================== */

  const TRANG_CANH = TRANG_DON;

  // ---------- 1.2.5: TRANG NHẸ (đỡ RAM) ----------
  // Anh Cao 26/12 15:30: "4 tab canh đơn đang ăn quá nhiều ram". Đo 15:40 (Trình quản lý tác vụ, Chrome canh đơn SMH):
  // trang danh sách đơn mở mới 436 MB, trang robots.txt cùng tên miền 256 MB; tab canh thật mở lâu 673–964 MB.
  // Vòng canh đọc đơn qua API của sàn nên không cần trang danh sách. Đo 26/12: từ robots.txt API trả đủ đơn (mã 0).
  // - Tab canh tự tải lại (làm mới định kỳ, nạp bản mới, tự sửa…) lúc tab đang ẨN -> về trang nhẹ.
  //   Tab đang hiện trước mắt (anh đang dùng) -> vẫn về trang đơn như cũ.
  // - PHƯƠNG ÁN B: ở trang nhẹ mà đọc hỏng 1 lượt (TikTok: mỗi lượt đã thử 3 lần, nhịp 5 phút), hoặc mất phiên / bị bắt xác minh -> tự lui về trang đơn
  //   (trang có hộp xác minh, đăng nhập, thông số trang) trong TRANG_NHE_LUI_PHUT phút rồi mới thử lại trang nhẹ.
  // - Cách quay lại: TRANG_NHE: false trong CAU_HINH (= như 1.2.4).
  const TRANG_NHE_URL = 'https://seller-vn.tiktok.com/robots.txt#canh-don';
  const O_TRANG_NHE = TRANG_SAN && !KE && location.pathname === '/robots.txt';
  const KEY_NHE_LUI = KEY + '_nhe_lui';
  let nheLoiLien = 0;
  function nheLuiCon() { try { return Date.now() - Number(KHO.getItem(KEY_NHE_LUI) || 0) < (CAU_HINH.TRANG_NHE_LUI_PHUT || 60) * 60000; } catch (e) { return false; } }
  function trangCanhDich() {
    if (!CAU_HINH.TRANG_NHE) return TRANG_CANH;
    if (!O_TRANG_NHE && document.visibilityState === 'visible') return TRANG_CANH;   // anh đang xem tab này: giữ trang đơn
    if (nheLuiCon()) return TRANG_CANH;                                                 // vừa lui vì trang nhẹ đọc hỏng
    return TRANG_NHE_URL;
  }
  // true = đã chuyển về trang đơn (không xử lý lỗi tiếp ở lượt này)
  function luiVeTrangDon(ket) {
    if (!O_TRANG_NHE) return false;
    nheLoiLien++;
    const gap = ket.loi === 'khong_co_phien' || ket.loi === 'can_xac_minh';
    if (!gap && nheLoiLien < 1) { log('trang nhẹ: đọc hỏng lượt ' + nheLoiLien + ' (' + (ket.chiTiet || ket.loi) + '), thử lại lượt sau'); return false; }
    try { KHO.setItem(KEY_NHE_LUI, String(Date.now())); } catch (e) {}
    log('trang nhẹ đọc hỏng (' + (ket.chiTiet || ket.loi) + ') -> lui về trang đơn ' + (CAU_HINH.TRANG_NHE_LUI_PHUT || 60) + ' phút');
    nkLuu();
    taiLaiAnToan('lui về trang đơn: ' + (ket.chiTiet || ket.loi));
    return true;
  }

  function tienTrien() { lanTienTrien = Date.now(); }

  // Mọi lần gọi mạng đều có HẠN CHÓT. Trước đây chỉ cần MỘT lần gọi sàn bị
  // "treo" (mạng chập chờn, sàn không bao giờ trả lời) là vòng kiểm tra đứng
  // mãi: mọi vòng sau đều bị bỏ qua, ngừng điểm danh, ngừng canh đơn — trang
  // vẫn hiện bình thường nhưng script đã "chết", phải F5 tay mới chạy lại.
  function coHan(p, ms, viec) {
    let hen = null;
    return Promise.race([
      p,
      new Promise(function (_, loi) {
        hen = setTimeout(function () {
          loi(new Error('quá ' + Math.round(ms / 1000) + ' giây không phản hồi (' + viec + ')'));
        }, ms);
      }),
    ]).finally(function () { clearTimeout(hen); tienTrien(); });
  }
  // Bản 6.4: lượt hỏi danh sách đơn đi qua ĐƯỜNG CỦA TRANG — code TikTok trên trang tự gắn mã ký
  // tên mới (msToken, X-Bogus, X-Gnarly) như lượt hỏi của chính trang. Đã đối chiếu thật 23/10: gọi
  // qua đường này không cần kèm mã, trang tự ký. Máy nào không dùng được thì quay về đường riêng.
  const DUONG_TRANG = { dung: false };
  try { DUONG_TRANG.dung = typeof unsafeWindow !== 'undefined' && !!unsafeWindow && typeof unsafeWindow.fetch === 'function'; } catch (e) {}
  function boMaKy(url) {
    try {
      const u = new URL(url, location.origin);
      ['msToken', 'X-Bogus', 'X-Gnarly'].forEach(function (k) { u.searchParams.delete(k); });
      return u.pathname + u.search;
    } catch (e) { return url; }
  }
  function goiSan(url, o) {
    if (KE) return keFetch(url, o);   // bản 1.1
    if (!DUONG_TRANG.dung || String(url).indexOf(API_LIST) === -1) return fetch(url, o);
    let p;
    try { p = unsafeWindow.fetch(boMaKy(url), o); } catch (e) { p = Promise.reject(e); }
    return Promise.resolve(p).catch(function (e) {
      if (e && /abort/i.test(String(e.name || '') + String(e.message || ''))) throw e;
      DUONG_TRANG.dung = false;
      log('gọi qua đường của trang hỏng, quay về đường riêng:', String(e && e.message));
      return fetch(url, o);
    });
  }
  // Bản 1.1: trên trang mượn gọi TikTok qua Tampermonkey (mang theo phiên đăng nhập sẵn của Chrome),
  // kèm đúng bộ tham số trang TikTok đã dùng (tab TikTok nhớ vào kho chung); trả về dạng như fetch.
  function keFetch(url, o) {
    o = o || {};
    return new Promise(function (ok, loi) {
      const day = /^https?:/i.test(url) ? url : 'https://seller-vn.tiktok.com' + url;
      try {
        GM_xmlhttpRequest({
          method: o.method || 'GET', url: day, headers: Object.assign({}, o.headers || {}), data: o.body,
          timeout: CAU_HINH.HAN_GOI_MANG_GIAY * 1000, anonymous: false,
          onload: function (r) {
            const fu = String(r.finalUrl || day), hd = String(r.responseHeaders || ''), tx = String(r.responseText || '');
            ok({
              ok: r.status >= 200 && r.status < 300, status: r.status, url: fu,
              redirected: fu.split('?')[0] !== day.split('?')[0],
              headers: { get: function (n) { const m = new RegExp('^' + n + ':[ \\t]*(.*)$', 'im').exec(hd); return m ? m[1].trim() : null; } },
              json: function () { return Promise.resolve().then(function () { return JSON.parse(tx); }); },
              text: function () { return Promise.resolve(tx); },
            });
          },
          onerror: function () { loi(new Error('mất kết nối (chạy ké)')); },
          ontimeout: function () { loi(new Error('quá lâu không phản hồi (chạy ké)')); },
        });
      } catch (e) { loi(e); }
    });
  }
  function fetchCoHan(url, opts) {
    let ctrl = null;
    try { ctrl = new AbortController(); } catch (e) {}
    const o = Object.assign({}, opts || {});
    if (ctrl) o.signal = ctrl.signal;
    o.__hoatoc = 1;   // bản 6.3: lượt của script, phần nghe trang bỏ qua
    NGHE.scriptDangGoi++;
    return coHan(goiSan(url, o), CAU_HINH.HAN_GOI_MANG_GIAY * 1000, 'gọi sàn')   // bản 6.4
      .catch(function (e) { try { if (ctrl) ctrl.abort(); } catch (x) {} throw e; })
      .finally(function () { setTimeout(function () { NGHE.scriptDangGoi = Math.max(0, NGHE.scriptDangGoi - 1); }, 300); });
  }
  function docJson(res) { return coHan(res.json(), CAU_HINH.HAN_GOI_MANG_GIAY * 1000, 'đọc dữ liệu'); }

  // ----- mỗi shop chỉ MỘT tab canh -----
  // Lỡ mở thêm tab cùng sàn trên máy canh (vd. mở chi tiết 1 đơn) thì trước
  // đây cả 2 tab cùng canh: hỏi sàn gấp đôi (dễ bị bắt xác minh), dễ báo trùng.
  const ID_TAB = (function () {
    const k = '__hoatoc_tab_' + CAU_HINH.VIET_TAT;
    try {
      let id = sessionStorage.getItem(k);
      if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); sessionStorage.setItem(k, id); }
      return id;
    } catch (e) { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  })();
  function docTabChinh() {
    try { return JSON.parse(KHO.getItem(KEY_TAB_CHINH) || 'null'); } catch (e) { return null; }
  }
  function coTabChinhKhac() {
    const c = docTabChinh();
    if (!(c && c.id !== ID_TAB && Date.now() - c.t < CAU_HINH.GIU_TAB_CHINH_GIAY * 1000)) return false;
    if (!KE && c.ke) return false;   // bản 1.1: tab TikTok giành lại từ trang mượn
    return true;
  }
  // Bản 1.1: bản cũ (Canh đơn SMH/THHX) còn bật trên cùng profile và đang canh -> bản mới nhường
  function banCuDangCanh() {
    try {
      if (KE || !LS_GOC) return false;
      const c = JSON.parse(LS_GOC.getItem(KEY_TAB_CHINH) || 'null');
      return !!(c && c.id !== ID_TAB && Date.now() - c.t < CAU_HINH.GIU_TAB_CHINH_GIAY * 1000);
    } catch (e) { return false; }
  }
  function laTabChinh() {
    if (coTabChinhKhac()) { laChinhTruocDo = false; return false; }
    // bản 1.1: khoá đang ghi tên tab khác (trang mượn vừa chạy ké) hoặc đã nhả -> coi như nhận canh lại,
    // đọc lại dữ liệu chung mới nhất để không báo trùng đơn tab kia đã báo
    { const c0 = docTabChinh(); if (!c0 || c0.id !== ID_TAB) laChinhTruocDo = false; }
    if (KE && keDangNghi()) { laChinhTruocDo = false; nhaTabChinh(); return false; }
    if (banCuDangCanh()) {
      // giữ khoá để trang mượn không chạy ké chen vào, nhưng không canh
      try { KHO.setItem(KEY_TAB_CHINH, JSON.stringify({ id: ID_TAB, t: Date.now(), nhuong: 1 })); } catch (e) {}
      if (!daBaoBanCu) { daBaoBanCu = true; log('bản cũ của shop này còn bật và đang canh -> bản 1.1 đứng chờ. Cần tắt bản cũ trong Tampermonkey.'); }
      laChinhTruocDo = false;
      return false;
    }
    try { KHO.setItem(KEY_TAB_CHINH, JSON.stringify(KE ? { id: ID_TAB, t: Date.now(), ke: 1 } : { id: ID_TAB, t: Date.now() })); } catch (e) {}
    if (!laChinhTruocDo) {
      // vừa nhận canh thay tab khác: đọc lại state mới nhất, đặt lại các mốc
      laChinhTruocDo = true;
      stateBoNho = null;
      hangChoBoNho = null;
      lanTienTrien = lanXongVong = lanDiemDanhOk = Date.now();
    }
    return true;
  }
  let daBaoBanCu = false;
  function nhaTabChinh() {
    const c = docTabChinh();
    if (c && c.id === ID_TAB) { try { KHO.removeItem(KEY_TAB_CHINH); } catch (e) {} }
  }

  // ----- tải lại trang AN TOÀN -----
  // Chỉ tải lại khi chắc trang sẽ tải được: máy có mạng VÀ trang sàn đang trả
  // lời. Tải lại lúc mất mạng sẽ ra trang lỗi của Chrome — ở đó script không
  // chạy được nữa, còn tệ hơn để nguyên. Trả về true nếu đã tải lại.
  async function taiLaiAnToan(lyDo, truocKhiTai) {
    if (KE) { log('chạy ké: không tải lại trang mượn (' + lyDo + ')'); return false; }
    if (dangTaiLai) return true;
    if (navigator.onLine === false) { log('chưa tải lại (' + lyDo + '): máy đang mất mạng'); return false; }
    dangTaiLai = true;
    try {
      await fetchCoHan('/favicon.ico?_=' + Date.now(), { cache: 'no-store', credentials: 'omit' });
    } catch (e) {
      dangTaiLai = false;
      log('chưa tải lại (' + lyDo + '): trang sàn chưa trả lời —', e && e.message);
      return false;
    }
    const bd = Date.now();
    while (dangGui && Date.now() - bd < 30000) await nghi(1000); // gửi nốt tin Lark đang dở
    try { if (truocKhiTai) truocKhiTai(); } catch (e) {}
    const dich = trangCanhDich();   // 1.2.5: tab ẩn -> trang nhẹ
    log('TẢI LẠI TRANG — ' + lyDo + (dich === TRANG_NHE_URL ? ' (về trang nhẹ)' : ''));
    nkLuu();
    // 1.2.8: tab đang ở đúng trang đích (chỉ khác/cùng phần #…, vd đã ở trang nhẹ robots.txt#canh-don) thì gán
    // location.href KHÔNG tải lại trang -> khoá dangTaiLai kẹt mãi, mọi lần tải lại sau (kể cả nạp nhanh bản mới) bị bỏ
    // im (28/12: kẹt từ 14:25, 1.2.7 không vào). Cùng trang thì gọi location.reload().
    let cungTrang = false;
    try { const a = new URL(dich, location.href), b = new URL(location.href); cungTrang = a.origin === b.origin && a.pathname === b.pathname && a.search === b.search; } catch (e) {}
    if (cungTrang) location.reload(); else location.href = dich;
    // phương án B: 60 giây sau vẫn còn ở trang này (trình duyệt không tải lại) -> ghi nhật ký, mở khoá, thử reload() thêm 1 lần
    setTimeout(function () {
      dangTaiLai = false;
      log('tải lại chưa xảy ra sau 60 giây (' + lyDo + ') — mở khoá để lần sau thử lại, thử location.reload()');
      try { location.reload(); } catch (e) {}
    }, 60000);
    return true;
  }

  // ----- tự phục hồi, có giới hạn số lần -----
  function docNhatKyTuSua() {
    try { const a = JSON.parse(KHO.getItem(KEY_TU_SUA) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function ghiNhatKyTuSua(a) {
    try { KHO.setItem(KEY_TU_SUA, JSON.stringify(a.slice(-40))); } catch (e) {}
  }

  async function tuPhucHoi(lyDo, khongTinhGioiHan) {
    if (KE) return false;
    if (dangTaiLai) return false;
    const now = Date.now();
    const gioQua = docNhatKyTuSua().filter(function (x) { return now - x.t < 3600000 && !x.xm; });
    if (!khongTinhGioiHan && gioQua.length >= CAU_HINH.TU_TAI_LAI_TOI_DA_MOI_GIO) {
      capNhatO('loi', gioBayGio() + ' — TỰ SỬA KHÔNG ĐƯỢC: ' + lyDo);
      const tsH = Number(KHO.getItem(KEY + '_tusuahong') || 0);   // bản 6.4.4
      if (now - tsH > 60 * 60000) {
        try { KHO.setItem(KEY + '_tusuahong', String(now)); } catch (e) {}
        tinHeThong('đã tự khởi động lại ' + gioQua.length + ' lần trong 1 giờ mà vẫn chưa ổn ('
          + lyDo + '). Cần vào máy canh đơn kiểm tra.');
      }
      return false;
    }
    return taiLaiAnToan(lyDo, function () {
      try { const st = docState(); thongKe(st, 'taiLai'); luuState(st); } catch (e) {}
      const a = docNhatKyTuSua();
      a.push({ t: Date.now(), lyDo: lyDo, xm: !!khongTinhGioiHan });
      ghiNhatKyTuSua(a);
    });
  }

  // Dòng nhỏ trên ô trạng thái: lần tự sửa gần nhất (trong 2 giờ qua)

  // ---------- thống kê trong ngày (báo cáo 1 lần sau 21h) ----------
  function ngayHomNay() {
    const d = new Date();
    return hai(d.getDate()) + '/' + hai(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function thongKe(state, khoa, so) {
    if (!state.thongKe || state.thongKe.ngay !== ngayHomNay()) {
      state.thongKe = { ngay: ngayHomNay(), ok: 0, loi: 0, taiLai: 0, xacMinh: 0, dangXuat: 0, don: 0, daBao: false };
    }
    if (khoa) state.thongKe[khoa] = (state.thongKe[khoa] || 0) + (so || 1);
  }
  // Gọi ở vòng đầu tiên sau giờ canh: 1 tin/ngày/tab, dù ngày đó không có lỗi
  function baoCaoNgay(state) {
    if (!CAU_HINH.BAO_CAO_CUOI_NGAY) return;
    const d = new Date();
    const p = d.getHours() * 60 + d.getMinutes();
    if (p < CAU_HINH.GIO_KET_THUC * 60 + CAU_HINH.PHUT_KET_THUC) return;
    const k = state.thongKe;
    if (!k || k.ngay !== ngayHomNay() || k.daBao) return;
    k.daBao = true;
    const phan = [k.ok + ' lượt kiểm tra OK', k.loi + ' lỗi', k.taiLai + ' lần tự tải lại'];
    if (k.xacMinh) phan.push(k.xacMinh + ' lần cần xác minh');
    if (k.dangXuat) phan.push(k.dangXuat + ' lần đăng xuất');
    phan.push(k.don + ' đơn hoả tốc');
    const danhGia = (k.loi + k.xacMinh + k.dangXuat) === 0 ? 'ổn' : (k.taiLai >= 5 || k.xacMinh + k.dangXuat >= 2 ? 'hay bệnh, nên xem lại máy/tài khoản' : 'tạm ổn');
    tinHeThong('báo cáo ngày ' + k.ngay + ': ' + phan.join(', ') + ' → ' + danhGia + '.');
  }

  function ghiChuTuSua() {
    const a = docNhatKyTuSua();
    const x = a[a.length - 1];
    if (!x || Date.now() - x.t > 2 * 3600000) return '';
    const d = new Date(x.t);
    return ' · đã tự khởi động lại lúc ' + hai(d.getHours()) + ':' + hai(d.getMinutes()) + ' (' + x.lyDo + ')';
  }

  function giamSat() {
    try {
      const now = Date.now();
      // Gỡ kẹt gửi Lark (lưới an toàn thứ hai, phòng khi hạn chót trong guiMot hụt)
      if (dangGui && lanBatDauGui && now - lanBatDauGui > (CAU_HINH.HAN_GUI_LARK_GIAY + 15) * 1000) {
        log('gỡ kẹt: lần gửi Lark trước không kết thúc');
        dangGui = false;
        lanBatDauGui = 0;
        dayHangCho();
      }
      if (dangTaiLai || !laTabChinh()) return;
      // Ngoài giờ không điểm danh; mất mạng thì chờ có mạng lại — không phải lỗi
      if (!trongGioLamViec() || navigator.onLine === false) { lanDiemDanhOk = now; return; }
      const phut = function (t) { return Math.round((now - t) / 60000); };
      if (dangChay && now - lanTienTrien > CAU_HINH.TREO_VONG_PHUT * 60000) {
        tuPhucHoi('vòng kiểm tra bị treo ' + phut(lanTienTrien) + ' phút');
        return;
      }
      if (!dangChay && now - lanXongVong > CAU_HINH.NGUNG_VONG_PHUT * 60000) {
        tuPhucHoi('nhịp kiểm tra ngừng chạy ' + phut(lanXongVong) + ' phút');
        return;
      }
      if (CAU_HINH.PING_URL && now - lanDiemDanhOk > CAU_HINH.MAT_DIEM_DANH_PHUT * 60000) {
        // Điểm danh hỏng mà vòng kiểm tra vẫn chạy tốt: thường do đường nối của
        // Tampermonkey bị kẹt — tải lại trang là hết. Nhưng nếu do chính
        // Healthchecks/mạng tới Healthchecks thì tải lại cũng vô ích, nên loại
        // này chỉ thử TỐI ĐA 1 LẦN mỗi giờ.
        const daThu = docNhatKyTuSua().some(function (x) {
          return now - x.t < 3600000 && String(x.lyDo).indexOf('Healthchecks') !== -1;
        });
        if (!daThu) tuPhucHoi('Healthchecks không nhận được điểm danh ' + phut(lanDiemDanhOk) + ' phút');
      }
    } catch (e) { log('lỗi ở lớp tự kiểm', e); }
  }

  // Đang ở trang đăng nhập: 5 phút sau thử quay về trang đơn (an toàn, có mạng mới đi)
  // 1.1.4: có người (hoặc script "Giữ đăng nhập sàn") đang gõ / bấm trên trang đăng nhập trong 3 phút gần
  // đây thì KHÔNG tự tải lại — trước đây đúng phút thứ 5 là tải lại, mất luôn tài khoản/mật khẩu/mã OTP đang gõ dở.
  let lanThaoTacTrang = 0;
  function ngheThaoTacTrang() {
    ['input', 'keydown', 'mousedown', 'paste', 'change'].forEach(function (ev) {
      document.addEventListener(ev, function () { lanThaoTacTrang = Date.now(); }, true);
    });
  }
  function dangGoDangNhap() { return Date.now() - lanThaoTacTrang < 3 * 60000; }
  function henQuayVeTrangDon() {
    if (KE) return;
    ngheThaoTacTrang();
    setTimeout(function thu() {
      if (dangGoDangNhap()) { log('trang đăng nhập đang có thao tác, chưa tự tải lại'); setTimeout(thu, 60000); return; }
      taiLaiAnToan('thử quay lại trang đơn').then(function (ok) { if (!ok) setTimeout(thu, 60000); });
    }, 5 * 60000);
  }

  // Tự làm mới trang định kỳ (giữ phiên đăng nhập, dọn bộ nhớ trang). Đang dở
  // vòng kiểm tra thì hoãn từng phút, nhưng KHÔNG hoãn mãi (tối đa 10 lần) —
  // trước đây một lần kẹt là không bao giờ làm mới nữa. Hàng chờ tin Lark đã
  // lưu sẵn nên tải lại không làm mất tin nào.
  const TAI_TRANG_LUC = Date.now();   // 1.2.3: dự phòng khi trình duyệt không có performance.timeOrigin
  function henLamMoi() {
    if (KE) return;
    const min = CAU_HINH.LAM_MOI_TRANG_PHUT_MIN || 60;
    const max = Math.max(min, CAU_HINH.LAM_MOI_TRANG_PHUT_MAX || min);
    const phut = min + Math.random() * (max - min);
    let hoan = 0;
    setTimeout(function thu() {
      if (coTabChinhKhac()) { setTimeout(thu, 10 * 60000); return; }
      // 1.2.3: ngoài giờ chỉ làm mới khi trang đã mở đủ LAM_MOI_NGOAI_GIO_PHUT và không có ô đang gõ dở
      if (!trongGioLamViec()) {
        const ngoai = CAU_HINH.LAM_MOI_NGOAI_GIO_PHUT || 0;
        const tuoi = Date.now() - (performance.timeOrigin || TAI_TRANG_LUC);
        const ae = document.activeElement, go = ae && (/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || ae.isContentEditable);
        if (!ngoai || tuoi < ngoai * 60000 || go) { setTimeout(thu, 10 * 60000); return; }
      }
      // Bộ nhớ trình duyệt đầy: tự ý tải lại sẽ mất bản nhớ trong trang -> thôi
      if (khoDay) { setTimeout(thu, 30 * 60000); return; }
      if (dangChay && hoan < 10) { hoan++; setTimeout(thu, 60000); return; }
      taiLaiAnToan('làm mới định kỳ').then(function (ok) { if (!ok) setTimeout(thu, 5 * 60000); });
    }, phut * 60000);
  }

  // Lỗi bất ngờ lúc khởi động thì không để chết im: 1 phút sau tự tải lại

  /* ==========================================================================
     PHẦN QUÁ HẠN (bản 9.0/6.0) — gộp từ script "Cảnh báo đơn quá hạn → Lark"
     --------------------------------------------------------------------------
     - 4 mốc trong ngày (10h00, 11h30, 18h30, 19h00): đơn THƯỜNG (không hoả tốc)
       sắp quá hạn bàn giao. Mỗi đơn chỉ báo đúng 1 lần. Chủ nhật im lặng cả ngày.
     - Đơn "Đang Điều Phối ĐVVC" (Shopee treo) không tính.
     - Tin về nhóm Lark "Quá hạn"; tin lỗi về nhóm "Cảnh báo hệ thống".
     - Chỉ tab chính chạy; đang ở trang đăng nhập / mất mạng / (TikTok) đang nghỉ
       xác minh thì không hỏi sàn. Mọi lệnh có hạn giờ như phần hoả tốc.
     - Khoá bộ nhớ GIỮ NGUYÊN của script cũ -> cài bản gộp không báo lại đơn đã báo.
     ========================================================================== */

  const KEY_QH = KEY.replace('_hoatoc_', '_quahan_');            // <san>_quahan_state_<VT>
  const KEY_QH_HANG_CHO_CU = KEY_HANG_CHO.replace('_hoatoc_', '_quahan_');
  let qhDangChay = false;

  function qhStateMacDinh() { return { ngay: '', mocDaXong: {}, mocLoiTu: {}, daBao: {}, lanBaoLoi: 0 }; }
  function qhDocState() {
    try {
      const s = Object.assign(qhStateMacDinh(), JSON.parse(KHO.getItem(KEY_QH) || '{}'));
      ['mocDaXong', 'mocLoiTu', 'daBao'].forEach(function (k) { if (!s[k] || typeof s[k] !== 'object') s[k] = {}; });
      return s;
    } catch (e) { return qhStateMacDinh(); }
  }
  function qhLuuState(s) {
    const cat = Date.now() - 7 * 86400000;
    for (const k of Object.keys(s.daBao)) if (!s.daBao[k] || s.daBao[k] < cat) delete s.daBao[k];
    if (s.daNhac) for (const k of Object.keys(s.daNhac)) if (s.daNhac[k] < cat) delete s.daNhac[k];
    try { KHO.setItem(KEY_QH, JSON.stringify(s)); } catch (e) { baoKhoDay(e); }
  }
  const qhNhanNgay = (d) => d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate());
  const qhNhanMoc = (m) => hai(m.gio) + ':' + hai(m.phut);
  function qhSangNgayMoi(state, homNay) {
    if (state.ngay !== homNay) { state.ngay = homNay; state.mocDaXong = {}; state.mocLoiTu = {}; }
    return state;
  }
  // Tin còn tồn trong hàng chờ của script quá hạn cũ -> chuyển sang hàng chờ chung (1 lần)
  function qhChuyenHangChoCu() {
    try {
      const a = JSON.parse(KHO.getItem(KEY_QH_HANG_CHO_CU) || '[]');
      if (Array.isArray(a)) for (const t of a) if (t && t.text) guiLark(t.text, 'qua_han');
      KHO.removeItem(KEY_QH_HANG_CHO_CU);
    } catch (e) {}
  }
  function capNhatOQH(muc, chu) { O.qh = { muc: muc || '', chu: chu || '' }; veO(); }

  // ---- hạn của từng đơn: đơn trước 18h -> trong ngày; từ 18h hoặc chủ nhật -> trưa ngày làm việc kế
  // 1.3.3 (anh Cao 1/1/2027: "khi tôi điền ngày nghỉ vào Tổng, thì bot quá hạn cũng xem là ngày nghỉ tương tự hỏa tốc"):
  // ngày nghỉ lễ/Tết nhập ở trang nơi tổng (cai.nghi, máy nhớ lần gần nhất ở 'cai_noi_tong', mất nơi tổng vẫn dùng bản nhớ)
  // tính y như chủ nhật ở MỌI chỗ phần quá hạn: im cả ngày, hạn rơi/qua ngày nghỉ dời sang ngày làm việc kế, nhắc chưa in.
  var qhNghiNho = { t: 0, ds: [] };   // var: hanDuocMienTre (phía trên) có thể gọi trước dòng này
  function laNgayNghiNoiTong(d) {
    if (Date.now() - qhNghiNho.t > 30000) {
      let ds = [];
      try { const c = JSON.parse(GM_getValue('cai_noi_tong', '') || '{}'); if (c && Array.isArray(c.nghi)) ds = c.nghi; } catch (e) {}
      qhNghiNho = { t: Date.now(), ds: ds };
    }
    const x = new Date(d);
    return qhNghiNho.ds.indexOf(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0')) !== -1;
  }
  const qhLaChuNhat = (d) => d.getDay() === 0 || laNgayNghiNoiTong(d);
  function qhNgayLamViec(y, thang, ngay) { const d = new Date(y, thang, ngay); while (qhLaChuNhat(d)) d.setDate(d.getDate() + 1); return d; }
  function qhDatGio(d, gio, phut) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), gio, phut || 0, 0); }
  function qhDonSangSom(luc) { return !!luc && luc.getHours() < 8 && !qhLaChuNhat(luc); }
  function qhTinhHan(luc, loai) {
    if (!luc) return null;
    const sang = (loai === 'xuly') ? [10, 0] : [11, 30];
    const cuoiNgay = (loai === 'xuly') ? [18, 30] : [20, 0];   // bản 6.4.1: hạn quét 20:00
    // bản 6.4.2: đơn 0:00–8:00 (ngày làm việc) được in lúc 8h cùng đơn tối qua -> chung đợt quét 11:30
    if (loai !== 'xuly' && qhDonSangSom(luc)) return qhDatGio(luc, sang[0], sang[1]);
    if (luc.getHours() < 18 && !qhLaChuNhat(luc)) return qhDatGio(luc, cuoiNgay[0], cuoiNgay[1]);
    const d = qhNgayLamViec(luc.getFullYear(), luc.getMonth(), luc.getDate() + 1);
    return qhDatGio(d, sang[0], sang[1]);
  }
  function qhQuaHan(luc, loai) { const h = qhTinhHan(luc, loai); return !!h && Date.now() >= h.getTime(); }

  // ---- chữ trong tin
  function vietTatHang(ten) {
    const t = String(ten || '');
    if (/SPX/i.test(t)) return 'SPX';
    if (/Giao Hàng Nhanh|GHN/i.test(t)) return 'GHN';
    if (/J&T/i.test(t)) return 'J&T';
    if (/Viettel/i.test(t)) return 'VTP';
    if (/Ninja/i.test(t)) return 'Ninja';
    if (/Ahamove/i.test(t)) return 'Ahamove';
    if (/BeDelivery|^Be\b/i.test(t)) return 'Be';
    if (/^BEST\s+Express$/i.test(t)) return 'BEST';   // bản 6.4.2: chỉ BEST bỏ chữ Express
    return t || 'chưa rõ';
  }
  function rutGonMa(ds, ghi) {
    const toiDa = CAU_HINH.QUA_HAN.SO_MA_TOI_DA || 2;
    const a = ds.slice(0, toiDa).map(ghi || function (o) { return o.ma; });
    if (ds.length > toiDa) a.push('…');
    return a.join(', ');
  }
  // "⏰ SMH 🟠 · 3 đơn chưa xử lý · hạn 12h · Quá hạn\n<mã>, <mã>, …"
  // "🚚 SMH 🟠 · 5 đơn chưa lấy · hạn 12h · Quá hạn\nSPX 3, GHN 2 · <mã>, <mã>, …"
  // Bản 9.1/6.1 — tin nhóm Quá hạn (bot từ khoá "hạn"):
  //   ⏰ SMH 🟠 · 3 đơn chưa xử lý · hạn 12h        / mã, mã, mã            (1 tin)
  //   🚚 GHN có 3 đơn chưa quét · hạn 12h · SMH 🟠   / mã, mã, mã            (mỗi hãng 1 tin, SPX cuối)
  function theoHang(ds) {
    const gom = {};
    ds.forEach(function (o) { const h = vietTatHang(o.dv); (gom[h] = gom[h] || []).push(o); });
    return Object.keys(gom).sort(function (a, b) {
      if (a === 'SPX') return 1; if (b === 'SPX') return -1;   // SPX luôn gửi sau cùng
      return gom[b].length - gom[a].length || a.localeCompare(b);
    }).map(function (h) { return { hang: h, ds: gom[h] }; });
  }
  // Bản 6.4.2: mã đơn hạn 12h ghi trước, đơn 0:00–8:00 (hạn trong ngày) ghi sau kèm "(hạn trong ngày)" — chỉ mốc 11:30
  function maQuet(ds, moc) {
    const sangSom = function (o) { return moc.han === 'hạn 12h' && qhDonSangSom(o.luc) && o.luc.toDateString() === new Date().toDateString(); };
    const a = ds.filter(function (o) { return !sangSom(o); }).concat(ds.filter(sangSom));
    const toiDa = CAU_HINH.QUA_HAN.SO_MA_TOI_DA_QUET || 20;
    const hien = a.slice(0, toiDa);
    let t = hien.map(function (o) { return o.ma; }).join(', ');
    if (hien.some(sangSom)) t += ' (hạn trong ngày)';
    if (a.length > toiDa) t += ', …';
    return t;
  }

  // Bản 6.4.3: mốc 11:30 — toàn bộ đơn chờ lấy hàng, chia 3 nhóm theo hạn
  function qhNhom1130(o) {
    const dauNgay = new Date(); dauNgay.setHours(0, 0, 0, 0);
    if (o.luc && o.luc.getTime() >= dauNgay.getTime()) return 'ngay';
    const h = qhTinhHan(o.luc, 'bangiao');
    if (h && h.getTime() < dauNgay.getTime()) return 'ton';
    return 'h12';
  }
  function qhTin1130(ds) {
    const toiDa = CAU_HINH.QUA_HAN.SO_MA_TOI_DA_QUET || 20;
    const dong = function (nhan, a) {
      if (!a.length) return null;
      return nhan + ' (' + a.length + '): ' + a.slice(0, toiDa).map(function (o) { return o.ma; }).join(', ') + (a.length > toiDa ? ', …' : '');
    };
    return theoHang(ds).map(function (g) {
      const n = { h12: [], ton: [], ngay: [] };
      g.ds.forEach(function (o) { n[qhNhom1130(o)].push(o); });
      const d = [];
      if (!n.h12.length && !n.ton.length) d.push('Không có đơn quá hạn');
      [dong('Hạn 12h', n.h12), dong('Tồn từ hôm qua', n.ton), dong('Hạn trong ngày', n.ngay)].forEach(function (x) { if (x) d.push(x); });
      return '🚚 ' + g.hang + ' có ' + g.ds.length + ' đơn chưa quét ' + TEN_NGAN + '\n' + d.join('\n');
    });
  }
  function qhDungTin(moc, ds) {
    if (moc.loai === 'xuly') {
      return ['⏰ ' + TEN_NGAN + ' · ' + ds.length + ' đơn chưa xử lý · ' + moc.han + '\n' + rutGonMa(ds)];
    }
    return theoHang(ds).map(function (g) {
      return '🚚 ' + g.hang + (moc.nhacLai ? ' vẫn còn ' : ' có ') + g.ds.length + ' đơn chưa quét ' + TEN_NGAN + '\n' + maQuet(g.ds, moc);   // bản 6.4.2
    });
  }

  // ---- 1.3.4 (anh Cao 2/1/2027): mỗi mốc gửi DANH SÁCH đơn (cả 0 đơn) về nơi tổng; nơi tổng 1.3.8 gom 4 shop thành 1 tin chia theo
  // đơn vị vận chuyển ("⏰ GHN 4 · SPX 3: chưa xử lý, hạn bàn giao 12h", bấm Xem thêm xổ mã). Nơi tổng lỗi -> máy gửi thẳng tin riêng shop
  // cùng mẫu (chữ, đủ mã); 0 đơn thì không gửi gì. Nhóm hạn: ton = hạn đã qua trước hôm nay, h12 = hạn tới 12h hôm nay, homnay = sau 12h.
  function qhNhomHan(o, loai) {
    const dauNgay = new Date(); dauNgay.setHours(0, 0, 0, 0);
    const h = o.luc ? qhTinhHan(o.luc, loai || 'bangiao') : null;
    if (h && h.getTime() < dauNgay.getTime()) return 'ton';
    if (!h || h.getTime() <= dauNgay.getTime() + 12 * 3600000) return 'h12';
    return 'homnay';
  }
  const QH_NHAN_NHOM = { ton: 'Tồn hôm qua', h12: 'Hạn 12h', ngay: 'Hạn trong ngày', homnay: 'Hạn hôm nay' };
  function qhChuGom(g) {
    const gom = {};
    g.ds.forEach(function (o) { (gom[o.d] = gom[o.d] || []).push(o); });
    const hang = Object.keys(gom).sort(function (a, b) { return gom[b].length - gom[a].length || a.localeCompare(b); });
    const viec = g.loai === 'bangiao' ? 'chưa quét' : 'chưa xử lý';   // 12h / hôm nay = hạn bàn giao
    const td = (g.loai === 'bangiao' ? '🚚 ' : '⏰ ') + String(g.moc).replace(':', 'h') + ' | ' + (hang.length ? hang.map(function (h) { return h + ' ' + gom[h].length; }).join(' · ') : '0 đơn')
      + ': ' + g.ds.length + ' đơn ' + viec + (g.tatCa ? '' : ', hạn bàn giao ' + (/12h/.test(g.han) ? '12h' : 'hôm nay')) + ' · ' + TEN_NGAN;   // anh Cao 2/1: giờ mốc đầu tin, ghi tổng; 11h30 mọi đơn chưa quét
    const dong = [];
    hang.forEach(function (h) {
      Object.keys(QH_NHAN_NHOM).forEach(function (n) {
        const a = gom[h].filter(function (o) { return o.n === n; });
        if (a.length) dong.push(h + ' · ' + QH_NHAN_NHOM[n] + ' (' + a.length + '): ' + a.map(function (o) { return o.m; }).join(', '));
      });
    });
    return td + (dong.length ? '\n' + dong.join('\n') : '') + (g.thieu ? '\n⚠️ có thể thiếu đơn: danh sách trên sàn quá dài, máy đọc chưa hết' : '');
  }
  function qhBaoGom(moc, khoaMoc, ds, nhomCua, thieu) {
    const g = { ngay: qhNhanNgay(new Date()), moc: khoaMoc, loai: moc.loai, han: moc.han, tatCa: moc.tatCa ? 1 : 0, san: 'tiktok', shop: CAU_HINH.VIET_TAT,
      thieu: (thieu || ds.length > 400) ? 1 : 0, ds: ds.slice(0, 400).map(function (o) { return { m: String(o.ma), d: vietTatHang(o.dv), n: nhomCua(o) }; }) };
    log('quá hạn: mốc ' + khoaMoc + ': báo nơi tổng gom ' + g.ds.length + ' đơn');
    guiLark(qhChuGom(g), 'qua_han', 'qh-', { gom: g });
  }

  // ---- một mốc
  async function qhChayMoc(state, moc) {
    const C = CAU_HINH.QUA_HAN, khoaMoc = qhNhanMoc(moc);
    // bản 6.4.3: mốc 11:30 chỉ chạy trong 2,5 giờ sau mốc (cài script buổi chiều không bắn tin 11:30 muộn)
    if (moc.tatCa) { const m = new Date(); m.setHours(moc.gio, moc.phut, 0, 0); if (Date.now() - m.getTime() > 150 * 60000) { state.mocDaXong[khoaMoc] = true; log('quá hạn: mốc ' + khoaMoc + ' đã qua lâu, bỏ qua'); return; } }
    let kq = null;
    for (let i = 0; i <= C.SO_LAN_THU_LAI; i++) {
      if (i > 0) await nghi(C.CHO_THU_LAI_GIAY * 1000);
      try { kq = await qhDonQuaHan(moc.loai, moc.tatCa); }
      catch (e) { kq = { loi: 'ngoại lệ: ' + String(e && e.message) }; }
      if (!kq.loi && (!kq.hong || i >= C.SO_LAN_THU_LAI)) break;   // 1.1.9: còn đơn đọc hỏng thì thử lại cả mốc (B)
      log('quá hạn: mốc ' + khoaMoc + ' thử lần ' + (i + 1) + ' hỏng:', kq.loi || ('đọc hỏng chi tiết ' + kq.hong + ' đơn'));
      if (KE) break;   // 1.1.4: chạy ké không hỏi dồn TikTok
    }
    if (kq.loi) {
      // 1.1.4: chạy ké hỏng -> nghỉ + nhả khoá như phần hoả tốc (trước cứ 2 phút hỏi lại, dễ bị TikTok siết)
      if (KE) keNghiSauLoi('quá hạn mốc ' + khoaMoc + ': ' + kq.loi, /10000|xác minh/.test(String(kq.loi)));
      if (!state.mocLoiTu[khoaMoc]) state.mocLoiTu[khoaMoc] = Date.now();
      const phut = Math.round((Date.now() - state.mocLoiTu[khoaMoc]) / 60000);
      capNhatOQH('cho', '⏰ mốc ' + khoaMoc + ' lỗi ' + phut + ' phút');
      if (phut >= C.PHUT_KIEN_NHAN_KHI_LOI && Date.now() - state.lanBaoLoi > 3 * 3600000) {
        state.lanBaoLoi = Date.now();
        state.mocDaXong[khoaMoc] = true;   // thôi, khỏi thử nữa cho hôm nay
        capNhatOQH('loi', '⏰ mốc ' + khoaMoc + ' lỗi ' + phut + ' phút');
        tinHeThong('quá hạn mốc ' + khoaMoc + ' lỗi ' + phut + ' phút (' + kq.loi + ')');
      }
      return;
    }
    delete state.mocLoiTu[khoaMoc];
    state.mocDaXong[khoaMoc] = true;
    if (kq.hong) {   // 1.1.9 (C): thử 3 lần vẫn còn đơn đọc hỏng -> vẫn báo phần đọc được + cảnh báo có thể sót
      log('quá hạn: mốc ' + khoaMoc + ' còn ' + kq.hong + ' đơn không đọc được chi tiết -> có thể sót');
      tinHeThong('quá hạn mốc ' + khoaMoc + ': ' + kq.hong + ' đơn không đọc được chi tiết, có thể sót — cần xem tay trên Kênh Người Bán.');
    }
    if (moc.tatCa) {   // 1.3.4: gom ở nơi tổng — báo cả 0 đơn
      for (const o of kq.ds) if (qhNhom1130(o) !== 'ngay' && !state.daBao[o.ma]) state.daBao[o.ma] = Date.now();
      qhBaoGom(moc, khoaMoc, kq.ds, qhNhom1130, kq.thieu);
      capNhatOQH('', '⏰ mốc ' + khoaMoc + (kq.ds.length ? ' đã báo ' + kq.ds.length + ' đơn' : ' xong'));
      return;
    }
    if (moc.tatCa) {   // bản 6.4.3: mốc 11:30
      log('quá hạn: mốc ' + khoaMoc + ': ' + kq.ds.length + ' đơn đang chờ lấy hàng');
      if (!kq.ds.length) { capNhatOQH('', '⏰ mốc ' + khoaMoc + ' xong'); return; }
      for (const o of kq.ds) if (qhNhom1130(o) !== 'ngay' && !state.daBao[o.ma]) state.daBao[o.ma] = Date.now();
      qhTin1130(kq.ds).forEach(function (t) { guiLark(t, 'qua_han'); });
      capNhatOQH('', '⏰ mốc ' + khoaMoc + ' đã báo ' + kq.ds.length + ' đơn');
      return;
    }
    // Mốc nhắc lại (20:30): chỉ nhắc đơn ĐÃ báo hôm nay mà vẫn còn; mốc thường: chỉ đơn chưa từng báo
    const dauNgay = new Date(); dauNgay.setHours(0, 0, 0, 0);
    const moi = moc.nhacLai
      ? kq.ds.filter(function (o) { return state.daBao[o.ma] && state.daBao[o.ma] >= dauNgay.getTime() && !(state.daNhac || {})[o.ma]; })
      : kq.ds.filter(function (o) { return !state.daBao[o.ma]; });
    log('quá hạn: mốc ' + khoaMoc + ': ' + kq.ds.length + ' đơn quá hạn, ' + moi.length + ' đơn ' + (moc.nhacLai ? 'cần nhắc lại' : 'chưa từng báo'));
    if (!moc.nhacLai) {   // 1.3.4: gom ở nơi tổng — báo cả 0 đơn để nơi tổng biết shop này xong mốc
      for (const o of moi) state.daBao[o.ma] = Date.now();
      qhBaoGom(moc, khoaMoc, moi, function (o) { return qhNhomHan(o, moc.loai); }, kq.thieu);
      capNhatOQH('', '⏰ mốc ' + khoaMoc + (moi.length ? ' đã báo ' + moi.length + ' đơn' : ' xong'));
      return;
    }
    if (!moi.length) { capNhatOQH('', '⏰ mốc ' + khoaMoc + ' xong'); return; }
    if (moc.nhacLai) { state.daNhac = state.daNhac || {}; for (const o of moi) state.daNhac[o.ma] = Date.now(); }
    else for (const o of moi) state.daBao[o.ma] = Date.now();
    qhDungTin(moc, moi).forEach(function (t) { guiLark(t, 'qua_han'); });
    capNhatOQH('', '⏰ mốc ' + khoaMoc + ' đã báo ' + moi.length + ' đơn');
  }

  // ---- vòng ngó đồng hồ (2 phút/lần). Mỗi vòng làm đúng 1 mốc cho nhẹ.
  async function qhMotVong() {
    const C = CAU_HINH.QUA_HAN;
    if (!C.BAT || qhDangChay) return;
    if (!laTabChinh() || dangOTrangDangNhap() || dangTaiLai) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if (typeof nghiDenKhi !== 'undefined' && Date.now() < nghiDenKhi) return;   // TikTok đang nghỉ xác minh
    qhDangChay = true;
    try {
      const gio = new Date();
      if (C.BO_CHU_NHAT && qhLaChuNhat(gio)) { capNhatOQH('', ''); return; }
      const state = qhSangNgayMoi(qhDocState(), qhNhanNgay(gio));
      const phutBayGio = gio.getHours() * 60 + gio.getMinutes();
      let conLai = null;
      for (const moc of C.MOC) {
        const khoaMoc = qhNhanMoc(moc);
        if (phutBayGio < moc.gio * 60 + moc.phut) { if (conLai === null) conLai = khoaMoc; continue; }
        if (state.mocDaXong[khoaMoc]) continue;
        await qhChayMoc(state, moc);
        qhLuuState(state);
        return;
      }
      qhLuuState(state);
      if (O.qh.muc !== 'loi') capNhatOQH('', conLai ? '⏰ chờ mốc ' + conLai : '⏰ xong 4 mốc');
    } catch (e) {
      log('quá hạn: ngoại lệ', e);
    } finally { qhDangChay = false; }
  }

  // ---- tin nghiệm thu: gửi 1 lần sau khi cài bản mới (Hệ thống + Quá hạn, KHÔNG vào nhóm Hoả tốc)
  function nghiemThu() {
    if (KE) return;
    try {
      const k = KEY + '_nghiemthu';
      if (KHO.getItem(k) === PHIEN_BAN) return;
      KHO.setItem(k, PHIEN_BAN);
    } catch (e) { return; }
    tinHeThong('🧪 bản ' + PHIEN_BAN + ' · Hệ thống OK');   // bản 6.4: chỉ nhóm Cao hệ thống
  }

  function qhBatDau() {
    qhChuyenHangChoCu();
    setTimeout(qhMotVong, 9000);
    setInterval(qhMotVong, CAU_HINH.QUA_HAN.NHIP_KIEM_GIAY * 1000);
    if (typeof kiemChuaIn === 'function') { setTimeout(kiemChuaIn, 25000); setInterval(kiemChuaIn, 60000); }
    log('quá hạn: canh các mốc', CAU_HINH.QUA_HAN.MOC.map(qhNhanMoc).join(', '));
  }

  // ---- TikTok: tab Cần gửi, lọc trạng thái; không có kiểu lọc "khác hoả tốc" nên hỏi riêng nhóm hoả tốc rồi trừ ra
  const QH_CHUA_XU_LY = '1', QH_DA_XU_LY = '2';
  // 1.3.4 (anh Cao 2/1: kho có 15 đơn chưa quét thì tin cũng phải đủ 15): trước chỉ đọc 100 đơn đầu -> hơn 100 đơn là sót im lặng.
  // Đọc tiếp từng trang 100 đơn (tối đa 10 trang); trang sau trùng hết trang trước hoặc quá 10 trang -> thieu = true (tin ghi có thể thiếu).
  async function qhGoiDanhSach(dieuKien) {
    const tatCa = [], daCo = {};
    let cursor = '';
    for (let trang = 0; trang < 10; trang++) {
      if (trang) await nghi(600);
      const r = await qhGoiMotTrang(dieuKien, trang * 100, cursor);
      if (r.loi) return r;
      let moi = 0;
      for (const d of r.don) { const ma = String(d.main_order_id || ''); if (ma && !daCo[ma]) { daCo[ma] = 1; tatCa.push(d); moi++; } }
      if (trang) log('quá hạn: TikTok trang ' + (trang + 1) + ': ' + r.don.length + ' đơn, ' + moi + ' đơn mới');
      if (r.don.length < 100 || (r.tong && tatCa.length >= r.tong)) return { don: tatCa };
      if (!moi) return { don: tatCa, thieu: true };
      cursor = r.cursor || '';
    }
    return { don: tatCa, thieu: true };
  }
  async function qhGoiMotTrang(dieuKien, offset, cursor) {
    const res = await fetchCoHan(API_LIST + thamSoTrang(), {
      method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ search_condition: { condition_list: dieuKien }, offset: offset, count: 100, sort_info: '11', search_cursor: cursor || '', pagination_type: 0 }),
    });
    if (res.redirected && String(res.url).indexOf('/account/login') !== -1) return { loi: 'bị chuyển về trang đăng nhập' };
    if (res.status === 401 || res.status === 403) return { loi: 'HTTP ' + res.status };
    if (!res.ok) return { loi: 'HTTP ' + res.status };
    let j = null;
    try { j = await docJson(res); } catch (e) { j = null; }
    if (!j || typeof j.code === 'undefined') return { loi: 'phản hồi lạ' };
    if (Number(j.code) === 10000) return { loi: 'TikTok đang bắt xác minh (mã 10000)' };
    if (Number(j.code) !== 0) return { loi: 'mã ' + j.code + (j.msg || j.message ? ' - ' + (j.msg || j.message) : '') };
    const dt = j.data || {};
    return { don: dt.main_orders || [], tong: Number(dt.total_count || dt.total || 0) || 0, cursor: String(dt.search_cursor || dt.next_cursor || '') };
  }
  async function qhDonQuaHan(loai, tatCa) {   // bản 6.4.3: tatCa = lấy cả đơn chưa quá hạn
    const trangThai = (loai === 'xuly') ? QH_CHUA_XU_LY : QH_DA_XU_LY;
    const chinh = await qhGoiDanhSach({ order_status: { value: [trangThai] }, search_tab: { value: [TAB_CAN_GUI] } });
    if (chinh.loi) return chinh;
    await nghi(500);
    const ht = await qhGoiDanhSach({ order_status: { value: [trangThai] }, search_tab: { value: [TAB_CAN_GUI] }, delivery_option: { value: [GIAO_HOA_TOC] } });
    if (ht.loi) return ht;
    const boQua = {};
    for (const d of ht.don) boQua[String(d.main_order_id || '')] = true;
    const ds = [];
    for (const d of chinh.don) {
      const ma = String(d.main_order_id || '');
      if (!ma || boQua[ma]) continue;
      const tm = d.trade_order_module || {};
      const luc = tm.create_time ? new Date(tm.create_time * 1000) : null;
      if (!tatCa && !qhQuaHan(luc, loai)) continue;
      const dm = (d.delivery_module || [])[0] || {};
      ds.push({ ma: ma, luc: luc, dv: String(((dm.shipment_provider_info || {}).name) || '').trim() });
    }
    ds.sort(function (a, b) { return (a.luc ? a.luc.getTime() : 0) - (b.luc ? b.luc.getTime() : 0); });
    return { ds: ds, thieu: !!(chinh.thieu || ht.thieu) };
  }

  function khoiDong() {
    try { batDau(); }
    catch (e) {
      log('lỗi khi khởi động', e);
      setTimeout(function () { tuPhucHoi('lỗi khi khởi động script'); }, 60000);
    }
  }

  // ---------- khởi động ----------

  function batDau() {
    soTinTonDong = docHangCho().length;
    hubKhoiDong();   // bản 1.0.x: nối nơi tổng / hỏi tên máy lần đầu

    if (dangOTrangDangNhap()) {
      const st = docState();
      canhBaoDangXuat(st);
      luuState(st);
      // Bị đăng xuất KHÔNG phải là máy chết: script vẫn đang chạy, chỉ là trang
      // cần đăng nhập lại. Vì vậy vẫn điểm danh đều với Healthchecks, để nhóm chỉ
      // nhận MỘT tin "đã bị đăng xuất" thay vì kèm thêm tin "máy đã NGỪNG hoạt động".
      // Mỗi phút: điểm danh + kiểm tra đã đủ giờ báo "đăng xuất" chưa (báo sau
      // 2 phút, không chờ lần tải lại kế tiếp). Ô trạng thái vẫn chớp đỏ.
      (function nhipCho() {
        // 1.1.4: đăng nhập xong mà trang chuyển đi KHÔNG tải lại (vẫn là lần chạy này) -> về trang đơn để canh,
        // không báo "đăng xuất" nhầm. Trang xác minh (/account/...) thì vẫn coi như chưa đăng nhập.
        if (!dangOTrangDangNhap() && location.pathname.indexOf('/account/') !== 0) {
          if (dangGoDangNhap()) { setTimeout(nhipCho, 30000); return; }
          log('đã rời trang đăng nhập (' + location.pathname + ') -> về trang đơn');
          taiLaiAnToan('đã đăng nhập xong, về trang đơn').then(function (ok) { if (!ok) setTimeout(nhipCho, 60000); });
          return;
        }
        if (trongGioLamViec()) {
          hubSong('dang_xuat');   // bản 1.0.x: không điểm danh khi đã văng (để Healthchecks cũng báo)
          try { const s2 = docState(); canhBaoDangXuat(s2); luuState(s2); } catch (e) {}
        } else if (trongGioKiemSom()) hubSong('dang_xuat', 'kiểm sớm'); else nhipDem();   // 1.3.1
        capNhatO('loi', 'ĐÃ BỊ ĐĂNG XUẤT — cần đăng nhập lại');
        setTimeout(nhipCho, 60000);
      })();
      nhipTim();
      henQuayVeTrangDon();
      return;
    }

    if (!KE && !(O_TRANG_NHE && CAU_HINH.TRANG_NHE) && location.pathname.indexOf('/order') !== 0) {   // 1.2.5: trang nhẹ là trang canh   // bản 1.1: không điều hướng trang mượn
      // Đã có tab khác đang canh thì để yên tab này cho nhân sự dùng việc khác
      if (coTabChinhKhac()) { log('đã có tab khác canh đơn, để yên tab này'); return; }
      log('không phải trang đơn hàng, chuyển về');
      setTimeout(function () { location.href = TRANG_DON; }, 4000);
      return;
    }

    log('đang canh shop:', TEN, '— khung giờ', nhanKhungGio(), '— nhịp', CAU_HINH.CHU_KY_GIAY, 'giây');
    log('gọi sàn: ' + (DUONG_TRANG.dung ? 'qua đường của trang (TikTok tự ký tên)' : 'đường riêng (không dùng được đường của trang)'));
    capNhatO('ok', 'đang khởi động, chờ lần kiểm tra đầu tiên…');
    motVong();

    // Nhịp xê dịch ngẫu nhiên cho đỡ giống máy quét đều tăm tắp
    (function hen() {
      const dao = CAU_HINH.CHU_KY_DAO_DONG_GIAY || 0;
      const giay = NHIP_DAY.giay(CAU_HINH.CHU_KY_GIAY + (Math.random() * 2 - 1) * dao);   // 1.2.9: nhịp dày khi có đơn cần theo dõi
      const den = Date.now() + Math.max(giay < 20 ? 8 : 20, giay) * 1000;
      // 1.2.9: không ngủ liền một mạch tới vòng sau — cứ 5 giây xem lại: vừa có đơn cần theo dõi (nhịp dày) thì chạy ngay khi
      // đủ 10 giây từ vòng trước, không phải chờ hết nhịp thường (TikTok 4–6 phút).
      // Luôn chờ qua setTimeout (không gọi lồng ngay) và không chen khi vòng trước chưa xong.
      setTimeout(function cho() {
        if (dangChay) { setTimeout(cho, 2000); return; }
        let can = 0; try { const m = NHIP_DAY.muc(); can = m === 1 ? NHIP_DAY.C.GIAY : m === 2 ? NHIP_DAY.C.LUI_GIAY : 0; } catch (e) {}
        if (Date.now() >= den || (can && Date.now() - lanChayCuoi >= can * 1000)) { motVong(); hen(); return; }
        setTimeout(cho, 5000);
      }, Math.max(1000, Math.min(5000, den - Date.now())));
    })();

    henLamMoi();                            // tự làm mới trang định kỳ
    qhBatDau();                             // bản 6.0: phần quá hạn (4 mốc)
    nghiemThu();
    setInterval(giamSat, 60000);            // lớp tự kiểm, mỗi phút 1 lượt
    nhipTim();
    window.addEventListener('pagehide', nhaTabChinh);

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) motVong();
    });
    window.addEventListener('online', function () { setTimeout(motVong, 2000); });
  }


  /* ==========================================================================
     NHẮC SIZE 108 HẠT 8LI (bản 6.5)
     Đơn có món "108 … 8li" -> tự gửi 1 tin nhắc khách kiểm tra cổ tay, qua chính
     khung chat của sàn (script thao tác như người gõ: trang tự gắn mã bảo vệ).
     - Mỗi đơn đúng 1 lần, tối đa NS.TOI_DA_NGAY tin/ngày, chạy cả ban đêm.
     - Gửi trong 1 tab nền mở riêng, xong tự đóng; mọi bước ghi nhật ký.
     - Hỏng 2 lần -> báo nhóm Cao hệ thống kèm mã đơn + câu mẫu để nhắn tay.
     ========================================================================== */
  const NS = {
    BAT: true,
    TOI_DA_NGAY: 20,
    NHIP_PHUT: 10,            // hỏi sàn tìm đơn mới mỗi bấy nhiêu phút (± 30%)
    HAN_GUI_GIAY: 240,              // 1 lần gửi quá bấy nhiêu giây coi như hỏng
    MAC_DINH: 'Dạ bạn đã đặt vòng 108 hạt size 8li (size lớn) ạ. Cho Shop hỏi bạn có kích thước cổ tay chưa ạ? '
      + 'Nếu chưa nhờ bạn quấn tờ 100k quanh cổ tay, nếu hở 4–6cm hợp 8li; hở 2–4cm nên chọn 7li; hở 0–2cm nên chọn 6li ạ. '
      + 'Nếu bạn cần đổi size khác nhờ bạn nhắn sớm giúp Shop nhé',
  };
  const NS_K = { cfg: 'nhacsize_cfg_' + CAU_HINH.VIET_TAT, tin: 'nhacsize_tin', so: 'nhacsize_so_' + CAU_HINH.VIET_TAT, job: 'nhacsize_job_' + CAU_HINH.VIET_TAT, kq: 'nhacsize_kq_' + CAU_HINH.VIET_TAT };
  function nsGet(k, d) { try { const v = GM_getValue(k, null); return v === null || v === undefined ? d : (typeof v === 'string' && /^[\[{]/.test(v) ? JSON.parse(v) : v); } catch (e) { return d; } }
  function nsSet(k, v) { try { GM_setValue(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} }
  // Bản 9.7: 2 công tắc trong ⚙ Cấu hình (lưu riêng từng máy)
  function nsCfg() { const c = nsGet(NS_K.cfg, {}) || {}; return { gui: c.gui !== false, baoLark: c.baoLark !== false }; }
  function nsCfgDat(k, v) { const c = nsCfg(); c[k] = !!v; nsSet(NS_K.cfg, c); log('nhắc size: Cao ' + (v ? 'BẬT' : 'TẮT') + ' "' + (k === 'gui' ? 'Gửi tin nhắc size cho khách' : 'Báo Lark khi đã gửi') + '"'); }
  function nsCuoi() { const s = nsSo(); const c = s.cuoi; return { cuoi: c && c.ngay === s.ngay ? c : (c || null), dem: s.dem || 0, toiDa: NS.TOI_DA_NGAY }; }
  function nsTin() { const t = nsGet(NS_K.tin, ''); return String(t || '').trim() || NS.MAC_DINH; }
  // sổ: { xet: {id: ts}, gui: {id: {t, ma, ok, lan, loi}}, ngay: 'dd/mm', dem: n }
  function nsSo() {
    const s = nsGet(NS_K.so, {}) || {};
    s.xet = s.xet || {}; s.gui = s.gui || {};
    const cat = Date.now() - 10 * 86400000;
    for (const k of Object.keys(s.xet)) if (s.xet[k] < cat) delete s.xet[k];
    for (const k of Object.keys(s.gui)) if ((s.gui[k].t || 0) < cat) delete s.gui[k];
    const hom = ngayHomNay();
    if (s.ngay !== hom) { s.ngay = hom; s.dem = 0; }
    return s;
  }
  function nsLuu(s) { nsSet(NS_K.so, s); }
  // món khớp: "108" ở tên/SKU/phân loại VÀ "8li" ở SKU hoặc tên phân loại (không lấy tên sản phẩm
  // vì tên sản phẩm hay ghi đủ "6li 7li 8li")
  function nsKhop(phanLoai, tatCa) {
    return /(^|[^0-9])8\s*li\b/i.test(phanLoai) && /(^|[^0-9])108([^0-9]|$)/.test(tatCa);
  }
  const nsSnip = (t) => String(t).replace(/\s+/g, ' ').trim().slice(0, 40);
  const nsNghi = (ms) => new Promise((r) => setTimeout(r, ms));
  async function nsCho(fn, ms, ten) {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) {} await nsNghi(300); }
    throw new Error('quá ' + Math.round(ms / 1000) + ' giây chưa thấy ' + ten);
  }
  function nsDatChu(ta, chu) {
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    ta.focus(); set.call(ta, chu);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function nsBaoKetQua(id, ok, loi) { nsSet(NS_K.kq, { id: String(id), ok: !!ok, loi: loi || '', t: Date.now() }); }

  // ---- tab chính: tìm đơn khớp ----
  let nsDangChay = false;
  async function nsMotVong(lyDo) {
    if (!NS.BAT || nsDangChay) return;
    if (!laTabChinh() || dangOTrangDangNhap()) return;
    if (typeof nghiDenKhi !== 'undefined' && Date.now() < nghiDenKhi) return;   // sàn đang bắt nghỉ
    nsDangChay = true;
    try {
      const ds = await nsTimDon();
      if (ds.loi) { log('nhắc size: không đọc được đơn —', ds.loi); return; }
      const s = nsSo();
      let moi = 0;
      for (const o of ds.don) {
        if (s.xet[o.id] || s.gui[o.id]) continue;
        const ct = await nsChiTiet(o);
        if (!ct) continue;           // lần sau thử lại
        s.xet[o.id] = Date.now();
        if (ct.khop) {
          if (!nsCfg().gui) {   // bản 9.7: đang TẮT tự gửi -> báo nhắn tay, không gửi
            s.gui[o.id] = { t: Date.now(), ma: ct.ma, ok: false, lan: 0, mon: ct.mon, bo: true, tay: true };
            log('nhắc size: đơn ' + ct.ma + ' có ' + ct.mon + ' — đang TẮT tự gửi, báo Lark để nhắn tay');
            tinHeThong('✋ ' + ct.ma + ' · ' + ct.mon + ' — đang tắt tự gửi, cần nhắn tay cho khách: ' + nsTin());
          } else { s.gui[o.id] = { t: Date.now(), ma: ct.ma, ok: false, lan: 0, mon: ct.mon }; moi++; log('nhắc size: đơn ' + ct.ma + ' có ' + ct.mon + ' — xếp hàng gửi tin nhắc'); }
        }
        await nsNghi(400);
      }
      nsLuu(s);
      if (moi || lyDo) log('nhắc size: quét ' + ds.don.length + ' đơn, ' + moi + ' đơn mới cần nhắc');
      await nsGuiHangCho();
    } catch (e) { log('nhắc size: ngoại lệ', e); }
    finally { nsDangChay = false; }
  }
  async function nsGuiHangCho() {
    const s = nsSo();
    const cho = Object.keys(s.gui).filter((k) => !s.gui[k].ok && !s.gui[k].bo && (s.gui[k].lan || 0) < 2
      && Date.now() - (s.gui[k].lanCuoi || 0) > 10 * 60000);
    for (const id of cho) {
      if (!nsCfg().gui) {   // bản 9.7: vừa tắt tự gửi -> các đơn còn chờ chuyển sang nhắn tay
        const s0 = nsSo();
        for (const k of cho) { const g0 = s0.gui[k]; if (!g0 || g0.ok || g0.bo) continue; g0.bo = true; g0.tay = true;
          tinHeThong('✋ ' + g0.ma + ' · ' + (g0.mon || 'vòng 108 hạt 8li') + ' — đang tắt tự gửi, cần nhắn tay cho khách: ' + nsTin()); }
        nsLuu(s0); log('nhắc size: đang TẮT tự gửi — chuyển đơn còn chờ sang nhắn tay'); return;
      }
      const s2 = nsSo();
      if (s2.dem >= NS.TOI_DA_NGAY) { log('nhắc size: đã đủ ' + NS.TOI_DA_NGAY + ' tin hôm nay, để mai'); return; }
      const g = s2.gui[id];
      g.lan = (g.lan || 0) + 1; g.lanCuoi = Date.now(); nsLuu(s2);
      log('nhắc size: mở tab gửi tin cho đơn ' + g.ma + ' (lần ' + g.lan + ')');
      const kq = await nsGuiMot(id, g.ma);
      const s3 = nsSo(); const g3 = s3.gui[id] || g;
      if (kq.ok) {
        g3.ok = true; g3.tGui = Date.now(); s3.dem = (s3.dem || 0) + 1;
        log('nhắc size: ĐÃ GỬI tin nhắc cho đơn ' + g.ma + (kq.loi ? ' (' + kq.loi + ')' : ''));
        s3.cuoi = { id: String(id), ma: g.ma, t: Date.now(), mon: g.mon || '', ngay: s3.ngay };   // bản 9.7: hiện trên ô trạng thái
        if (nsCfg().baoLark) tinHeThong('💬 ' + g.ma + ' · ' + (g.mon || 'vòng 108 hạt 8li') + (kq.loi ? ' · ' + kq.loi : ''));
        try { veO(); } catch (e) {}
      } else {
        g3.loi = kq.loi;
        log('nhắc size: gửi HỎNG đơn ' + g.ma + ' — ' + kq.loi);
        if (g3.lan >= 2) {
          g3.bo = true;
          tinHeThong('nhắc size 8li: chưa gửi được tin cho đơn ' + g.ma + ' (' + kq.loi + '). Cần nhắn tay cho khách: ' + nsTin());
        }
      }
      s3.gui[id] = g3; nsLuu(s3);
      await nsNghi(5000);
    }
  }
  function nsGuiMot(id, ma) {
    return new Promise(function (xong) {
      nsSet(NS_K.kq, {});
      nsSet(NS_K.job, { id: String(id), ma: ma, tin: nsTin(), t: Date.now(), buoc: 'mo' });
      let tab = null;
      // bản 9.7.1: mở tab HIỆN HẲN (tab ngầm Chrome không vẽ khung chat -> tưởng chưa gửi); gửi xong tự đóng, quay về tab canh đơn
      try { tab = GM_openInTab(location.origin + nsDuongDon(id) + '#nhacsize', { active: true, insert: true, setParent: true }); }
      catch (e) { xong({ ok: false, loi: 'không mở được tab nền: ' + e.message }); return; }
      const t0 = Date.now();
      (function doi() {
        const k = nsGet(NS_K.kq, {});
        if (k && k.id === String(id) && k.t >= t0) { try { tab && tab.close(); } catch (e) {} nsSet(NS_K.job, {}); xong(k); return; }
        if (Date.now() - t0 > NS.HAN_GUI_GIAY * 1000) { try { tab && tab.close(); } catch (e) {} nsSet(NS_K.job, {}); xong({ ok: false, loi: 'quá ' + NS.HAN_GUI_GIAY + ' giây chưa gửi xong' }); return; }
        setTimeout(doi, 1500);
      })();
    });
  }
  function nsBatDau() {
    if (!NS.BAT) return;
    setTimeout(function () { nsMotVong('khởi động'); }, 30000);
    (function hen() {
      const p = NS.NHIP_PHUT * (0.7 + Math.random() * 0.6);
      setTimeout(function () { nsMotVong(); hen(); }, p * 60000);
    })();
  }

  // ---- bản 9.7: "Xem chat" — mở đơn trong tab mới và tự bật khung chat với khách ----
  function nsXemChat(id) {
    log('nhắc size: Cao bấm Xem chat đơn ' + id);
    try { GM_openInTab(location.origin + nsDuongDon(id) + '#xemchat', { active: true, insert: true }); }
    catch (e) { window.open(location.origin + nsDuongDon(id) + '#xemchat', '_blank'); }
  }
  function nsLaTabXemChat() { return location.hash === '#xemchat' && !!nsIdTrangDon(); }
  async function nsChayXemChat() {
    try { await nsNghi(3000); await nsMoChatTay(); log('Xem chat: đã mở khung chat đơn ' + nsIdTrangDon()); }
    catch (e) { log('Xem chat: chưa mở được khung chat — ' + e.message); }
  }

  // ---- bản 9.7: ⚙ Cấu hình (2 công tắc + câu tin nhắc + gửi thử) ----
  function nsCongTac(nhan, giaiThich, bat, doi) {
    const d = document.createElement('label');
    d.style.cssText = 'display:flex;align-items:flex-start;gap:12px;padding:10px 12px;background:#2a2e37;border-radius:8px;cursor:pointer;margin-bottom:8px';
    const cot = document.createElement('div'); cot.style.cssText = 'flex:1';
    cot.innerHTML = '<div style="font-weight:700;font-size:14px"></div><div style="font-size:12px;opacity:.7;margin-top:2px"></div>';
    cot.children[0].textContent = nhan; cot.children[1].textContent = giaiThich;
    const sw = document.createElement('span');
    const ve = function (on) { sw.style.background = on ? '#22c55e' : '#6b7280'; sw.firstChild.style.transform = on ? 'translateX(18px)' : 'none'; sw.title = on ? 'Đang BẬT' : 'Đang TẮT'; };
    sw.style.cssText = 'flex:none;width:40px;height:22px;border-radius:11px;position:relative;transition:background .2s;margin-top:2px';
    sw.innerHTML = '<span style="position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .2s"></span>';
    let on = bat; ve(on);
    d.addEventListener('click', function (e) { e.preventDefault(); on = !on; ve(on); doi(on); });
    d.appendChild(cot); d.appendChild(sw); return d;
  }
  function nsMoSua() {
    let p = document.getElementById('__ns_sua');
    if (p) { p.remove(); return; }
    p = document.createElement('div');
    p.id = '__ns_sua';
    p.style.cssText = 'position:fixed;top:12%;left:50%;transform:translateX(-50%);z-index:2147483647;width:min(560px,92vw);max-height:80vh;overflow:auto;box-sizing:border-box;'
      + 'background:#1e2128;color:#eee;border-radius:12px;padding:16px 18px;box-shadow:0 10px 34px rgba(0,0,0,.55);font:14px/1.45 system-ui,"Segoe UI",sans-serif';
    p.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    const s = nsSo(), cfg = nsCfg();
    const dau = document.createElement('div');
    dau.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:12px';
    dau.innerHTML = '<div style="font-weight:800;font-size:17px;flex:1"></div><span style="font-size:12px;font-weight:700;background:#3b3f48;border-radius:10px;padding:2px 9px"></span>';
    dau.children[0].textContent = '⚙ Cấu hình · ' + TEN_NGAN; dau.children[1].textContent = PHIEN_BAN;
    const x = document.createElement('button'); x.textContent = '✕'; x.title = 'Đóng';
    x.style.cssText = 'border:0;background:transparent;color:#aaa;font-size:18px;cursor:pointer;padding:0 4px';
    x.onclick = function () { p.remove(); }; dau.appendChild(x); p.appendChild(dau);
    const muc = function (chu) { const m = document.createElement('div'); m.textContent = chu; m.style.cssText = 'font-size:12px;font-weight:800;letter-spacing:.4px;opacity:.6;margin:6px 0 6px;text-transform:uppercase'; p.appendChild(m); };
    muc('Nhắc size 108 hạt 8li');
    p.appendChild(nsCongTac('Gửi tin nhắc size cho khách', 'Tắt: script không nhắn cho khách, chỉ báo nhóm Cao hệ thống để nhắn tay.', cfg.gui, function (v) { nsCfgDat('gui', v); }));
    p.appendChild(nsCongTac('Báo Lark khi đã gửi', 'Mỗi lần gửi xong, nhóm Cao hệ thống nhận 1 tin "💬 Đã nhắn …".', cfg.baoLark, function (v) { nsCfgDat('baoLark', v); }));
    const tk = document.createElement('div'); tk.style.cssText = 'font-size:12px;opacity:.75;margin:2px 0 12px';
    tk.textContent = 'Hôm nay đã gửi ' + (s.dem || 0) + '/' + NS.TOI_DA_NGAY + ' tin · 10 ngày qua ' + Object.keys(s.gui).filter(function (k) { return s.gui[k].ok; }).length + ' đơn';
    p.appendChild(tk);
    muc('Câu tin nhắc');
    const ta = document.createElement('textarea');
    ta.value = nsTin();
    ta.style.cssText = 'width:100%;height:120px;box-sizing:border-box;border-radius:8px;border:1px solid #3b3f48;padding:9px;font:14px/1.45 system-ui;color:#111;resize:vertical';
    p.appendChild(ta);
    const hang = document.createElement('div');
    hang.style.cssText = 'display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';
    const tb = document.createElement('div');
    tb.style.cssText = 'margin-top:10px;font-weight:700;min-height:18px;font-size:13px';
    function nut(chu, nen, lam) {
      const b = document.createElement('button'); b.textContent = chu;
      b.style.cssText = 'border:0;border-radius:8px;padding:8px 14px;font-weight:700;cursor:pointer;color:#fff;font-size:13px;background:' + nen;
      b.onclick = function (e) { e.stopPropagation(); lam(b); }; hang.appendChild(b); return b;
    }
    nut('💾 Lưu câu', '#16a34a', function () {
      const v = ta.value.trim();
      if (!v) { tb.textContent = '⚠ Câu tin đang trống'; return; }
      nsSet(NS_K.tin, v); log('nhắc size: Cao sửa câu tin nhắc thành: ' + v);
      tb.textContent = '✔ Đã lưu — các đơn sau sẽ gửi câu này';
    });
    nut('↺ Câu mặc định', '#4b5563', function () { ta.value = NS.MAC_DINH; tb.textContent = 'Đã điền lại câu mặc định — bấm Lưu câu để dùng'; });
    const idDangMo = nsIdTrangDon();
    if (idDangMo) nut('🧪 Gửi thử vào đơn đang mở', '#c2410c', async function (b) {
      if (!confirm('Gửi THẬT câu tin này cho khách của đơn đang mở?')) return;
      b.disabled = true; tb.textContent = '⏳ Đang gửi thử…';
      nsSet(NS_K.job, { id: idDangMo, ma: idDangMo, tin: ta.value.trim() || nsTin(), t: Date.now(), buoc: 'mo', thu: true });
      try { const kq = await nsConGui(true); tb.textContent = kq.ok ? '✔ Đã gửi — xem trong khung chat' : '⚠ Chưa gửi được: ' + kq.loi; }
      catch (e) { tb.textContent = '⚠ ' + e.message; }
      b.disabled = false;
    });
    p.appendChild(hang); p.appendChild(tb);
    document.body.appendChild(p);
  }

  // ---- TikTok: tìm đơn, chi tiết, gửi trong tab nền ----
  function nsDuongDon(id) { return '/order/detail?order_no=' + id; }
  function nsIdTrangDon() { return location.pathname === '/order/detail' ? (new URLSearchParams(location.search).get('order_no') || '') : ''; }
  async function nsTimDon() {
    const don = [], co = {};
    for (const st of [QH_CHUA_XU_LY, QH_DA_XU_LY]) {
      const kq = await qhGoiDanhSach({ order_status: { value: [st] }, search_tab: { value: [TAB_CAN_GUI] } });
      if (kq.loi) return kq;
      for (const d of kq.don) { const id = String(d.main_order_id || ''); if (id && !co[id]) { co[id] = 1; don.push({ id: id, d: d }); } }
      await nsNghi(1500);
    }
    return { don: don };
  }
  async function nsChiTiet(o) {
    const nguon = (o.d && (o.d.fulfill_line_module || o.d.sku_module)) || {};
    const mon = [];
    for (const k of Object.keys(nguon)) {
      const it = nguon[k]; if (!it || typeof it !== 'object') continue;
      const pl = String(it.seller_sku_name || '') + ' ' + String(it.sku_name || '');
      if (nsKhop(pl, pl + ' ' + String(it.product_name || ''))) mon.push((String(it.seller_sku_name || it.sku_name || '').trim() || 'vòng 108 hạt 8li') + ' x' + (it.quantity || 1));
    }
    return { ma: o.id, khop: mon.length > 0, mon: mon.join(', ') };
  }
  function nsChuTrang() { return (document.body ? document.body.innerText : '').replace(/\s+/g, ' '); }

  // bản 1.0: chỉ đọc chữ trong CUỘC CHAT đang mở (cột phía trên ô nhập), bỏ danh sách khách bên cạnh.
  // (bản cũ đọc cả trang -> thấy câu nhắc đã gửi cho khách KHÁC trong danh sách -> tưởng đã gửi, bỏ sót đơn)
  function nsChuCuocChat(ta) {
    if (!ta || !ta.isConnected) return '';
    const r = ta.getBoundingClientRect();
    if (!r.width) return '';
    const trai = r.left - 60, phai = r.right + 60, day = r.top + 4;
    const out = [], rg = document.createRange();
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      const p = n.parentElement;
      if (!p || p.closest('textarea,script,style')) continue;
      rg.selectNodeContents(n);
      const b = rg.getBoundingClientRect();
      if (!b.width && !b.height) continue;
      if (b.left >= trai && b.right <= phai && b.bottom <= day) out.push(n.nodeValue);
    }
    return out.join(' ').replace(/\s+/g, ' ');
  }
  const NS_LOI_GUI = /gửi (không )?thất bại|gửi không thành công|không gửi được|gửi lại/i;
  // Kiểm trùng / kiểm lại trong cuộc chat. Trả về null = cần gửi (lần 1 hoặc gửi lại lần 2)
  function nsXetTrung(ta, sn, job, xong) {
    const cot = nsChuCuocChat(ta), i = cot.indexOf(sn);
    const loiGui = i !== -1 && NS_LOI_GUI.test(cot.slice(i, i + 400));
    if (job.buoc === 'kiem' && !job.thu) {
      if (i !== -1 && !loiGui) { log('nhắc size: KIỂM LẠI sau khi tải lại trang — tin có trong cuộc chat của khách'); return xong(true, 'đã kiểm lại: tin có trong cuộc chat của khách'); }
      if ((job.lanGui || 1) >= 2) return xong(false, i !== -1 ? 'tin hiện lỗi gửi trong cuộc chat (đã gửi lại 1 lần)' : 'đã gửi nhưng tải lại trang không thấy tin trong cuộc chat của khách (đã gửi lại 1 lần)');
      log('nhắc size: kiểm lại ' + (i !== -1 ? 'thấy tin báo lỗi gửi' : 'KHÔNG thấy tin trong cuộc chat') + ' — gửi lại lần 2');
      job.lanGui = 2;
      return null;
    }
    if (i !== -1) {
      log('nhắc size: thấy câu nhắc đã có trong cuộc chat của khách');   // 1.1.9: không chép đoạn chat (có thể có lời/thông tin của khách)
      return xong(true, 'câu này đã có sẵn trong cuộc chat của khách, không gửi lại');
    }
    return null;
  }
  // Sau khi bấm gửi: chờ tin hiện trong cuộc chat, rồi tải lại trang để kiểm lại (tin thật sự nằm trên máy chủ)
  async function nsSauGui(ta, sn, job, xong) {
    let thay = false;
    try { await nsCho(function () { return nsChuCuocChat(ta).indexOf(sn) !== -1; }, 20000, 'tin hiện'); thay = true; } catch (e) {}
    log('nhắc size: ' + (thay ? 'tin đã hiện trong cuộc chat' : 'ô nhập đã trống nhưng 20 giây chưa thấy tin hiện trong cuộc chat'));
    if (job.thu) return xong(true, thay ? '' : 'ô nhập đã trống, chưa thấy tin hiện');
    const j = nsGet(NS_K.job, {}) || {}; j.buoc = 'kiem'; j.t = Date.now(); j.lanGui = job.lanGui || 1; nsSet(NS_K.job, j);
    log('nhắc size: 10 giây nữa tải lại trang để kiểm lại tin đã nằm trong cuộc chat của khách');
    try { nkLuu(); } catch (e) {}
    await nsNghi(10000);
    location.reload();
    return { ok: true, loi: 'đang kiểm lại' };
  }
  function nsThongBao(chu, mau) {
    let t = document.getElementById('__ns_tb');
    if (!t) { t = document.createElement('div'); t.id = '__ns_tb'; t.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:2147483647;color:#fff;padding:10px 16px;border-radius:8px;font:700 14px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.4)'; document.body.appendChild(t); }
    t.style.background = mau || '#1e2128'; t.textContent = chu;
  }
  // Bước 1 (trang chi tiết đơn): bấm biểu tượng chat ở "Chi tiết khách hàng"; TikTok mở trang chat
  // bằng cửa sổ mới -> chặn lại và mở ngay trong tab này.
  async function nsConGui(thu) {
    const job = nsGet(NS_K.job, {}) || {};
    const xong = function (ok, loi) {
      log('nhắc size' + (job.thu ? ' (gửi thử)' : '') + ': đơn ' + job.id + ' → ' + (ok ? 'đã gửi' : 'HỎNG: ' + loi));
      try { nkLuu(); } catch (e) {}
      if (!job.thu) nsBaoKetQua(job.id, ok, loi);
      else nsThongBao(ok ? '✔ Gửi thử xong — xem trong khung chat' : '⚠ Gửi thử chưa được: ' + loi, ok ? '#14853b' : '#c0341d');
      return { ok: ok, loi: loi || '' };
    };
    try {
      if (thu) { job.thu = true; nsSet(NS_K.job, job); }
      if (!job.id || job.id !== nsIdTrangDon()) return xong(false, 'việc gửi không khớp đơn đang mở');
      log('nhắc size: tab gửi tin đã mở đơn ' + job.id);
      const w = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
      let daMo = false;
      w.open = function (u) {
        daMo = true;
        const j = nsGet(NS_K.job, {}) || {}; j.buoc = 'chat'; j.t = Date.now(); nsSet(NS_K.job, j);
        log('nhắc size: mở trang chat của đơn ' + job.id);
        location.href = String(u);
        return null;
      };
      const tieuDe = await nsCho(function () { return [...document.querySelectorAll('div,span,h2,h3,p')].find(function (e) { return !e.children.length && e.textContent.trim() === 'Chi tiết khách hàng'; }); }, 40000, 'mục "Chi tiết khách hàng"');
      let hang = tieuDe.parentElement;
      for (let i = 0; i < 3 && hang && !hang.querySelector('svg'); i++) hang = hang.parentElement;
      const icon = hang && [...hang.querySelectorAll('svg')].filter(function (s) { return s.getBoundingClientRect().width > 0; }).pop();
      if (!icon) return xong(false, 'không thấy biểu tượng chat ở "Chi tiết khách hàng"');
      let bam = icon; for (let i = 0; i < 3 && bam.parentElement && !(bam.onclick || getComputedStyle(bam).cursor === 'pointer'); i++) bam = bam.parentElement;
      bam.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await nsCho(function () { return daMo; }, 15000, 'trang chat mở ra');
      return { ok: true, loi: '' };   // phần còn lại chạy ở trang chat
    } catch (e) { return xong(false, e.message); }
  }
  // Bước 2 (trang chat): dán tin, bấm Gửi, kiểm tra tin đã hiện
  async function nsConChat() {
    const job = nsGet(NS_K.job, {}) || {};
    const xong = function (ok, loi) {
      log('nhắc size' + (job.thu ? ' (gửi thử)' : '') + ': đơn ' + job.id + ' → ' + (ok ? 'đã gửi' : 'HỎNG: ' + loi));
      try { nkLuu(); } catch (e) {}
      if (!job.thu) nsBaoKetQua(job.id, ok, loi);
      else nsThongBao(ok ? '✔ Gửi thử xong — tin đã hiện trong khung chat' : '⚠ Gửi thử chưa được: ' + loi, ok ? '#14853b' : '#c0341d');
      const j = nsGet(NS_K.job, {}) || {}; j.buoc = 'xong'; nsSet(NS_K.job, j);
    };
    try {
      const idUrl = new URLSearchParams(location.search).get('orderId') || '';
      if (idUrl && idUrl !== job.id) return xong(false, 'trang chat mở cho đơn khác (' + idUrl + ')');
      const ta = await nsCho(function () { return [...document.querySelectorAll('textarea')].find(function (t) { return t.getBoundingClientRect().width > 0 && !t.disabled; }); }, 40000, 'ô nhập tin nhắn');
      await nsNghi(6000);   // chờ tải tin cũ để kiểm trùng (bản 6.7.1: lâu hơn)
      const sn = nsSnip(job.tin);
      const trung = nsXetTrung(ta, sn, job, xong);   // bản 1.0: chỉ xét trong cuộc chat của khách
      if (trung !== null) return;
      nsDatChu(ta, job.tin);
      await nsNghi(700);
      const nut = await nsCho(function () { return [...document.querySelectorAll('button')].find(function (b) { return b.textContent.trim() === 'Gửi' && !b.disabled && b.getBoundingClientRect().width > 0; }); }, 8000, 'nút "Gửi"');
      nut.click();
      // bản 6.7.1: ô nhập trống lại = đã gửi; chờ thêm tới 20 giây để thấy tin hiện
      await nsCho(function () { return ta.value.trim() === ''; }, 12000, 'ô nhập trống sau khi bấm Gửi');
      await nsSauGui(ta, sn, job, xong);   // bản 1.0: kiểm lại sau khi gửi
    } catch (e) { xong(false, e.message); }
  }
  function nsLaTabCon() {
    const job = nsGet(NS_K.job, {}) || {};
    if (nsIdTrangDon() && (location.hash === '#nhacsize' || (job.buoc === 'mo' && !job.thu && job.id === nsIdTrangDon() && Date.now() - (job.t || 0) < 120000))) return true;
    return location.pathname.indexOf('/chat') === 0 && (job.buoc === 'chat' || job.buoc === 'kiem') && Date.now() - (job.t || 0) < 120000;
  }
  function nsChayTabCon() {
    if (location.pathname.indexOf('/chat') === 0) setTimeout(nsConChat, 3000);
    else setTimeout(function () { nsConGui(false); }, 4000);
  }
  // bản 9.7: Xem chat — bấm biểu tượng chat ở "Chi tiết khách hàng" (TikTok tự mở cửa sổ chat)
  async function nsMoChatTay() {
    const tieuDe = await nsCho(function () { return [...document.querySelectorAll('div,span,h2,h3,p')].find(function (e) { return !e.children.length && e.textContent.trim() === 'Chi tiết khách hàng'; }); }, 30000, 'mục "Chi tiết khách hàng"');
    let hang = tieuDe.parentElement;
    for (let i = 0; i < 3 && hang && !hang.querySelector('svg'); i++) hang = hang.parentElement;
    const icon = hang && [...hang.querySelectorAll('svg')].filter(function (s) { return s.getBoundingClientRect().width > 0; }).pop();
    if (!icon) throw new Error('không thấy biểu tượng chat');
    let bam = icon; for (let i = 0; i < 3 && bam.parentElement && !(bam.onclick || getComputedStyle(bam).cursor === 'pointer'); i++) bam = bam.parentElement;
    bam.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }


  /* ---------- Bản 6.8: TỰ CẬP NHẬT từ GitHub ----------
     - Tampermonkey tự tải bản mới (link @updateURL). Script chỉ: ghi nhật ký,
       báo nhóm Cao hệ thống khi máy đã lên bản mới, tải lại trang (lúc rảnh, tối đa
       1 lần/giờ) để nạp bản mới, và báo nếu sau 8 tiếng máy vẫn chưa lên bản.
     - 1.1.5: việc hỏi GitHub chuyển cho bộ NẠP NHANH (đầu mã); ở đây chỉ đọc kết quả, tải lại tab canh
       khi đã cất bản mới (vài phút sau khi gộp), giữ cách cũ (Tampermonkey, 1 lần/giờ) làm phương án B. */
  function cnCuHon(a, b) {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i] || 0, q = y[i] || 0; if (p !== q) return p < q; }
    return false;
  }
  function cnThieuLink() {
    if (KE) return;
    const thieu = ['WEBHOOK_URL', 'WEBHOOK_URL_HE_THONG', 'WEBHOOK_URL_QUA_HAN', 'PING_URL'].filter(function (k) { return !BI_MAT[k]; });
    if (!thieu.length || HUB.token) return;   // bản 1.0.x: máy đã nối nơi tổng thì không cần link riêng
    log('THIẾU LINK BÍ MẬT trên máy này: ' + thieu.join(', ') + ' — cần cài tay 1 lần bản Claude gửi');
    const b = document.createElement('div');
    b.id = '__hoatoc_thieu_link';
    b.textContent = '⚠ Canh đơn ' + CAU_HINH.VIET_TAT + ' ' + CAU_HINH.TEN_SAN + ': máy này chưa nối nơi tổng nên chưa báo được Lark. Trên máy Cao: bấm biểu tượng Tampermonkey → "Mở ghép máy mới (15 phút)". Máy này tự nối trong 1–2 phút.';
    b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;background:#c62828;color:#fff;padding:10px 14px;border-radius:8px;font:700 14px system-ui,sans-serif;max-width:420px;box-shadow:0 4px 14px rgba(0,0,0,.35)';
    (document.body || document.documentElement).appendChild(b);
  }
  function cnBaoLenBan() {
    const cu = GM_getValue('cn_ban_dang_chay', '');
    if (cu === PHIEN_BAN) return;
    GM_setValue('cn_ban_dang_chay', PHIEN_BAN);
    if (cu) { log('ĐÃ LÊN BẢN ' + PHIEN_BAN + ' (trước đó ' + cu + ')'); tinHeThong('✅ đã tự cập nhật lên bản ' + PHIEN_BAN + ' (trước đó ' + cu + ')' + (NAP.laCon ? ' — nạp nhanh từ GitHub' : '')); }
    else log('bản ' + PHIEN_BAN + ' chạy lần đầu trên máy này');
  }
  function cnKiem() {
    setTimeout(cnKiem, (2 + Math.random()) * 60000);
    try {
      // 1.1.5: không tự hỏi GitHub nữa — bộ nạp nhanh (NAP, đầu mã) hỏi 10 phút 1 lần cho cả máy
      const ban = NAP.github().ban || '';
      if (!ban || !cnCuHon(PHIEN_BAN, ban)) { if (GM_getValue('cn_thay', '')) GM_setValue('cn_thay', ''); }
      else {
        let thay = {}; try { thay = JSON.parse(GM_getValue('cn_thay', '') || '{}') || {}; } catch (e) {}
        if (thay.ban !== ban) { thay = { ban: ban, t: Date.now() }; GM_setValue('cn_thay', JSON.stringify(thay)); log('kiểm tra bản mới: GitHub có bản ' + ban + ', máy đang chạy ' + PHIEN_BAN); }
        const gio = (Date.now() - thay.t) / 3600000;
        if (gio >= 8 && !thay.bao) {
          thay.bao = 1; GM_setValue('cn_thay', JSON.stringify(thay));
          tinHeThong('⚠ GitHub đã có bản ' + ban + ' hơn 8 tiếng mà máy này vẫn chạy bản ' + PHIEN_BAN + ' (nạp nhanh không chạy được). Cần mở Tampermonkey trên máy này → Kiểm tra cập nhật.');
        }
      }
      // chỉ tab đang canh mới tự tải lại; tab phụ nhân sự đang làm việc không bị chuyển trang
      const cTab = docTabChinh();
      const laTabCanh = !KE && !dangChay && cTab && cTab.id === ID_TAB && !cTab.nhuong;
      const moi = NAP.banChoTaiLai(PHIEN_BAN);
      if (moi && laTabCanh) { NAP.ghiTaiLai(moi); taiLaiAnToan('nạp nhanh bản ' + moi + ' từ GitHub'); return; }
      // phương án B (cũ): Tampermonkey tự cài bản mới thì tải lại trang (tối đa 1 lần/giờ) để chạy bản đó
      const lan = Number(GM_getValue('cn_tai_lai', 0) || 0);
      if (ban && cnCuHon(PHIEN_BAN, ban) && Date.now() - lan > 60 * 60000 && laTabCanh) {
        GM_setValue('cn_tai_lai', Date.now());
        taiLaiAnToan('nạp bản mới ' + ban + ' (nếu Tampermonkey đã cài xong)');
      }
    } catch (e) { log('kiểm tra bản mới lỗi: ' + e.message); }
  }
  function cnBatDau() {
    try { cnThieuLink(); } catch (e) {}
    try { cnBaoLenBan(); } catch (e) { log('báo lên bản lỗi: ' + e.message); }
    try { const b = NAP.layBao(); if (b) { log('nạp nhanh: ' + b); if (!/chặn chạy mã tải về/.test(b)) tinHeThong('⚠ nạp nhanh: ' + b); } } catch (e) {}   // 1.2.4: tin "chặn chạy mã tải về" (kể cả do bản cài cũ xếp) chỉ ghi nhật ký
    setTimeout(cnKiem, (1 + Math.random()) * 60000);
  }

  // Bản 6.5: tab nền gửi tin nhắc size thì CHỈ làm việc đó, không canh đơn
  // Bản 1.1: trang mượn chỉ chạy phần canh (ngầm), chờ 30–60 giây cho trang ổn định.
  // Nhắc size 108 hạt 8li chỉ dành cho shop SMH.
  const CO_NS = CAU_HINH.VIET_TAT === 'SMH' && !KE;
  if (KE) {
    try { hubMenu(); } catch (e) {}   // 1.1.4: máy Main có menu ngay khi mở trang mượn, không chờ 30–60 giây
    setTimeout(khoiDong, 30000 + Math.random() * 30000);
  }
  else if (CO_NS && NS.BAT && nsLaTabCon()) { log('nhắc size: tab này chỉ để gửi tin'); nsChayTabCon(); }
  else {
    setTimeout(khoiDong, 4000); setTimeout(cnBatDau, 6000);
    if (CO_NS) { setTimeout(nsBatDau, 8000); if (nsLaTabXemChat()) nsChayXemChat(); }
    setTimeout(function () { kiemShop(CAU_HINH.VIET_TAT); }, 20000);
  }
})();
