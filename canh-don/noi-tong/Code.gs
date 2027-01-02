/* ============================================================================
   NƠI TỔNG CANH ĐƠN HOẢ TỐC — Google Apps Script (web app + trigger mỗi phút)
   Bản 1.3.9 (02/01/2027) — TỰ GIÃN NHỊP KIỂM THEO HẠN 90 PHÚT/NGÀY CỦA GOOGLE (anh Cao 2/1: "nếu bạn đo lường và thấy chạm ngưỡng thì
                            lưu ý cập nhật lại để giảm 1 phút còn 1 phút 5s 1 phút 10s gì đó tuỳ bạn, làm sao đừng hết sạch hạn mức"): đo thật
                            01/01 = 72 phút trong mã (+ thời gian Google khởi động mỗi lượt), 02/01 tới 19h = 63 phút. Trigger Google chỉ đặt
                            được 1, 5, 10, 15, 30 phút nên không đặt 65–70 giây: nơi tổng tự BỎ BỚT lượt kiểm (chạy 1 trong 2, 3 hoặc 5 phút;
                            phút chia hết cho 5 và phút :07 luôn chạy) khi ước số phút cả ngày vượt 86; đủ lại thì về mỗi phút. Tin đơn/huỷ của
                            máy (doPost) không đổi. Đọc số đo lỗi thì chạy mỗi phút như cũ. Xem nhipKiem_. Quay lại: phiên bản 41.
   Bản 1.3.8 (02/01/2027) — BOT QUÁ HẠN GOM 1 TIN (anh Cao 1/1 + 2/1: "bot quá hạn cần báo chung theo đơn vị vận chuyển nhé, và có
                            nút xem thêm để bấm thì xổ xuống đầy đủ mã đơn"; "Tôi cần dvvc đầu tiên"): máy Shopee/TikTok 1.3.4 gửi danh
                            sách đơn của mốc (kể cả 0 đơn) kèm tin; nơi tổng gom 4 shop thành 1 thẻ: tiêu đề "⏰ GHN 4 · SPX 3: chưa xử lý,
                            hạn bàn giao 12h", mỗi hãng 1 ô thu gọn, bấm Xem thêm xổ mã theo hạn + shop. Gửi khi đủ shop đang canh, hoặc 10
                            phút sau mốc (ghi shop thiếu); shop báo muộn thì gửi bù phần mới; nơi tổng lỗi thì máy tự gửi tin riêng shop.
                            Xem khối 1.3.8 (qhgNhan_). Quay lại: phiên bản 38.
   Bản 1.3.7 (01/01/2027) — TIN HỆ THỐNG CHỈ TỪ MÁY MAIN (anh Cao 1/1: "Chỉ 2 chrome canh đơn thì mới báo nhóm thôi, còn tất cả
                            chỉ báo nơi tổng"): tin hệ thống của script canh đơn từ máy không phải Main (Chrome 01, CAOPC main…) chỉ
                            ghi nhật ký (tin_he_thong_an) + trang tổng. Nhanh.vn / Giữ đăng nhập trên 2 Chrome chính (CFG.CHROME_CHINH)
                            vẫn báo. Xem chiGhiNoiTong_. Quay lại: phiên bản 36.
   Bản 1.3.6 (31/12/2026) — TÊN HÀNG CHO TIN DỰ PHÒNG (anh Cao 31/12 18:03): tin Nơi tổng / Nhanh.vn báo thay ghi tên hàng như máy sàn
                            (Shopee tên phân loại, TikTok mã SKU) lấy từ Đơn sàn của đơn đó (script Nhanh.vn 1.2 gửi kèm) hoặc KHO TÊN riêng
                            (KHO|0..9, dựng từ Đơn sàn 30 ngày, tự học thêm); không chắc thì vẫn ghi mã đơn. Xem khối 1.3.6 trước tinDuPhong_.
                            Quay lại: phiên bản 35.
   Bản 1.3.5 (30/12/2026) — Máy tải lại tab và ĐĂNG KÝ LẠI với bản mới (Chrome 01 lúc 18:34 29/12) cũng tính là vừa lên bản:
                            ghi len_ban + LENBAN, tin "🧪 bản X · Hệ thống OK" ngay sau đó chỉ ghi nhật ký (trước lọt vào nhóm). Quay lại: phiên bản 34.
   Bản 1.3.4 (29/12/2026) — Tin "🧪 bản X · Hệ thống OK" máy gửi ngay sau khi tự lên bản không vào nhóm nữa (bản trong tin khác
                            bản nơi tổng đang nhớ của máy = vừa lên bản), để việc lên bản chỉ còn 1 tin gộp. Quay lại: phiên bản 33.
   Bản 1.3.3 (29/12/2026) — MẪU TIN MỚI + GIỜ 7:30 + CAO PC MẤT MẠNG (anh Cao chốt mẫu 29/12 14:57, MAU-CHOT-2912.md):
                            - Giờ canh và báo đơn bắt đầu 7:30 (trước 7:40), kết thúc 21:00 như cũ: CFG.GIO_BD, đầu ca, tin gộp
                              "✅ Trước 7h30 …" (nhãn lấy theo CFG.GIO_BD), đơn đêm tính mốc từ 7:30, tin gộp dự phòng 7:35–8:19,
                              đối soát đọc Nhanh.vn từ 20:30 hôm trước. Máy cùng lúc đổi giờ canh 7:30.
                            - Thẻ MẪU MỚI cho mọi tin nơi tổng tự dựng (theMoi_): tiêu đề = dòng 1 (cỡ mặc định 16px đậm, như thẻ
                              cũ); dòng phụ 'notation' 12px (~80%, anh Cao 29/12 15:37); dòng nhỏ (vd @Tất cả) cùng cỡ, đặt trước. Shop viết liền
                              SMH🟠 / THHX⚫, không chữ "hoả tốc". Tin dự phòng: "🔥SMH🟠<mã>" / "HH:mm dd/MM · chưa có tên hàng";
                              "✅Đã xử lý sau N phút: <mã>", "🚨Còn N phút: <mã>", "⛔Quá hạn: <mã>", "❌Đã huỷ (sau xử lý): <mã>",
                              "↩️Giao thất bại: <mã>" / "SMH🟠 HH:mm dd/MM · <mã>"; "✅Trước 7h30 đã xử lý N đơn: SMH🟠" / mỗi mã 1 dòng.
                              TIN CHỮ đi kèm (chống trùng, bảng đơn, gửi khi Lark từ chối thẻ) GIỮ NGUYÊN mẫu cũ.
                              Tin hệ thống: "⚠️<máy> ngừng canh N phút" / "HH:mm · Nhanh.vn đang báo thay", "✅… đã canh lại, nghỉ
                              N phút", đối soát "🧮HH:mm đủ N đơn, không sót" / "Nơi tổng" (có gửi bù thì "🧮HH:mm N đơn, gửi bù K tin").
                              Thẻ mới không có từ khoá "[Hệ thống]": bot đòi từ khoá thì Lark từ chối thẻ -> gửi tin chữ có
                              "[Hệ thống]" (đường lui cũ), vẫn hỏng thì hàng GUI_LAI. Tin gộp đầu ngày nhận cả tiêu đề mẫu cũ lẫn mới.
                            - Báo lên bản GỘP 1 TIN (thay báo cáo sau 2 giờ / 8 giờ): đủ máy thì gửi ngay "✅4/4 máy đã lên bản 1.3" /
                              "SMH🟠 SMH⚫ THHX🟠 THHX⚫ · 14:29"; chưa đủ thì 20 phút sau máy đầu tiên "⚠️3/4 …" / "Chưa lên: THHX⚫ ·
                              14:47". Mỗi bản 1 tin (BAN_DOT). Script khác (Nhanh.vn dự phòng, Giữ đăng nhập sàn) mỗi file 1 tin cùng kiểu.
                            - CAO PC (mọi máy tên chứa "caopc") không gửi gì quá 10 phút -> 1 tin "⚠️CAO PC mất mạng hoặc tắt máy đã
                              10 phút" / "Từ HH:mm · Nơi tổng"; có lại -> 1 tin "✅CAO PC có mạng lại, nghỉ N phút". Kiểm MỖI PHÚT cả
                              đêm, bỏ qua chế độ yên. Lịch sử 60 lần (CPC_LS) trên trang trạng thái. CAO PC đang im thì không gửi tin
                              "ngừng canh" của máy CAOPC và tin từng shop chỉ do CAOPC canh. Nhanh.vn báo thay đơn vẫn theo mốc cũ.
                            - Lỗi cần người (đăng xuất, cần xác minh, không đọc được dữ liệu, tự sửa không được) chỉ báo nhóm
                              7:00–21:00; ngoài giờ giữ lại, 7:00 còn lỗi thì gửi; nhiều lỗi cùng lúc GỘP 1 tin. Máy tự hồi phục thì im.
                            Quay lại: Apps Script → Triển khai → Quản lý → phiên bản của 1.3.2 (Script Properties mới CPC_MAT,
                            CPC_LS, BAN_DOT để nguyên được; 1.3.2 không đọc chúng).
   Bản 1.3.2 (27/12/2026) — NGÀY NGHỈ LỄ/TẾT + MẬT KHẨU ADMIN CUỐI TRANG (anh Cao 27/12 12:22: "hãy làm ngày nghỉ (có ô nhập mật
                            khẩu admin ở cuối trang nhé)"; ý gốc 10:41: "điền ngày lễ tết vào ở trang tổng, thì script sẽ không báo"):
                            - Khung Cài đặt ở cuối trang: xem 2 công tắc + danh sách ngày nghỉ. Ô "Mật khẩu admin" nằm cuối cùng;
                              mở khoá xong (khoá lại khi tải lại trang hoặc sau 30 phút) mới bật/tắt công tắc, thêm/xoá ngày nghỉ.
                              Trang chỉ giữ "vé" tạm do nơi tổng cấp (cache 30 phút), không giữ mật khẩu. Mật khẩu = mã 1.3.1.
                            - Ngày nghỉ (Script Property NGAY_NGHI, danh sách yyyy-mm-dd): thêm 1 ngày hoặc từ–đến (tối đa 31 ngày/lần,
                              tổng tối đa 100 ngày; ngày cũ hơn 40 ngày tự bỏ). Hạn rơi ngày nghỉ = như Chủ nhật: bảng ghi
                              "Ngày nghỉ · không tính", không "(quá giờ hạn)", GẤP dự phòng của nơi tổng bỏ. Máy 1.2.7 nhận danh
                              sách trong cai.nghi của mọi trả lời, bỏ GẤP/QUÁ HẠN như Chủ nhật; mất kết nối dùng danh sách lần trước.
                            - Tin đơn mới, ĐÃ XỬ LÝ, huỷ, tin hệ thống không đổi. Quay lại: Apps Script phiên bản 31 (= 1.3).
                            - Sửa (anh Cao 28/12 10:33, đơn TikTok SMH 588068535257760930 đặt 00:32): 7:41 nơi tổng báo thay
                              bằng tin dự phòng chỉ có mã đơn vì tưởng máy TikTok mất tín hiệu (máy chỉ đọc vòng đầu lúc 7:42–7:44).
                              Nay 15 phút đầu ca, máy còn gửi tín hiệu "ngoài giờ" đều thì coi là đang canh: chờ máy báo
                              (Shopee 5, TikTok 8 phút) như giờ thường; máy không báo kịp thì dự phòng vẫn báo thay.
   Bản 1.3.1 (27/12/2026) — HẠN CHỦ NHẬT + CỘT "GIỜ IN" (anh Cao 27/12 10:38: đơn 588052034919499599 "phát sinh vào ngày chủ nhật,
                            nên không tính hạn nhé, nên cũng không bị quá hạn"; "cần hiển thị thêm 1 cột là: Giờ in: hh:mm ... nằm
                            giữa cột "Báo nhóm" và cột "Hạn""):
                            - Bảng đơn (hôm nay, hôm qua, lịch sử 30 ngày): hạn rơi Chủ nhật (giờ VN) thì cột Hạn ghi "CN · không
                              tính" và KHÔNG hiện "(quá giờ hạn)". Cùng luật máy đang dùng để bỏ GẤP/QUÁ HẠN (BO_GAP_KHI_HAN_CHU_NHAT)
                              và GẤP dự phòng của nơi tổng: đơn Chủ nhật 0:00–18:00 và đơn thứ Bảy từ 18:00 (hạn 9:30 Chủ nhật).
                              Đơn Chủ nhật từ 18:00 vẫn hạn 9:30 thứ Hai như máy (chờ anh chốt).
                            - Cột "Giờ in" (giữa Báo nhóm và Hạn) = lúc máy thấy đơn rời danh sách chờ xử lý trên sàn (đã xử lý/in
                              phiếu). Có giờ nơi tổng nhận tin "ĐÃ XỬ LÝ" (xlt, ghi từ 1.3.1) thì dùng giờ đó; đơn cũ thì tính lại
                              = mốc (giờ thanh toán trễ > 5 phút, không thì giờ đặt) + số phút xử lý (máy làm tròn lên). Sai lệch
                              theo nhịp đọc của máy: Shopee ~30 giây, TikTok tới ~5–6 phút. Đơn chưa xử lý, xử lý trước 7:40 (tin
                              gộp) hoặc chỉ biết qua Nhanh.vn thì để trống.
                            - CÔNG TẮC TIN "ĐÃ QUÁ HẠN" (anh Cao 27/12 10:42: "mục tiêu là xử lý trước quá hạn chứ không phải bắt lỗi
                              nhân sự... Còn phần đã bị quá hạn thì tôi cần 1 nút bật và tắt việc báo vào nhóm, chỉ báo ở nơi tổng"):
                              khu "Cài đặt" trên trang tổng, MẶC ĐỊNH TẮT (Script Property CAI_QH_NHOM = '1' mới là bật). Tắt thì
                              tin "(GẤP) MÃ … ĐÃ QUÁ HẠN" của máy (qua nơi tổng) và QUÁ HẠN dự phòng của nơi tổng KHÔNG vào nhóm:
                              chỉ ghi bảng đơn (⛔ quá hạn) + nhật ký 'qua_han_im'. Mọi trả lời của nơi tổng cho máy kèm cai.qh để
                              máy 1.2.7 tự chặn cả lúc gửi thẳng Lark (máy chưa nhận được thì coi là tắt). Tin đơn mới, tin còn
                              15 phút, tin huỷ, tin hệ thống giữ nguyên. Đổi công tắc cần MÃ CÀI ĐẶT do anh tự đặt lần đầu trên
                              trang (nơi tổng chỉ lưu bản băm SHA-256, không lưu mã).
                            - CÔNG TẮC TIN "CÒN 15 PHÚT" (anh Cao 27/12 10:44 "phần 15 phút cũng có nút bật tắt nhé"): MẶC ĐỊNH BẬT
                              (CAI_GAP_NHOM = '0' mới là tắt). Tắt thì tin "(GẤP) MÃ … chỉ còn N phút" của máy và GẤP dự phòng chỉ
                              ghi bảng đơn (GẤP) + nhật ký 'gap_im'. Máy nhận cai.gap như cai.qh (chưa nhận được thì coi là bật).
                            - Chỉ người có mã đổi được: chặn ở phía Apps Script (caiDatNoiTong kiểm mã), không chỉ giấu nút. Sai 5
                              lần/giờ thì khoá 1 giờ. Quên mã: xoá Script Property CAI_MA (hàm tạm) rồi đặt lại trên trang.
                            Quay lại: phiên bản 31 (= 1.3).
   Bản 1.3 (26/12/2026) — NHẬT KÝ MỖI NGÀY GHI ĐƯỢC NHIỀU HƠN: 26/12 nhật ký hôm nay đầy phần dòng thường từ ~12:10
                            (5 khúc × 8 KB, 2 khúc cuối chỉ nhận dòng quan trọng) nên từ đó dòng thường chỉ được đếm. Từ 1.2.8 ngày
                            cũ được nén (bộ nhớ 123/500 KB lúc 12:35) -> nâng lên 8 khúc (6 khúc nhận mọi dòng, 2 khúc cuối vẫn để dành
                            dòng quan trọng). Ước bộ nhớ lúc nhiều nhất: hôm nay 64 KB thô + 13 ngày nén ~6–10 KB/ngày ≈ 200 KB.
                            Dọn khẩn 380 KB vẫn giữ nguyên. Quay lại: phiên bản 30 (= 1.2.9).
   Bản 1.2.9 (26/12/2026) — BẢNG "HÔM QUA" (anh Cao 26/12 12:02: "Càn báo thêm "hôm qua" nữa nhé", vì đơn 18h–24h tối
                            qua sáng 8h vào làm không thấy): trang trạng thái thêm bảng "Đơn hoả tốc hôm qua" ngay dưới bảng hôm nay,
                            cùng cột như bảng hôm nay (trạng thái đã xử lý / chưa / huỷ), dòng tóm tắt: tổng, số đơn từ 18:00, số đơn
                            chưa xử lý (không huỷ, chưa có dấu xử lý). Chỉ thêm phần hiển thị, không đổi dữ liệu hay tin nhóm.
                            Quay lại: phiên bản 29 (= 1.2.8).
   Bản 1.2.8 (26/12/2026) — TỐI ƯU 3 CHỖ (anh Cao chọn "A. Cả 3 chỗ" 24/12, kênh chốt 26/12):
                            - Bộ nhớ: nhật ký các ngày đã qua được NÉN (gzip) thay vì để chữ thô. Một ông làm một ông kiểm:
                              nén xong giải nén so từng ký tự, ghi xong đọc lại so lần nữa, khớp hết mới bỏ khúc thô; không khớp
                              thì giữ khúc thô (không mất dòng nào). Mỗi phút nén tối đa 2 ngày, từ 00:15. Trang ?xem=nk đọc được cả 2 dạng.
                              Đo thật 26/12: 9 ngày nhật ký 235 KB chữ thô -> 49 KB nén (nhỏ đi 4,8 lần). Nhờ vậy giữ nhật ký 14 ngày (trước 8).
                            - Xin ghép: máy chưa nối (không khoá, không mã) xin ghép khi cửa ghép đóng -> từ chối ngay, không chờ
                              khoá script (trước mỗi lần xin đều giữ khoá, làm chậm các máy đang báo đơn); trả thêm cho:600 (giây).
                            - Báo cáo 5:10: làm mới 7 ngày bản lưu Nhanh.vn chia lượt, mỗi phút 2 ngày; dọn bộ nhớ ở lượt riêng
                              (trước làm hết trong 1 lượt 20–27 giây, các bước khác của phút đó phải chờ).
                            Quay lại: Triển khai → Quản lý → "Phiên bản 28" (= 1.2.7). Khoá NKZ| (nhật ký nén) để nguyên vẫn được:
                              1.2.7 không đọc NKZ| nên trang nhật ký chỉ thiếu các ngày đã nén (dữ liệu vẫn còn trong Script Properties).
   Bản 1.2.7 (26/12/2026) — anh Cao bấm "A. Hãy làm hết" (26/12 09:07), tiếp phần bớt tin nhóm Cao hệ thống:
                            1) Tin đăng xuất / hộp xác minh chờ 5 phút: máy tự đăng nhập lại / canh lại trong 5 phút thì chỉ ghi
                            nhật ký; quá 5 phút mới gửi nhóm (HT_GIU). 2) Tin "✅ đã tự cập nhật lên bản" từng shop chỉ ghi nhật ký
                            (giữ "Báo cáo lên bản mới" sau 2 giờ). 3) Tin "💬 đã nhắn nhắc size" chỉ ghi nhật ký (máy vẫn nhắn khách;
                            tin "chưa gửi được, cần nhắn tay" vẫn gửi). Đối soát 21:05 giữ mỗi ngày.
   Bản 1.2.6 (26/12/2026) — BỚT TIN NHÓM CAO HỆ THỐNG (anh Cao 26/12: "xem các báo cáo nào không cần thiết thì loại bỏ"):
                            1) Máy Cao mất mạng: trước gửi 1 tin "Máy của Cao ngừng canh" + 4 tin "SHOP · không máy nào canh được"
                            mỗi 5 phút (25/12 07:45: 10 tin cảnh báo + 5 tin hồi phục cho 12 phút mất mạng). Nay shop chỉ có máy
                            Main canh thì gộp vào tin của máy Cao (vẫn báo đủ 5 lần, vẫn báo "đã canh lại"); tin máy Cao lỗi
                            không gửi được quá 3 phút thì tin từng shop chạy lại. 2) Máy vừa lên bản: tin "🧪 bản X · Hệ thống OK"
                            chỉ ghi nhật ký (tin "✅ đã lên X" ngay sau vẫn gửi). Tin lỗi thật, mất canh, đăng xuất giữ nguyên.
   Bản 1.2.5 (25/12/2026) — Tin gộp đầu ngày "✅ Trước 7h40 đã xử lý …" đã lên nhóm thì bảng đơn ghi giờ báo nhóm (b) cho từng
                            mã (trước chỉ ghi xl = -1, trang Lịch sử hiện "báo nhóm —" và báo cáo tháng phần C không đếm các đơn
                            đêm này; rà 25/12 thấy ở đơn 261224QVSSCSV1). Không đổi tin nào gửi nhóm.
   Bản 1.2.4 (25/12/2026) — ĐỐI SOÁT GỬI BÙ "ĐÃ XỬ LÝ" (anh Cao 25/12 21:44: "Vậy thì cần báo “Đã xử lý trong … phút” chứ!"):
                            đơn ban ngày kho đã xử lý / đang giao / đã giao (carrierCode, Nhanh.vn 42/43/58/59/60, hoặc máy ghi
                            xl) mà NHÓM CHƯA CÓ TIN NÀO -> đối soát gửi bù đúng 1 tin "ĐÃ XỬ LÝ trong vòng N phút" (N = số phút máy
                            đo; không có thì "trong vòng khoảng N phút" tính tới lúc nơi tổng đầu thấy carrierCode, hoặc tới lúc gửi).
                            Trước đây các đơn này chỉ được đếm "xử lý xong không cần báo". Giữ nguyên: đơn đêm (anh chọn C 21:47:
                            tin gộp đầu ngày, không tin lẻ), đơn huỷ / máy ghi huỷ trước khi báo (luật 1), đơn thất bại / hoàn trước
                            khi nhóm biết. Tin đối soát tách rõ từng nhóm, bỏ chữ "xử lý xong không cần báo". Chỉ đơn đặt từ 26/12.
                            Thêm ?xem=don&tai=1: bảng đơn 30 ngày dạng chữ để đối chiếu.
   Bản 1.2.3 (25/12/2026) — THEO DÕI ĐƠN ĐÃ BÁO NHÓM 72 GIỜ (trước 48, anh Cao chọn B 25/12 12:02): đơn thật giao thất
                            bại sau 43,2 và 47,7 giờ. donCanTheoDoi_ / donTim_ đọc bảng đơn 4 ngày, theoDoiRong đọc Nhanh.vn
                            72 giờ (tối đa 8 trang, thiếu trang thì ghi nhật ký), NAPI_TT giữ 72 giờ (vẫn ≤ 8,5 KB).
   Bản 1.2.2 (25/12/2026) — BÁO 1 TIN KHI ĐƠN GIAO THẤT BẠI / HOÀN HÀNG (anh Cao chọn 25/12, câu 2B), giống máy 1.2.1:
                            "GIAO THẤT BẠI 1 đơn hoả tốc …" thẻ đỏ "↩️ Giao thất bại · <mã>" (dự phòng chỉ mã đơn). Đơn đã
                            báo nhóm, Nhanh.vn chuyển 61/71/72/74 (thất bại / hoàn) mà trước đó KHÔNG ở 60 (thành công:
                            khách trả hàng sau khi nhận, không phải giao thất bại), hoặc 63/64/68 sau khi đã giao đi. Chờ máy
                            báo trước (máy còn tín hiệu 15 phút, mất 1 phút), dấu GTB| (Cache) + x.gtb (bảng đơn) -> mỗi đơn
                            1 tin. Chỉ đơn đặt từ 25/12/2026 (không báo bù đơn cũ). Đối soát mỗi giờ gửi bù nếu sót.
   Bản 1.2.1 (25/12/2026) — SỬA GIỜ ĐẶT ĐƯỜNG NHANH.VN API: info.createdById (= 0) đứng trước createdAt nên giờ đặt
                            bị đọc thành 0 (đo thật 25/12 bằng hàm tạm, đã gỡ). Hậu quả: tin dự phòng API thiếu dòng
                            "HH:mm - dd/MM/yyyy", đơn đêm không tính hạn từ 7:40 mà từ lúc thấy. Nay dùng gioTaoNhanh_().
   Bản 1.2 (25/12/2026)   — ĐƯỜNG DỰ PHÒNG GIỐNG ĐƯỜNG CHÍNH (Cao 24/12: "các thông số, các tin nhắn, các lưu ý phải giống
                            đường chính", "chỉ báo mã đơn, không ghi mã sản phẩm"; so sánh E1–E17 trong
                            canh-don/kiem-tin-huy/SO-SANH-DUONG-DU-PHONG.md). Hợp đồng chung: canh-don/sua-2512/HOP-DONG.md.
                            - Tin dự phòng dựng THẺ LARK giống hệt máy (hàm the() của máy): đơn mới 🔥 cam, ĐÃ XỬ LÝ ✅ xanh,
                              GẤP 🚨 / QUÁ HẠN ⛔ đỏ, ĐÃ HUỶ (SAU KHI XỬ LÝ) ❌ xám, tin gộp đầu ngày ✅ xanh. Chỗ tên hàng thay
                              bằng MÃ ĐƠN (Nhanh.vn gộp SKU nên tên sai), không ĐVVC, chân thẻ thêm " · dự phòng". Lỗi dựng thẻ
                              hoặc Lark từ chối thẻ -> gửi chữ trơn cùng mẫu chữ của máy.
                            - Chỉ báo thay khi đường chính lỗi: máy của shop mất tín hiệu -> báo ngay (sau mốc + 1 phút như máy
                              treo đơn); máy còn sống mà chưa báo -> chờ tính từ GIỜ ĐẶT/giờ thanh toán (không tính từ lúc vào
                              hàng chờ, E6): Shopee 5 phút, TikTok 8 phút (TikTok đọc 4–6 phút/lần). Đơn đêm tính từ 7:40.
                            - Nhanh.vn carrier.carrierCode (có = kho đã xử lý, đối chiếu 397/397 đơn 90 ngày) dùng cho báo
                              thay + đối soát (E3): đơn đã xử lý mà nhóm chưa có tin -> "ĐÃ XỬ LÝ trong vòng N phút" như máy
                              (N = từ giờ đặt/thanh toán tới lần ĐẦU nơi tổng thấy carrierCode). Tin gộp đầu ngày và tin ĐÃ XỬ
                              LÝ gửi nhóm giờ đặt dấu bền DB|mã (trước chỉ tin "N đơn hoả tốc").
                            - GẤP / QUÁ HẠN dự phòng (E7): máy của shop mất tín hiệu -> nơi tổng nhắc đơn đã báo mà Nhanh.vn
                              chưa có carrierCode, đúng mốc máy (còn ≤ 15 phút, hạn = mốc + 90 phút trong 8:00–18:00, ngoài
                              khung 9:30; hạn rơi Chủ nhật bỏ GẤP). Tin gộp đầu ngày dự phòng 7:45–8:30 khi máy không có tín hiệu.
                            - Huỷ: bỏ mã 58 (hãng vận chuyển huỷ) khỏi danh sách gửi tin huỷ (E1, báo cáo tháng vẫn đếm);
                              đơn đã giao đi (59/60) rồi huỷ / hoàn = giao thất bại -> không báo (luật 4). Chờ máy báo huỷ
                              trước: máy còn tín hiệu Shopee 5 phút, TikTok 12 phút (E9); máy mất tín hiệu 1 phút. Đối soát
                              cũng chờ như vậy và chỉ coi "đã báo" = bảng đơn / DB|, không dùng M| một mình (E2).
                              Nhận mẫu máy 1.2 "KHÁCH XIN HUỶ …" (1 lần mỗi đơn) và "ĐÃ HUỶ SAU KHI XỬ LÝ …".
                            - Lark từ chối / lỗi tin dự phòng -> hàng gửi lại GUI_LAI (E16), gửi được thì đặt dấu đã báo.
                            - Nhật ký (E10): dòng dang_ky lặp chỉ ghi 1 dòng mỗi máy mỗi giờ (còn lại đếm); khúc cuối mỗi ngày
                              dành cho dòng quan trọng (bao_don, theo_doi_huy, doi_soat, du_phong, gap, lỗi…).
                            - Bộ nhớ: dọn theo hạn + tự dọn khi gần đầy (380 KB), ghi dung lượng theo nhóm khoá mỗi giờ.
                            Quay lại: Apps Script → Triển khai → Quản lý → chọn "Phiên bản 22" (= 1.1.10); mã 1.1.10 ở commit
                            591cb54 (canh-don/noi-tong/Code.gs). Script Properties mới của 1.2 không cần xoá khi quay lại.
   Bản 1.1.10 (24/12/2026) — TỔNG KIỂM TRA ĐÊM 23→24/12 (Cao giao "chạy mượt, kết quả chính xác"):
                            - Một lỗi trong lượt kiểm không còn làm dừng các bước sau (từng phần có try, ghi nhật ký);
                              kho Script Properties đầy -> dọn khẩn rồi chạy tiếp; kiểm dung lượng mỗi giờ (trước 1 lần/ngày).
                            - Chặn báo trùng theo MÃ ĐƠN (trước chỉ theo chữ): đơn nơi tổng đã báo thay/gửi bù/báo huỷ mà máy
                              sàn báo lại -> trả trung:true. Dấu bền DB|mã (3 ngày) để đối soát không gửi bù đơn đã báo.
                            - Chờ khoá ngắn (6 + 5 giây, máy chờ 15 giây) -> máy không tưởng hỏng mà gửi thẳng thành trùng.
                            - Chống 2 lượt kiểm chạy chồng (KT_CHAY); việc 1 lần/ngày (5:00, 5:10, 21:05) không lỡ khi lệch phút.
                            - Lark "quá nhiều tin" (429/9499/11232) không còn coi là từ chối hẳn -> hàng chờ Nhanh.vn giữ đơn.
                            - Tin quá hạn gửi lại vào đúng nhóm; đối soát không gửi bù đơn không đọc được giờ tạo (báo lệch).
                            - Nhật ký: lỗi từng bước hiện ở ?xem=nk, bộ đệm giới hạn dung lượng, ghi bước nào chạy quá 10 giây.
   Bản 1.1.9 (23/12/2026) — CANH MÁY BOT TDG-DUOKE: 15 phút/lần (8:00–22:00) đọc bảng máy TDG-duoke 1.3.12 (link trong Script
                            Property DUOKE_SONG_URL). Báo nhóm hệ thống (tối đa 1 lần/giờ mỗi loại, hết lỗi báo 1 tin): 35 phút
                            không máy nào vừa sống vừa đăng nhập Duoke · máy có từ 50 dòng nhật ký chờ · 2 lần liền không đọc được.
   Bản 1.1.8 (23/12/2026) — VÁ 5 CHỖ HỞ, MỖI BƯỚC CÓ NGƯỜI KIỂM (Cao duyệt 23/12, "một ông làm, một ông kiểm"):
                            - Tin nhóm hệ thống tự thêm từ khoá "[Hệ thống]" (Lark từ chối tin thiếu từ khoá, mã 19024 –
                              4 tin báo hộp xác minh TikTok SMH 11:32–11:42 23/12 bị mất vì vậy). Tin hệ thống gửi hỏng thì
                              xếp hàng GUI_LAI, gửi lại 1–15 phút/lần tới 6 giờ.
                            - Cổng chung cho mọi script: {loai:'nhip'} = tín hiệu sống (im quá hạn -> báo nhóm hệ thống,
                              chạy lại -> báo đã chạy lại); {loai:'tin', dich:'he_thong'} = gửi tin hộ. Xem CONG-CHUNG.md.
                            - Nhanh.vn API đọc từ lần đọc được gần nhất (tối đa 14 giờ, có phân trang): đơn đặt 21:00–7:40
                              (vd 587969718584902909 đặt 21:54 22/12) giờ cũng có dự phòng. Trước báo thay xem bảng đơn đã báo.
                            - ĐỐI SOÁT tự động 8:07–20:07 mỗi giờ + 21:05 tổng kết: Nhanh.vn ↔ đơn đã báo ↔ tin huỷ, tự gửi bù.
                            - Ngoài giờ canh chỉ chạy đủ 5 phút/lần; đo thời gian chạy mỗi giờ, gần hạn 90 phút/ngày thì báo.
   Bản 1.1.7 (22/12/2026) — RÀ 60 NGÀY, SỬA BÁO NHẦM / THIẾU TIN HUỶ (Cao duyệt 22/12):
                            - Nhanh.vn báo thay: trước khi báo xem lại trạng thái Nhanh.vn; đơn đã huỷ/xong thì bỏ khỏi
                              hàng chờ (3 lần báo thay trước đây đều là đơn khách đã huỷ: 261221FFSAMDHA, 261222HDMKXTP8,
                              261222J0UCD45T). Nhanh.vn không đọc được mà máy sàn đang canh shop đó thì chờ thêm (tới 30 phút).
                            - Theo dõi mọi đơn đã báo nhóm qua Nhanh.vn (72 giờ từ 1.2.3): khách huỷ mà chưa có tin huỷ -> nơi tổng
                              tự gửi "ĐÃ HUỶ …"; huỷ sau khi đã xử lý -> "ĐÃ HUỶ SAU KHI XỬ LÝ …" (cùng mẫu tin huỷ).
                              Chờ 3 phút để máy sàn báo trước, không báo trùng.
                            - Nhanh.vn ghi đơn đã đóng gói/đang giao/thành công -> đánh dấu đã xử lý (hết nhãn "quá giờ hạn" sai).
                            - Tin "im" (dich: 'im') từ máy sàn 1.1.7: đã xử lý / đã huỷ trước khi báo -> chỉ ghi, KHÔNG gửi nhóm.
                            - Ghi bảng đơn chờ khoá lâu hơn (trước có lần mất dấu "đã báo" của đơn Nhanh báo thay).
   Bản 1.1.6 (18/12/2026) — TẮT chế độ yên mặc định (Cao cần hệ thống báo liên tục): mất canh báo nhóm
                            tới 5 lần, máy Cao ngừng canh báo tới 5 lần, Nhanh.vn lỗi 30 phút cũng báo. Bật lại: IM_NHOM = 1.
   Bản 1.1.5 (18/12/2026) — tin báo cáo: dòng sau danh sách shop xuống dòng riêng (trước bị dính trên Lark)
   Bản 1.1.4 (18/12/2026) — BÁO CÁO THÁNG: 8:00 ngày 1 hàng tháng báo vào nhóm Lark riêng (Script Property BC_HOOK) · baoCaoNgay(30): tổng hợp 30 ngày gần nhất
                            số đơn hoả tốc tháng trước, tổng + huỷ, tổng 4 shop và từng shop; lưu đơn hoả tốc 40 ngày
                            (DHT); xem: link web app + ?xem=bc; gửi thử: chạy thuBaoCaoThang().
                            BẢNG ĐƠN ĐÃ BÁO: trang trạng thái hiện từng đơn hoả tốc hôm nay (máy nào thấy, giờ nào, trạng
                            thái màu), nút Lịch sử = 30 ngày (?xem=don). Đọc Nhanh.vn API 1 phút/lần (trước 3 phút).
                            Nhận đơn hoả tốc trên Nhanh.vn theo loại dịch vụ (Shopee 5, TikTok 17) và shop theo mã shop –
                            trước đó đường Nhanh.vn API dự phòng không nhận ra đơn hoả tốc nào.
   Bản 1.1.3 (18/12/2026) — BẢNG GỌN, GHI RÕ CHROME + TRANG:
                            - tên máy khác nhau chỉ ở chữ hoa/thường (vd "canh đơn SMH" và "canh đơn smh") gộp 1 dòng,
                              hiện tên báo gần nhất;
                            - script im lặng quá 3 giờ mà cùng Chrome vẫn có script khác báo trong 1 giờ (tức script đã
                              gỡ hoặc tab cũ đã đóng) -> ẩn ngay khỏi bảng; Chrome tắt hẳn thì vẫn giữ 24 giờ như cũ;
                            - nguồn im lặng quá 1 giờ (trước 2 giờ) mà cùng Chrome vẫn canh shop đó qua nguồn khác -> xoá;
                            - chi tiết mỗi nguồn ghi "Chrome <tên máy> · trang <tên trang>" (script 1.1.6 / Nhanh 1.0.5 gửi
                              tên trang đang chạy; bản cũ hiện "trang chưa rõ").
   Bản 1.1.2 (17/12/2026) — TRANG TỰ CẬP NHẬT + DỌN DỮ LIỆU CŨ:
                            - trang trạng thái tự làm mới số liệu 20 giây/lần (không tải lại cả trang, tab ẩn thì dừng,
                              giữ dòng máy đang mở chi tiết), có dòng "cập nhật lúc HH:mm:ss" giờ VN;
                            - script đã gỡ: script riêng 1 shop (Shopee/TikTok SMH, THHX) im lặng quá 3 giờ mà cùng máy
                              có bản gộp cùng sàn đang báo -> xoá; mọi script im lặng quá 24 giờ -> ẩn khỏi bảng (giữ khoá
                              nối, máy bật lại tự hiện, không phải ghép lại);
                            - nguồn im lặng quá 2 giờ mà cùng máy vẫn canh shop đó qua nguồn khác -> xoá; nguồn im lặng
                              quá 24 giờ -> xoá, TRỪ nguồn cuối cùng của shop (để vẫn thấy shop không ai canh) và nguồn
                              cuối của máy Main còn trong 36 giờ (để không mất cảnh báo máy Cao ngừng canh).
                            Mỗi lần xoá/ẩn ghi 1 dòng nhật ký (don_script, an_script, don_nguon).
   Bản 1.1.1 (17/12/2026) — TỔNG KIỂM TRA, sửa lỗi hàng chờ đơn Nhanh.vn:
                            - hàng chờ CHO_NHANH ghi lại có khoá + gộp với bản mới nhất (trước có thể mất đơn
                              máy gửi vào đúng lúc nơi tổng đang báo đơn khác);
                            - hàng chờ và danh sách đơn API đã đọc (NAPI_DA) giữ dưới 9 KB/ô của Script Properties
                              (quá 9 KB là ghi lỗi, ngày đông đơn sẽ không nhận thêm đơn dự phòng);
                            - đọc giờ tạo đơn API dạng chữ "yyyy-MM-dd HH:mm:ss" (trước đọc thành 0, bỏ lọc 3 giờ).
   Bản 1.1 (17/12/2026)   — MÃ DỰ PHÒNG CỐ ĐỊNH (phương án B của ghép máy mới): máy Main đặt mã qua menu Tampermonkey
                            "Đặt mã dự phòng"; nơi tổng chỉ cất bản băm (không lưu mã gốc, không có trên GitHub).
                            Máy mới gõ mã vào ô "Mã ghép" là vào, dùng nhiều lần; mỗi lần vào báo nhóm hệ thống.
                            Gõ sai 20 lần/giờ -> tạm khoá ghép bằng mã 1 giờ và báo nhóm hệ thống.
   Bản 1.0.9 (17/12/2026) — TRANG TRẠNG THÁI 1 MÁY 1 DÒNG: bấm dòng xem chi tiết từng shop; máy tắt lâu hiện xám,
                            không báo, giữ 30 ngày (trước là 36 giờ); dòng trùng của cùng máy (mã cũ) tự gộp.
                            Chỉ tô đỏ khi máy Cao ngừng trong giờ canh hoặc 1 shop không còn máy nào canh.
                            Cảnh báo vẫn chỉ tính máy có tín hiệu trong 36 giờ như cũ.
   Bản 1.0.8 (17/12/2026) — GHÉP MỘT NÚT: máy Main bấm menu Tampermonkey "Mở ghép máy mới (15 phút)";
                            trong 15 phút máy mới chỉ cần đặt tên là tự vào (tối đa 6 máy/lần mở), mỗi máy vào
                            được báo nhóm hệ thống. Mã ghép 6 số vẫn dùng được (phương án B).
   Bản 1.0.7 (17/12/2026) — Theo dõi bản TikTok gộp 2 shop (tiktok.user.js) trong bảng "Máy nào đã lên bản mới".
   Bản 1.0.6 (17/12/2026) — CHẠY KÉ: script Shopee gộp 2 shop (shopee.user.js) chạy được trên trang mượn
                            (TikTok, Duoke, Pancake…) khi tab Shopee đóng/treo; tín hiệu nguồn 'ke' tính là
                            đang canh (máy Cao không bị báo im lặng nếu bản chạy ké vẫn đọc được đơn).
   Bản 1.0.5 (17/12/2026) — Đọc đơn Nhanh.vn theo đúng tài liệu Open API v3 (developers.nhanh.group):
                            cấp quyền có mã xác minh (verifyCode), đổi mã gửi secretKey ở header;
                            mã đơn lấy từ channel.appOrderId, sàn theo saleChannel (41/42/48),
                            hoả tốc theo carrier.service + hãng Ahamove/Grab, lọc trạng thái theo mã số;
                            báo trước 14 ngày khi quyền đọc (hạn 1 năm) sắp hết.
   Bản 1.0.4 (17/12/2026) — MÁY IM LẶNG: chỉ máy của Cao (máy Main) mới nhắn nhóm Lark; máy khác im lặng
                            hay shop mất canh chỉ ghi nhật ký (Cao dặn: rà lại sau 1 tuần).
                            NƠI TỔNG TỰ ĐỌC ĐƠN NHANH.VN qua API chính thức (không cần máy, Chrome hay Tampermonkey):
                            3 phút 1 lần trong giờ canh, đơn hoả tốc mới đưa vào hàng chờ 10 phút như đơn dự phòng.
   Bản 1.0.3 (17/12/2026) — GHI NHẬT KÝ mọi việc (xem: link web app + ?xem=nk) và CHẾ ĐỘ YÊN:
                            tin hệ thống chỉ ghi nhật ký, không nhắn nhóm; mất canh chỉ nhắn lần đầu
                            (+ báo đã canh lại). Tin đơn hoả tốc / quá hạn vẫn báo như cũ.
                            Tắt chế độ yên: Script Property IM_NHOM = 0.
   Bản 1.0.2 (17/12/2026) — tạm TẮT gọi đổ chuông, mất canh chỉ nhắn nhóm Cao hệ thống
                            (bật lại: Script Property GOI_DIEN = 1)
   Bản 1.0.1 (17/12/2026) — thêm báo cáo máy nào đã lên bản mới, máy Cao luôn là Main

   Mọi máy canh đơn (Tampermonkey trên Shopee/TikTok, script Nhanh.vn) gửi tín
   hiệu về đây. Nơi tổng:
   1. Nhận tin báo đơn/hệ thống, CHỐNG TRÙNG (2 máy cùng thấy 1 đơn chỉ báo 1 lần)
      rồi bắn vào đúng nhóm Lark (webhook không tính lượt API của Lark).
   2. Nhận tín hiệu "còn sống" của từng máy. Trong giờ canh (7:30–21:00, từ 1.3.3), shop nào
      KHÔNG còn máy nào đọc được đơn quá 5 phút thì: nhắn nhóm Cao hệ thống
      (gọi đổ chuông qua app CAOA chỉ khi GOI_DIEN = 1), 5 phút 1 lần, tối đa 5 lần. Có máy canh
      lại thì báo "✅ đã canh lại".
   3. Đơn dự phòng từ Nhanh.vn: máy sàn của shop mất tín hiệu, hoặc quá 5 phút (TikTok 8) tính từ giờ đặt mà
      máy chưa nhắc mã đó thì báo thay (1.2: thẻ giống máy, chỉ ghi mã đơn); GẤP / QUÁ HẠN / huỷ / tin gộp đầu
      ngày dự phòng khi máy mất tín hiệu.
   4. Trang trạng thái (mở link web app): máy nào đang canh, bản nào, GitHub bản nào.
   5. Báo lên bản (1.3.3): GitHub có bản mới thì 1 tin gộp cho mọi máy (đủ máy gửi ngay, chậm nhất
      20 phút sau máy đầu tiên lên). Máy Main (máy Cao) luôn đứng đầu bảng; chỉ 1 tên máy được là Main
      (Script Property MAIN_TEN).
   6. CAO PC mất mạng / tắt máy quá 10 phút: 1 tin, có lại 1 tin (cả ngày lẫn đêm, 1.3.3).

   Không có mật khẩu hay link bí mật nào trong file này. Webhook Lark do chính
   máy canh đơn gửi lên lần đầu (máy đã có link trong Tampermonkey), lưu ở
   Script Properties của tài khoản Google này.

   Script Properties Cao tự dán (Project Settings → Script Properties):
   - LARK_APP_ID, LARK_APP_SECRET : app Lark CAOA (để gọi đổ chuông)
   - CAO_EMAIL hoặc CAO_OPEN_ID   : tài khoản Lark của Cao (người được gọi)
   - HC_URL (không bắt buộc)      : link Healthchecks riêng của nơi tổng
   - GOI_DIEN (không bắt buộc)    : 1 = gọi đổ chuông Cao khi mất canh; để trống = chỉ nhắn nhóm
   - IM_NHOM (không bắt buộc)     : 1 = bật chế độ yên (tin hệ thống chỉ ghi nhật ký); để trống hoặc 0 = báo nhóm (từ 1.1.6)
   - NHANH_APP_ID, NHANH_SECRET   : app trên open.nhanh.vn (Redirect URL = link web app này). Dán xong, mở trang
                                    trạng thái, bấm "Cấp quyền Nhanh.vn" rồi bấm Cho phép trên Nhanh.vn.
                                    Nơi tổng tự đổi mã và tự lưu NHANH_TOKEN / NHANH_BID (hạn 1 năm).
   ========================================================================== */

const CFG = {
  TZ: 'Asia/Ho_Chi_Minh',
  GIO_BD: 7 * 60 + 30, GIO_KT: 21 * 60,        // phút trong ngày (1.3.3: bắt đầu 7:30, trước 7:40)
  PHUT_TRUOC_KHI_GOI: 5,                       // mất canh bao lâu thì báo + gọi
  PHUT_GIUA_2_LAN: 5,
  SO_LAN_TOI_DA: 5,
  PHUT_GIU_NHANH: 10,                          // (1.1.x, không dùng từ 1.2: chờ tính từ giờ đặt, xem DP bên dưới)
  HOOK_RE: /^https:\/\/open\.larksuite\.com\/open-apis\/bot\/v2\/hook\/[A-Za-z0-9-]+$/,
  LARK: 'https://open.larksuite.com',
  SHOPS: [['shopee', 'SMH'], ['shopee', 'THHX'], ['tiktok', 'SMH'], ['tiktok', 'THHX']],
  GITHUB: 'https://raw.githubusercontent.com/phanbacao/tdg-script/main/canh-don/',
  FILES: ['shopee', 'tiktok', 'shopee-SMH', 'shopee-THHX', 'tiktok-SMH', 'tiktok-THHX', 'nhanh-hoatoc', 'giu-dang-nhap-san'],
  TEN_FILE: { 'shopee': 'Shopee (gộp 2 shop)', 'tiktok': 'TikTok (gộp 2 shop)', 'shopee-SMH': 'Shopee SMH', 'shopee-THHX': 'Shopee THHX', 'tiktok-SMH': 'TikTok SMH', 'tiktok-THHX': 'TikTok THHX', 'nhanh-hoatoc': 'Nhanh.vn dự phòng', 'giu-dang-nhap-san': 'Giữ đăng nhập sàn' },
  CHROME_CHINH: ['CAOPC canh đơn SMH', 'CAOPC canh đơn THHX'],   // 1.3.7: tên máy của Nhanh.vn / Giữ đăng nhập trên 2 Chrome canh đơn chính
  BAN_CHO_PHUT: 20,                            // 1.3.3: máy đầu tiên lên bản mới -> chậm nhất 20 phút sau gửi 1 tin gộp (đủ máy thì gửi ngay)
  BAN_HAN_GIO: 2,                              // 1.3.3 dự phòng: GitHub có bản mới 2 giờ mà chưa máy nào lên -> vẫn gửi 1 tin "0/N"
  BAN_SONG_GIO: 6,                             // 1.3.3: máy/shop tính vào "N máy" khi có tín hiệu trong 6 giờ
  CPC_PHUT: 10,                                // 1.3.3: CAO PC (mọi máy tên có "caopc") im quá 10 phút -> 1 tin mất mạng, có lại -> 1 tin
  CPC_IM_PHUT: 5,                              // 1.3.3: CAO PC im quá 5 phút -> không gửi tin "ngừng canh" riêng từng máy CAOPC (chờ tin mất mạng)
  CPC_LS: 60,                                  // 1.3.3: giữ lịch sử 60 lần mất mạng gần nhất
  GIO_LOI: [7 * 60, 21 * 60],                  // 1.3.3: lỗi cần người chỉ báo nhóm 7:00–21:00; ngoài giờ giữ lại, 7:00 còn lỗi thì gửi (gộp)
  NGAY_MAY_NGHI: 3,                            // máy không gửi tín hiệu quá 3 ngày = máy nghỉ, không tính
  NK_KHUC: 8,                                  // nhật ký: tối đa 8 khúc x 8 KB mỗi ngày (1.3: trước 5; ngày cũ đã nén nên còn chỗ)
  NK_KHUC_UU: 2,                               // 1.2: 2 khúc cuối mỗi ngày chỉ nhận dòng quan trọng (đơn, huỷ, đối soát, lỗi)
  NK_GIU_NGAY: 14,                             // giữ nhật ký 14 ngày gần nhất (1.2.8: ngày cũ đã nén nên giữ được lâu hơn; trước 8)
  NKZ_CHU: 8000,                               // 1.2.8: mỗi khúc nhật ký nén ≤ 8000 ký tự (Google cho 9 KB mỗi giá trị)
  NKZ_MOI_LUOT: 2,                             // 1.2.8: mỗi phút nén tối đa 2 ngày nhật ký
  GHEP_PHUT: 15,                               // máy Main mở ghép: máy mới tự vào trong 15 phút
  GHEP_TOI_DA: 6,                              // tối đa 6 máy vào mỗi lần mở ghép
  SAI_MA_TOI_DA: 20,                           // gõ mã ghép sai 20 lần/giờ -> tạm khoá ghép bằng mã 1 giờ
  PHIEN_BAN: '1.3.9',
  GIO_BO_SCRIPT_CU: 3,                         // script 1 shop im 3 giờ mà máy đã chạy bản gộp cùng sàn -> xoá
  GIO_AN_SCRIPT: 24,                           // script im 24 giờ -> ẩn khỏi bảng
  GIO_AN_SCRIPT_GO: 3,                         // 1.1.3: script im 3 giờ mà cùng Chrome còn script khác báo trong 1 giờ -> ẩn (đã gỡ / tab cũ)
  GIO_BO_NGUON_TRUNG: 1,                       // nguồn im 1 giờ (1.1.3, trước 2) mà cùng máy vẫn canh shop đó qua nguồn khác -> xoá
  GIO_BO_NGUON: 24,                            // nguồn im 24 giờ -> xoá (trừ nguồn cuối của shop)
  GIAY_LAM_MOI: 20,                            // trang trạng thái tự làm mới 20 giây/lần
  NGAY_GIU_MAY: 30,                            // giữ dòng máy im lặng 30 ngày rồi mới xoá
  GIO_TINH_CANH: 36,                           // cảnh báo chỉ tính máy có tín hiệu trong 36 giờ
  NHANH_API: 'https://pos.open.nhanh.vn/v3.0',
  NHANH_BID: '158688',                         // businessId của TDG trên Nhanh.vn
  NHANH_PHUT: 1,                               // 1.1.4: nơi tổng đọc đơn Nhanh.vn 1 phút 1 lần (trước 3); Nhanh cho 150 lượt/30 giây
  KHO_GAN_DAY: 380000,                         // 1.2: Script Properties quá 380 KB thì tự dọn (Google cho 500 KB)
  KHO_BAO: 450000,                             // 1.2: dọn xong vẫn quá 450 KB thì báo nhóm hệ thống (1 lần/ngày)
};

/* 1.2: THÔNG SỐ ĐƯỜNG DỰ PHÒNG — lấy đúng số của máy (shopee.user.js / tiktok.user.js 1.1.9):
   PHUT_GIU_TRUOC_KHI_BAO 1, SLA_PHUT 90 (8:00–18:00, ngoài khung hạn 9:30), CANH_BAO_TRUOC_PHUT 15,
   BO_GAP_KHI_HAN_CHU_NHAT, giờ canh 7:30–21:00 (1.3.3, trước 7:40), tin gộp đầu ngày tối đa 15 đơn (Shopee) / 30 đơn (TikTok). */
const DP = {
  PHUT_GIU: 1,                                 // máy treo đơn tới mốc + 1 phút rồi mới báo -> dự phòng cũng vậy
  PHUT_CHO_MAY: { shopee: 5, tiktok: 8 },      // máy còn tín hiệu: chờ máy báo bấy nhiêu phút tính từ mốc (TikTok đọc 4–6 phút/lần)
  PHUT_CHO_GTB: 15, PHUT_CHO_GTB_MAY_CHET: 1,   // 1.2.2: chờ máy báo giao thất bại trước (máy tra đơn đang giao ~5 phút/lần)
  PHUT_CHO_HUY: { shopee: 5, tiktok: 12 },     // chờ máy báo huỷ trước (E9: TikTok đọc 5 phút/lần, tra lại tối đa 3 vòng)
  PHUT_CHO_HUY_MAY_CHET: 1,                    // máy của shop mất tín hiệu: chờ 1 phút
  SLA_PHUT: 90, GIO_SLA_BD: 8, GIO_SLA_KT: 18, GIO_HAN_DEM: 9, PHUT_HAN_DEM: 30,
  CANH_BAO_TRUOC_PHUT: 15,
  BO_GAP_CHU_NHAT: true,
  GOP_TOI_DA: { shopee: 15, tiktok: 30 },
  PHUT_THANH_TOAN_TRE: 15,                     // như TikTok gioThanhToan: đơn hiện ra trễ > 15 phút sau giờ đặt -> mốc = lúc hiện ra
  HANG: '(chưa đọc mặt hàng · dự phòng chỉ báo mã đơn)',   // chữ thay tên hàng trong tin chữ (có "chưa đọc" để bảng đơn nhận tên thật khi máy báo)
};
// 1.2: Nhanh.vn trạng thái dùng để GỬI TIN HUỶ: khách huỷ, hệ thống huỷ, hết hàng. KHÔNG có 58 (hãng vận chuyển huỷ = tài xế
// huỷ / sàn tìm tài xế khác, đơn vẫn giao; máy cũng không coi là huỷ). BC.HUY (báo cáo tháng) vẫn đếm 58.
const NH_HUY_BAO = [63, 64, 68];
const NH_DA_GIAO = [59, 60, 61, 71, 72, 74];
// 1.2.2: giao thất bại / hoàn hàng -> tin GIAO THẤT BẠI (đối chiếu 90 ngày: 5 đơn giao thất bại đều 72 "Đã hoàn";
// 1 đơn 72 sau 60 = khách trả sau khi nhận -> không báo).
const NH_THAT_BAI = [61, 71, 72, 74];
const GTB_TU = Date.parse('2026-12-25T00:00:00+07:00');   // chỉ đơn đặt từ ngày này (không báo bù đơn cũ)               // đã giao đi / thành công / thất bại / hoàn: huỷ sau đó = luật 4, không báo

const P = function () { return PropertiesService.getScriptProperties(); };
function docJ(k, mac) { try { const v = P().getProperty(k); return v ? JSON.parse(v) : (mac === undefined ? null : mac); } catch (e) { return mac === undefined ? null : mac; } }
function ghiJ(k, v) { P().setProperty(k, JSON.stringify(v)); }
function sha(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('');
}
function tenShop(san, shop) { return shop + ' ' + (san === 'shopee' ? '🟠' : '⚫'); }
function phutTrongNgay(t) {
  const s = Utilities.formatDate(new Date(t), CFG.TZ, 'H:m').split(':');
  return Number(s[0]) * 60 + Number(s[1]);
}
function trongGio(t) { const m = phutTrongNgay(t); return m >= CFG.GIO_BD && m < CFG.GIO_KT; }
function dauCaHomNay(t) {   // mốc đầu ca hôm nay (ms) – 1.3.3: 7:30 (trước 7:40)
  return t - (phutTrongNgay(t) - CFG.GIO_BD) * 60000 - (new Date(t).getSeconds() * 1000);
}
function gioPhut(t) { return Utilities.formatDate(new Date(t || Date.now()), CFG.TZ, 'HH:mm'); }
function traJson(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------------------------- nhận từ các máy ---------------------------- */
function doPost(e) {
  let r;
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    r = xuLy(d);
  } catch (err) { r = { ok: false, loi: 'ngoai_le: ' + err }; }
  r.kt = Number(P().getProperty('LAN_KT') || 0);   // lần kiểm gần nhất của nơi tổng (máy dùng để biết nơi tổng còn chạy)
  r.hub = CFG.PHIEN_BAN;
  r.cai = { qh: baoQuaHanNhom_() ? 1 : 0, gap: baoGapNhom_() ? 1 : 0, nghi: nghiChoMay_() };   // 1.3.2: + ngày nghỉ        // 1.3.1: máy 1.2.7 đọc công tắc tin ĐÃ QUÁ HẠN từ mọi trả lời
  return traJson(r);
}

function xuLy(d) {
  if (d.loai === 'dang_ky') return dangKy(d);
  const may = docJ('MAY|' + String(d.token || ''));
  if (!may) return { ok: false, loi: 'can_dang_ky' };
  may.token = String(d.token);
  cpcGhiTinHieu_(may.ten);                                       // 1.3.3: máy CAO PC còn gửi được = CAO PC còn mạng
  dem(String(d.loai || '?') + '|' + may.ten);
  ghiBan(may, d);
  if (d.loai === 'ban') return { ok: true, main: laMain(may) };
  if (d.loai === 'bao_cao_ban') return { ok: true, bang: bangBan(Date.now()) };
  if (d.loai === 'song') return song(may, d);
  if (d.loai === 'tin') return guiTin(may, d);
  if (d.loai === 'nhip') return nhip(may, d);                    // 1.1.8: tín hiệu sống chung cho mọi script
  if (d.loai === 'don_du_phong') return donDuPhong(may, d);
  if (d.loai === 'kho_nap') return khoNap_(may, d);               // 1.3.6: kho tên hàng (script Nhanh.vn 1.2 dựng mỗi ngày)
  if (d.loai === 'ma_ghep') return taoMaGhep(may);
  if (d.loai === 'mo_ghep') return moGhep(may, d);
  if (d.loai === 'dat_ma_du_phong') return datMaDuPhong(may, d);
  if (d.loai === 'otp') return layOtp(may, d);
  return { ok: false, loi: 'loai_la' };
}

// Đăng ký máy: máy có link webhook (khoá = sha256 webhook nhóm hệ thống) hoặc có mã ghép.
function dangKy(d) {
  const ten = String(d.ten || '').slice(0, 40).trim() || 'máy chưa đặt tên';
  const r = dangKy_(d, ten);
  if (r.ok) cpcGhiTinHieu_(ten);                                  // 1.3.3
  const nd = r.ok ? (r.moi ? 'máy mới vào' : 'đăng ký lại') + (r.main ? ' · Main' : '') : 'bị từ chối: ' + r.loi;
  // 1.2 (E10): 24/12 có 434 dòng dang_ky/ngày (máy chưa nối thử lại 90 giây/lần) làm đầy nhật ký từ ~10:10.
  // Cùng máy + cùng script + cùng kết quả chỉ ghi 1 dòng mỗi giờ; các lần sau chỉ đếm (dòng 'dem' đầu giờ sau).
  // Máy mới vào luôn ghi. Phương án B: Cache lỗi thì ghi như cũ.
  let lap = false;
  if (!r.moi) {
    try {
      const c = CacheService.getScriptCache(), k = 'NKDK|' + sha(tenK(ten) + '|' + (d.file || '') + '|' + nd).slice(0, 32);
      if (c.get(k)) lap = true; else c.put(k, '1', 3600);
    } catch (e) { lap = false; }
  }
  if (lap) dem('dang_ky_lap|' + ten); else nk('dang_ky', ten, d.file || '', nd);
  delete r.moi;
  return r;
}
function dangKy_(d, ten) {
  let moi = false;
  // 1.2.8: máy chưa nối (không khoá webhook, không mã ghép, không token còn hiệu lực) xin ghép khi cửa ghép đóng
  // -> từ chối ngay, KHÔNG giữ khoá script (trước mỗi lần xin đều chờ khoá, làm chậm máy đang báo đơn). Kết quả như cũ.
  if (!d.k && !d.ma) {
    const tk0 = String(d.token || '');
    if (!(tk0 && P().getProperty('MAY|' + tk0))) {
      const mo0 = docJ('GHEP_MO');
      if (!(mo0 && Date.now() < mo0.het && (mo0.vao || []).length < CFG.GHEP_TOI_DA)) return { ok: false, loi: 'can_ma_ghep', cho: 600 };
    }
  }
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    let token = String(d.token || '');
    let may = token ? docJ('MAY|' + token) : null;
    if (!may) {
      const hooks = docJ('HOOKS');
      const h = d.hooks || {};
      let duoc = false, khoa = false, quaMaDp = false;
      if (!hooks || !hooks.he_thong) {
        // lần đầu: nhận webhook từ máy có sẵn link (khoá phải khớp link)
        if (CFG.HOOK_RE.test(h.he_thong || '') && sha(h.he_thong) === d.k && CFG.HOOK_RE.test(h.don || '')) {
          ghiJ('HOOKS', { don: h.don, he_thong: h.he_thong, qua_han: CFG.HOOK_RE.test(h.qua_han || '') ? h.qua_han : '' });
          duoc = true;
        }
      } else if (d.k && d.k === sha(hooks.he_thong)) {
        duoc = true;
        if (!hooks.qua_han && CFG.HOOK_RE.test(h.qua_han || '')) { hooks.qua_han = h.qua_han; ghiJ('HOOKS', hooks); }
      } else if (d.ma) {
        const maSo = String(d.ma).replace(/\D/g, '');
        khoa = dangKhoaMa_();
        if (!khoa) {
          const g = docJ('GHEP');
          if (g && g.ma === maSo && Date.now() < g.het) { duoc = true; P().deleteProperty('GHEP'); }
          else if (khopMaDuPhong_(maSo)) {
            // Phương án B (1.1): mã dự phòng cố định do máy Main đặt, dùng nhiều lần.
            duoc = true; quaMaDp = true;
            tinNhom('he_thong', 'blue', '🔗 Máy mới đã ghép: ' + ten + ' (mã dự phòng)', 'Script ' + (CFG.TEN_FILE[d.file] || d.file || '?') + ' vào nơi tổng lúc ' + gioPhut(Date.now()) + ' bằng mã dự phòng. Không phải máy của mình thì trên máy Cao bấm Tampermonkey → "Đặt mã dự phòng" để đổi mã, rồi báo Cao.', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now()), true);
          }
        }
      }
      if (!duoc) {
        // Phương án chính (1.0.8): máy Main vừa mở ghép 15 phút -> máy mới tự vào, không cần mã.
        const mo = docJ('GHEP_MO');
        if (mo && Date.now() < mo.het && (mo.vao || []).length < CFG.GHEP_TOI_DA) {
          duoc = true;
          mo.vao = (mo.vao || []).concat([ten + ' (' + (d.file || '?') + ')']);
          ghiJ('GHEP_MO', mo);
          tinNhom('he_thong', 'blue', '🔗 Máy mới đã ghép: ' + ten, 'Script ' + (CFG.TEN_FILE[d.file] || d.file || '?') + ' vào nơi tổng lúc ' + gioPhut(Date.now()) + ' (cửa ghép do "' + mo.boi + '" mở tới ' + gioPhut(mo.het) + '). Không phải máy của mình thì vào trang nơi tổng bấm "đóng ghép" và báo Cao.', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now()), true);
        }
      }
      if (!duoc) {
        if (khoa) return { ok: false, loi: 'tam_khoa' };
        if (d.ma) { ghiSaiMa_(ten); return { ok: false, loi: 'ma_ghep_sai' }; }
        return { ok: false, loi: 'can_ma_ghep', cho: 600 };
      }
      if (quaMaDp) nk('ghep', ten, d.file || '', 'vào bằng mã dự phòng');
      token = Utilities.getUuid().replace(/-/g, '');
      may = { tao: Date.now() }; moi = true;
    }
    // 1.3.5 (thử thật 29/12 18:34: Chrome 01 tải lại tab, ĐĂNG KÝ LẠI với bản mới rồi gửi tin 🧪 -> may.ban đã là bản mới nên tin 🧪
    // lọt vào nhóm): đăng ký lại mà bản khác bản đang nhớ = vừa lên bản -> ghi len_ban + LENBAN như ghiBan.
    if (!moi && may.ban && d.ban && String(d.ban).slice(0, 12) !== may.ban) {
      nk('len_ban', ten, may.file || d.file || '', may.ban + ' → ' + String(d.ban).slice(0, 12) + ' (đăng ký lại)');
      try { CacheService.getScriptCache().put('LENBAN|' + tenK(ten), String(d.ban).slice(0, 12), 1800); } catch (e) {}
    }
    may.ten = ten; may.ban = String(d.ban || ''); may.file = String(d.file || '').slice(0, 30); may.t = Date.now();
    delete may.an;                                  // 1.1.2: script đã ẩn (im 24 giờ) báo lại thì hiện lại
    // Máy Main = máy Cao. Tên máy đầu tiên tick "hiện bảng đầy đủ" thành Main và giữ mãi;
    // máy khác tick thì không được (và báo nhóm hệ thống 1 lần). Đổi Main: sửa MAIN_TEN trong Script Properties.
    let mainTen = P().getProperty('MAIN_TEN');
    if (d.cao && !mainTen) { mainTen = ten; P().setProperty('MAIN_TEN', ten); }
    may.cao = !!d.cao && ten === mainTen;
    ghiJ('MAY|' + token, may);
    if (d.cao && !may.cao) {
      const c = CacheService.getScriptCache();
      if (!c.get('GIA_MAIN|' + ten)) { c.put('GIA_MAIN|' + ten, '1', 21600); tinNhom('he_thong', 'orange', '⚠ Máy "' + ten + '" muốn làm máy Main', 'Máy Main là "' + mainTen + '". Máy này vẫn chạy như máy phụ (chấm nhỏ).', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now())); }
    }
    return { ok: true, token: token, main: may.cao, main_ten: mainTen, moi: moi };
  } finally { lock.releaseLock(); }
}

function tenK(t) { return String(t || '').trim().toLowerCase(); }   // 1.1.3: khoá tên máy không phân biệt hoa/thường
function laMain(may) { return !!may.cao && may.ten === P().getProperty('MAIN_TEN'); }
// 1.3.7: máy canh đơn không phải Main -> tin hệ thống chỉ ghi nơi tổng. So cả tên (không phân biệt hoa/thường, KHÔNG so chữ chứa
// nhau: "CAOPC main", "Chrome 01 CAOPC" là máy khác "CAOPC"). Chưa đặt Main -> báo nhóm như cũ (phương án an toàn).
// Script ngoài canh đơn (Lazada, TDG-duoke, TDG-pancake…: file không có trong CFG.TEN_FILE) -> không đổi.
// 2 Chrome canh đơn chính (Chrome SMH, Chrome THHX — bản trang nhẹ) còn chạy Nhanh.vn dự phòng / Giữ đăng nhập sàn dưới tên
// riêng (anh Cao 1/1 xác nhận "chỉ 2 máy canh đơn ở CAOPC mới báo (là 2 chrome mà bạn viết bản nhẹ đỡ tốn ram)"): các tên này
// cũng báo nhóm. Đổi danh sách: Script Property CHROME_CHINH (các tên cách nhau dấu phẩy), không có thì dùng CFG.CHROME_CHINH.
function tenChromeChinh_() {
  const v = P().getProperty('CHROME_CHINH');
  return (v ? String(v).split(',') : CFG.CHROME_CHINH).map(tenK).filter(Boolean);
}
function chiGhiNoiTong_(may) {
  const main = P().getProperty('MAIN_TEN');
  if (!main || !may || tenK(may.ten) === tenK(main)) return false;
  if (tenChromeChinh_().indexOf(tenK(may.ten)) >= 0) return false;
  return Object.prototype.hasOwnProperty.call(CFG.TEN_FILE, String(may.file || ''));
}
// Ghi bản đang chạy + lần cuối thấy máy (chỉ ghi khi đổi bản hoặc đã quá 20 phút, để đỡ tốn lượt ghi)
function ghiBan(may, d) {
  const ban = String(d.ban || '').slice(0, 12), now = Date.now();
  if (d.file && !may.file) may.file = String(d.file).slice(0, 30);
  if ((ban && ban !== may.ban) || now - (may.t || 0) > 20 * 60000 || may.an) {
    if (ban && may.ban && ban !== may.ban) {
      nk('len_ban', may.ten, may.file || '', may.ban + ' → ' + ban);
      try { CacheService.getScriptCache().put('LENBAN|' + tenK(may.ten), ban, 1800); } catch (e) {}   // 1.2.6: tin 🧪 ngay sau khi lên bản chỉ ghi nhật ký
    }
    if (may.an) { nk('hien_script', may.ten, CFG.TEN_FILE[may.file] || may.file || '', 'script báo lại sau khi ẩn, hiện lại trên bảng'); delete may.an; }
    if (ban) may.ban = ban;
    may.t = now;
    const tk = may.token; delete may.token;
    ghiJ('MAY|' + tk, may);
    may.token = tk;
  }
}
function soBan(a, b) {   // so 2 bản: -1 a cũ hơn, 0 bằng, 1 a mới hơn
  const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const u = x[i] || 0, v = y[i] || 0; if (u !== v) return u < v ? -1 : 1; }
  return 0;
}
// Bảng bản: mỗi tên máy × mỗi script → bản đang chạy (lấy lần thấy mới nhất nếu máy từng đăng ký lại)
function bangBan(now, tatCa, gh) {
  tatCa = tatCa || P().getProperties();
  gh = gh || banGithub();
  const mainTen = tatCa.MAIN_TEN || '';
  const may = {}, tenMoi = {};
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('MAY|') !== 0) return;
    let m; try { m = JSON.parse(tatCa[k]); } catch (e) { return; }
    if (!m || m.an) return;                                   // 1.1.2: script im 24 giờ đã ẩn
    const f = m.file === 'giu-dang-nhap' ? 'giu-dang-nhap-san' : m.file;
    if (!f || !m.ten) return;
    const q = tenK(m.ten);
    may[q] = may[q] || { ten: m.ten, main: q === tenK(mainTen), file: {} };
    if (!tenMoi[q] || (m.t || 0) > tenMoi[q]) { tenMoi[q] = m.t || 0; may[q].ten = m.ten; }   // hiện tên báo gần nhất
    const cu = may[q].file[f];
    if (!cu || (m.t || 0) > cu.t) may[q].file[f] = { ban: m.ban || '', t: m.t || 0 };
  });
  const ds = Object.keys(may).map(function (t) {
    const m = may[t];
    m.cuoi = Math.max.apply(null, Object.keys(m.file).map(function (f) { return m.file[f].t; }).concat([0]));
    m.nghi = now - m.cuoi > CFG.NGAY_MAY_NGHI * 86400000;
    Object.keys(m.file).forEach(function (f) { const x = m.file[f]; x.gh = gh[f] || ''; x.moi = !x.gh || !x.ban || soBan(x.ban, x.gh) >= 0; });
    m.du = Object.keys(m.file).every(function (f) { return m.file[f].moi; });
    return m;
  }).sort(function (a, b) { return (b.main - a.main) || (a.nghi - b.nghi) || a.ten.localeCompare(b.ten); });
  return { gh: gh, may: ds, main: mainTen };
}
/* 1.3.3 (mục 17): BÁO LÊN BẢN GỘP 1 TIN CHO MỌI MÁY (thay "Báo cáo lên bản mới" sau 2 giờ / 8 giờ của 1.0.1).
   - GitHub có bản mới (đọc 10 phút/lần; máy nào báo bản mới hơn bản GitHub nơi tổng đã biết thì đọc lại GitHub ngay, mỗi bản
     tối đa 1 lần/giờ) -> mở 1 "đợt" (BAN_DOT). Các script canh đơn (shopee, tiktok, bản 1 shop) chung 1 đợt; bản mới của file
     khác cùng nhóm tới khi đợt chưa gửi thì nhập vào đợt đó.
   - "Máy" của script canh đơn = mỗi shop trên mỗi máy (S|…, có tín hiệu trong 6 giờ), ghi "SMH🟠"; trùng shop trên 2 máy thì kèm
     tên máy. Script khác (Nhanh.vn dự phòng, Giữ đăng nhập sàn) mỗi file 1 đợt, "máy" = tên máy (MAY|, có tín hiệu trong 24 giờ).
   - Đủ mọi máy đã lên -> gửi ngay "✅4/4 máy đã lên bản 1.3" / "SMH🟠 SMH⚫ THHX🟠 THHX⚫ · 14:29".
     Chưa đủ -> chậm nhất 20 phút sau khi máy ĐẦU TIÊN lên: "⚠️3/4 máy đã lên bản 1.3" / "Chưa lên: THHX⚫ · 14:47".
     Dự phòng: 2 giờ chưa máy nào lên -> "⚠️0/4 …". Mỗi đợt đúng 1 tin (đánh dấu gửi trước, ghi Script Property).
   - Gửi cả ngày lẫn đêm (bản mới chỉ có khi có người đẩy lên). Tin máy tự gửi "✅ đã tự cập nhật lên bản X" vẫn chỉ ghi nhật ký. */
function nhomBan_(f) { return /^(shopee|tiktok)/.test(f) ? 'canh' : f; }
function themDot_(dot, f, ban, now) {
  const nh = nhomBan_(f);
  if (!dot[nh] || dot[nh].gui) dot[nh] = { f: {}, luc: now, dau: 0 };
  dot[nh].f[f] = ban;
  nk('ban_moi', 'nơi tổng', CFG.TEN_FILE[f] || f, 'GitHub có bản ' + ban + ' · mở đợt báo lên bản (' + nh + ')');
}
// Danh sách "máy" của 1 đợt: [{ k, nhan, ten, ban, len }]
function donViBan_(nh, d, tatCa, now) {
  const may = {};
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('MAY|') !== 0) return;
    try { const m = JSON.parse(tatCa[k]); if (m && m.ten) may[k.slice(4)] = m; } catch (e) {}
  });
  const o = {};
  if (nh === 'canh') {
    Object.keys(tatCa).forEach(function (k) {
      const a = k.split('|');                                          // S|san|shop|nguon|token
      if (a[0] !== 'S' || (a[3] !== 'san' && a[3] !== 'ke')) return;
      const m = may[a[4]]; if (!m || !d.f[m.file]) return;
      let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
      if (!v || now - (v.t || 0) > CFG.BAN_SONG_GIO * 3600000) return;
      const ban = String(v.ban || m.ban || ''), key = tenK(v.ten || m.ten) + '|' + a[1] + '|' + a[2];
      const cu = o[key];
      if (cu && soBan(cu.ban || '0', ban || '0') >= 0) return;
      o[key] = { k: key, san: a[1], shop: a[2], ten: v.ten || m.ten, ban: ban, len: !!ban && soBan(ban, d.f[m.file]) >= 0 };
    });
    const ds = Object.keys(o).map(function (k) { return o[k]; });
    const dem = {}; ds.forEach(function (x) { const n = shopMoi_(x.san, x.shop); dem[n] = (dem[n] || 0) + 1; });
    const thu = function (x) { return ['SMH|shopee', 'SMH|tiktok', 'THHX|shopee', 'THHX|tiktok'].indexOf(x.shop + '|' + x.san); };   // như mẫu: SMH🟠 SMH⚫ THHX🟠 THHX⚫
    ds.forEach(function (x) { const n = shopMoi_(x.san, x.shop); x.nhan = n + (dem[n] > 1 ? ' (' + x.ten + ')' : ''); });
    return ds.sort(function (a, b) { return (thu(a) - thu(b)) || a.ten.localeCompare(b.ten); });
  }
  Object.keys(may).forEach(function (tk) {
    const m = may[tk], f = m.file === 'giu-dang-nhap' ? 'giu-dang-nhap-san' : m.file;
    if (m.an || f !== nh || !d.f[f] || now - (m.t || 0) > 24 * 3600000) return;
    const key = tenK(m.ten), cu = o[key], ban = String(m.ban || '');
    if (cu && soBan(cu.ban || '0', ban || '0') >= 0) return;
    o[key] = { k: key, ten: m.ten, nhan: m.ten, ban: ban, len: !!ban && soBan(ban, d.f[f]) >= 0 };
  });
  return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return a.ten.localeCompare(b.ten); });
}
function kiemBanMoi(now, tatCa) {
  tatCa = tatCa || P().getProperties();
  const c = CacheService.getScriptCache(), ghi = docJ('GH_MOI', {}), dot = docJ('BAN_DOT', {});
  let doiGhi = false, doiDot = false;
  // Chuyển bản 1.3.2 -> 1.3.3: mục GH_MOI đang chờ báo cáo kiểu cũ (bao 0/1) mà GitHub đổi trong 3 giờ -> nhập vào đợt mới; cũ hơn thì bỏ.
  Object.keys(ghi).forEach(function (f) {
    const g = ghi[f]; if (!g || g.bao === 9) return;
    if (now - (g.luc || 0) < 3 * 3600000 && g.ban) { themDot_(dot, f, g.ban, g.luc || now); doiDot = true; }
    g.bao = 9; doiGhi = true;
  });
  // 1) Đọc GitHub: 10 phút/lần (bản lưu Cache 30 phút) hoặc ngay khi có máy báo bản mới hơn bản GitHub đã biết (máy tự cập nhật trước).
  let docLai = '';
  Object.keys(tatCa).forEach(function (k) {
    if (docLai || k.indexOf('MAY|') !== 0) return;
    let m; try { m = JSON.parse(tatCa[k]); } catch (e) { return; }
    const f = m && (m.file === 'giu-dang-nhap' ? 'giu-dang-nhap-san' : m.file);
    if (f && ghi[f] && m.ban && ghi[f].ban && soBan(m.ban, ghi[f].ban) > 0 && now - (m.t || 0) < 3600000 && !c.get('GHV|' + f + '|' + m.ban)) { c.put('GHV|' + f + '|' + m.ban, '1', 3600); docLai = f + ' ' + m.ban; }
  });
  let gh = null;
  if (docLai) { try { c.remove('GH'); } catch (e) {} gh = banGithub(); nk('ban_moi', 'nơi tổng', '', 'máy báo bản ' + docLai + ' mới hơn bản GitHub đã biết: đọc lại GitHub'); }
  else if (phutTrongNgay(now) % 10 === 0) gh = banGithub();
  if (gh) Object.keys(gh).forEach(function (f) {
    if (!gh[f]) return;
    if (!ghi[f]) { ghi[f] = { ban: gh[f], luc: now, bao: 9 }; doiGhi = true; return; }   // lần đầu: chỉ ghi nhận, không báo
    if (ghi[f].ban !== gh[f]) { ghi[f] = { ban: gh[f], luc: now, bao: 9 }; doiGhi = true; themDot_(dot, f, gh[f], now); doiDot = true; }
  });
  if (doiGhi) ghiJ('GH_MOI', ghi);
  // 2) Xét từng đợt chưa gửi (mỗi lượt kiểm). Đợt đã gửi giữ 3 ngày để xem lại rồi xoá.
  const gui = [];
  Object.keys(dot).forEach(function (nh) {
    const d = dot[nh];
    if (d.gui) { if (now - d.gui > 3 * 86400000) { delete dot[nh]; doiDot = true; } return; }
    const ds = donViBan_(nh, d, tatCa, now), len = ds.filter(function (x) { return x.len; }), chua = ds.filter(function (x) { return !x.len; });
    if (!d.dau && len.length) { d.dau = now; doiDot = true; }
    let loai = '';
    if (ds.length && !chua.length) loai = 'du';
    else if (d.dau && now - d.dau >= CFG.BAN_CHO_PHUT * 60000) loai = 'thieu';
    else if (!d.dau && now - d.luc >= CFG.BAN_HAN_GIO * 3600000) loai = ds.length ? 'thieu' : 'bo';
    if (!loai) return;
    d.gui = now; doiDot = true;                                         // đánh dấu TRƯỚC khi gửi: mỗi đợt đúng 1 tin
    if (loai === 'bo') { nk('ban_moi', 'nơi tổng', nh, 'không máy nào chạy script này trong ' + CFG.BAN_HAN_GIO + ' giờ: không báo'); return; }
    const bans = Object.keys(d.f).map(function (f) { return d.f[f]; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    const ten = nh === 'canh' ? 'bản ' + bans.join('/') : (CFG.TEN_FILE[nh] || nh) + ' ' + bans.join('/');
    const tieuDe = (loai === 'du' ? '✅' : '⚠️') + len.length + '/' + ds.length + ' máy đã lên ' + ten;
    const noi = nh === 'canh' ? ' ' : ', ';
    const lon = (loai === 'du' ? len.map(function (x) { return x.nhan; }).join(noi) : 'Chưa lên: ' + chua.map(function (x) { return x.nhan; }).join(noi)) + ' · ' + gioPhut(now);
    gui.push([loai === 'du' ? 'green' : 'orange', tieuDe, lon, nh, chua.map(function (x) { return x.nhan + ' đang ' + (x.ban || '?'); }).join('; ')]);
  });
  if (doiDot) ghiJ('BAN_DOT', dot);
  gui.forEach(function (g) {
    nk('ban_moi_bao', 'nơi tổng', g[3], g[1] + ' · ' + g[2] + (g[4] ? ' · ' + g[4] : ''));
    guiTheHT_('he_thong', g[0], g[1], boMd_(g[2]), '', false);
  });
}
// Mở cửa ghép 15 phút (chỉ máy Main). Gọi lại khi đang mở thì gia hạn thêm 15 phút tính từ lúc gọi.
function moGhep(may, d) {
  if (!laMain(may)) return { ok: false, loi: 'chi_may_cao' };
  if (d && d.dong) { P().deleteProperty('GHEP_MO'); nk('ghep', may.ten, '', 'đóng cửa ghép'); return { ok: true, dong: true }; }
  const cu = docJ('GHEP_MO'), now = Date.now();
  const mo = { het: now + CFG.GHEP_PHUT * 60000, boi: may.ten, vao: (cu && now < cu.het) ? (cu.vao || []) : [] };
  ghiJ('GHEP_MO', mo);
  nk('ghep', may.ten, '', 'mở cửa ghép tới ' + gioPhut(mo.het));
  return { ok: true, het: mo.het, het_phut: CFG.GHEP_PHUT };
}
// Mã dự phòng cố định (1.1): chỉ máy Main đặt/đổi. Cất bản băm có muối, không cất mã gốc.
function datMaDuPhong(may, d) {
  if (!laMain(may)) return { ok: false, loi: 'chi_may_cao' };
  const ma = String(d.ma || '').replace(/\D/g, '');
  if (ma.length < 6 || ma.length > 12) return { ok: false, loi: 'ma_6_12_so' };
  const muoi = Utilities.getUuid();
  ghiJ('MA_DU_PHONG', { h: sha(muoi + ma), s: muoi, t: Date.now(), boi: may.ten });
  const c = CacheService.getScriptCache(); c.remove('SAI_MA'); c.remove('KHOA_MA');
  nk('ghep', may.ten, '', 'đặt mã dự phòng mới');
  tinNhom('he_thong', 'blue', '🔑 Đã đặt mã dự phòng ghép máy mới', 'Máy "' + may.ten + '" vừa đặt mã dự phòng lúc ' + gioPhut(Date.now()) + '. Mã cũ (nếu có) hết dùng được. Máy mới: cài script, đặt tên, gõ mã vào ô "Mã ghép", bấm Lưu.', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now()), true);
  return { ok: true };
}
function khopMaDuPhong_(maSo) {
  if (!maSo || maSo.length < 6) return false;
  const m = docJ('MA_DU_PHONG');
  return !!(m && m.h && sha(m.s + maSo) === m.h);
}
function dangKhoaMa_() { return !!CacheService.getScriptCache().get('KHOA_MA'); }
// Đếm mã sai trong 1 giờ; tới 20 lần thì khoá ghép bằng mã 1 giờ và báo nhóm hệ thống 1 lần.
function ghiSaiMa_(ten) {
  const c = CacheService.getScriptCache();
  const n = Number(c.get('SAI_MA') || 0) + 1;
  c.put('SAI_MA', String(n), 3600);
  nk('ghep', ten, '', 'gõ mã ghép sai (lần ' + n + ' trong giờ)');
  if (n >= CFG.SAI_MA_TOI_DA) {
    c.put('KHOA_MA', String(Date.now() + 3600000), 3600);
    tinNhom('he_thong', 'orange', '⚠ Tạm khoá ghép bằng mã', 'Có ' + n + ' lần gõ mã ghép sai trong 1 giờ (lần cuối từ máy tên "' + ten + '"). Ghép bằng mã tạm khoá 1 giờ; cửa ghép 15 phút vẫn dùng được. Nếu không phải người nhà thử, trên máy Cao bấm Tampermonkey → "Đặt mã dự phòng" để đổi mã.', '[Hệ thống] nơi tổng · ' + gioPhut(Date.now()), true);
  }
}
function taoMaGhep(may) {
  if (!may.cao) return { ok: false, loi: 'chi_may_cao' };
  const ma = String(Math.floor(100000 + Math.random() * 900000));
  ghiJ('GHEP', { ma: ma, het: Date.now() + 30 * 60000 });
  return { ok: true, ma: ma, het_phut: 30 };
}

// Tín hiệu còn sống: tt = 'ok' (vừa đọc được đơn) | 'dang_xuat' | 'loi' | 'ngoai_gio'
function song(may, d) {
  const san = String(d.san), shop = String(d.shop), nguon = d.nguon === 'nhanh' ? 'nhanh' : d.nguon === 'ke' ? 'ke' : 'san';
  if (['shopee', 'tiktok'].indexOf(san) < 0 || ['SMH', 'THHX'].indexOf(shop) < 0) return { ok: false, loi: 'shop_la' };
  const k = ['S', san, shop, nguon, may.token].join('|');
  const cu = docJ(k, {}), now = Date.now(), tt = String(d.tt || 'ok');
  const v = {
    t: now, tt: tt, ten: may.ten, ban: String(d.ban || ''), ck: Math.max(30, Math.min(900, Number(d.ck) || 60)),
    ok: tt === 'ok' ? now : (cu.ok || 0),
    dx: CAN_NGUOI.indexOf(tt) >= 0 ? (CAN_NGUOI.indexOf(cu.tt) >= 0 && cu.dx ? cu.dx : now) : 0,
    ct: String(d.ct || '').slice(0, 80),
    tr: String(d.trang || '').replace(/^www\./, '').slice(0, 40),   // 1.1.3: trang đang chạy (script 1.1.6 / Nhanh 1.0.5)
  };
  ghiJ(k, v);
  const noi = san + ' ' + shop + (nguon === 'nhanh' ? ' (Nhanh.vn)' : nguon === 'ke' ? ' (chạy ké)' : '');
  if (!cu.t) nk('may_canh_moi', may.ten, noi, 'bắt đầu gửi tín hiệu · ' + tt);
  else if (now - cu.t > cuaSo(cu.ck)) nk('may_ve_lai', may.ten, noi, 'im ' + Math.round((now - cu.t) / 60000) + ' phút rồi gửi lại · ' + tt);
  if (cu.tt && cu.tt !== tt) nk('trang_thai', may.ten, noi, cu.tt + ' → ' + tt + (v.ct ? ' (' + v.ct + ')' : ''));
  return { ok: true };
}

/* ------------------------------ gửi tin Lark ------------------------------ */
const MA_DON_RE = /\b(?=[0-9A-Z]*\d)(?=[0-9A-Z]*[0-9]{4})[0-9A-Z]{12,20}\b/g;
function maDon(text) { return (String(text || '').match(MA_DON_RE) || []).filter(function (x, i, a) { return a.indexOf(x) === i; }); }
function khoaTrung(dich, text) {
  const s = String(text || '')
    .replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '')
    .replace(/\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/g, '')
    .replace(/trong vòng \d+ phút/g, 'trong vòng')
    .replace(/\s+/g, ' ').trim();
  return 'T|' + dich + '|' + sha(s).slice(0, 40);
}

function guiTin(may, d) {
  const hooks = docJ('HOOKS', {});
  if (d.dich === 'im') return tinIm(may, String(d.text || ''));     // 1.1.7: tin im lặng, không bao giờ gửi nhóm
  const dich = ['don', 'he_thong', 'qua_han'].indexOf(d.dich) >= 0 ? d.dich : 'don';
  const url = hooks[dich] || hooks.don;
  if (!url) return { ok: false, loi: 'chua_co_hook' };
  if (dich === 'qua_han' && d.gom && typeof d.gom === 'object') { const kg = qhgNhan_(may, d.gom); if (kg) return kg; }   // 1.3.8
  let text = String(d.text || '');
  // 1.3.1: công tắc tắt -> tin "(GẤP) MÃ … ĐÃ QUÁ HẠN" của máy không vào nhóm, chỉ ghi bảng đơn + nhật ký
  if (dich === 'don' && /^\(GẤP\) \S+ .+?ĐÃ QUÁ HẠN/.test(text) && !baoQuaHanNhom_()) return quaHanIm_(may, text);
  if (dich === 'don' && /^\(GẤP\) \S+ .+? chỉ còn \d+ phút/.test(text) && !baoGapNhom_()) return gapIm_(may, text);   // 1.3.1
  if (dich === 'he_thong') text = themTuKhoa_(text);                // 1.1.8: thiếu từ khoá thì Lark bỏ tin (19024)
  // 1.3.7 (anh Cao 1/1/2027: "Chỉ 2 chrome canh đơn thì mới báo nhóm thôi, còn tất cả chỉ báo nơi tổng"): tin hệ thống của
  // script canh đơn (Shopee, TikTok, Nhanh.vn dự phòng, Giữ đăng nhập sàn) chỉ vào nhóm khi đến từ máy Main (MAIN_TEN, 2 Chrome
  // canh đơn chính trên CAO PC chung tên). Máy khác (Chrome 01, CAOPC main, máy Ty, máy cài sau) chỉ ghi nhật ký + trang tổng.
  // Tin đơn / huỷ / ĐÃ XỬ LÝ / nhắc hạn (dich don, qua_han) và tin do chính nơi tổng phát không đổi.
  if (dich === 'he_thong' && !d.daGiu && chiGhiNoiTong_(may)) {
    nk('tin_he_thong_an', may.ten, CFG.TEN_FILE[may.file] || may.file || '', 'máy không phải Main, chỉ ghi nơi tổng · ' + sach(text, 140));
    return { ok: true, im: true, chi_noi_tong: true };
  }
  // 1.2.6 (anh Cao 26/12: bỏ báo cáo không cần thiết): máy vừa lên bản gửi 2 tin liền nhau mỗi shop ("🧪 bản X · Hệ thống OK"
  // rồi "✅ đã lên X"). Tin ✅ đã đủ (và chứng minh đường gửi nhóm vẫn thông) -> tin 🧪 lúc lên bản chỉ ghi nhật ký.
  // Tin 🧪 khi cài mới / bấm "Gửi thử" (không vừa lên bản) vẫn gửi nhóm như cũ.
  if (dich === 'he_thong' && /🧪 bản [\d.]+ · Hệ thống/.test(text)) {
    let lb = null; try { lb = CacheService.getScriptCache().get('LENBAN|' + tenK(may.ten)); } catch (e) {}
    // 1.3.4 (thử thật 29/12 15:49: máy 1.3.1 gửi tin 🧪 TRƯỚC tín hiệu đầu tiên của bản mới nên chưa có LENBAN -> lọt vào nhóm,
    // trái ý anh Cao "báo gộp trong 1 tin"): bản ghi trong tin khác bản nơi tổng đang nhớ của máy đó = vừa lên bản -> chỉ ghi nhật ký.
    const xm = /🧪 bản ([\d.]+) · Hệ thống/.exec(text);
    if (!lb && xm && may.ban && may.ban !== xm[1]) lb = xm[1];
    if (lb) { nk('tin_he_thong_bo', may.ten, 'lên bản ' + lb, sach(text, 120)); return { ok: true, im: true }; }
  }
  // 1.2.7 (anh Cao 26/12 bấm "A. Hãy làm hết"): máy tự cập nhật bản ("✅ đã tự cập nhật lên bản X") và máy đã tự nhắn khách
  // nhắc size ("💬 MÃ · …") chỉ ghi nhật ký; báo cáo tổng lên bản vẫn gửi (1.3.3: 1 tin gộp cho mọi máy, kiemBanMoi), tin nhắc size CHƯA gửi
  // được (cần nhắn tay) vẫn gửi. Tin đăng xuất / hộp xác minh chờ 5 phút: máy tự đăng nhập lại / canh lại trong 5 phút thì
  // cả hai tin chỉ ghi nhật ký; quá 5 phút chưa hồi phục thì gửi tin cần người như cũ (giuTinHT_ / xuLyHtGiu_).
  if (dich === 'he_thong' && !d.daGiu) {
    if (/đã tự cập nhật lên bản [\d.]+/.test(text)) { nk('tin_he_thong_bo', may.ten, 'lên bản', sach(text, 120)); return { ok: true, im: true }; }
    if (/(^|— )💬 [0-9A-Z]{10,22} · /.test(text)) { nk('tin_he_thong_bo', may.ten, 'nhắc size đã gửi', sach(text, 120)); return { ok: true, im: true }; }
    if (laTinCanNguoi_(text)) { if (giuTinHT_(may, text, d.body, HT_CHO_PHUT)) return { ok: true, giu: true }; }
    // 1.3.3: lỗi "không đọc được dữ liệu" / "tự sửa không được" ngoài 7:00–21:00 -> giữ tới 7:00 (trong giờ gửi ngay như cũ)
    else if (laTinLoiMay_(text) && !trongGioLoi_(Date.now())) { if (giuTinHT_(may, text, d.body, 0)) return { ok: true, giu: true }; }
    else if (laTinHoiPhuc_(text)) {
      const n = boGiuTinHT_(may, text);
      if (n) { nk('tin_he_thong_bo', may.ten, 'tự hồi phục trong ' + HT_CHO_PHUT + ' phút', n + ' tin cần người + tin hồi phục: ' + sach(text, 100)); return { ok: true, im: true }; }
    }
  }
  const ma = maDon(text);
  const khoa = khoaTrung(dich, text);
  const c = CacheService.getScriptCache();
  // 1.1.10: chặn trùng theo MÃ ĐƠN: đơn đã báo (M| / DB|) hoặc đã báo huỷ (HUY|) mà máy báo lại bằng chữ khác -> coi như trùng
  // 1.2: thêm ĐÃ XỬ LÝ (nhóm đã biết đơn qua DB| -> như máy: đã báo + xử lý thì im), KHÁCH XIN HUỶ (XH|, 1 lần/đơn),
  //      GẤP/QUÁ HẠN (GAP|, 1 lần/đơn như máy), tin gộp đầu ngày (mọi mã đã DB| hoặc M|).
  if (dich === 'don' && ma.length && trungTheoMa_(text, ma, c)) {
    nk('trung', may.ten, 'đã báo trước', ma.join(',') + ' · ' + sach(text, 40)); donGhiTin(may, dich, text, 't'); return { ok: true, trung: true };
  }
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(6000)) { nk('lark_loi', may.ten, dich, 'nơi tổng bận (khoá 6 giây), máy tự gửi thẳng · ' + sach(text, 120)); return { ok: false, loi: 'noi_tong_ban' }; }   // 1.1.10: máy chờ 15 giây
  try {
    if (c.get(khoa)) { lock.releaseLock(); nk('trung', may.ten, dich, (ma.join(',') || text)); donGhiTin(may, dich, text, 't'); return { ok: true, trung: true }; }
    c.put(khoa, '1', ma.length ? 21600 : 600);
  } finally { try { lock.releaseLock(); } catch (e) {} }
  if (dich === 'he_thong' && imNhom()) {           // chế độ yên: tin hệ thống chỉ ghi nhật ký
    nk('he_thong_ghi', may.ten, '', text);
    return { ok: true, ghi: true };
  }
  let body = d.body;
  if (!body || typeof body !== 'object') body = { msg_type: 'text', content: { text: text } };
  let kq = postLark(url, body);
  if (!kq.ok && kq.tuChoi && body.msg_type !== 'text' && text) kq = postLark(url, { msg_type: 'text', content: { text: text } });
  if (thieuTuKhoa_(kq) && !coTuKhoa_(text)) kq = postLark(url, { msg_type: 'text', content: { text: themTuKhoa_(text) } });
  if (!kq.ok && dich !== 'don' && xepGuiLai_(dich, text, may.ten, kq.loi)) {   // 1.1.8: tin hệ thống/quá hạn hỏng -> nơi tổng tự gửi lại
    nk('lark_loi', may.ten, dich, kq.loi + ' · đã xếp gửi lại · ' + text);
    return { ok: true, gui_lai: true };
  }
  if (!kq.ok) { c.remove(khoa); nk('lark_loi', may.ten, dich, kq.loi + ' · ' + text); donGhiTin(may, dich, text, 'l', kq.loi); return { ok: false, loi: kq.loi, tu_choi: !!kq.tuChoi }; }
  danhDauDaGui_(may, dich, text, d.body);
  nk(dich === 'don' ? 'bao_don' : dich === 'qua_han' ? 'bao_qua_han' : 'bao_he_thong', may.ten, ma.join(','), text);
  return { ok: true };
}
// ===== 1.3.8: BOT QUÁ HẠN GOM 1 TIN CHO 4 SHOP, CHIA THEO ĐƠN VỊ VẬN CHUYỂN =====
// Máy (Shopee/TikTok ≥ 1.3.4) tới mốc (10:00, 11:30, 18:30, 20:00) gửi d.gom = { ngay, moc, loai, han, san, shop, ds:[{m,d,n}] }
// (m mã đơn, d hãng viết tắt, n nhóm hạn: ton / h12 / ngay / homnay), kể cả 0 đơn. Nơi tổng cất danh sách từng shop (Cache 6 giờ)
// + mục chờ nhỏ QHG_CHO (Script Property). Gửi 1 thẻ khi mọi shop đang canh đã báo; chưa đủ thì kiemTra gửi 10 phút sau mốc,
// ghi shop thiếu. Shop báo sau khi đã gửi: mã chưa có trong tin -> gửi bù 1 thẻ nhỏ. Ông kiểm: mã đã gửi ghi QHGD| để không trùng.
// Lark không nhận thẻ -> tin chữ đủ mã; vẫn hỏng -> GUI_LAI. Nơi tổng chết -> máy tự gửi thẳng tin riêng shop (phương án B ở máy).
const QHG_CHO_PHUT = 10;
const QHG_NHOM = [['ton', 'Tồn hôm qua'], ['h12', 'Hạn 12h'], ['ngay', 'Hạn trong ngày'], ['homnay', 'Hạn hôm nay']];
function qhgMocMs_(k) { const x = /^(\d{4}-\d{2}-\d{2})\|(\d{2}):(\d{2})$/.exec(k); return x ? Date.parse(x[1] + 'T' + x[2] + ':' + x[3] + ':00+07:00') : 0; }
function qhgDocDs_(c, k, sk) { try { const a = JSON.parse(c.get('QHG|' + k + '|' + sk) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function qhgDangCanh_(now) {
  const tatCa = P().getProperties(), song = {};
  Object.keys(tatCa).forEach(function (k) {
    const x = /^S\|(shopee|tiktok)\|(SMH|THHX)\|/.exec(k); if (!x) return;
    try { if (dangCanh(now)(JSON.parse(tatCa[k]))) song[x[1] + '|' + x[2]] = 1; } catch (e) {}
  });
  return CFG.SHOPS.map(function (s) { return s[0] + '|' + s[1]; }).filter(function (sk) { return song[sk]; });
}
function qhgNhan_(may, g) {
  const ngay = String(g.ngay || ''), moc = String(g.moc || ''), san = String(g.san || '').toLowerCase(), shop = String(g.shop || '').toUpperCase();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay) || !/^\d{2}:\d{2}$/.test(moc) || ['shopee', 'tiktok'].indexOf(san) < 0 || ['SMH', 'THHX'].indexOf(shop) < 0 || !Array.isArray(g.ds)) return null;   // dữ liệu lạ -> đường cũ (tin chữ)
  const nhom = QHG_NHOM.map(function (x) { return x[0]; }), ds = [], daCo = {};
  g.ds.slice(0, 400).forEach(function (o) {
    const m = String(o && o.m || '').trim();
    if (!/^[0-9A-Za-z]{6,32}$/.test(m) || daCo[m]) return; daCo[m] = 1;
    ds.push({ m: m, d: sach(o.d || 'chưa rõ', 20) || 'chưa rõ', n: nhom.indexOf(o.n) >= 0 ? o.n : 'h12' });
  });
  const k = ngay + '|' + moc, sk = san + '|' + shop, now = Date.now(), c = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) { nk('lark_loi', may.ten, 'qua_han', 'nơi tổng bận (khoá), máy gửi lại sau · gom ' + moc + ' ' + sk); return { ok: false, loi: 'noi_tong_ban' }; }
  let gui = null;
  try {
    const cho = docJ('QHG_CHO', {});
    Object.keys(cho).forEach(function (x) { if (now - (cho[x].t0 || 0) > 30 * 3600000) delete cho[x]; });
    const b = cho[k] || (cho[k] = { t0: now, loai: g.loai === 'bangiao' ? 'bangiao' : 'xuly', han: /12h/.test(String(g.han)) ? '12h' : 'homnay', tatCa: g.tatCa ? 1 : 0, moc: moc, co: [], gui: 0 });
    const cu = qhgDocDs_(c, k, sk), biet = {};
    cu.forEach(function (o) { biet[o.m] = 1; });
    const gop = cu.concat(ds.filter(function (o) { return !biet[o.m]; }));
    c.put('QHG|' + k + '|' + sk, JSON.stringify(gop), 21600);
    if (b.co.indexOf(sk) < 0) b.co.push(sk);
    if (g.thieu) { b.thieu = b.thieu || []; if (b.thieu.indexOf(sk) < 0) b.thieu.push(sk); }   // máy đọc không hết danh sách sàn
    if (b.gui) {   // đã gửi tin chung: mã chưa có trong tin -> gửi bù
      let da = []; try { da = JSON.parse(c.get('QHGD|' + k) || '[]'); } catch (e) {}
      const moi = ds.filter(function (o) { return da.indexOf(o.m) < 0; });
      if (moi.length) gui = { bu: true, ds: moi.map(function (o) { return { m: o.m, d: o.d, n: o.n, s: sk }; }) };
    } else {
      const canh = qhgDangCanh_(now);
      if (canh.every(function (x) { return b.co.indexOf(x) >= 0; })) { b.gui = now; gui = { bu: false }; }
    }
    ghiJ('QHG_CHO', cho);
    nk('qh_gom_nhan', may.ten, tenSan(san) + ' ' + shop, moc + ' · ' + ds.length + ' đơn · đã có ' + b.co.length + ' shop' + (gui ? (gui.bu ? ' · gửi bù' : ' · đủ, gửi') : ''));
    if (gui) gui.b = JSON.parse(JSON.stringify(b));
  } finally { try { lock.releaseLock(); } catch (e) {} }
  if (gui) qhgGui_(k, gui.b, gui.bu ? gui.ds : null);
  return { ok: true, gom: true };
}
// kiemTra mỗi phút: mục chờ quá 10 phút sau mốc mà chưa đủ shop -> gửi phần đã có, ghi shop thiếu
function qhgTick_(now, snap) {
  if (!snap || !snap.QHG_CHO) return;
  let cho; try { cho = JSON.parse(snap.QHG_CHO); } catch (e) { return; }
  const den = Object.keys(cho).filter(function (k) { return !cho[k].gui && now >= Math.max(qhgMocMs_(k), cho[k].t0 || 0) + QHG_CHO_PHUT * 60000; });
  if (!den.length) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(8000)) return;
  const gui = [];
  try {
    const moi = docJ('QHG_CHO', {});
    den.forEach(function (k) { if (moi[k] && !moi[k].gui) { moi[k].gui = now; gui.push([k, JSON.parse(JSON.stringify(moi[k]))]); } });
    ghiJ('QHG_CHO', moi);
  } finally { try { lock.releaseLock(); } catch (e) {} }
  gui.forEach(function (x) { nk('qh_gom_het_cho', 'nơi tổng', x[0], 'đã có ' + x[1].co.join(', ') + ' · gửi phần đã có'); qhgGui_(x[0], x[1], null); });
}
function qhgTenShop_(sk) { const a = sk.split('|'); return shopMoi_(a[0], a[1]); }
// Dựng + gửi thẻ. dsBu = null: tin chung (đọc mọi shop đã báo); dsBu = [..]: tin gửi bù phần mới.
function qhgGui_(k, b, dsBu) {
  const c = CacheService.getScriptCache(), now = Date.now();
  let ds = dsBu;
  if (!ds) { ds = []; b.co.forEach(function (sk) { qhgDocDs_(c, k, sk).forEach(function (o) { ds.push({ m: o.m, d: o.d, n: o.n, s: sk }); }); }); }
  const thieu = dsBu ? [] : CFG.SHOPS.map(function (s) { return s[0] + '|' + s[1]; }).filter(function (sk) { return b.co.indexOf(sk) < 0; });
  if (!ds.length) { nk('qh_gom_rong', 'nơi tổng', k, '0 đơn' + (thieu.length ? ' · chưa có số: ' + thieu.map(qhgTenShop_).join(', ') : '') + ' · không gửi nhóm'); return; }
  if (!b.moc) b.moc = String(k).split('|')[1] || '';
  const tin = qhgDung_(b, ds, thieu, dsBu ? Array.from(new Set(dsBu.map(function (o) { return o.s; }))) : null, now);
  const hooks = docJ('HOOKS', {}), url = hooks.qua_han || hooks.don;
  const ma = ds.map(function (o) { return o.m; });
  try { let da = []; try { da = JSON.parse(c.get('QHGD|' + k) || '[]'); } catch (e) {} c.put('QHGD|' + k, JSON.stringify(da.concat(ma)), 21600); } catch (e) {}
  if (!url) { nk('lark_loi', 'nơi tổng', 'qua_han', 'chưa có link nhóm Quá hạn · ' + tin.td); return; }
  let kq = postLark(url, tin.the);
  if (!kq.ok && kq.tuChoi) kq = postLark(url, { msg_type: 'text', content: { text: tin.chu } });
  if (!kq.ok) { xepGuiLai_('qua_han', tin.chu, 'nơi tổng', kq.loi); nk('lark_loi', 'nơi tổng', 'qua_han', kq.loi + ' · đã xếp gửi lại · ' + tin.td); return; }
  nk('bao_qua_han', 'nơi tổng', ma.join(','), tin.td + ' · ' + ds.length + ' đơn' + (thieu.length ? ' · thiếu ' + thieu.map(qhgTenShop_).join(', ') : ''));
}
function qhgDung_(b, ds, thieu, shopBu, now) {
  const hang = {};
  ds.forEach(function (o) { (hang[o.d] = hang[o.d] || []).push(o); });
  const ten = Object.keys(hang).sort(function (x, y) { return hang[y].length - hang[x].length || x.localeCompare(y); });   // anh Cao 2/1: hãng nhiều đơn nhất đứng trước
  // anh Cao 2/1: mốc 12h / hôm nay là HẠN BÀN GIAO; "xử lý" / "quét" là việc đơn còn thiếu
  const viec = b.loai === 'bangiao' ? 'chưa quét' : 'chưa xử lý', icon = b.loai === 'bangiao' ? '🚚' : '⏰';
  // anh Cao 2/1 (mốc 11h30): "báo cho tất cả các đơn chưa quét ... như script cũ" -> đếm cả đơn hạn trong ngày, tiêu đề không ghi hạn
  // anh Cao 2/1: "kho hàng đang có 15 đơn chưa được quét, thì trong tin nhắn lark cũng cần hiển thị 15 đơn" -> 11h30 ghi tổng
  // anh Cao 2/1: giờ mốc đứng đầu tin ("11h30"); mọi mốc ghi tổng đơn: "⏰ 10h00 | GHN 4 · SPX 2: 6 đơn chưa xử lý, hạn bàn giao 12h"
  const moc = String(b.moc || '').replace(':', 'h');
  const td = icon + ' ' + (moc ? moc + ' | ' : '') + ten.map(function (h) { return h + ' ' + hang[h].length; }).join(' · ') + ': ' + (shopBu ? 'thêm ' : '')
    + ds.length + ' đơn ' + viec + (b.tatCa ? '' : ', hạn bàn giao ' + (b.han === '12h' ? '12h' : 'hôm nay'));
  const thuTuShop = CFG.SHOPS.map(function (s) { return s[0] + '|' + s[1]; });
  const dongHang = function (a) {
    return QHG_NHOM.map(function (x) {
      const n = a.filter(function (o) { return o.n === x[0]; });
      if (!n.length) return null;
      const theoShop = thuTuShop.map(function (sk) {
        const m = n.filter(function (o) { return o.s === sk; }).map(function (o) { return o.m; });
        return m.length ? qhgTenShop_(sk) + ' ' + m.join(', ') : null;
      }).filter(Boolean).join(' · ');
      return x[1] + ' (' + n.length + '): ' + theoShop;
    }).filter(Boolean);
  };
  const el = ten.map(function (h) {
    return { tag: 'collapsible_panel', expanded: false,
      header: { title: { tag: 'markdown', content: '**' + h + '** · ' + hang[h].length + ' đơn · <font color=\'blue\'>Xem thêm</font>' }, vertical_align: 'center',
        icon: { tag: 'standard_icon', token: 'down-small-ccm_outlined', size: '16px 16px' }, icon_position: 'right', icon_expanded_angle: -180 },
      border: { color: 'grey', corner_radius: '5px' }, vertical_spacing: '4px', padding: '4px 8px 4px 8px',
      elements: [{ tag: 'markdown', content: dongHang(hang[h]).join('\n') }] };
  });
  const chan = gioPhut(now) + ' · ' + ds.length + ' đơn · ' + (shopBu ? 'gửi bù, ' + shopBu.map(qhgTenShop_).join(', ') + ' báo muộn'
    : thieu.length ? 'chưa có số của ' + thieu.map(qhgTenShop_).join(', ') : 'đủ ' + (CFG.SHOPS.length) + ' shop');
  if (b.thieu && b.thieu.length) el.push({ tag: 'markdown', content: "<font color='red'>⚠️ " + b.thieu.map(qhgTenShop_).join(', ') + ' có thể thiếu đơn: danh sách trên sàn quá dài, máy đọc chưa hết. Xem thêm trên trang shop.</font>' });
  el.push({ tag: 'markdown', content: "<font color='grey'>" + chan + '</font>', text_size: 'notation' });
  const the = { msg_type: 'interactive', card: { schema: '2.0', config: { update_multi: true }, header: { template: b.loai === 'bangiao' ? 'blue' : 'orange', title: { tag: 'plain_text', content: td } }, body: { elements: el } } };
  const chu = td + '\n' + ten.map(function (h) { return h + ' · ' + hang[h].length + ' đơn\n' + dongHang(hang[h]).join('\n'); }).join('\n')
    + (b.thieu && b.thieu.length ? '\n⚠️ ' + b.thieu.map(qhgTenShop_).join(', ') + ' có thể thiếu đơn (danh sách quá dài)' : '') + '\n' + chan;
  return { td: td, the: the, chu: chu };
}

// 1.2.7: tin hệ thống "cần người" (đăng xuất / mất phiên / hộp xác minh) chờ HT_CHO_PHUT phút trong HT_GIU trước khi gửi nhóm.
// 1.3.3 (mục 5, anh Cao 29/12: "Lỗi đăng xuất, không đọc được, mất mạng: báo từ 7h00, nhiều lỗi gộp 1 tin, bình thường thì im"):
//   - Mọi tin lỗi cần người chỉ gửi nhóm 7:00–21:00 (CFG.GIO_LOI). Lỗi ngoài giờ giữ trong HT_GIU; tới 7:00 còn lỗi thì gửi.
//     Máy tự hồi phục ("đã canh lại" / "đã tự đăng nhập lại") trong lúc giữ -> bỏ, không gửi gì (như 1.2.7).
//   - Nhiều lỗi tới hạn cùng lượt -> GỘP 1 tin: cùng loại "❌SMH🟠, THHX⚫ đăng xuất, cần đăng nhập lại" / "07:00 · Máy CAOPC";
//     nhiều loại thì tiêu đề "❌N loại lỗi cần người xử lý", mỗi loại 1 dòng nhỏ. 1 lỗi thì gửi thẻ của máy như cũ.
//   - Ông kiểm: tin giữ qua đêm, lúc gửi thấy máy đó đã đọc được đơn của shop đó SAU lúc báo lỗi (S| tt ok) -> bỏ, ghi nhật ký.
//   - Cùng máy + cùng shop + cùng loại lỗi báo nhiều lần trong lúc giữ -> chỉ giữ 1 (lấy chữ mới nhất), không đầy hàng giữ.
//   (Tin "CAO PC mất mạng" mục 18/19 KHÔNG theo luật này: báo cả ngày lẫn đêm.)
const HT_CHO_PHUT = 5;
function laTinCanNguoi_(t) { return !/✅|đã canh lại|đã tự đăng nhập lại/.test(t) && /đăng xuất|mất phiên|hộp xác minh|cần xác minh|captcha/i.test(t); }
function laTinLoiMay_(t) { return !/✅|đã canh lại|đã tự đăng nhập lại/.test(t) && /không đọc được dữ liệu|tự khởi động lại/.test(t); }   // 1.3.3
function laTinHoiPhuc_(t) { return /đã canh lại|đã tự đăng nhập lại/.test(t); }
function trongGioLoi_(t) { const m = phutTrongNgay(t); return m >= CFG.GIO_LOI[0] && m < CFG.GIO_LOI[1]; }
function loaiLoi_(t) { return /đăng xuất|mất phiên/.test(t) ? 'dx' : /xác minh|captcha/i.test(t) ? 'xm' : /không đọc được dữ liệu/.test(t) ? 'kd' : 'khac'; }
function htKhoa_(ten, t) {
  return { m: tenK(ten), s: /tiktok/i.test(t) ? 'tiktok' : /shopee/i.test(t) ? 'shopee' : /lazada/i.test(t) ? 'lazada' : '?', h: /\bTHHX\b/i.test(t) ? 'THHX' : /\bSMH\b/i.test(t) ? 'SMH' : '' };
}
function giuTinHT_(may, text, body, cho) {
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return false;   // khoá bận -> gửi ngay như cũ
  try {
    const ds = docJ('HT_GIU', []), k = htKhoa_(may.ten, text), lo = loaiLoi_(text);
    let b = body && typeof body === 'object' ? body : null;
    if (b && JSON.stringify(b).length > 3000) b = null;
    // 1.3.3: cùng máy + shop + loại lỗi đang giữ -> thay chữ mới, giữ giờ lúc đầu
    const cu = ds.filter(function (x) { const g = htKhoa_(x.ten, x.text); return g.m === k.m && g.s === k.s && g.h === k.h && loaiLoi_(x.text) === lo; })[0];
    if (cu) { cu.text = text; cu.body = b; cu.lap = (cu.lap || 1) + 1; }
    else {
      while (ds.length >= 20) { const bo = ds.shift(); nk('tin_he_thong_bo', bo.ten, '', 'hàng giữ đầy, bỏ tin cũ nhất · ' + sach(bo.text, 100)); }   // 1.3.3: không gửi ngoài giờ
      ds.push({ t: Date.now(), ten: String(may.ten || '?'), text: text, body: b, cho: cho == null ? HT_CHO_PHUT : cho });
    }
    ghiJ('HT_GIU', ds);
  } catch (e) { return false; } finally { try { lock.releaseLock(); } catch (x) {} }
  nk('tin_he_thong_cho', may.ten, '', (trongGioLoi_(Date.now()) ? 'chờ ' + (cho == null ? HT_CHO_PHUT : cho) + ' phút xem máy tự hồi phục' : 'ngoài 7:00–21:00, giữ tới 7:00') + ' · ' + sach(text, 120));
  return true;
}
function boGiuTinHT_(may, text) {
  const k = htKhoa_(may.ten, text), lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return 0;
  try {
    const ds = docJ('HT_GIU', []);
    const con = ds.filter(function (x) { const g = htKhoa_(x.ten, x.text); return !(g.m === k.m && (g.s === k.s || k.s === '?') && (!g.h || !k.h || g.h === k.h)); });
    if (con.length === ds.length) return 0;
    ghiJ('HT_GIU', con);
    return ds.length - con.length;
  } catch (e) { return 0; } finally { try { lock.releaseLock(); } catch (x) {} }
}
function htToiHan_(x, now) { return now - x.t >= (x.cho == null ? HT_CHO_PHUT : x.cho) * 60000; }
// Ông kiểm (1.3.3): máy đó đã đọc được đơn của shop đó (S| tt ok) sau lúc báo lỗi -> lỗi đã hết.
function htDaHet_(x, tatCa) {
  const g = htKhoa_(x.ten, x.text);
  return Object.keys(tatCa).some(function (k) {
    const a = k.split('|'); if (a[0] !== 'S' || a[3] === 'nhanh') return false;
    if ((g.s !== '?' && a[1] !== g.s) || (g.h && a[2] !== g.h)) return false;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return false; }
    return !!v && tenK(v.ten) === g.m && v.tt === 'ok' && (v.ok || 0) > x.t + 60000;
  });
}
function xuLyHtGiu_(now) {
  const ds = docJ('HT_GIU', []);
  if (!ds.length || !ds.some(function (x) { return htToiHan_(x, now); })) return;
  if (!trongGioLoi_(now)) return;                                    // 1.3.3: ngoài 7:00–21:00 giữ lại, 7:00 còn lỗi mới gửi
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  let den = [];
  try {
    const moi = docJ('HT_GIU', []);
    den = moi.filter(function (x) { return htToiHan_(x, now); });
    ghiJ('HT_GIU', moi.filter(function (x) { return !htToiHan_(x, now); }));
  } finally { try { lock.releaseLock(); } catch (x) {} }
  // Ông kiểm: tin giữ lâu (qua đêm) mà máy đã đọc được đơn lại -> bỏ; tin quá 24 giờ -> bỏ (lỗi cũ, trạng thái đã khác).
  const tatCa = den.some(function (x) { return now - x.t > 15 * 60000; }) ? P().getProperties() : {};
  den = den.filter(function (x) {
    if (now - x.t > 24 * 3600000) { nk('tin_he_thong_bo', x.ten, '', 'giữ quá 24 giờ, bỏ · ' + sach(x.text, 100)); return false; }
    if (now - x.t > 15 * 60000 && htDaHet_(x, tatCa)) { nk('tin_he_thong_bo', x.ten, '', 'máy đã đọc được đơn lại sau lỗi, bỏ · ' + sach(x.text, 100)); return false; }
    return true;
  });
  if (!den.length) return;
  if (den.length === 1) {
    const x = den[0], kq = guiTin({ ten: x.ten }, { dich: 'he_thong', text: x.text, body: x.body || undefined, daGiu: 1 });
    nk('tin_he_thong_gui', x.ten, '', 'quá ' + (x.cho == null ? HT_CHO_PHUT : x.cho) + ' phút chưa tự hồi phục -> ' + (kq.ok ? 'đã gửi nhóm' : 'lỗi ' + kq.loi) + ' · ' + sach(x.text, 100));
    return;
  }
  guiGopLoi_(den, now);
}
// 1.3.3: gộp nhiều lỗi cần người thành 1 tin (mẫu mục 11–13).
function guiGopLoi_(den, now) {
  const NHAN = { dx: 'đăng xuất, cần đăng nhập lại', xm: 'cần xác minh', kd: 'không đọc được dữ liệu', khac: 'cần kiểm tra' };
  const loai = [], theo = {}, mays = [];
  den.forEach(function (x) {
    const lo = loaiLoi_(x.text), g = htKhoa_(x.ten, x.text);
    const nhan = g.h ? shopMoi_(g.s, g.h) : g.s !== '?' ? tenSan(g.s) : 'máy ' + x.ten;
    if (!theo[lo]) { theo[lo] = []; loai.push(lo); }
    if (theo[lo].indexOf(nhan) < 0) theo[lo].push(nhan);
    if (mays.indexOf(x.ten) < 0) mays.push(x.ten);
  });
  const dong = loai.map(function (lo) { return theo[lo].join(', ') + ' ' + NHAN[lo]; });
  const tieuDe = loai.length === 1 ? '❌' + dong[0] : '❌' + loai.length + ' loại lỗi cần người xử lý';
  const lon = gioPhut(now) + ' · Máy ' + mays.join(', ');
  const kq = guiTheHT_('he_thong', 'red', tieuDe, boMd_(lon), loai.length === 1 ? '' : boMd_(dong.join('\n')), false);
  nk('tin_he_thong_gui', 'nơi tổng', 'gộp ' + den.length + ' tin', (kq.ok ? 'đã gửi nhóm' : kq.gui_lai ? 'xếp gửi lại' : 'lỗi ' + kq.loi) + ' · ' + den.map(function (x) { return sach(x.text, 60); }).join(' | '));
}
// 1.2: tin nhóm Hoả tốc này có trùng theo mã với tin đã gửi không (mọi mã trong tin đều đã có dấu tương ứng).
function trungTheoMa_(text, ma, c) {
  const co = function (tien, bien) { return ma.every(function (m) { return c.get(tien + m) || (bien && P().getProperty('DB|' + m)); }); };
  if (/^\d+ đơn hoả tốc /.test(text)) return co('M|', true);
  if (/^ĐÃ HUỶ /.test(text)) return co('HUY|', false);
  if (/^KHÁCH XIN HUỶ /.test(text)) return co('XH|', false);
  if (/^GIAO THẤT BẠI /.test(text)) return co('GTB|', false);   // 1.2.2
  if (/^\(GẤP\) /.test(text)) return co('GAP|', false);
  if (/^ĐÃ XỬ LÝ trong vòng (?:khoảng )?\d+ phút \(/.test(text)) return ma.every(function (m) { return P().getProperty('DB|' + m); });
  if (/^✅ Trước \S+ đã xử lý/.test(text)) return co('M|', true);
  return false;
}
// 1.2: đặt dấu sau khi tin đã lên nhóm (dùng chung cho guiTin và hàng gửi lại GUI_LAI).
//   M|mã (Cache 6 giờ): máy/nơi tổng đã nhắc mã · DB|mã (Script Property 3 ngày): NHÓM ĐÃ BIẾT ĐƠN (tin đơn mới,
//   tin ĐÃ XỬ LÝ gửi nhóm, tin gộp đầu ngày) · HUY| đã có tin huỷ · XH| đã có tin khách xin huỷ · GAP| đã có GẤP/QUÁ HẠN.
function danhDauDaGui_(may, dich, text, body) {
  const ma = maDon(text), c = CacheService.getScriptCache(), now = Date.now();
  if (ma.length && dich !== 'he_thong') ma.forEach(function (m) { c.put('M|' + m, '1', 21600); });
  if (dich === 'don' && ma.length) {
    if (/^\d+ đơn hoả tốc /.test(text) || /^ĐÃ XỬ LÝ trong vòng (?:khoảng )?\d+ phút \(/.test(text) || /^✅ Trước \S+ đã xử lý/.test(text)) {
      const o = {}; ma.forEach(function (m) { o['DB|' + m] = String(now); });
      try { P().setProperties(o); } catch (e) { nk('kho_day', 'nơi tổng', 'DB|', ma.join(',') + ' · ' + String(e && e.message || e)); }
    }
    if (/^ĐÃ HUỶ /.test(text)) ma.forEach(function (m) { c.put('HUY|' + m, '1', 21600); });   // 1.1.7: đã có tin huỷ
    if (/^KHÁCH XIN HUỶ /.test(text)) ma.forEach(function (m) { c.put('XH|' + m, '1', 21600); });
    if (/^GIAO THẤT BẠI /.test(text)) ma.forEach(function (m) { c.put('GTB|' + m, '1', 21600); donSua(m, false, function (x) { x.gtb = now; }); });   // 1.2.2: bền trong bảng đơn
    if (/^\(GẤP\) /.test(text)) ma.forEach(function (m) { c.put('GAP|' + m, '1', 21600); });
    if (/^✅ Trước \S+ đã xử lý/.test(text)) {      // tin gộp đầu ngày: nhớ shop nào đã gộp hôm nay (tên shop nằm ở tiêu đề thẻ)
      // 1.3.3: nhận cả mẫu cũ "… đơn hoả tốc · SMH 🟠" lẫn mẫu mới "✅Trước 7h30 đã xử lý 2 đơn: SMH🟠" (shop viết liền, sau dấu ":").
      const td = String((body && body.card && body.card.header && body.card.header.title && body.card.header.title.content) || '');
      const x = /(?:· |: ?)(SMH|THHX) ?(🟠|⚫)/.exec(td);
      if (x) c.put('GOP|' + (x[2] === '🟠' ? 'shopee' : 'tiktok') + '|' + x[1] + '|' + ngayVN(now), may && /nơi tổng/.test(may.ten) ? 'nt' : 'may', 21600);
    }
  }
  donGhiTin(may, dich, text, 'b');
}

// 1.1.7: máy sàn báo im lặng cho nơi tổng (không gửi nhóm Lark):
//   "ĐÃ XỬ LÝ trong vòng N phút (…| MÃ …)" = đơn ĐÃ báo nhóm, nhân sự xử lý xong
//   "ĐÃ HUỶ trước khi báo: MÃ"             = khách huỷ lúc đơn còn treo, chưa báo nhóm
// Cả hai: đánh dấu máy sàn đã biết mã này (Nhanh.vn không báo thay) + ghi bảng đơn.
function quaHanIm_(may, text) {
  const c = CacheService.getScriptCache(), now = Date.now();
  maDon(text).forEach(function (m) { c.put('GAP|' + m, '1', 21600); donSua(m, false, function (r) { if (!r.qh) r.qh = now; }); });
  nk('qua_han_im', may.ten, maDon(text).join(','), 'công tắc tắt: không gửi nhóm · ' + sach(text, 120));
  return { ok: true, im: true };
}
function gapIm_(may, text) {
  const c = CacheService.getScriptCache(), p = /chỉ còn (\d+) phút/.exec(text);
  maDon(text).forEach(function (m) { c.put('GAP|' + m, '1', 21600); donSua(m, false, function (r) { if (!r.gap) r.gap = Number(p && p[1]) || 1; }); });
  nk('gap_im', may.ten, maDon(text).join(','), 'công tắc tắt: không gửi nhóm · ' + sach(text, 120));
  return { ok: true, im: true };
}
function tinIm(may, text) {
  // 1.3.1: máy 1.2.7 có công tắc tắt -> không gửi nhóm, báo im "CÔNG TẮC TẮT: (GẤP) …" (khác tin E4 "máy đã gửi thẳng" bên dưới)
  if (/^CÔNG TẮC TẮT: /.test(text)) {
    const goc = text.replace(/^CÔNG TẮC TẮT: /, '');
    if (/^\(GẤP\) \S+ .+?ĐÃ QUÁ HẠN/.test(goc)) return quaHanIm_(may, goc);
    if (/^\(GẤP\) \S+ .+? chỉ còn \d+ phút/.test(goc)) return gapIm_(may, goc);
  }
  // 1.2 (E4): máy 1.2 vừa gửi THẲNG Lark 1 tin nhóm Hoả tốc (nơi tổng bận/không trả lời) rồi báo im cùng nội dung
  // -> ghi dấu như tin chính nơi tổng đã gửi (M|, DB|, HUY|, XH|, GAP|, bảng đơn) để dự phòng không báo trùng. Không gửi Lark.
  //    "ĐÃ HUỶ trước khi báo: MÃ" KHÔNG thuộc loại này (nhóm chưa thấy đơn) -> đi tiếp nhánh cũ bên dưới.
  if (/^(\d+ đơn hoả tốc |ĐÃ HUỶ (SAU KHI XỬ LÝ )?\d+ đơn |KHÁCH XIN HUỶ |GIAO THẤT BẠI \d+ đơn |\(GẤP\) |✅ Trước \S+ đã xử lý)/.test(text) && maDon(text).length) {
    danhDauDaGui_(may, 'don', text, null);
    nk('tin_im', may.ten, maDon(text).join(','), 'máy đã gửi thẳng Lark · ' + sach(text, 140));
    return { ok: true, im: true };
  }
  const ma = maDon(text), c = CacheService.getScriptCache();
  ma.forEach(function (m) { c.put('M|' + m, '1', 21600); });
  let m;
  if (/^ĐÃ HUỶ /.test(text)) ma.forEach(function (x) { donSua(x, true, function (r) { r.huy = 1; donTinHieu(r, may.ten, 'h', Date.now()); }); });
  else if ((m = /^ĐÃ XỬ LÝ trong vòng (?:khoảng )?(\d+) phút/.exec(text))) ma.forEach(function (x) { donSua(x, false, function (r) { r.xl = Number(m[1]) || -1; if (r.xl > 0 && !r.xlt) r.xlt = Date.now(); }); });   // 1.3.1: xlt = giờ nơi tổng nhận tin (cột Giờ in)
  nk('tin_im', may.ten, ma.join(','), sach(text, 160));
  return { ok: true, im: true };
}

function postLark(url, body) {
  try {
    const r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', payload: JSON.stringify(body), muteHttpExceptions: true });
    let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    const ok = j.code === 0 || j.StatusCode === 0;
    return ok ? { ok: true } : { ok: false, tuChoi: r.getResponseCode() < 500 && r.getResponseCode() !== 429 && !/too many|frequen|9499|11232/i.test(r.getContentText()), loi: 'lark ' + r.getResponseCode() + ' ' + String(r.getContentText()).slice(0, 120) };
  } catch (e) { return { ok: false, loi: 'mang: ' + e }; }
}

function theDon(mau, tieuDe, than, chan) {
  const el = [];
  if (than) el.push({ tag: 'markdown', content: than });
  if (chan) el.push({ tag: 'markdown', content: "<font color='grey'>" + chan + '</font>', text_size: 'notation' });
  return { msg_type: 'interactive', card: { schema: '2.0', header: { template: mau, title: { tag: 'plain_text', content: tieuDe } }, body: { elements: el } } };
}
// 1.3.3: tin hệ thống nơi tổng tự dựng dùng THẺ MẪU MỚI (theMoi_): tiêu đề = dòng 1, "than" = dòng nhỏ (cỡ thường, trước dòng to),
// chân cũ "[Hệ thống] nơi tổng · … · HH:mm" đổi thành dòng to "HH:mm · Nơi tổng · …" (chanMoi_). theDon (mẫu cũ) chỉ còn cho báo cáo tháng.
// Thẻ mới không còn chữ "[Hệ thống]": bot nhóm hệ thống đòi từ khoá thì Lark từ chối thẻ (19024) -> gửi lại bằng TIN CHỮ có
// " [Hệ thống]" như trước; vẫn hỏng thì xếp GUI_LAI (đường lui cũ giữ nguyên, chờ anh thử thật trên Lark).
function chanMoi_(chan) {
  const s = String(chan || '').replace(/^\s*\[Hệ thống\]\s*/, '').trim();
  const hoa = function (x) { return x ? x.charAt(0).toUpperCase() + x.slice(1) : x; };
  const m = /^(.*?)\s*·\s*(\d{1,2}:\d{2})$/.exec(s);
  return m ? m[2] + (m[1] ? ' · ' + hoa(m[1]) : '') : hoa(s);
}
function tinNhom(dich, mau, tieuDe, than, chan, ep) {
  return guiTheHT_(dich, mau, tieuDe, chanMoi_(chan), than, ep);
}
// 1.3.3: gửi 1 thẻ mẫu mới (tiêu đề, dòng to, dòng nhỏ) vào nhóm; ep = gửi cả khi bật chế độ yên.
function guiTheHT_(dich, mau, tieuDe, lon, nho, ep) {
  const chu = tieuDe + (nho ? '\n' + String(nho).replace(/<at id=all><\/at>/g, '@Tất cả') : '') + (lon ? '\n' + lon : '') + ' [Hệ thống]';
  if (dich === 'he_thong' && !ep && imNhom()) {    // chế độ yên: chỉ ghi nhật ký
    nk('he_thong_ghi', 'nơi tổng', '', sach(chu, 300));
    return { ok: true, ghi: true };
  }
  nk('bao_he_thong', 'nơi tổng', '', sach(chu, 300));
  const hooks = docJ('HOOKS', {});
  const url = hooks[dich] || hooks.he_thong;
  if (!url) return { ok: false, loi: 'chua_co_hook' };
  let kq = { ok: false, loi: 'dung_the' };
  try {
    const the = theMoi_(mau, tieuDe, lon, nho);
    // 1.3.3: bot nhóm hệ thống đòi đúng chữ "Hệ thống" (thử thật 29/12: chữ thường bị 19024, tiêu đề/thân/nhãn đều được đọc) -> nhãn nhỏ góc thẻ
    if (dich === 'he_thong' && !coTuKhoa_(tieuDe + ' ' + (lon || '') + ' ' + (nho || ''))) the.card.header.text_tag_list = [{ tag: 'text_tag', text: { tag: 'plain_text', content: 'Hệ thống' }, color: 'neutral' }];
    kq = postLark(url, the);
  } catch (e) { kq = { ok: false, loi: 'dung_the: ' + e }; }
  if (!kq.ok) {
    if (thieuTuKhoa_(kq)) nk('the_thieu_tu_khoa', 'nơi tổng', dich, 'Lark từ chối thẻ vì thiếu từ khoá, gửi tin chữ · ' + sach(tieuDe, 80));
    kq = postLark(url, { msg_type: 'text', content: { text: chu } });
  }
  if (!kq.ok && xepGuiLai_(dich, chu, 'nơi tổng', kq.loi)) kq.gui_lai = true;   // 1.1.8
  return kq;
}

/* ------------- 1.2: TIN DỰ PHÒNG GIỐNG HỆT MÁY, CHỈ GHI MÃ ĐƠN ------------------------------------------------
   Máy (shopee.user.js / tiktok.user.js) soạn tin chữ rồi lúc gửi dựng thành thẻ bằng hàm the(mau, tieuDe, than, chan, lon).
   theMay_ chép đúng hàm đó (cùng thẻ, cùng cỡ chữ). Tin dự phòng: chỗ tên hàng thay bằng MÃ ĐƠN, không có ĐVVC (Nhanh.vn chỉ
   ghi "Hỏa Tốc"), chân thẻ thêm " · dự phòng" (HOP-DONG.md). Tin chữ (gửi khi Lark từ chối thẻ, và để nơi tổng nhận loại tin /
   chống trùng) giữ đúng mẫu chữ của máy, chỗ tên hàng là DP.HANG. */
function boMd_(s) { return String(s || '').replace(/([*_~`\[\]])/g, '\\$1'); }
function theMay_(mau, tieuDe, than, chan, lon) {
  const el = [];
  if (lon) el.push({ tag: 'markdown', content: '**' + lon + '**', text_size: 'heading' });
  if (than) el.push({ tag: 'markdown', content: than });
  if (chan) el.push({ tag: 'markdown', content: "<font color='grey'>" + boMd_(chan) + '</font>', text_size: 'notation' });
  return { msg_type: 'interactive', card: { schema: '2.0',
    header: { template: mau, title: { tag: 'plain_text', content: tieuDe, text_size: 'normal' } },
    body: { elements: el } } };
}
/* 1.3.3: THẺ MẪU MỚI (anh Cao chốt 29/12 14:57) cho mọi tin nơi tổng tự dựng: tiêu đề thẻ = dòng 1; dòng phụ chữ to
   ('notation' 12px ≈ 80% tiêu đề 16px, anh Cao 29/12 15:37); dòng nhỏ (vd "@Tất cả", nhiều dòng chi tiết) cùng cỡ, đặt TRƯỚC. */
function shopMoi_(san, shop) { return String(shop || '') + (san === 'shopee' ? '🟠' : san === 'tiktok' ? '⚫' : ''); }   // "SMH🟠", "THHX⚫"
function theMoi_(mau, tieuDe, lon, nho) {
  const el = [];
  // 1.3.3 (anh Cao 29/12 15:37): dòng 1 = tiêu đề cỡ mặc định (16px đậm, như thẻ cũ), dòng phụ 'notation' 12px (~80%)
  if (nho) el.push({ tag: 'markdown', content: String(nho), text_size: 'notation' });
  if (lon) el.push({ tag: 'markdown', content: String(lon), text_size: 'notation' });
  return { msg_type: 'interactive', card: { schema: '2.0',
    header: { template: mau, title: { tag: 'plain_text', content: tieuDe } },
    body: { elements: el } } };
}
function dpHm_(t) { return Utilities.formatDate(new Date(t), CFG.TZ, 'HH:mm'); }
function dpDm_(t) { return Utilities.formatDate(new Date(t), CFG.TZ, 'dd/MM'); }
function dpDmy_(t) { return Utilities.formatDate(new Date(t), CFG.TZ, 'dd/MM/yyyy'); }
// Nhãn "Trước 7h30" như máy (nhanTruocGio): quá đầu ca hơn 20 phút thì ghi giờ hiện tại.
// 1.3.3: nhãn lấy theo CFG.GIO_BD (7:30 -> "7h30"), không viết cứng "7h40" nữa.
function nhanGioBd_() { return Math.floor(CFG.GIO_BD / 60) + 'h' + ('0' + (CFG.GIO_BD % 60)).slice(-2); }
function dpNhanTruoc_(now) { return now - dauCaHomNay(now) < 20 * 60000 ? nhanGioBd_() : dpHm_(now); }
/* ---------- 1.3.6: TÊN HÀNG CHO TIN DỰ PHÒNG (anh Cao 31/12 18:03: "khi nhanhvn chưa đồng bộ mã, thì bạn cứ lưu sẵn trong
   kho riêng của bạn tự tạo, để tự chuyển đổi trước, nhất là các mã bán chạy") ----------
   Nguồn tên, ưu tiên từ trên xuống (không có thì tin ghi mã đơn như cũ):
   1) "ds": Đơn sàn Nhanh.vn của CHÍNH đơn đó (script Nhanh.vn dự phòng trên trình duyệt gửi kèm d.hang) – đúng như máy sàn.
   2) "kho": KHO TÊN riêng = bảng đổi (gian hàng sàn + sản phẩm Nhanh.vn) -> [tên như máy sàn báo, hệ số số lượng], dựng từ Đơn sàn
      30 ngày (KHO|0..9, mỗi ô ≤ 8,5 KB). Chỉ dùng khi MỌI dòng hàng của đơn đều có trong kho; sản phẩm Nhanh.vn ứng với nhiều
      tên sàn (Nhanh gộp màu / loại) ghi 0 = không dùng, không đoán. Kho tự học thêm từ cặp script Nhanh.vn gửi (d.cap).
   3) bảng đơn (máy sàn đã báo đơn này trước khi tắt) cho tin huỷ / giao thất bại / gấp.
   Tên như máy: Shopee tên phân loại, TikTok mã SKU; bỏ món 0đ; món giá cao trước; gộp món trùng; "TÊN xN, TÊN2 xM". */
const KHO_O = 10, KHO_MIN_N = 3;   // dùng 1 dòng kho khi đã thấy ≥ 3 đơn cùng tên (đo 30 ngày: 0 tên sai trên 162 đơn hoả tốc)
let KHO_NHO_ = null;
function khoDoc_() {
  if (KHO_NHO_) return KHO_NHO_;
  const k = {};
  for (let i = 0; i < KHO_O; i++) { const x = docJ('KHO|' + i, null); if (x) Object.keys(x).forEach(function (a) { k[a] = x[a]; }); }
  KHO_NHO_ = k; return k;
}
function khoGhi_(k) {   // chia ô ≤ 8,5 KB; quá 10 ô thì bỏ dòng ít bán nhất (cuối danh sách đã xếp theo số bán)
  const ks = Object.keys(k), o = [{}];
  ks.forEach(function (a) { let c = o[o.length - 1]; c[a] = k[a]; if (soByte(JSON.stringify(c)) > 8500) { delete c[a]; o.push({}); o[o.length - 1][a] = k[a]; } });
  const p = P();
  for (let i = 0; i < KHO_O; i++) { if (o[i] && Object.keys(o[i]).length) p.setProperty('KHO|' + i, JSON.stringify(o[i])); else p.deleteProperty('KHO|' + i); }
  KHO_NHO_ = null;
  return Math.min(o.length, KHO_O);
}
function dsSp_(o) { const x = o && o.products; return Array.isArray(x) ? x : Object.keys(x || {}).map(function (k) { return x[k]; }); }
function idSp_(x) { const v = x && (x.productId != null ? x.productId : x.id != null ? x.id : x.product && x.product.id); return v == null ? '' : String(v); }
// Ghép tên từ danh sách { t: tên, q: số lượng, g: đơn giá }: bỏ 0đ (nếu còn món khác), gộp trùng, giá cao trước.
function ghepTen_(ds) {
  const co = ds.filter(function (x) { return Number(x.g) > 0; }), dung = co.length ? co : ds, gop = {}, thu = [];
  dung.forEach(function (x) { const t = String(x.t || '').replace(/\s+/g, ' ').trim(); if (!t) return; if (!gop[t]) { gop[t] = { t: t, q: 0, g: Number(x.g) || 0 }; thu.push(gop[t]); } gop[t].q += Number(x.q) || 1; gop[t].g = Math.max(gop[t].g, Number(x.g) || 0); });
  thu.sort(function (a, b) { return b.g - a.g; });
  return thu.map(function (x) { return x.t + ' x' + x.q; }).join(', ').slice(0, 150);
}
// Tên từ kho cho 1 đơn Nhanh.vn API (o). Thiếu 1 dòng / dòng mơ hồ -> ''.
function hangTuKho_(o) {
  try {
    const ch = (o && o.channel) || {}, shopId = String(ch.shopId || ''), sp = dsSp_(o), k = khoDoc_();
    if (!shopId || !sp.length) return '';
    const ds = [], coGia = sp.some(function (x) { return Number(x.price) > 0; });
    for (let i = 0; i < sp.length; i++) {
      if (coGia && !(Number(sp[i].price) > 0)) continue;              // dòng 0đ (quà) bỏ như máy
      const v = k[shopId + '|' + idSp_(sp[i])];
      if (!v || !v[0] || (v[2] !== undefined && Number(v[2]) < KHO_MIN_N)) return '';
      ds.push({ t: v[0], q: Math.round((Number(sp[i].quantity) || 1) * (Number(v[1]) || 1)), g: Number(sp[i].price) || 0 });
    }
    return ghepTen_(ds);
  } catch (e) { return ''; }
}
// Kho tự học: cap = [[khoá, tên, hệ số], ...] script Nhanh.vn tính từ Đơn sàn của đơn vừa thấy. Khoá mới -> thêm (đầu danh sách);
// khác tên / hệ số đang có -> 0 (mơ hồ, thôi dùng). Trả số dòng đổi.
function khoHoc_(cap, nguon) {
  if (!Array.isArray(cap) || !cap.length) return 0;
  const k = khoDoc_(), them = {}, doi = [];
  cap.slice(0, 20).forEach(function (c) {
    if (!Array.isArray(c) || !/^\d{3,20}\|\d{1,15}$/.test(String(c[0] || ''))) return;
    const a = String(c[0]), t = sach(c[1], 80), f = Number(c[2]) || 1;
    if (!t) return;
    if (!(a in k)) { them[a] = [t, f, 1]; doi.push(a + ' = ' + t); }
    else if (k[a] && (k[a][0] !== t || Number(k[a][1] || 1) !== f)) { k[a] = 0; doi.push(a + ' mơ hồ'); }
    else if (k[a] && k[a][2] !== undefined) { k[a] = [k[a][0], k[a][1], Number(k[a][2]) + 1]; them[a] = k[a]; }   // thêm 1 lần thấy
  });
  if (!doi.length && !Object.keys(them).length) return 0;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return 0;
  try { KHO_NHO_ = null; const k2 = khoDoc_(); Object.keys(k).forEach(function (a) { if (k[a] === 0) k2[a] = 0; }); Object.keys(them).forEach(function (a) { if (k2[a] !== 0) k2[a] = them[a]; }); khoGhi_(k2); }   // đọc lại trong khoá rồi ghi
  finally { lock.releaseLock(); }
  if (doi.length) nk('kho_ten', nguon || 'nơi tổng', 'tự học', sach(doi.join(' · '), 160));
  return doi.length;
}
// Script Nhanh.vn dự phòng 1.2 dựng lại cả kho mỗi ngày từ Đơn sàn + đơn Nhanh.vn 30 ngày (xếp theo số đơn, bán chạy trước) và gửi lên.
// Thay hẳn kho cũ. Kiểm từng dòng; kho rỗng / hỏng thì giữ kho cũ.
function khoNap_(may, d) {
  const x = d && d.kho;
  if (!x || typeof x !== 'object') return { ok: false, loi: 'kho_rong' };
  const k = {}; let so = 0, dung = 0, mo = 0;
  Object.keys(x).slice(0, 1500).forEach(function (a) {
    if (!/^\d{3,20}\|\d{1,15}$/.test(a)) return;
    const v = x[a];
    if (v === 0) { k[a] = 0; mo++; so++; return; }
    if (!Array.isArray(v) || !sach(v[0], 80) || !(Number(v[1]) > 0 && Number(v[1]) <= 100)) return;
    k[a] = [sach(v[0], 80), Number(v[1]), Math.max(1, Math.floor(Number(v[2]) || 1))]; so++; if (k[a][2] >= KHO_MIN_N) dung++;
  });
  if (so < 20) { nk('kho_ten_loi', may.ten, 'nạp kho', 'chỉ ' + so + ' dòng hợp lệ, giữ kho cũ'); return { ok: false, loi: 'kho_it' }; }
  const lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) return { ok: false, loi: 'khoa_ban' };
  let o = 0; try { o = khoGhi_(k); } finally { lock.releaseLock(); }
  nk('kho_ten', may.ten, 'nạp kho', so + ' dòng (' + dung + ' dùng được, ' + mo + ' mơ hồ) · ' + o + ' ô' + (d.ghi ? ' · ' + sach(d.ghi, 80) : ''));
  return { ok: true, so: so, dung: dung };
}
// Nhớ tên dự phòng theo mã đơn 72 giờ (TEN_DP ≤ 8,5 KB) cho các tin sau (đã xử lý, huỷ, gấp…). nguon 'ds' thắng 'kho'.
function tenDpGhi_(ds) {   // ds = [{ ma, hang, hn }]
  const moi = (ds || []).filter(function (x) { return x && x.ma && x.hang; });
  if (!moi.length) return;
  const t = docJ('TEN_DP', {}), now = Date.now();
  let doi = false;
  moi.forEach(function (x) { const cu = t[x.ma]; if (!cu || (x.hn === 'ds' && cu[2] !== 'ds') || (cu[0] !== x.hang && x.hn === cu[2])) { t[x.ma] = [String(x.hang).slice(0, 150), now, x.hn || 'kho']; doi = true; } });
  if (!doi) return;
  Object.keys(t).forEach(function (m) { if (now - t[m][1] > GIU_THEO_DOI_MS) delete t[m]; });
  const ks = Object.keys(t).sort(function (a, b) { return t[a][1] - t[b][1]; });
  while (ks.length > 1 && soByte(JSON.stringify(t)) > 8500) delete t[ks.shift()];
  ghiJ('TEN_DP', t);
}
function tenDp_(ma) { const v = docJ('TEN_DP', {})[ma]; return v ? v[0] : ''; }
// Tên hàng máy sàn đã ghi trong bảng đơn (r.sp), bỏ chữ thay thế của dự phòng.
function tenBang_(r) { const v = r && r.sp ? String(r.sp) : ''; return !v || /chưa đọc|dự phòng|^[0-9A-Z]{10,22}$/.test(v) ? '' : v; }
// loai: 'don' đơn mới · 'xl' ĐÃ XỬ LÝ trong N phút · 'gap' GẤP còn N phút · 'qh' QUÁ HẠN · 'huy' / 'huy_xl' ĐÃ HUỶ (SAU KHI XỬ LÝ)
//       · 'gop' tin gộp đầu ngày. o = { ma, san, shop, tc (giờ đặt ms), goc (mốc tính hạn ms), phut, ds (mã, cho 'gop'), now }
// Trả { text, body }. Dựng thẻ lỗi -> body = null (gửi chữ trơn) và ghi nhật ký.
function tinDuPhong_(loai, o) {
  const TEN = o.shop + ' ' + tenSan(o.san), ma = o.ma || '';
  let hang = '';                                                         // 1.3.6: tên hàng (Đơn sàn / kho riêng / bảng đơn)
  try { hang = loai === 'gop' ? '' : String(o.hang || tenDp_(ma) || '').trim(); } catch (e) { hang = ''; }
  const tieu = hang || ma;                                               // tiêu đề thẻ: tên hàng nếu có, không thì mã đơn
  const tc = Number(o.tc) || Number(o.goc) || 0, goc = Number(o.goc) || tc;
  const ttTre = tc && goc > tc + 300000;                                // như máy gocHan: thanh toán trễ hơn giờ đặt quá 5 phút
  const moc = tc ? dpHm_(tc) + ' - ' + dpDmy_(tc) + ' - ' : '';
  let text = '', the = null;
  if (loai === 'don') text = '1 đơn hoả tốc ' + TEN + ': ' + DP.HANG + '\n' + moc + ma + (ttTre ? ' (thanh toán ' + dpHm_(goc) + ')' : '');
  else if (loai === 'xl') text = 'ĐÃ XỬ LÝ trong vòng ' + (o.khoang ? 'khoảng ' : '') + o.phut + ' phút (1 đơn hoả tốc ' + TEN + ': ' + DP.HANG + ' | ' + ma + ')';
  else if (loai === 'gap') text = '(GẤP) ' + ma + ' ' + TEN + ' chỉ còn ' + o.phut + ' phút để xử lý đơn hoả tốc <at user_id="all">Tất cả</at>';
  else if (loai === 'qh') text = '(GẤP) ' + ma + ' ' + TEN + ' ĐÃ QUÁ HẠN xử lý đơn hoả tốc';
  else if (loai === 'huy' || loai === 'huy_xl') text = 'ĐÃ HUỶ ' + (loai === 'huy_xl' ? 'SAU KHI XỬ LÝ ' : '') + '1 đơn hoả tốc ' + TEN + '\n(' + DP.HANG + '\n' + moc + ma + ')';
  else if (loai === 'gtb') text = 'GIAO THẤT BẠI 1 đơn hoả tốc ' + TEN + '\n(' + DP.HANG + '\n' + moc + ma + ')';   // 1.2.2
  else if (loai === 'gop') text = '✅ Trước ' + dpNhanTruoc_(o.now || Date.now()) + ' đã xử lý ' + o.ds.length + ' đơn hoả tốc\n' + o.ds.join('\n');
  // 1.3.3 (mẫu chốt 29/12 14:57, MAU-CHOT-2912.md): thẻ mới = tiêu đề (dòng 1) + dòng phụ 12px + dòng nhỏ
  // (nếu có, đặt trước dòng to). Shop viết liền "SMH🟠"; không chữ "hoả tốc"; dự phòng không có tên hàng/ĐVVC nên dùng mã đơn.
  // Tin chữ ở trên GIỮ NGUYÊN mẫu cũ (chống trùng, bảng đơn, gửi khi Lark từ chối thẻ).
  try {
    const TM = shopMoi_(o.san, o.shop), gioDat = tc ? dpHm_(tc) + ' ' + dpDm_(tc) : '';
    const dongShop = TM + (gioDat ? ' ' + gioDat : '') + ' · ' + boMd_(ma);          // "[shop] [giờ đặt] · [mã đơn]" (không ĐVVC)
    if (loai === 'don') the = theMoi_('orange', '🔥' + TM + tieu, (gioDat ? gioDat + ' · ' : '') + (hang ? boMd_(ma) : 'chưa có tên hàng'));
    else if (loai === 'xl') the = theMoi_('green', '✅Đã xử lý sau ' + (o.khoang ? 'khoảng ' : '') + o.phut + ' phút: ' + tieu, dongShop);
    else if (loai === 'gap') the = theMoi_('red', '🚨Còn ' + o.phut + ' phút: ' + tieu, dongShop, '<at id=all></at>');
    else if (loai === 'qh') the = theMoi_('red', '⛔Quá hạn: ' + tieu, dongShop);
    else if (loai === 'huy' || loai === 'huy_xl') the = theMoi_('grey', (loai === 'huy_xl' ? '❌Đã huỷ sau xử lý: ' : '❌Đã huỷ: ') + tieu, dongShop);
    else if (loai === 'gtb') the = theMoi_('red', '↩️Giao thất bại: ' + tieu, dongShop);
    else if (loai === 'gop') the = theMoi_('green', '✅Trước ' + dpNhanTruoc_(o.now || Date.now()) + ' đã xử lý ' + o.ds.length + ' đơn: ' + TM, boMd_(o.ds.join('\n')));
  } catch (e) { the = null; nk('the_loi', 'nơi tổng', ma, loai + ' · ' + String(e && e.message || e) + ' · gửi chữ trơn'); }
  return { text: text, body: the };
}
// Gửi 1 tin dự phòng vào nhóm Hoả tốc (qua guiTin: chống trùng + đặt dấu + ghi bảng đơn).
// 1.2 (E16): Lark từ chối / lỗi mạng -> xếp hàng GUI_LAI (gửi lại 1, 2, 4, 8, 15… phút tới 6 giờ), dấu GL|mã để các bước
// khác không tạo lại cùng tin trong lúc chờ gửi lại. Không xếp được (khoá bận) -> trả lỗi, lượt sau tự thử lại.
function guiDuPhong_(ten, tin, ma) {
  const kq = guiTin({ ten: ten }, { dich: 'don', text: tin.text, body: tin.body });
  if (kq.ok) return kq;
  if (xepGuiLai_('don', tin.text, ten, kq.loi, tin.body)) {
    try { CacheService.getScriptCache().put('GL|' + ma, '1', 21600); } catch (e) {}
    nk('du_phong_gui_lai', ten, ma, sach(kq.loi, 80) + ' · đã xếp hàng gửi lại');
    return { ok: true, gui_lai: true, loi: kq.loi };
  }
  return kq;
}

/* ------------------------ đơn dự phòng từ Nhanh.vn ------------------------ */
// Máy Nhanh.vn (nhanh-hoatoc.user.js) hoặc nơi tổng tự đọc Nhanh.vn API gửi 1 mã đơn hoả tốc vào hàng chờ CHO_NHANH.
// 1.2: mỗi đơn mang tc (giờ đặt ms), tt (giờ thanh toán nếu Nhanh.vn có ghi), xl (lúc ĐẦU thấy carrierCode = kho đã xử lý),
// st (trạng thái Nhanh.vn) và lm (nơi tổng đọc API liền mạch lúc thấy đơn) để tính mốc + loại tin như máy.
// Nhận các trường của nhanh-hoatoc.user.js 1.0.8 (v: 2): gio_dat, gio_tt, da_xl, thay_xl, tt_nhanh; bản cũ chỉ có text thì
// đọc giờ đặt từ dòng "HH:mm - dd/MM/yyyy - MÃ". Đơn đã có trong hàng chờ: cập nhật trạng thái / đã xử lý (máy gửi lại 30 phút/lần).
function donDuPhong(may, d) {
  const ma = String(d.ma || '').trim();
  if (!/^[0-9A-Z]{10,22}$/.test(ma)) return { ok: false, loi: 'ma_la' };
  donGhiNhanh(may, d);
  // 1.3.6: tên hàng gửi kèm (Đơn sàn / kho) + kho tự học
  const hang = sach(d.hang, 150), hn = d.hn === 'ds' ? 'ds' : 'kho';
  if (hang) { try { tenDpGhi_([{ ma: ma, hang: hang, hn: hn }]); } catch (e) {} }
  if (d.cap) { try { khoHoc_(d.cap, may.ten); } catch (e) { nk('kho_ten_loi', may.ten, ma, String(e && e.message || e)); } }
  if (CacheService.getScriptCache().get('M|' + ma) || P().getProperty('DB|' + ma)) { nk('du_phong', may.ten, d.san + ' ' + d.shop, ma + ' · máy sàn / nhóm đã có tin'); return { ok: true, da_bao: true }; }
  const tach = donTach(d.text), tc = Number(d.gio_dat) || Number(d.tc) || (tach && tach.tc) || 0;
  const moi = { tt: Number(d.gio_tt) || 0, xl: d.da_xl ? (Number(d.thay_xl) || Date.now()) : 0, st: Number(d.tt_nhanh) || 0 };
  let boCho = [], daCo = false;
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const ds = docJ('CHO_NHANH', []);
    const cu = ds.filter(function (x) { return x.ma === ma; })[0];
    if (cu) {
      daCo = true;
      let doi = false;
      if (moi.xl && !cu.xl) { cu.xl = moi.xl; doi = true; }
      if (moi.st && moi.st !== cu.st) { cu.st = moi.st; cu.stT = Date.now(); doi = true; }
      if (moi.tt && !cu.tt) { cu.tt = moi.tt; doi = true; }
      if (hang && (!cu.hang || (hn === 'ds' && cu.hn !== 'ds'))) { cu.hang = hang; cu.hn = hn; doi = true; }   // 1.3.6
      if (doi) boCho = ghiCho_(ds);
    } else {
      const x = { ma: ma, san: String(d.san || ''), shop: String(d.shop || ''), text: String(d.text || '').slice(0, 300), t: Date.now(), may: may.ten, tc: tc, lm: d.lm ? 1 : 0 };
      if (hang) { x.hang = hang; x.hn = hn; }
      if (moi.tt) x.tt = moi.tt; if (moi.xl) x.xl = moi.xl; if (moi.st) { x.st = moi.st; x.stT = Date.now(); }
      ds.push(x);
      boCho = ghiCho_(ds);
    }
  } finally { lock.releaseLock(); }
  nkBoCho_(boCho);
  if (daCo) return { ok: true, dang_cho: true };
  nk('du_phong', may.ten, d.san + ' ' + d.shop, ma + ' · vào hàng chờ (đặt ' + (tc ? ngayGio(tc) : '?') + (moi.tt ? ', thanh toán ' + ngayGio(moi.tt) : '') + (moi.xl ? ', đã xử lý' : '') + (moi.st ? ', Nhanh.vn ' + moi.st : '') + '), máy sàn chưa nhắc mã');
  return { ok: true, cho: true };
}
// 1.1.1: giữ hàng chờ dưới 9 KB/ô (giới hạn Script Properties): quá thì rút gọn tin, rồi mới bỏ đơn cũ nhất.
function ghiCho_(ds) {
  while (ds.length > 60) ds.shift();
  if (soByte(JSON.stringify(ds)) > 8500) ds.forEach(function (x) {   // rút gọn dòng mặt hàng, giữ dòng giờ + mã đơn
    const d = String(x.text || '').split('\n');
    if (d[0].length > 100) d[0] = d[0].slice(0, 100) + '…';
    x.text = d.join('\n').slice(0, 300);
    if (x.hang) x.hang = String(x.hang).slice(0, 80);                 // 1.3.6
  });
  const bo = [];
  while (ds.length > 1 && soByte(JSON.stringify(ds)) > 8500) bo.push(ds.shift());
  ghiJ('CHO_NHANH', ds);
  return bo;                                                         // ghi nhật ký SAU khi nhả khoá (nk tự lấy khoá)
}
function nkBoCho_(bo) { (bo || []).forEach(function (b) { nk('du_phong_bo', 'nơi tổng', b.san + ' ' + b.shop, b.ma + ' · hàng chờ đầy, bỏ đơn cũ nhất'); }); }
// 1.2 (tuỳ chọn, mặc định TẮT): Script Property DP_GIU_TT = các trạng thái Nhanh.vn coi là "chưa xác nhận / có thể chưa thanh
// toán" (vd "54,55,57"), đơn ở trạng thái đó không báo thay. Lý do: máy chỉ thấy đơn đã thanh toán, còn Nhanh.vn có nhận đơn chưa
// thanh toán (vd 261221FFSAMDHA Shopee 21/12: chưa từng sang "chờ lấy hàng", nơi tổng 1.1.6 vẫn báo thay; TikTok 587230379183473789
// huỷ vì "trễ hạn thanh toán" 24 giờ sau). CHƯA đo được Nhanh.vn ghi mã nào cho đơn chưa thanh toán, nên chưa bật.
function dpGiuTT_() {
  const v = String(P().getProperty('DP_GIU_TT') || '').trim();
  return v ? v.split(/[^0-9]+/).filter(String).map(Number) : [];
}
// 1.2: mốc tính giờ của đơn dự phòng, như máy: giờ đặt; đơn hiện ra trên Nhanh.vn trễ hơn giờ đặt quá 15 phút trong lúc nơi tổng
// đang đọc liền mạch = khách thanh toán trễ -> mốc = lúc hiện ra (như tiktok.user.js gioThanhToan). Không có giờ đặt -> lúc vào hàng chờ.
function gocDuPhong_(x) {
  const tc = Number(x.tc) || ((donTach(x.text) || {}).tc) || 0, t = Number(x.t) || 0;   // đơn vào hàng chờ từ bản 1.1.10: đọc giờ đặt từ tin
  if (!tc) return t;
  if (Number(x.tt) > tc + 300000) return Number(x.tt);                // Nhanh.vn có ghi giờ thanh toán (như máy gocHan: trễ hơn 5 phút)
  if (x.lm && t - tc > DP.PHUT_THANH_TOAN_TRE * 60000) return t;
  return tc;
}
// 1.2: BÁO THAY (E3, E6). Mỗi đơn trong hàng chờ:
//   - máy sàn đã nhắc mã (M|), nhóm đã biết đơn (DB| / bảng đơn), đang chờ gửi lại (GL|) -> bỏ.
//   - Nhanh.vn ghi trạng thái xong/huỷ/đang giao (NH_XONG) -> bỏ (luật 1: huỷ trước khi báo thì không báo).
//   - ngoài giờ canh: GIỮ tới đầu ca 7:30 (1.3.3; trước 7:40) (1.1.x bỏ luôn, E11), quá 14 giờ mới bỏ.
//   - đơn đặt trước đầu ca (7:30) mà kho đã xử lý (carrierCode) -> thuộc tin gộp đầu ngày, không báo lẻ.
//   - mốc = max(giờ đặt/thanh toán, đầu ca 7:30 hôm nay) (máy chỉ thấy đơn từ đầu ca). Máy của shop mất tín hiệu -> báo sau mốc + 1 phút
//     (như máy treo đơn 1 phút). Máy còn tín hiệu -> chờ máy Shopee 5 / TikTok 8 phút tính từ mốc.
//   - có carrierCode -> "ĐÃ XỬ LÝ trong vòng N phút" (N = mốc -> lần đầu thấy carrierCode), không thì tin đơn mới. Chỉ ghi mã.
function xuLyChoNhanh(now, snap) {
  const ds = docJ('CHO_NHANH', []);
  if (!ds.length) return;
  const c = CacheService.getScriptCache(), bo = {};
  const tt = docJ('NAPI_TT', {}), nhOk = docJ('NHANH_OK', null), nhTuoi = nhOk ? now - nhOk.t : 1e12;
  const tatCa = snap || P().getProperties(), gio = trongGio(now), dauCa = dauCaHomNay(now);
  const boLy = function (x, ly) { bo[x.ma] = 1; nk('du_phong_bo', 'nơi tổng', x.san + ' ' + x.shop, x.ma + ' · ' + ly); };
  ds.forEach(function (x) {
    if (c.get('M|' + x.ma)) { bo[x.ma] = 1; return; }                // máy sàn đã nhắc mã này
    const dbT = tatCa['DB|' + x.ma] || P().getProperty('DB|' + x.ma);
    if (dbT) { boLy(x, 'nhóm đã biết đơn (' + ngayGio(Number(dbT)) + '), không báo thay'); return; }
    const daCo = donTim_(tatCa, x.ma, now);                          // 1.1.8: bảng đơn ghi đã báo nhóm (Cache M| chỉ giữ 6 giờ)
    if (donDaBao_(daCo)) { boLy(x, 'đã báo nhóm lúc ' + ngayGio(daCo.b || (daCo.ng[0] && daCo.ng[0][1])) + ', không báo thay'); return; }
    if (c.get('GL|' + x.ma)) { boLy(x, 'tin dự phòng đang ở hàng gửi lại'); return; }
    const t = tt[x.ma] || null, st = (t && t[0]) || x.st || 0, cc = (t && t[2]) || x.xl || 0;   // nơi tổng đọc API trước, máy Nhanh.vn dự phòng
    if (st && NH_XONG.indexOf(st) >= 0) { boLy(x, 'Nhanh.vn ghi trạng thái ' + st + (BC.HUY.indexOf(st) >= 0 ? ' (đã huỷ)' : ' (đã xong / đang giao)') + ', không báo thay'); return; }
    if (!gio) { if (now - x.t > 14 * 3600000) boLy(x, 'quá 14 giờ ngoài giờ canh'); return; }
    if (st && !cc && dpGiuTT_().indexOf(st) >= 0) {                 // (tuỳ chọn) Nhanh.vn ghi chưa xác nhận: có thể khách chưa thanh toán
      lanMot('DPGIU|' + x.ma, function () { nk('du_phong_giu', 'nơi tổng', x.san + ' ' + x.shop, x.ma + ' · Nhanh.vn ghi ' + st + ' (chưa xác nhận, có thể chưa thanh toán): giữ, chưa báo thay'); });
      if (now - x.t > 14 * 3600000) boLy(x, 'Nhanh.vn ghi ' + st + ' quá 14 giờ');
      return;
    }
    const goc = gocDuPhong_(x);
    if (cc && goc < dauCa) {                                         // đơn đêm đã xử lý: tin gộp đầu ngày lo
      const g = c.get('GOP|' + x.san + '|' + x.shop + '|' + ngayVN(now));
      if (g || now >= dauCa + 50 * 60000) boLy(x, 'đặt trước ' + gioPhut(dauCa) + ', kho đã xử lý: thuộc tin gộp đầu ngày (' + (g === 'nt' ? 'nơi tổng đã gộp' : g ? 'máy canh, máy tự gộp' : 'hết giờ gộp') + ')');
      return;
    }
    const song = mayDangCanh_(tatCa, now, x.san, x.shop);
    const moc = Math.max(goc, dauCa), cho = (song ? (DP.PHUT_CHO_MAY[x.san] || 5) : DP.PHUT_GIU) * 60000;
    if (now < moc + cho) return;                                     // còn trong thời gian chờ máy
    if (song && nhTuoi > 3 * 60000 && now - x.t < 30 * 60000) return;   // Nhanh chưa đọc lại được, máy sàn vẫn canh: chờ thêm
    const phut = cc ? Math.max(1, Math.ceil((cc - goc) / 60000)) : 0;
    const tin = tinDuPhong_(cc ? 'xl' : 'don', { ma: x.ma, san: x.san, shop: x.shop, tc: x.tc || goc, goc: goc, phut: phut, hang: x.hang || '' });
    nk('du_phong_bao', 'Nhanh.vn', x.san + ' ' + x.shop, x.ma + ' · ' + (song ? 'máy sàn còn tín hiệu nhưng chưa báo sau ' + Math.round((now - moc) / 60000) + ' phút' : 'máy sàn mất tín hiệu')
      + ' · báo thay ' + (cc ? 'ĐÃ XỬ LÝ trong ' + phut + ' phút' : 'đơn mới') + ' · Nhanh.vn ' + (st || '?') + (t ? '' : ' (nơi tổng chưa đọc trạng thái)')
      + ' · tên hàng: ' + (x.hang ? (x.hn === 'ds' ? 'Đơn sàn' : 'kho riêng') : (tenDp_(x.ma) ? 'đã nhớ' : 'chưa có, ghi mã đơn')));
    const kq = guiDuPhong_('Nhanh.vn', tin, x.ma);
    if (kq.ok) bo[x.ma] = 1;
    else if (now - moc >= 60 * 60000) boLy(x, 'gửi lỗi suốt 60 phút: ' + sach(kq.loi, 60));
  });
  if (!Object.keys(bo).length) return;
  // Gộp với bản mới nhất trong khoá: đơn máy vừa gửi vào lúc đang báo (donDuPhong) không bị ghi đè mất.
  let boCho = [];
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    boCho = ghiCho_(docJ('CHO_NHANH', []).filter(function (x) { return !bo[x.ma]; }));
  } finally { lock.releaseLock(); }
  nkBoCho_(boCho);
}

// 1.1.7: có máy sàn (tab sàn / chạy ké, không tính Nhanh) đang canh shop này không.
function mayDangCanh_(tatCa, now, san, shop) {
  return Object.keys(tatCa).some(function (k) {
    const a = k.split('|');                                          // S|san|shop|nguon|token
    if (a[0] !== 'S' || a[1] !== san || a[2] !== shop || a[3] === 'nhanh') return false;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return false; }
    if (!v) return false;
    if (dangCanh(now)(v)) return true;
    // 1.3.2 (đơn 588068535257760930 sáng 28/12): 15 phút đầu ca, máy còn gửi tín hiệu "ngoài giờ" đều = máy đang vào ca
    // (TikTok đọc vòng đầu lúc 7:42–7:44) -> coi là còn canh, chờ máy báo (TikTok 8 phút) thay vì báo thay sau 1 phút.
    return v.tt === 'ngoai_gio' && now - v.t <= cuaSo(v.ck) && now >= dauCaHomNay(now) && now < dauCaHomNay(now) + 15 * 60000;
  });
}

// 1.2: hạn rơi Chủ nhật (giờ VN) -> máy bỏ GẤP (BO_GAP_KHI_HAN_CHU_NHAT), dự phòng cũng bỏ.
function laChuNhat_(t) { return new Date(ngayVN(t) + 'T12:00:00+07:00').getUTCDay() === 0; }
// 1.3.1: một chỗ chung "ngày không tính hạn" (nay = Chủ nhật; sau thêm ngày lễ/Tết vào đây là đủ cho bảng đơn).
function hanMien_(han) { return !!han && (laChuNhat_(han) || laNgayNghi_(han)); }
// 1.3.2: ngày nghỉ lễ/Tết anh Cao nhập ở trang (Script Property NGAY_NGHI = JSON ["yyyy-mm-dd", ...]).
let NGHI_BO_NHO_ = null;
function docNghi_(docLai) {                                             // docLai: đọc thẳng Script Property (khi sửa)
  if (NGHI_BO_NHO_ && !docLai) return NGHI_BO_NHO_;
  let a = []; try { a = JSON.parse(P().getProperty('NGAY_NGHI') || '[]'); } catch (e) { a = []; }
  NGHI_BO_NHO_ = (Array.isArray(a) ? a : []).filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x); });
  return NGHI_BO_NHO_;
}
function ghiNghi_(a) {
  const bo = ngayVN(Date.now() - 40 * 86400000);
  a = a.filter(function (x, i) { return /^\d{4}-\d{2}-\d{2}$/.test(x) && x >= bo && a.indexOf(x) === i; }).sort().slice(-100);
  P().setProperty('NGAY_NGHI', JSON.stringify(a)); NGHI_BO_NHO_ = a; return a;
}
function laNgayNghi_(t) { return docNghi_().indexOf(ngayVN(t)) !== -1; }
function nghiChoMay_() { const tu = ngayVN(Date.now() - 2 * 86400000); return docNghi_().filter(function (x) { return x >= tu; }).slice(0, 60); }
function chuNgay_(x) { const d = new Date(x + 'T12:00:00+07:00'); return x.slice(8, 10) + '/' + x.slice(5, 7) + '/' + x.slice(0, 4) + ' (' + ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getUTCDay()] + ')'; }
// 1.3.1: công tắc tin ĐÃ QUÁ HẠN vào nhóm (mặc định tắt) + mã cài đặt do anh Cao tự đặt (chỉ lưu bản băm).
function baoGapNhom_() { try { return P().getProperty('CAI_GAP_NHOM') !== '0'; } catch (e) { return true; } }
function baoQuaHanNhom_() { try { return P().getProperty('CAI_QH_NHOM') === '1'; } catch (e) { return false; } }
function bamMaCai_(ma) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'tdg-noi-tong|' + String(ma), Utilities.Charset.UTF_8)); }
// Gọi từ trang (google.script.run). viec: 'dat_ma' (lần đầu, chưa có mã) | 'qh' (giá trị 1/0). Sai mã 5 lần/giờ thì khoá 1 giờ.
function caiDatNoiTong(viec, ma, giaTri) {
  const p = P(), c = CacheService.getScriptCache(), sai = Number(c.get('CAI_SAI') || 0);
  if (sai >= 5) return { ok: false, loi: 'Nhập sai mã quá 5 lần, thử lại sau 1 giờ.' };
  ma = String(ma || '');
  if (viec === 'dat_ma') {
    if (p.getProperty('CAI_MA')) return { ok: false, loi: 'Đã có mật khẩu admin.' };
    if (ma.length < 6) return { ok: false, loi: 'Mật khẩu cần ít nhất 6 ký tự.' };
    p.setProperty('CAI_MA', bamMaCai_(ma)); nk('cai_dat', 'trang nơi tổng', 'mã cài đặt', 'đặt mã lần đầu');
    return { ok: true, chu: 'Đã đặt mật khẩu admin. Nhập lại để mở khoá.', html: htmlCaiDatThan_(), datMa: 1 };
  }
  const bam = p.getProperty('CAI_MA');
  if (!bam) return { ok: false, loi: 'Chưa có mật khẩu admin: đặt mật khẩu trước.' };
  // 1.3.2: trang chỉ giữ vé tạm "tok:<uuid>" (cache 30 phút) sau khi mở khoá, không giữ mật khẩu.
  if (/^tok:/.test(ma)) {
    if (!c.get('CAI_TOK|' + ma.slice(4))) return { ok: false, loi: 'Hết phiên mở khoá, nhập lại mật khẩu admin.', khoa: 1 };
    c.put('CAI_TOK|' + ma.slice(4), '1', 1800);
  } else if (bamMaCai_(ma) !== bam) { c.put('CAI_SAI', String(sai + 1), 3600); nk('cai_dat', 'trang nơi tổng', 'sai mật khẩu', 'lần ' + (sai + 1)); return { ok: false, loi: 'Sai mật khẩu admin.' }; }
  if (viec === 'mo_khoa') {
    const tok = Utilities.getUuid(); c.put('CAI_TOK|' + tok, '1', 1800); nk('cai_dat', 'trang nơi tổng', 'mở khoá', '30 phút');
    return { ok: true, chu: 'Đã mở khoá (30 phút, tải lại trang là khoá lại).', tok: 'tok:' + tok };
  }
  if (viec === 'nghi_them') {
    const m2 = /^(\d{4}-\d{2}-\d{2})(?:\|(\d{4}-\d{2}-\d{2}))?$/.exec(String(giaTri || ''));
    if (!m2) return { ok: false, loi: 'Ngày không hợp lệ.' };
    const tu = m2[1], den = m2[2] || m2[1];
    if (den < tu) return { ok: false, loi: '"Đến ngày" phải sau "Từ ngày".' };
    const them = []; let t = new Date(tu + 'T12:00:00+07:00').getTime();
    while (ngayVN(t) <= den && them.length < 32) { them.push(ngayVN(t)); t += 86400000; }
    if (them.length > 31) return { ok: false, loi: 'Mỗi lần thêm tối đa 31 ngày.' };
    const a = ghiNghi_(docNghi_(true).concat(them));
    nk('cai_dat', 'trang nơi tổng', 'thêm ngày nghỉ', tu + (den !== tu ? ' → ' + den : ''));
    return { ok: true, chu: 'Đã thêm ngày nghỉ ' + chuNgay_(tu) + (den !== tu ? ' → ' + chuNgay_(den) : '') + '. Máy nhận trong khoảng 1–5 phút.', html: htmlCaiDatThan_() };
  }
  if (viec === 'nghi_xoa') {
    const x = String(giaTri || '');
    if (docNghi_(true).indexOf(x) < 0) return { ok: false, loi: 'Không có ngày này.' };
    ghiNghi_(docNghi_(true).filter(function (y) { return y !== x; }));
    nk('cai_dat', 'trang nơi tổng', 'xoá ngày nghỉ', x);
    return { ok: true, chu: 'Đã xoá ngày nghỉ ' + chuNgay_(x) + '.', html: htmlCaiDatThan_() };
  }
  if (viec === 'gap') {
    const bat = String(giaTri) === '1';
    if (bat) p.deleteProperty('CAI_GAP_NHOM'); else p.setProperty('CAI_GAP_NHOM', '0');
    nk('cai_dat', 'trang nơi tổng', 'tin CÒN 15 PHÚT vào nhóm', bat ? 'BẬT' : 'TẮT');
    return { ok: true, chu: 'Tin còn 15 phút vào nhóm: ' + (bat ? 'BẬT' : 'TẮT') + '. Máy nhận trong khoảng 1–5 phút.', gap: bat ? 1 : 0, html: htmlCaiDatThan_() };
  }
  if (viec === 'qh') {
    const bat = String(giaTri) === '1';
    if (bat) p.setProperty('CAI_QH_NHOM', '1'); else p.deleteProperty('CAI_QH_NHOM');
    nk('cai_dat', 'trang nơi tổng', 'tin ĐÃ QUÁ HẠN vào nhóm', bat ? 'BẬT' : 'TẮT');
    return { ok: true, chu: 'Tin ĐÃ QUÁ HẠN vào nhóm: ' + (bat ? 'BẬT' : 'TẮT') + '. Máy nhận trong khoảng 1–5 phút.', qh: bat ? 1 : 0, html: htmlCaiDatThan_() };
  }
  return { ok: false, loi: 'Việc lạ.' };
}
// 1.3.2: khung Cài đặt cuối trang. Thân (htmlCaiDatThan_) hiện trạng thái + nút (khoá tới khi mở bằng mật khẩu admin);
// ô mật khẩu admin nằm cuối cùng của trang. Làm mới 20 giây/lần không đụng khung này (nằm ngoài #vung).
function htmlCaiDatThan_() {
  const qh = baoQuaHanNhom_(), gap = baoGapNhom_(), hn = ngayVN(Date.now() - 7 * 86400000);
  const ds = docNghi_().filter(function (x) { return x >= hn; });
  return '<p>Tin <b>ĐÃ QUÁ HẠN</b> vào nhóm Lark: <b class="' + (qh ? 'loi' : 'ok') + '">' + (qh ? 'BẬT' : 'TẮT (chỉ hiện ở nơi tổng)') + '</b>'
    + ' <button class="cdk" disabled onclick="cdGui(\'qh\',' + (qh ? 0 : 1) + ')">' + (qh ? 'Tắt' : 'Bật') + '</button>'
    + '<br>Tin <b>CÒN 15 PHÚT</b> tới hạn vào nhóm Lark: <b class="' + (gap ? 'ok' : 'loi') + '">' + (gap ? 'BẬT' : 'TẮT (chỉ hiện ở nơi tổng)') + '</b>'
    + ' <button class="cdk" disabled onclick="cdGui(\'gap\',' + (gap ? 0 : 1) + ')">' + (gap ? 'Tắt' : 'Bật') + '</button>'
    + '<br><small class="xam">Tin đơn mới, tin huỷ, tin hệ thống luôn gửi nhóm như cũ.</small></p>'
    + '<p><b>Ngày nghỉ không tính hạn</b> <small class="xam">(hạn rơi ngày này hoặc Chủ nhật: không báo tin quá hạn / còn 15 phút, bảng ghi "không tính")</small><br>'
    + (ds.length ? ds.map(function (x) { return '<span style="display:inline-block;margin:2px 6px 2px 0;padding:2px 6px;border:1px solid #ddd;border-radius:6px">'
        + chuNgay_(x) + ' <button class="cdk" disabled title="Xoá" onclick="cdGui(\'nghi_xoa\',\'' + x + '\')">✕</button></span>'; }).join('')
      : '<small class="xam">Chưa có ngày nào.</small>')
    + '<br>Từ <input type="date" id="cdtu" class="cdk" disabled> đến <input type="date" id="cdden" class="cdk" disabled> <small class="xam">(1 ngày thì bỏ trống "đến")</small> '
    + '<button class="cdk" disabled onclick="cdThemNghi()">Thêm ngày nghỉ</button></p>';
}
function htmlCaiDat_() {
  const coMa = !!P().getProperty('CAI_MA');
  return '<h3>Cài đặt</h3><div style="background:#fff;padding:10px 12px;border-radius:8px"><div id="cdthan">' + htmlCaiDatThan_() + '</div>'
    + '<p><small id="cdkq"></small></p></div>'
    + '<div id="cdmk" style="margin:14px 0 24px;padding:10px 12px;border-top:1px solid #ddd">'
    + (coMa
      ? '<b>Mật khẩu admin</b> <small class="xam">(mở khoá để đổi cài đặt)</small><br><input id="cdma" type="password" placeholder="Mật khẩu admin" autocomplete="current-password" onkeydown="if(event.key===\'Enter\')cdMo()"> <button onclick="cdMo()">Mở khoá</button> <small id="cdtt" class="xam">Đang khoá</small>'
      : '<b>Đặt mật khẩu admin</b> <small class="xam">(lần đầu, ít nhất 6 ký tự)</small><br><input id="cdma" type="password" placeholder="Mật khẩu mới" autocomplete="new-password"> <button onclick="cdDat()">Đặt mật khẩu</button> <small id="cdtt" class="xam">Chưa có mật khẩu</small>')
    + '</div>'
    + '<script>var CD_VE="";function cdMoNut(b){var a=document.querySelectorAll(".cdk");for(var i=0;i<a.length;i++)a[i].disabled=!b;}'
    + 'function cdKq(k){var o=document.getElementById("cdkq");o.textContent=k.ok?k.chu:k.loi;o.className=k.ok?"ok":"loi";}'
    + 'function cdChay(v,ma,g,xong){var o=document.getElementById("cdkq");o.textContent="Đang lưu…";o.className="";google.script.run.withSuccessHandler(xong).withFailureHandler(function(e){o.textContent="Lỗi: "+e;o.className="loi";}).caiDatNoiTong(v,ma,g);}'
    + 'function cdDat(){cdChay("dat_ma",document.getElementById("cdma").value,"",function(k){cdKq(k);if(k.ok)setTimeout(function(){location.reload();},1500);});}'
    + 'function cdMo(){var i=document.getElementById("cdma");cdChay("mo_khoa",i.value,"",function(k){cdKq(k);i.value="";if(k.ok){CD_VE=k.tok;cdMoNut(true);document.getElementById("cdtt").textContent="Đã mở khoá";setTimeout(function(){CD_VE="";cdMoNut(false);document.getElementById("cdtt").textContent="Đã khoá lại (hết 30 phút)";},1790000);}});}'
    + 'function cdGui(v,g){if(!CD_VE){cdKq({ok:false,loi:"Nhập mật khẩu admin ở cuối trang để mở khoá."});return;}cdChay(v,CD_VE,g,function(k){cdKq(k);if(k.khoa){CD_VE="";cdMoNut(false);document.getElementById("cdtt").textContent="Đang khoá";}if(k.ok&&k.html){document.getElementById("cdthan").innerHTML=k.html;cdMoNut(true);}});}'
    + 'function cdThemNghi(){var tu=document.getElementById("cdtu").value,den=document.getElementById("cdden").value;if(!tu){cdKq({ok:false,loi:"Chọn ngày."});return;}cdGui("nghi_them",tu+(den&&den!==tu?"|"+den:""));}</script>';
}
function hanMienChu_(han) { return laChuNhat_(han) ? 'CN · không tính' : 'Ngày nghỉ · không tính'; }
/* 1.2 (E7): GẤP / QUÁ HẠN DỰ PHÒNG. Chỉ khi máy của shop MẤT TÍN HIỆU (máy còn sống thì máy tự nhắc, không gửi trùng).
   Như máy kiemTraGap: đơn đã báo nhóm, còn chờ xử lý (Nhanh.vn chưa có carrierCode, trạng thái chưa xong), còn ≤ 15 phút tới hạn
   -> 1 tin "(GẤP) … chỉ còn N phút" (gọi @Tất cả) hoặc "ĐÃ QUÁ HẠN" nếu đã quá; mỗi đơn 1 lần (GAP| + bảng đơn gap/qh);
   hạn rơi Chủ nhật thì bỏ. Không có dữ liệu Nhanh.vn mới (5 phút) thì không nhắc (không biết đơn đã xử lý chưa). */
function gapDuPhong_(now, tatCa) {
  if (!trongGio(now)) return;
  const nhOk = docJ('NHANH_OK', null);
  if (!nhOk || now - nhOk.t > 5 * 60000) return;
  const tt = docJ('NAPI_TT', {}), c = CacheService.getScriptCache(), theo = donCanTheoDoi_(tatCa, now);
  Object.keys(theo).forEach(function (m) {
    const r = theo[m];
    if (r.xl || r.huy || r.gap || r.qh || r.dg) return;
    if (c.get('GAP|' + m) || c.get('GL|' + m) || c.get('HUY|' + m)) return;
    if (['shopee', 'tiktok'].indexOf(r.s) < 0 || ['SMH', 'THHX'].indexOf(r.h) < 0) return;
    const t = tt[m];
    if (!t || t[2] || NH_CHUA_XONG.indexOf(t[0]) < 0) return;      // Nhanh.vn chưa thấy / đã xử lý / không còn chờ
    const han = donHan(r.tc, r.tt);
    if (!han) return;
    const conLai = han - now;
    if (conLai > DP.CANH_BAO_TRUOC_PHUT * 60000) return;
    if (mayDangCanh_(tatCa, now, r.s, r.h)) return;                 // máy còn tín hiệu: máy lo
    if ((DP.BO_GAP_CHU_NHAT && laChuNhat_(han)) || laNgayNghi_(han)) {
      if (!c.get('GAPCN|' + m)) { c.put('GAPCN|' + m, '1', 21600); nk('gap_bo', 'nơi tổng', r.h + ' ' + tenSan(r.s), m + ' · hạn ' + ngayGio(han) + (laNgayNghi_(han) ? ' rơi ngày nghỉ đã nhập' : ' rơi Chủ nhật') + ', bỏ GẤP như máy'); }
      return;
    }
    const loai = conLai <= 0 ? 'qh' : 'gap', phut = Math.max(1, Math.ceil(conLai / 60000));
    if (loai === 'gap' && !baoGapNhom_()) {   // 1.3.1: công tắc tin còn 15 phút tắt
      c.put('GAP|' + m, '1', 21600); donSua(m, false, function (x) { if (!x.gap) x.gap = phut; });
      nk('gap_im', 'nơi tổng', r.h + ' ' + tenSan(r.s), m + ' · còn ' + phut + ' phút · công tắc tắt: không gửi nhóm');
      return;
    }
    if (loai === 'qh' && !baoQuaHanNhom_()) {   // 1.3.1: công tắc tắt -> quá hạn chỉ ở nơi tổng
      c.put('GAP|' + m, '1', 21600); donSua(m, false, function (x) { if (!x.qh) x.qh = now; });
      nk('qua_han_im', 'nơi tổng', r.h + ' ' + tenSan(r.s), m + ' · hạn ' + ngayGio(han) + ' · công tắc tắt: không gửi nhóm');
      return;
    }
    const kq = guiDuPhong_('nơi tổng (GẤP)', tinDuPhong_(loai, { ma: m, san: r.s, shop: r.h, tc: r.tc, goc: gocBang_(r), phut: phut, hang: tenBang_(r) }), m);   // 1.3.3: + giờ đặt cho dòng phụ thẻ
    nk('gap_du_phong', 'nơi tổng', r.h + ' ' + tenSan(r.s), m + ' · ' + (loai === 'qh' ? 'QUÁ HẠN' : 'GẤP còn ' + phut + ' phút') + ' · hạn ' + ngayGio(han)
      + ' · máy mất tín hiệu · Nhanh.vn ' + t[0] + ' chưa có carrierCode · ' + (kq.ok ? (kq.gui_lai ? 'xếp gửi lại' : kq.trung ? 'trùng, đã có' : 'đã gửi') : 'lỗi ' + kq.loi));
  });
}
/* 1.2: TIN GỘP ĐẦU NGÀY DỰ PHÒNG. Máy: lần đọc đầu sau đầu ca (1.3.3: 7:30) gửi 1 tin "✅ Trước 7h30 đã xử lý N đơn hoả tốc" cho đơn phát sinh
   ngoài giờ canh mà kho đã xử lý (còn chờ lấy hàng). Nơi tổng chỉ làm khi lúc đầu ca + 5 tới + 50 phút (1.3.3: 7:35–8:19) máy của shop KHÔNG có tín hiệu:
   đơn trong hàng chờ của shop, đặt từ 20:58:30 hôm trước tới trước đầu ca, Nhanh.vn có carrierCode và còn chờ giao, chưa có tin
   (M| / DB|). Tối đa 15 đơn (Shopee) / 30 đơn (TikTok) như máy. Máy còn tín hiệu lúc kiểm -> máy tự gộp (GOP|… = 'may').
   An toàn: chỉ gộp đơn nhóm chưa có tin; máy sống lại gửi tin gộp mà mọi mã đã có thì bị chặn trùng (trungTheoMa_). */
function gopDauNgay_(now, tatCa) {
  const ph = phutTrongNgay(now);
  if (ph < CFG.GIO_BD + 5 || ph >= CFG.GIO_BD + 50) return;
  const c = CacheService.getScriptCache(), ng = ngayVN(now), dauCa = dauCaHomNay(now);
  const tu = dauCa - (24 * 60 - CFG.GIO_KT + CFG.GIO_BD) * 60000 - 90000;   // 21:00 hôm trước − 90 giây
  CFG.SHOPS.forEach(function (ss) {
    const san = ss[0], shop = ss[1], k = 'GOP|' + san + '|' + shop + '|' + ng, noi = shop + ' ' + tenSan(san);
    if (c.get(k)) return;
    if (mayDangCanh_(tatCa, now, san, shop)) { c.put(k, 'may', 21600); nk('gop_du_phong', 'nơi tổng', noi, 'máy còn tín hiệu lúc ' + gioPhut(now) + ': máy tự gửi tin gộp đầu ngày'); return; }
    const nhOk = docJ('NHANH_OK', null);
    if (!nhOk || nhOk.t < dauCa || now - nhOk.t > 3 * 60000) {
      if (ph >= CFG.GIO_BD + 49) { c.put(k, 'loi', 21600); nk('gop_du_phong_bo', 'nơi tổng', noi, 'tới ' + gioPhut(now) + ' chưa đọc được Nhanh.vn sau ' + gioPhut(dauCa) + ', không gửi tin gộp'); }
      return;
    }
    const tt = docJ('NAPI_TT', {}), cho = docJ('CHO_NHANH', []);
    const ds = cho.filter(function (x) {
      if (x.san !== san || x.shop !== shop) return false;
      const g = gocDuPhong_(x), t = tt[x.ma], cc = (t && t[2]) || x.xl, st = (t && t[0]) || x.st || 56;
      return !!(cc && NH_CHUA_XONG.indexOf(st) >= 0 && g < dauCa && g >= tu && !c.get('M|' + x.ma) && !tatCa['DB|' + x.ma] && !P().getProperty('DB|' + x.ma));
    }).sort(function (a, b) { return gocDuPhong_(a) - gocDuPhong_(b); }).slice(0, DP.GOP_TOI_DA[san] || 15).map(function (x) { return x.ma; });
    if (!ds.length) { c.put(k, 'rong', 21600); nk('gop_du_phong', 'nơi tổng', noi, 'máy mất tín hiệu, không có đơn đêm đã xử lý: không gửi tin gộp'); return; }
    const kq = guiDuPhong_('nơi tổng (gộp đầu ngày)', tinDuPhong_('gop', { ma: ds[0], san: san, shop: shop, ds: ds, now: now }), 'GOP' + san + shop);
    if (kq.ok) c.put(k, 'nt', 21600);
    nk('gop_du_phong', 'nơi tổng', noi, 'máy mất tín hiệu · ' + ds.length + ' đơn: ' + ds.join(',') + ' · ' + (kq.ok ? (kq.gui_lai ? 'xếp gửi lại' : kq.trung ? 'trùng, đã có' : 'đã gửi') : 'lỗi ' + kq.loi + ' (lượt sau thử lại)'));
  });
}

/* ------------------- kiểm mỗi phút: shop nào mất canh ------------------- */
function kiemTra() {
  const t0 = Date.now();
  // 1.3.3 (mục 18, 19): kiểm CAO PC mất mạng MỖI PHÚT cả ngày lẫn đêm (trigger vẫn chạy mỗi phút; ngoài giờ canh các việc
  // khác chỉ chạy 5 phút/lần). Đường nhanh chỉ đọc 1 Cache + 1 Script Property nên gần như không tốn thời gian chạy.
  try { kiemMatMangCaoPc_(t0); } catch (e) { try { nk('cpc_loi', 'nơi tổng', 'CAO PC', String(e && e.message || e)); } catch (x) {} }
  // 1.1.8: ngoài giờ canh chỉ chạy đủ 5 phút/lần (Google cho trigger tài khoản thường 90 phút/ngày).
  if (!trongGio(t0) && phutTrongNgay(t0) % 5 !== 0) return;
  // 1.3.9: trong giờ canh, sắp hết hạn 90 phút/ngày thì bỏ bớt lượt (phút chia hết cho k; phút %5 và :07 luôn chạy vì có việc đúng giờ)
  if (trongGio(t0)) {
    let k = 1; try { k = nhipKiem_(t0); } catch (e) { k = 1; }
    const pk = phutTrongNgay(t0);
    if (k > 1 && pk % k !== 0 && pk % 5 !== 0 && pk % 60 !== 7 && pk >= CFG.GIO_BD + 30) return;   // 30 phút đầu ca luôn chạy (báo đầu ca 7:31)
  }
  // 1.1.10: chống 2 lượt chạy chồng (lượt dài 5:10, ngày 1, đối soát); dấu tự hết sau 5 phút nếu Google cắt lượt giữa chừng
  const cK = CacheService.getScriptCache();
  if (cK.get('KT_CHAY')) { nk('kiem_tra_chong', 'nơi tổng', '', 'lượt trước (' + gioPhut(Number(cK.get('KT_CHAY'))) + ') chưa xong, bỏ lượt này'); return; }
  cK.put('KT_CHAY', String(t0), 300);
  buoc_('kiem_tra', function () { kiemTra_(); });
  buoc_('gui_lai', function () { guiLai_(Date.now()); });
  buoc_('doi_soat', function () { doiSoatTick_(t0); });
  buoc_('bao_cao', function () { bcTick(t0); });
  buoc_('nhat_ky', function () { donNhatKy(t0); });
  buoc_('nen_nk', function () { nenNhatKyCu_(t0); });   // 1.2.8
  try { cK.remove('KT_CHAY'); } catch (e) {}
  try { doThoiGian_(t0, Date.now() - t0); } catch (e) { console.log('do thoi gian loi', e); }
}
// 1.1.10: chạy 1 bước, lỗi thì ghi nhật ký (không dừng bước sau), chạy quá 10 giây thì ghi để biết bước nào tốn quota
function buoc_(ten, fn) {
  const t = Date.now();
  try { fn(); } catch (e) { nk(ten + '_loi', 'nơi tổng', '', String(e && e.message || e)); }
  const ms = Date.now() - t;
  if (ms > 10000) nk('buoc_cham', 'nơi tổng', ten, (ms / 1000).toFixed(1) + ' giây');
}
function kiemTra_() {
  const now = Date.now(), p = P();
  try { p.setProperty('LAN_KT', String(now)); }
  catch (e) { nk('kho_day', 'nơi tổng', '', String(e && e.message || e)); try { donDon(now); } catch (x) { nk('don_don_loi', 'nơi tổng', '', String(x && x.message || x)); } }
  const snap = p.getProperties();                                    // 1.1.8: đọc Script Properties 1 lần dùng chung (đỡ thời gian chạy)
  try { donDem(now); } catch (e) { nk('dem_loi', 'nơi tổng', '', String(e && e.message || e)); }
  try { if (trongGio(now) && phutTrongNgay(now) % CFG.NHANH_PHUT === 0) nhanhApi(now, snap); } catch (e) { nk('nhanh_api_loi', 'nơi tổng', 'Nhanh.vn API', String(e && e.message || e)); }
  try { xuLyChoNhanh(now, snap); } catch (e) { nk('cho_nhanh_loi', 'nơi tổng', '', String(e && e.message || e)); }
  try { xuLyHtGiu_(now); } catch (e) { nk('ht_giu_loi', 'nơi tổng', '', String(e && e.message || e)); }   // 1.2.7
  try { qhgTick_(now, snap); } catch (e) { nk('qh_gom_loi', 'nơi tổng', '', String(e && e.message || e)); }   // 1.3.8
  if (trongGio(now)) {                                               // 1.2: dự phòng tin gộp đầu ngày + GẤP/QUÁ HẠN khi máy mất tín hiệu
    try { gopDauNgay_(now, snap); } catch (e) { nk('gop_du_phong_loi', 'nơi tổng', '', String(e && e.message || e)); }
    try { gapDuPhong_(now, snap); } catch (e) { nk('gap_du_phong_loi', 'nơi tổng', '', String(e && e.message || e)); }
  }
  try { kiemBanMoi(now, snap); } catch (e) { nk('ban_moi_loi', 'nơi tổng', '', String(e && e.message || e)); }   // 1.3.3: mỗi lượt (GitHub vẫn 10 phút/lần)
  const hc = p.getProperty('HC_URL');
  if (hc && phutTrongNgay(now) % 5 === 0) { try { UrlFetchApp.fetch(hc, { muteHttpExceptions: true }); } catch (e) {} }
  const tatCa = p.getProperties();
  try { apDungDonDep_(now, tatCa); } catch (e) { nk('don_dep_loi', 'nơi tổng', '', String(e && e.message || e)); }   // 1.1.2: dọn script đã gỡ + nguồn im lặng
  const gio = trongGio(now);
  CFG.SHOPS.forEach(function (ss) { try { kiemShop_(ss); } catch (e) { nk('mat_canh_loi', 'nơi tổng', ss[0] + ' ' + ss[1], String(e && e.message || e)); } });
  function kiemShop_(ss) {
    const san = ss[0], shop = ss[1], tien = 'S|' + san + '|' + shop + '|san|', tienKe = 'S|' + san + '|' + shop + '|ke|';
    const nguon = [];
    Object.keys(tatCa).forEach(function (k) {
      if (k.indexOf(tien) !== 0 && k.indexOf(tienKe) !== 0) return;
      try { const v = JSON.parse(tatCa[k]); if (now - v.t < CFG.GIO_TINH_CANH * 3600000) nguon.push(v); else if (now - v.t > CFG.NGAY_GIU_MAY * 86400000) p.deleteProperty(k); } catch (e) {}
    });
    const kMat = 'MAT|' + san + '|' + shop;
    let mat = null; try { mat = tatCa[kMat] ? JSON.parse(tatCa[kMat]) : null; } catch (e) { mat = null; }
    if (!nguon.length) { if (mat) p.deleteProperty(kMat); return; }   // shop chưa có máy nào canh thì bỏ qua
    const coCanh = nguon.some(dangCanh(now));
    if (coCanh || !gio) {
      if (mat && coCanh) {
        const ai = nguon.filter(dangCanh(now)).map(function (v) { return v.ten; }).join(', ');
        nk('canh_lai', ai, san + ' ' + shop, 'gián đoạn ' + Math.round((now - mat.tu) / 60000) + ' phút · đã báo nhóm ' + mat.lan + ' lần');
        // đã nhắn nhóm báo mất canh thì luôn nhắn "đã canh lại" (kể cả chế độ yên)
        // 1.3.3 mẫu mới (mục 15): "✅SMH🟠 đã canh lại, nghỉ N phút" / "HH:mm · Máy …"
        if (mat.bao) guiTheHT_('he_thong', 'green', '✅' + shopMoi_(san, shop) + ' đã canh lại, nghỉ ' + Math.round((now - mat.tu) / 60000) + ' phút', gioPhut(now) + ' · Máy ' + ai, '', true);
      } else if (mat && !gio) nk('mat_canh_het_gio', '', san + ' ' + shop, 'hết giờ canh, bỏ theo dõi');
      if (mat) p.deleteProperty(kMat);
      return;
    }
    if (!mat) {
      mat = { tu: Math.max(now, dauCaHomNay(now)), lan: 0, cuoi: 0 }; ghiJ(kMat, mat);
      nk('mat_canh', '', san + ' ' + shop, nguon.map(function (v) { return moTaNguon(v, now); }).join('; '));
      return;
    }
    const phutMat = (now - mat.tu) / 60000;
    if (phutMat < CFG.PHUT_TRUOC_KHI_GOI || mat.lan >= CFG.SO_LAN_TOI_DA) return;
    if (now - mat.cuoi < CFG.PHUT_GIUA_2_LAN * 60000 - 20000) return;
    mat.lan++; mat.cuoi = now;
    // 1.2.6 (anh Cao 26/12: gộp tin lặp): shop chỉ có máy Main canh mà tin "⚠️ Máy của Cao ngừng canh" (kiemCao, 1 tin
    // liệt kê mọi shop) đã / sắp báo -> không gửi thêm tin riêng từng shop (trước: 5 tin mỗi 5 phút cho 1 lần mất mạng).
    // Một ông làm một ông kiểm: kiemCao quá 3 phút sau mốc báo mà vẫn chưa báo được (lỗi) -> tin từng shop chạy lại như cũ.
    const mainTen = P().getProperty('MAIN_TEN'), mc = (function () { try { return tatCa.MAT_CAO ? JSON.parse(tatCa.MAT_CAO) : null; } catch (e) { return null; } })();
    if (!imNhom() && mainTen && mc && nguon.every(function (v) { return v.ten === mainTen; })
        && (mc.bao || now - mc.tu < (CFG.PHUT_TRUOC_KHI_GOI + 3) * 60000)) {
      nk('mat_canh_gop', '', san + ' ' + shop, 'lần ' + mat.lan + ' · ' + Math.round((now - mat.tu) / 60000) + ' phút · gộp vào tin "Máy của Cao ngừng canh"');
      ghiJ(kMat, mat);
      return;
    }
    // 1.3.3 (mục 18): shop chỉ do máy CAO PC canh mà CẢ CAO PC đang im (mất mạng / tắt máy) -> không gửi tin từng shop,
    // chỉ 1 tin "CAO PC mất mạng" (kiemMatMangCaoPc_). CAO PC có lại mà shop vẫn chưa ai canh thì lượt sau báo như cũ.
    if (nguon.every(function (v) { return laCaoPc_(v.ten); }) && cpcDangIm_(now, tatCa)) {
      mat.lan--; mat.cuoi = 0;
      if (lanMotCache_('CPCGOP|' + san + '|' + shop + '|' + mat.tu, 21600)) nk('mat_canh_gop', '', san + ' ' + shop, Math.round((now - mat.tu) / 60000) + ' phút · CAO PC đang im: gộp vào tin "CAO PC mất mạng"');
      ghiJ(kMat, mat);
      return;
    }
    // Cao dặn 17/12 (1.0.4): mất canh chỉ ghi nhật ký; riêng máy của Cao im lặng thì kiemCao nhắn nhóm.
    // Tắt chế độ yên (IM_NHOM = 0) thì báo nhóm như bản cũ.
    if (imNhom()) nk('mat_canh_nhac', '', san + ' ' + shop, 'lần ' + mat.lan + ' · ' + Math.round((now - mat.tu) / 60000) + ' phút · ' + nguon.map(function (v) { return moTaNguon(v, now); }).join('; '));
    else { mat.bao = true; ghiJ(kMat, mat); baoDong(san, shop, nguon, mat, now); }   // 1.1.10: ghi trước khi báo -> lượt sau không báo lại nếu báo xong mà lỗi
    ghiJ(kMat, mat);
  }
  try { kiemCao(now, tatCa, gio); } catch (e) { nk('kiem_cao_loi', 'nơi tổng', '', String(e && e.message || e)); }
  try { kiemNhip_(now, tatCa); } catch (e) { nk('nhip_loi', 'nơi tổng', '', String(e && e.message || e)); }
  try { kiemDuoke_(now); } catch (e) { nk('duoke_loi', 'nơi tổng', 'TDG-duoke', String(e && e.message || e)); }   // 1.1.9
  if (phutTrongNgay(now) % 60 === 35) { try { donDon(now); } catch (e) { nk('don_don_loi', 'nơi tổng', '', String(e && e.message || e)); } }   // 1.1.10: kiểm dung lượng mỗi giờ
  if (phutTrongNgay(now) % 10 === 0) { try { gopTrung(now, tatCa); } catch (e) { nk('gop_trung_loi', 'nơi tổng', '', String(e && e.message || e)); } }
}

/* 1.0.9: cùng tên máy + cùng shop + cùng nguồn mà có nhiều mã (tab cũ đăng ký lại) → giữ dòng mới nhất,
   xoá dòng cũ đã im lặng. Hai dòng cùng đang sống (2 tab thật) thì giữ cả hai. */
function gopTrung(now, tatCa) {
  const nhom = {};
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('S|') !== 0) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
    const ss = k.split('|'), g = [tenK(v.ten), ss[1], ss[2], ss[3]].join('|');
    (nhom[g] = nhom[g] || []).push({ k: k, v: v });
  });
  const p = P(), song = dangCanh(now);
  Object.keys(nhom).forEach(function (g) {
    const ds = nhom[g];
    if (ds.length < 2) return;
    ds.sort(function (a, b) { return b.v.t - a.v.t; });
    ds.slice(1).forEach(function (x) { if (!song(x.v)) { p.deleteProperty(x.k); nk('gop_dong', x.v.ten, g.split('|').slice(1).join(' '), 'xoá dòng trùng cũ (tín hiệu cuối ' + gioPhut(x.v.t) + ')'); } });
  });
}

/* 1.1.2: DỌN SCRIPT ĐÃ GỠ VÀ NGUỒN IM LẶNG. tinhDonDep_ chỉ tính (không ghi): trang trạng thái dùng để lọc
   khi hiển thị, kiemTra_ dùng để ghi thật (mỗi phút, có khoá). Trả { xoa: {khoá: …}, an: {khoá MAY|: …} }. */
const THAY_GOP = { 'shopee-SMH': 'shopee', 'shopee-THHX': 'shopee', 'tiktok-SMH': 'tiktok', 'tiktok-THHX': 'tiktok' };
function imBao_(now, t) { if (!t) return 'chưa rõ'; const p = Math.round((now - t) / 60000); return p < 120 ? p + ' phút' : Math.round(p / 60) + ' giờ'; }
function tinhDonDep_(now, tatCa) {
  const H = 3600000, main = tatCa.MAIN_TEN || '', xoa = {}, an = {}, song = dangCanh(now);
  // Script (MAY|token): 1 dòng mỗi script mỗi máy.
  const may = [];
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('MAY|') !== 0) return;
    let m; try { m = JSON.parse(tatCa[k]); } catch (e) { return; }
    if (m && m.ten) may.push({ k: k, m: m });
  });
  may.forEach(function (x) {
    const m = x.m, thay = THAY_GOP[m.file], tenF = CFG.TEN_FILE[m.file] || m.file || '?';
    if (thay && now - (m.t || 0) > CFG.GIO_BO_SCRIPT_CU * H
      && may.some(function (y) { return tenK(y.m.ten) === tenK(m.ten) && y.m.file === thay && now - (y.m.t || 0) <= H; })) {   // bản gộp đang báo
      xoa[x.k] = { t: m.t || 0, nk: ['don_script', m.ten, tenF, 'xoá script bản ' + (m.ban || '?') + ' (im lặng ' + imBao_(now, m.t) + ', máy đã chạy ' + CFG.TEN_FILE[thay] + ')'] };
    } else if (!m.an && now - (m.t || 0) > CFG.GIO_AN_SCRIPT_GO * H
      && may.some(function (y) { return y !== x && tenK(y.m.ten) === tenK(m.ten) && now - (y.m.t || 0) <= H; })) {
      // 1.1.3: Chrome vẫn chạy mà script này im 3 giờ -> đã gỡ hoặc tab cũ đã đóng, ẩn ngay.
      an[x.k] = { t: m.t || 0, nk: ['an_script', m.ten, tenF, 'ẩn script bản ' + (m.ban || '?') + ' khỏi bảng (im lặng ' + imBao_(now, m.t) + ' trong khi Chrome này vẫn chạy script khác: đã gỡ hoặc tab cũ đã đóng), báo lại thì tự hiện'] };
    } else if (!m.an && now - (m.t || 0) > CFG.GIO_AN_SCRIPT * H) {
      // Ẩn chứ không xoá khoá nối: máy bật lại vẫn gửi được, không phải ghép lại.
      an[x.k] = { t: m.t || 0, nk: ['an_script', m.ten, tenF, 'ẩn script bản ' + (m.ban || '?') + ' khỏi bảng (im lặng ' + imBao_(now, m.t) + '), báo lại thì tự hiện'] };
    }
  });
  // Nguồn (S|sàn|shop|loại|token). Lớp 'canh' = tab sàn + chạy ké (như cảnh báo), lớp 'nhanh' tính riêng.
  const ng = [];
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('S|') !== 0) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
    const ss = k.split('|');
    ng.push({ k: k, v: v, sh: ss[1] + '|' + ss[2], lop: ss[3] === 'nhanh' ? 'nhanh' : 'canh', loai: ss[3], song: song(v),
      noi: ss[1] + ' ' + ss[2] + (ss[3] === 'nhanh' ? ' (Nhanh.vn)' : ss[3] === 'ke' ? ' (chạy ké)' : ' (tab sàn)') });
  });
  const tenLoai = function (l) { return l === 'nhanh' ? 'Nhanh.vn' : l === 'ke' ? 'chạy ké' : 'tab sàn'; };
  ng.forEach(function (n) {
    if (now - (n.v.t || 0) <= CFG.GIO_BO_NGUON_TRUNG * H) return;
    const khac = ng.filter(function (u) { return u !== n && u.song && tenK(u.v.ten) === tenK(n.v.ten) && u.sh === n.sh && u.lop === n.lop; })[0];
    if (khac) xoa[n.k] = { t: n.v.t || 0, nk: ['don_nguon', n.v.ten, n.noi, 'xoá nguồn im lặng ' + imBao_(now, n.v.t) + ' (cùng máy vẫn canh shop này qua ' + tenLoai(khac.loai) + ')'] };
  });
  const nhom = {};
  ng.forEach(function (n) { if (!xoa[n.k]) (nhom[n.sh + '|' + n.lop] = nhom[n.sh + '|' + n.lop] || []).push(n); });
  Object.keys(nhom).forEach(function (g) {
    const ds = nhom[g];
    // máy Main: chờ tới 36 giờ (cửa sổ cảnh báo) để không mất cảnh báo "máy Cao ngừng canh"
    const bo = ds.filter(function (n) { return now - (n.v.t || 0) > (n.v.ten === main ? Math.max(CFG.GIO_BO_NGUON, CFG.GIO_TINH_CANH) : CFG.GIO_BO_NGUON) * H; });
    if (!bo.length) return;
    if (bo.length === ds.length) { bo.sort(function (a, b) { return (b.v.t || 0) - (a.v.t || 0); }); bo.shift(); }   // giữ nguồn cuối của shop
    bo.forEach(function (n) { xoa[n.k] = { t: n.v.t || 0, nk: ['don_nguon', n.v.ten, n.noi, 'xoá nguồn im lặng ' + imBao_(now, n.v.t) + ' (quá ' + CFG.GIO_BO_NGUON + ' giờ, shop còn nguồn khác)'] }; });
  });
  return { xoa: xoa, an: an };
}
// Trang trạng thái: bỏ khỏi bản sao những gì sắp dọn (không ghi gì), để hiện đúng ngay cả trước lần kiểm kế tiếp.
function locDonDep_(now, tatCa) {
  const d = tinhDonDep_(now, tatCa), o = {};
  Object.keys(tatCa).forEach(function (k) { if (!d.xoa[k] && !d.an[k]) o[k] = tatCa[k]; });
  return o;
}
// kiemTra_: ghi thật trong khoá. Đọc lại từng dòng, chỉ dọn khi tín hiệu chưa đổi (máy vừa báo lại thì thôi).
// Sửa thẳng tatCa để phần kiểm phía sau dùng dữ liệu đã dọn. Ghi nhật ký sau khi nhả khoá (nk tự lấy khoá).
function apDungDonDep_(now, tatCa) {
  const d = tinhDonDep_(now, tatCa), kx = Object.keys(d.xoa), ka = Object.keys(d.an);
  if (!kx.length && !ka.length) return;
  const p = P(), ghi = [];
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    kx.forEach(function (k) {
      const v = docJ(k);
      if (!v || (v.t || 0) !== d.xoa[k].t) return;
      p.deleteProperty(k); delete tatCa[k]; ghi.push(d.xoa[k].nk);
    });
    ka.forEach(function (k) {
      const m = docJ(k);
      if (!m || m.an || (m.t || 0) !== d.an[k].t) return;
      m.an = now; ghiJ(k, m); tatCa[k] = JSON.stringify(m); ghi.push(d.an[k].nk);
    });
  } finally { lock.releaseLock(); }
  ghi.forEach(function (x) { nk(x[0], x[1], x[2], x[3]); });
}

/* ------------- máy của Cao im lặng: báo nhóm; máy khác: ghi nhật ký ------------- */
function kiemCao(now, tatCa, gio) {
  const main = tatCa.MAIN_TEN || '', c = CacheService.getScriptCache();
  const cua = [], tatNguon = {};
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('S|') !== 0) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
    const ss = k.split('|'), noi = ss[1] + ' ' + ss[2] + (ss[3] === 'nhanh' ? ' (Nhanh.vn)' : ss[3] === 'ke' ? ' (chạy ké)' : '');
    if (now - v.t > CFG.GIO_TINH_CANH * 3600000) return;
    // ghi nhật ký 1 lần khi 1 máy bắt đầu im lặng / cần người (mọi máy)
    if (gio && !dangCanh(now)(v) && !c.get('IMG|' + k + '|' + v.t)) { c.put('IMG|' + k + '|' + v.t, '1', 21600); nk('may_im', v.ten, noi, moTaNguon(v, now).replace(/^[^:]+: /, '')); }
    if (ss[3] !== 'san' && ss[3] !== 'ke') return;
    const sh = ss[1] + '|' + ss[2];
    (tatNguon[sh] = tatNguon[sh] || []).push(v);
    if (main && v.ten === main) cua.push({ sh: sh, v: v, nguon: ss[3] });
  });
  // Bản 1.0.6: 1 shop của máy Cao còn canh nếu tab sàn HOẶC bản chạy ké còn đọc được đơn
  const theoSh = {};
  cua.forEach(function (x) { (theoSh[x.sh] = theoSh[x.sh] || []).push(x); });
  const kM = 'MAT_CAO';
  let mat = docJ(kM, null);
  const hong = Object.keys(theoSh).filter(function (sh) { return !theoSh[sh].some(function (x) { return dangCanh(now)(x.v); }); })
    .map(function (sh) { const a = theoSh[sh]; return a.filter(function (x) { return x.nguon === 'san'; })[0] || a[0]; });
  if (!gio || !hong.length) {
    if (mat && hong.length === 0 && gio) {
      nk('cao_canh_lai', main, '', 'gián đoạn ' + Math.round((now - mat.tu) / 60000) + ' phút');
      if (mat.bao) guiTheHT_('he_thong', 'green', '✅' + main + ' đã canh lại, nghỉ ' + Math.round((now - mat.tu) / 60000) + ' phút', gioPhut(now) + ' · Nơi tổng', '', true);   // 1.3.3 mẫu mới
    }
    if (mat) P().deleteProperty(kM);
    return;
  }
  if (!mat) { ghiJ(kM, { tu: now, lan: 0, cuoi: 0 }); nk('cao_im', main, '', hong.map(function (x) { return moTaNguon(x.v, now); }).join('; ')); return; }
  const phut = Math.round((now - mat.tu) / 60000);
  if (phut < CFG.PHUT_TRUOC_KHI_GOI) return;
  const toiDa = imNhom() ? 1 : CFG.SO_LAN_TOI_DA;
  if (mat.lan >= toiDa || now - mat.cuoi < CFG.PHUT_GIUA_2_LAN * 60000 - 20000) return;
  // 1.3.3 (mục 18): máy Main là máy CAO PC mà CẢ CAO PC đang im -> không gửi tin "ngừng canh" (mục 14), chỉ 1 tin "CAO PC mất mạng".
  if (laCaoPc_(main) && cpcDangIm_(now, tatCa)) {
    if (lanMotCache_('CPCGOP|cao|' + mat.tu, 21600)) nk('cao_im_gop', main, '', phut + ' phút · CAO PC đang im: chỉ gửi tin "CAO PC mất mạng"');
    return;
  }
  mat.lan++; mat.cuoi = now; mat.bao = true; ghiJ(kM, mat);
  const dong = hong.map(function (x) {
    const sp = x.sh.split('|'), khac = (tatNguon[x.sh] || []).filter(function (v) { return v.ten !== main && dangCanh(now)(v); }).map(function (v) { return v.ten; });
    return '- ' + tenShop(sp[0], sp[1]) + ' ' + (sp[0] === 'shopee' ? 'Shopee' : 'TikTok') + ': ' + moTaNguon(x.v, now).replace(/^[^:]+: /, '') + ' · ' + (khac.length ? 'máy khác vẫn canh (' + khac.join(', ') + ')' : 'KHÔNG còn máy nào canh');
  }).join('\n');
  // 1.3.3 mẫu mới (mục 14): "⚠️CAOPC ngừng canh 12 phút" / "14:11 · Nhanh.vn đang báo thay" (chi tiết từng shop ghi nhật ký).
  const tieuDe = '⚠️' + main + ' ngừng canh ' + phut + ' phút';
  const khongAi = hong.some(function (x) { return !(tatNguon[x.sh] || []).some(function (v) { return v.ten !== main && dangCanh(now)(v); }); });
  const lon = gioPhut(now) + ' · ' + (khongAi ? 'Nhanh.vn đang báo thay' : 'máy khác vẫn canh');
  nk('cao_ngung', main, 'lần ' + mat.lan + '/' + toiDa, dong.replace(/\n/g, '; '));
  if (String(P().getProperty('GOI_DIEN') || '') === '1') {
    const goi = goiCao(tieuDe + '\n' + dong.replace(/^- /gm, ''));
    nk('goi_dien', 'nơi tổng', main, goi.ok ? goi.cach : goi.loi);
  }
  guiTheHT_('he_thong', 'red', tieuDe, lon, '', true);
}
/* ------------- 1.3.3 (mục 18, 19): CAO PC MẤT MẠNG / TẮT MÁY -------------------------------------------------------
   Anh Cao 29/12: "Bất cứ khi nào mất mạng quá 10 phút đều báo dù ngày hay đêm", "có mạng lại thì báo".
   "CAO PC" = mọi máy có tên (bỏ dấu cách, viết thường) chứa "caopc" (CAOPC, CAOPC main, CAOPC canh đơn SMH, Chrome 01 CAOPC…).
   - Một ông làm: mỗi lần máy CAO PC gửi bất kỳ gì (song / nhip / tin / đăng ký…) -> Cache CPC_T = giờ (ghi tối đa 15 giây/lần).
   - Một ông kiểm: Cache mất (Google xoá sớm) thì đọc lại giờ tín hiệu cuối từ Script Properties: S| (tín hiệu sống, máy gửi
     ít nhất 3 phút/lần cả ban đêm), MAY| (đăng ký / bản, 20 phút/lần), NHIP| (script khác).
   - Không máy CAO PC nào gửi gì quá 10 phút -> ĐÚNG 1 tin "⚠️CAO PC mất mạng hoặc tắt máy đã 10 phút" / "Từ HH:mm · Nơi tổng"
     (HH:mm = lúc tín hiệu cuối). Có tín hiệu lại -> ĐÚNG 1 tin "✅CAO PC có mạng lại, nghỉ N phút" / "HH:mm · Nơi tổng".
     Trạng thái ở Script Property CPC_MAT (ghi TRƯỚC khi gửi, trong khoá -> không gửi 2 lần). Lark lỗi -> hàng GUI_LAI.
   - Chạy MỖI PHÚT cả ngày lẫn đêm (gọi trước chỗ kiemTra bỏ lượt ngoài giờ), bỏ qua chế độ yên (IM_NHOM) và khung giờ.
   - Lịch sử CPC_LS (60 lần gần nhất: lúc mất, lúc báo, lúc có lại, nghỉ bao lâu) + mục nhỏ trên trang trạng thái.
   - CAO PC đang im (quá 5 phút) thì tin "⚠️… ngừng canh" (mục 14) của máy CAOPC và tin từng shop chỉ do CAOPC canh KHÔNG gửi
     (kiemCao / kiemShop_). Nhanh.vn báo thay đơn vẫn theo mốc cũ (không đợi 10 phút). */
function laCaoPc_(ten) { return String(ten || '').replace(/\s+/g, '').toLowerCase().indexOf('caopc') >= 0; }
function lanMotCache_(k, giay) { try { const c = CacheService.getScriptCache(); if (c.get(k)) return false; c.put(k, '1', giay || 21600); return true; } catch (e) { return true; } }
function cpcGhiTinHieu_(ten) {
  if (!laCaoPc_(ten)) return;
  try {
    const c = CacheService.getScriptCache(), now = Date.now();
    if (now - Number(c.get('CPC_T') || 0) > 15000) c.put('CPC_T', String(now), 21600);
  } catch (e) {}
}
// Giờ tín hiệu cuối của CAO PC đọc từ Script Properties (ông kiểm). Trả 0 nếu chưa từng có máy CAO PC.
function cpcCuoiProps_(tatCa) {
  let t = 0;
  Object.keys(tatCa).forEach(function (k) {
    const S = k.indexOf('S|') === 0, M = k.indexOf('MAY|') === 0, N = k.indexOf('NHIP|') === 0;
    if (!S && !M && !N) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
    if (!v || !laCaoPc_(N ? v.may : v.ten)) return;
    const x = Number(v.t) || 0;
    if (x > t && x <= Date.now() + 60000) t = x;
  });
  return t;
}
function cpcCuoi_(tatCa) {
  let c = 0; try { c = Number(CacheService.getScriptCache().get('CPC_T') || 0); } catch (e) {}
  return Math.max(c, cpcCuoiProps_(tatCa || P().getProperties()));
}
// CAO PC đang im (không gửi gì quá 5 phút, hoặc đang ở trạng thái mất mạng, hoặc vừa có mạng lại chưa tới 3 phút).
function cpcDangIm_(now, tatCa) {
  try {
    if (P().getProperty('CPC_MAT')) return true;
    if (CacheService.getScriptCache().get('CPC_LAI')) return true;
    const t = cpcCuoi_(tatCa);
    return !!t && now - t > CFG.CPC_IM_PHUT * 60000;
  } catch (e) { return false; }
}
function phutChu_(n) { n = Math.max(0, Math.round(n)); return n < 120 ? n + ' phút' : Math.floor(n / 60) + ' giờ' + (n % 60 ? ' ' + (n % 60) + ' phút' : ''); }
function kiemMatMangCaoPc_(now) {
  const c = CacheService.getScriptCache();
  let mat = docJ('CPC_MAT', null), cuoi = Number(c.get('CPC_T') || 0);
  if (!mat && cuoi && now - cuoi < CFG.CPC_PHUT * 60000) return;            // đường nhanh: CAO PC vừa gửi tín hiệu
  if (!(mat && cuoi > mat.tu)) {                                              // Cache thiếu / cũ -> ông kiểm đọc Script Properties
    const q = cpcCuoiProps_(P().getProperties());
    if (q > cuoi) { cuoi = q; try { c.put('CPC_T', String(q), 21600); } catch (e) {} }
  }
  if (!cuoi) return;                                                          // chưa từng có máy CAO PC
  if (!mat) {
    if (now - cuoi < CFG.CPC_PHUT * 60000) return;
    if (now - cuoi > CFG.NGAY_MAY_NGHI * 86400000) return;                    // CAO PC nghỉ hẳn nhiều ngày (dữ liệu cũ): không báo
    const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;  // khoá bận: phút sau làm
    try {
      if (P().getProperty('CPC_MAT')) return;
      mat = { tu: cuoi, luc: now };
      ghiJ('CPC_MAT', mat);                                                   // ghi TRƯỚC khi gửi: lượt sau không gửi lại
    } finally { try { lock.releaseLock(); } catch (e) {} }
    const phut = Math.floor((now - cuoi) / 60000);
    nk('cpc_mat', 'nơi tổng', 'CAO PC', 'không máy CAO PC nào gửi tín hiệu từ ' + ngayGio(cuoi) + ' (' + phut + ' phút)');
    const kq = guiTheHT_('he_thong', 'red', '⚠️CAO PC mất mạng hoặc tắt máy đã ' + phutChu_(phut), 'Từ ' + gioPhut(cuoi) + ' · Nơi tổng', '', true);
    if (!kq.ok && !kq.gui_lai) nk('cpc_mat_loi', 'nơi tổng', 'CAO PC', 'chưa gửi được tin mất mạng: ' + sach(kq.loi, 80));
    return;
  }
  if (cuoi <= mat.tu) return;                                                 // vẫn đang mất
  let ls = null;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) return;
  try {
    const x = docJ('CPC_MAT', null);
    if (!x) return;
    P().deleteProperty('CPC_MAT');
    ls = docJ('CPC_LS', []);
    ls.unshift({ mat: x.tu, bao: x.luc, lai: cuoi, phut: Math.round((cuoi - x.tu) / 60000) });
    while (ls.length > CFG.CPC_LS || (ls.length > 1 && soByte(JSON.stringify(ls)) > 8500)) ls.pop();
    ghiJ('CPC_LS', ls);
    mat = x;
  } finally { try { lock.releaseLock(); } catch (e) {} }
  try { c.put('CPC_LAI', '1', 180); } catch (e) {}                            // 3 phút đầu: máy đang vào lại, chưa báo "ngừng canh"
  const nghi = Math.max(1, Math.round((cuoi - mat.tu) / 60000));
  nk('cpc_lai', 'nơi tổng', 'CAO PC', 'có tín hiệu lại lúc ' + ngayGio(cuoi) + ', nghỉ ' + phutChu_(nghi));
  guiTheHT_('he_thong', 'green', '✅CAO PC có mạng lại, nghỉ ' + phutChu_(nghi), gioPhut(cuoi) + ' · Nơi tổng', '', true);
}
function htmlCpc_(now, tatCa) {
  let mat = null, ls = [];
  try { mat = tatCa.CPC_MAT ? JSON.parse(tatCa.CPC_MAT) : null; } catch (e) {}
  try { ls = tatCa.CPC_LS ? JSON.parse(tatCa.CPC_LS) : []; } catch (e) {}
  if (!mat && !ls.length) return '';
  const dong = function (x) { return '<tr><td>' + ngayGio(x.mat) + '</td><td>' + (x.lai ? ngayGio(x.lai) : '<span class="loi">chưa có lại</span>') + '</td><td>' + (x.lai ? phutChu_(x.phut) : phutChu_((now - x.mat) / 60000) + ' (đang mất)') + '</td></tr>'; };
  const dau = '<tr><th>Mất từ (tín hiệu cuối)</th><th>Có lại</th><th>Nghỉ</th></tr>';
  return '<h3>CAO PC mất mạng / tắt máy (quá ' + CFG.CPC_PHUT + ' phút)</h3>'
    + (mat ? '<p class="canh">⚠️ CAO PC đang mất tín hiệu từ ' + ngayGio(mat.tu) + ' (' + phutChu_((now - mat.tu) / 60000) + ')</p>' : '')
    + '<table>' + dau + (mat ? dong({ mat: mat.tu }) : '') + ls.slice(0, 10).map(dong).join('') + '</table>'
    + (ls.length > 10 ? '<details><summary>Xem thêm ' + (ls.length - 10) + ' lần cũ hơn</summary><table>' + dau + ls.slice(10).map(dong).join('') + '</table></details>' : '')
    + '<p><small class="xam">Giữ ' + CFG.CPC_LS + ' lần gần nhất · ' + ls.length + ' lần đã có lại.</small></p>';
}

function cuaSo(ck) { return Math.max(5 * 60000, 2.2 * (ck || 60) * 1000); }
// Máy còn canh: không ở trạng thái cần người (đăng xuất / xác minh) và lần đọc đơn được gần nhất còn mới.
// Lỗi đọc thoáng qua ('loi') chưa tính là mất canh cho tới khi quá cửa sổ.
const CAN_NGUOI = ['dang_xuat', 'xac_minh'];
function dangCanh(now) { return function (v) { return CAN_NGUOI.indexOf(v.tt) < 0 && now - (v.ok || 0) <= cuaSo(v.ck) && now - v.t <= cuaSo(v.ck); }; }

function moTaNguon(v, now) {
  const p = Math.round((now - v.t) / 60000);
  if (v.tt === 'dang_xuat') return v.ten + ': đăng xuất ' + Math.round((now - (v.dx || v.t)) / 60000) + ' phút';
  if (v.tt === 'xac_minh') return v.ten + ': sàn bắt xác minh (cần người bấm)';
  if (now - v.t > cuaSo(v.ck)) return v.ten + ': im lặng ' + p + ' phút (máy tắt, mất mạng hoặc tab đóng)';
  if (v.tt === 'loi') return v.ten + ': lỗi đọc đơn ' + Math.round((now - (v.ok || v.t)) / 60000) + ' phút' + (v.ct ? ' (' + v.ct + ')' : '');
  return v.ten + ': ' + v.tt;
}

function baoDong(san, shop, nguon, mat, now) {
  const phut = Math.round((now - mat.tu) / 60000);
  // 1.3.3 mẫu mới: "⚠️SMH🟠 không máy nào canh N phút" / dòng nhỏ = từng máy / "HH:mm · Nhanh.vn đang báo thay"
  const tieuDe = '⚠️' + shopMoi_(san, shop) + ' không máy nào canh ' + phut + ' phút';
  const chiTiet = nguon.map(function (v) { return '- ' + moTaNguon(v, now); }).join('\n');
  const lon = gioPhut(now) + ' · Nhanh.vn đang báo thay';
  // Cao dặn 17/12: tạm chưa gọi, chỉ nhắn nhóm. Bật lại gọi: Script Property GOI_DIEN = 1.
  // Cao dặn 17/12 (1.0.3): chế độ yên chỉ nhắn nhóm lần đầu, các lần sau chỉ ghi nhật ký.
  if (imNhom() && mat.lan > 1) { nk('mat_canh_nhac', '', san + ' ' + shop, 'lần ' + mat.lan + ' · ' + phut + ' phút · ' + chiTiet.replace(/\n/g, '; ')); return; }
  if (String(P().getProperty('GOI_DIEN') || '') !== '1') {
    guiTheHT_('he_thong', 'red', tieuDe, lon, boMd_(chiTiet), true);
    return;
  }
  const goi = goiCao(tieuDe + '\n' + chiTiet.replace(/^- /gm, ''));
  nk('goi_dien', 'nơi tổng', san + ' ' + shop, goi.ok ? goi.cach : goi.loi);
  guiTheHT_('he_thong', 'red', tieuDe, lon, boMd_(chiTiet) + '\n' + (goi.ok ? 'Đã gọi đổ chuông Cao (' + goi.cach + ')' : 'Chưa gọi được: ' + sach(goi.loi, 80) + '\n<at id=all></at>'), true);
}

/* ----------------------- gọi đổ chuông qua app Lark ----------------------- */
function larkToken() {
  const c = CacheService.getScriptCache(), cu = c.get('LARK_TOKEN');
  if (cu) return cu;
  const p = P(), id = p.getProperty('LARK_APP_ID'), sec = p.getProperty('LARK_APP_SECRET');
  if (!id || !sec) throw new Error('chưa dán LARK_APP_ID / LARK_APP_SECRET');
  const r = JSON.parse(UrlFetchApp.fetch(CFG.LARK + '/open-apis/auth/v3/tenant_access_token/internal',
    { method: 'post', contentType: 'application/json', payload: JSON.stringify({ app_id: id, app_secret: sec }), muteHttpExceptions: true }).getContentText());
  if (r.code !== 0) throw new Error('lấy token lỗi ' + r.code + ' ' + r.msg);
  c.put('LARK_TOKEN', r.tenant_access_token, Math.min(6000, (r.expire || 7200) - 300));
  return r.tenant_access_token;
}
function larkApi(method, path, body) {
  const r = UrlFetchApp.fetch(CFG.LARK + path, {
    method: method, contentType: 'application/json; charset=utf-8', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + larkToken() }, payload: body ? JSON.stringify(body) : undefined,
  });
  let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { j = { code: -1, msg: r.getContentText().slice(0, 120) }; }
  return j;
}
function caoOpenId() {
  const p = P();
  let id = p.getProperty('CAO_OPEN_ID');
  if (id) return id;
  const email = p.getProperty('CAO_EMAIL');
  if (!email) throw new Error('chưa dán CAO_EMAIL hoặc CAO_OPEN_ID');
  const r = larkApi('post', '/open-apis/contact/v3/users/batch_get_id?user_id_type=open_id', { emails: [email] });
  const u = r.data && r.data.user_list && r.data.user_list[0];
  if (r.code !== 0 || !u || !u.user_id) throw new Error('không tìm được Cao theo email (' + r.code + ' ' + r.msg + ')');
  p.setProperty('CAO_OPEN_ID', u.user_id);
  return u.user_id;
}
function goiCao(noiDung) {
  try {
    const id = caoOpenId();
    const m = larkApi('post', '/open-apis/im/v1/messages?receive_id_type=open_id',
      { receive_id: id, msg_type: 'text', content: JSON.stringify({ text: noiDung }) });
    if (m.code !== 0) return { ok: false, loi: 'app nhắn lỗi ' + m.code + ' ' + m.msg };
    const mid = m.data.message_id;
    const r = larkApi('patch', '/open-apis/im/v1/messages/' + mid + '/urgent_phone?user_id_type=open_id', { user_id_list: [id] });
    if (r.code === 0) return { ok: true, cach: 'gọi điện' };
    const r2 = larkApi('patch', '/open-apis/im/v1/messages/' + mid + '/urgent_app?user_id_type=open_id', { user_id_list: [id] });
    if (r2.code === 0) return { ok: true, cach: 'rung trong app, gọi điện lỗi ' + r.code + ' ' + r.msg };
    return { ok: false, loi: 'gọi lỗi ' + r.code + ' ' + r.msg };
  } catch (e) { return { ok: false, loi: String(e.message || e) }; }
}

/* ------------------------- mã OTP từ Gmail (bước C) ------------------------- */
// Máy bị đăng xuất, bấm gửi mã -> hỏi nơi tổng mã mới nhất tới SAU thời điểm bấm.
function layOtp(may, d) {
  const r = layOtp_(may, d);
  nk('otp', may.ten, d.san === 'tiktok' ? 'tiktok' : 'shopee', r.ok ? 'lấy được mã' : 'chưa có mã');
  return r;
}
function layOtp_(may, d) {
  const san = d.san === 'tiktok' ? 'tiktok' : 'shopee';
  const sau = Number(d.sau) || (Date.now() - 5 * 60000);
  const q = (san === 'shopee' ? 'from:(shopee) ' : 'from:(tiktok) ') + 'newer_than:1h';
  const tk = ScriptApp.getOAuthToken();
  const h = { Authorization: 'Bearer ' + tk };
  const ds = JSON.parse(UrlFetchApp.fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5&q=' + encodeURIComponent(q), { headers: h, muteHttpExceptions: true }).getContentText());
  const list = ds.messages || [];
  for (let i = 0; i < list.length; i++) {
    const m = JSON.parse(UrlFetchApp.fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/' + list[i].id + '?format=full', { headers: h, muteHttpExceptions: true }).getContentText());
    if (Number(m.internalDate) < sau - 30000) continue;
    const den = ((m.payload && m.payload.headers) || []).filter(function (x) { return /^to$/i.test(x.name); }).map(function (x) { return x.value; }).join(' ');
    if (d.tk && den.toLowerCase().indexOf(String(d.tk).toLowerCase()) < 0) continue;
    const chu = (m.snippet || '') + ' ' + layChu(m.payload);
    const k = /(?:mã|code|OTP)[^0-9]{0,40}(\d{4,8})/i.exec(chu) || /\b(\d{6})\b/.exec(chu);
    if (k) return { ok: true, otp: k[1], luc: Number(m.internalDate) };
  }
  return { ok: false, loi: 'chua_co_ma' };
}
function layChu(pl) {
  if (!pl) return '';
  let s = '';
  if (pl.body && pl.body.data && /text\/(plain|html)/.test(pl.mimeType || '')) {
    try { s += Utilities.newBlob(Utilities.base64DecodeWebSafe(pl.body.data)).getDataAsString().replace(/<[^>]+>/g, ' '); } catch (e) {}
  }
  (pl.parts || []).forEach(function (x) { s += ' ' + layChu(x); });
  return s.slice(0, 20000);
}

/* ------------------------------ trang trạng thái ------------------------------ */
function banGithub(chiDoc) {
  const c = CacheService.getScriptCache(), cu = c.get('GH');
  if (cu) return JSON.parse(cu);
  if (chiDoc) {                    // 1.1.2: trang tự làm mới không gọi GitHub; hết cache thì lấy bản đã ghi ở GH_MOI
    const g = docJ('GH_MOI', {}), kq = {};
    Object.keys(g).forEach(function (f) { kq[f] = (g[f] && g[f].ban) || ''; });
    return kq;
  }
  const kq = {};
  CFG.FILES.forEach(function (f) {
    try {
      const r = UrlFetchApp.fetch(CFG.GITHUB + f + '.user.js', { muteHttpExceptions: true });
      const m = /@version\s+([\d.]+)/.exec(r.getContentText().slice(0, 3000));
      kq[f] = m ? m[1] : '';
    } catch (e) { kq[f] = ''; }
  });
  // 1.3.3 dự phòng: file nào đọc GitHub lỗi thì dùng bản đã ghi ở GH_MOI (không để trống 30 phút, không tưởng nhầm là đổi bản)
  const daGhi = docJ('GH_MOI', {});
  Object.keys(kq).forEach(function (f) { if (!kq[f] && daGhi[f] && daGhi[f].ban) kq[f] = daGhi[f].ban; });
  c.put('GH', JSON.stringify(kq), 1800);
  return kq;
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

function htmlBangBan(now, tatCa) {
  const bb = bangBan(now, tatCa);
  const f = CFG.FILES.filter(function (x) { return bb.gh[x] || bb.may.some(function (m) { return m.file[x]; }); });
  let h = '<h3>Máy nào đã lên bản mới</h3><table><tr><th>Máy</th>' + f.map(function (x) { return '<th>' + esc(CFG.TEN_FILE[x] || x) + '<br><small>GitHub ' + esc(bb.gh[x] || '?') + '</small></th>'; }).join('') + '<th>Lần cuối thấy</th></tr>';
  if (!bb.may.length) h += '<tr><td colspan=' + (f.length + 2) + '>Chưa có máy nào nối nơi tổng</td></tr>';
  bb.may.forEach(function (m) {
    h += '<tr' + (m.nghi ? ' style="opacity:.5"' : '') + '><td><b>' + esc(m.ten) + '</b>' + (m.main ? ' ★ Main' : '') + (m.nghi ? ' (nghỉ)' : '') + '</td>'
      + f.map(function (x) { const v = m.file[x]; return !v ? '<td>—</td>' : '<td class="' + (v.moi ? 'ok' : 'loi') + '">' + esc(v.ban || '?') + (v.moi ? ' ✓' : ' ✗') + '</td>'; }).join('')
      + '<td>' + (m.cuoi ? gioPhut(m.cuoi) + ' · ' + Utilities.formatDate(new Date(m.cuoi), CFG.TZ, 'dd/MM') : '—') + '</td></tr>';
  });
  return h + '</table><p>✓ = đã lên bản mới nhất · ✗ = chưa lên · — = máy không cài script đó · mờ = máy không gửi tín hiệu quá ' + CFG.NGAY_MAY_NGHI + ' ngày.</p>';
}

function urlApp() { try { return ScriptApp.getService().getUrl(); } catch (x) { return ''; } }
function doGet(e) {
  e = e || { parameter: {} }; e.parameter = e.parameter || {};
  if (e.parameter.xem === 'nk') return trangNhatKy(e, P().getProperties());
  if (e.parameter.xem === 'bc') return trangBaoCao(P().getProperties());
  if (e.parameter.xem === 'don' && e.parameter.tai === '1') return taiDon_(P().getProperties());   // 1.2.4: bảng đơn 30 ngày dạng chữ (để đối chiếu)
  if (e.parameter.xem === 'don') return trangDon(P().getProperties());
  if (e.parameter.accessCode) return nhanTuNhanh(e.parameter.accessCode, e.parameter.verifyCode);
  if (e.parameter.dong_ghep === '1') { P().deleteProperty('GHEP_MO'); try { CacheService.getScriptCache().remove('TRANG_VUNG'); } catch (x) {} nk('ghep', 'trang nơi tổng', '', 'đóng cửa ghép'); }
  const now = Date.now(), tatCa = locDonDep_(now, P().getProperties()), gh = banGithub();
  const html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nơi tổng canh đơn</title><base target="_top">'
    + '<style>body{font:15px system-ui,sans-serif;margin:16px;color:#151311;background:#f4f2ee}table{border-collapse:collapse;width:100%;background:#fff}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}.ok{color:#14853b;font-weight:700}.loi{color:#c0341d;font-weight:700}.xam{color:#8a857d}.cam{color:#b86e00;font-weight:700}tr.may{cursor:pointer}tr.may:hover{background:#faf7f2}tr.ct>td{background:#faf8f4;padding:4px 8px 12px 28px}tr.ct table{background:transparent}tr.ct td,tr.ct th{border-bottom:1px solid #eee;padding:4px 8px;font-size:14px}.canh{background:#fdecea;border:1px solid #c0341d;padding:8px 12px;margin:8px 0}table.don td,table.don th{padding:6px;font-size:14px;vertical-align:top}a.nut{display:inline-block;background:#1d5fc0;color:#fff;padding:4px 10px;border-radius:6px;text-decoration:none;font-size:14px}</style></head><body>'
    + '<h2>Nơi tổng canh đơn hoả tốc</h2><div id="vung">' + htmlVung_(now, tatCa, gh, false) + '</div>'
    + '<p><small id="loilm" class="loi"></small></p>' + htmlCaiDat_() + scriptLamMoi_() + '</body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Nơi tổng canh đơn');
}
// 1.1.2: phần trang tự làm mới (dòng kiểm + bảng máy + Nhanh.vn API + ghép). chiDoc = không ghi gì, không gọi mạng.
function htmlVung_(now, tatCa, gh, chiDoc) {
  const kt = Number(tatCa.LAN_KT || 0);
  return '<p>Lần kiểm gần nhất: ' + (kt ? gioPhut(kt) + ' (' + Math.round((now - kt) / 60000) + ' phút trước)' : 'chưa chạy') + ' · '
    + (trongGio(now) ? 'trong giờ canh' : 'ngoài giờ canh') + ' · nơi tổng bản ' + CFG.PHIEN_BAN + ' · <a href="' + urlApp() + '?xem=nk">xem nhật ký</a>' + (imNhom() ? ' (chế độ yên)' : '')
    + '<br><small class="xam" id="capnhat">cập nhật lúc ' + Utilities.formatDate(new Date(now), CFG.TZ, 'HH:mm:ss') + ' · tự làm mới ' + CFG.GIAY_LAM_MOI + ' giây/lần</small></p>'
    + htmlDonHomNay(now, tatCa) + htmlMay(now, tatCa, gh) + htmlCpc_(now, tatCa) + htmlNhanhApi(now, tatCa, chiDoc) + htmlNhip_(now, tatCa) + htmlBaoCao(tatCa) + htmlGhep(now, tatCa);
}
// Trang gọi qua google.script.run ~20 giây/lần. CHỈ ĐỌC: không gọi Lark, Nhanh.vn, GitHub, không ghi Script Properties.
// Nhiều người cùng mở trang thì dùng chung 1 lần đọc (Cache 15 giây) để đỡ lượt đọc Properties.
function trangThaiMoi() {
  const c = CacheService.getScriptCache(), cu = c.get('TRANG_VUNG');
  if (cu) return cu;
  const now = Date.now(), tatCa = locDonDep_(now, P().getProperties());
  const h = htmlVung_(now, tatCa, banGithub(true), true);
  if (soByte(h) < 90000) c.put('TRANG_VUNG', h, 15);
  return h;
}
// Mã chạy trên trình duyệt: làm mới phần #vung, 1 lệnh 1 lúc, tab ẩn thì dừng, lỗi thì thử lại sau 40 giây.
function scriptLamMoi_() {
  return '<script>(function(){var CHU_KY=' + (CFG.GIAY_LAM_MOI * 1000) + ',THU_LAI=40000,CHET=90000,hen=0,dangChay=false,batDau=0;'
    + 'function henLai(ms){clearTimeout(hen);hen=setTimeout(lamMoi,ms);}'
    + 'function gioVN(){try{return new Date().toLocaleTimeString("vi-VN",{timeZone:"Asia/Ho_Chi_Minh",hour12:false});}catch(e){return new Date().toLocaleTimeString();}}'
    + 'function dongMo(){var a=[],r=document.querySelectorAll("tr.ct");for(var i=0;i<r.length;i++)if(r[i].style.display!=="none")a.push(r[i].getAttribute("data-may"));return a;}'
    + 'function moLai(a){var r=document.querySelectorAll("tr.ct");for(var i=0;i<r.length;i++)if(a.indexOf(r[i].getAttribute("data-may"))>=0)r[i].style.display="";}'
    + 'function lamMoi(){'
    +   'if(dangChay&&Date.now()-batDau<CHET)return;'                         // đang có 1 lệnh chạy: không chồng lệnh
    +   'if(document.hidden)return;'                                           // tab ẩn: dừng, hiện lại thì làm mới ngay
    +   'if(!(window.google&&google.script&&google.script.run)){henLai(THU_LAI);return;}'
    +   'dangChay=true;batDau=Date.now();henLai(CHET);'                        // lệnh treo quá 90 giây thì coi như hỏng
    +   'google.script.run.withSuccessHandler(function(h){dangChay=false;var v=document.getElementById("vung");'
    +     'if(v&&typeof h==="string"&&h){var mo=dongMo();v.innerHTML=h;moLai(mo);}'
    +     'var l=document.getElementById("loilm");if(l)l.textContent="";henLai(CHU_KY);})'
    +   '.withFailureHandler(function(){dangChay=false;var l=document.getElementById("loilm");'
    +     'if(l)l.textContent="Không làm mới được lúc "+gioVN()+" (mất mạng hoặc nơi tổng bận), tự thử lại sau 40 giây.";henLai(THU_LAI);})'
    +   '.trangThaiMoi();}'
    // tab ẩn: hẹn giờ tới lượt sẽ tự dừng (lamMoi thấy document.hidden). Hiện lại: làm mới ngay, hoặc chờ lệnh đang chạy.
    + 'document.addEventListener("visibilitychange",function(){if(document.hidden)return;if(dangChay&&Date.now()-batDau<CHET)henLai(CHET-(Date.now()-batDau)+500);else lamMoi();});'
    + 'henLai(CHU_KY);})();</script>';
}

/* 1.0.9: mỗi máy 1 dòng (gộp theo tên máy), bấm dòng mở chi tiết từng shop và từng script. */
function ngayGio(t) { return t ? Utilities.formatDate(new Date(t), CFG.TZ, 'HH:mm dd/MM') : '—'; }
function luc(now, t) {
  if (!t) return '—';
  const p = Math.round((now - t) / 60000);
  return p < 60 ? p + ' phút trước' : p < 1440 ? Math.floor(p / 60) + ' giờ trước' : ngayGio(t);
}
function tenSan(san) { return san === 'shopee' ? 'Shopee' : san === 'tiktok' ? 'TikTok' : san; }
function htmlMay(now, tatCa, gh) {
  const bb = bangBan(now, tatCa, gh), mainTen = tatCa.MAIN_TEN || '', song = dangCanh(now), gio = trongGio(now);
  const may = {};
  const lay = function (ten, t) {   // 1.1.3: gộp tên khác hoa/thường, hiện tên báo gần nhất
    const q = tenK(ten), m = may[q] = may[q] || { ten: ten, main: q === tenK(mainTen), nguon: [], file: {}, cuoi: 0, tenT: -1 };
    if ((t || 0) > m.tenT) { m.tenT = t || 0; m.ten = ten; }
    return m;
  };
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('S|') !== 0) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (x) { return; }
    if (!v.ten) return;
    const ss = k.split('|'), m = lay(v.ten, v.t);
    m.nguon.push({ san: ss[1], shop: ss[2], loai: ss[3], v: v, song: song(v) });
    m.cuoi = Math.max(m.cuoi, v.t || 0);
  });
  bb.may.forEach(function (x) { const m = lay(x.ten, x.cuoi); m.file = x.file; m.cuoi = Math.max(m.cuoi, x.cuoi || 0); m.du = x.du; });
  // shop không còn máy nào canh (chỉ tính máy có tín hiệu trong 36 giờ, như cảnh báo)
  const hetMay = gio ? CFG.SHOPS.filter(function (ss) {
    const co = Object.keys(may).some(function (t) { return may[t].nguon.some(function (n) { return n.san === ss[0] && n.shop === ss[1] && n.loai !== 'nhanh' && now - n.v.t < CFG.GIO_TINH_CANH * 3600000; }); });
    const canh = Object.keys(may).some(function (t) { return may[t].nguon.some(function (n) { return n.san === ss[0] && n.shop === ss[1] && n.loai !== 'nhanh' && n.song; }); });
    return co && !canh;
  }) : [];
  const ds = Object.keys(may).map(function (t) {
    const m = may[t];
    const shopSong = {}, shopCo = {};
    m.nguon.forEach(function (n) { if (n.loai === 'nhanh') return; const s = n.san + '|' + n.shop; shopCo[s] = 1; if (n.song) shopSong[s] = 1; });
    m.soSong = Object.keys(shopSong).length; m.soShop = Object.keys(shopCo).length;
    m.nhanhSong = m.nguon.some(function (n) { return n.loai === 'nhanh' && n.song; });
    m.canNguoi = m.nguon.filter(function (n) { return CAN_NGUOI.indexOf(n.v.tt) >= 0 && now - n.v.t <= cuaSo(n.v.ck); });
    // máy Cao trong giờ canh: shop có tín hiệu 36 giờ mà không còn nguồn nào sống → đỏ
    m.hong = m.main && gio ? Object.keys(shopCo).filter(function (s) { return !shopSong[s] && m.nguon.some(function (n) { return n.san + '|' + n.shop === s && now - n.v.t < CFG.GIO_TINH_CANH * 3600000; }); }) : [];
    m.song = m.soSong > 0 || m.nhanhSong;
    return m;
  }).sort(function (a, b) { return (b.main - a.main) || (b.song - a.song) || (b.cuoi - a.cuoi) || a.ten.localeCompare(b.ten); });
  let h = '<h3>Các máy</h3>';
  hetMay.forEach(function (ss) { h += '<div class="canh">⚠️ <b>' + esc(tenShop(ss[0], ss[1]) + ' ' + tenSan(ss[0])) + '</b>: không còn máy nào canh</div>'; });
  h += '<table><tr><th>Máy</th><th>Tình trạng</th><th>Tín hiệu cuối</th><th>Bản script</th></tr>';
  if (!ds.length) h += '<tr><td colspan=4>Chưa có máy nào nối nơi tổng</td></tr>';
  ds.forEach(function (m, i) {
    let tt, lop;
    if (m.hong.length) { tt = 'ngừng canh ' + m.hong.map(function (s) { const x = s.split('|'); return x[1] + ' ' + tenSan(x[0]); }).join(', '); lop = 'loi'; }
    else if (m.canNguoi.length) { tt = 'cần người: ' + m.canNguoi.map(function (n) { return n.shop + ' ' + tenSan(n.san) + ' ' + (n.v.tt === 'dang_xuat' ? 'đăng xuất' : 'xác minh'); }).join(', '); lop = 'cam'; }
    else if (m.song) { tt = m.soShop ? 'đang canh ' + m.soSong + '/' + m.soShop + ' shop' + (m.nhanhSong ? ' + Nhanh.vn' : '') : 'đang chạy Nhanh.vn'; lop = 'ok'; }
    else if (m.nguon.length) { tt = 'đang tắt từ ' + ngayGio(m.cuoi); lop = 'xam'; }
    else { tt = 'không canh đơn · thấy lúc ' + ngayGio(m.cuoi); lop = 'xam'; }
    const f = Object.keys(m.file);
    const fGan = f.filter(function (x) { return now - m.file[x].t <= CFG.NGAY_MAY_NGHI * 86400000; });   // dòng chính chỉ hiện script còn chạy gần đây
    const fHien = fGan.length ? fGan : f;
    const ban = fHien.length ? fHien.map(function (x) { const v = m.file[x]; return '<span class="' + (v.moi ? '' : 'loi') + '">' + esc((CFG.TEN_FILE[x] || x).replace(/ \(gộp 2 shop\)/, '')) + ' ' + esc(v.ban || '?') + (v.moi ? ' ✓' : ' ✗') + '</span>'; }).join(' · ') : '—';
    h += '<tr class="may" onclick="var r=document.getElementById(\'ct' + i + '\');r.style.display=r.style.display===\'none\'?\'\':\'none\'">'
      + '<td><b>' + esc(m.ten) + '</b>' + (m.main ? ' ★' : '') + ' <small class="xam">▸</small></td><td class="' + lop + '">' + esc(tt) + '</td><td>' + luc(now, m.cuoi) + '</td><td>' + ban + '</td></tr>';
    // chi tiết
    let ct = '<table><tr><th>Shop</th><th>Nguồn</th><th>Tình trạng</th><th>Tín hiệu</th><th>Bản</th></tr>';
    m.nguon.sort(function (a, b) { return (a.san + a.shop + a.loai).localeCompare(b.san + b.shop + b.loai) || b.v.t - a.v.t; }).forEach(function (n) {
      const loai = (n.loai === 'nhanh' ? 'Nhanh.vn' : n.loai === 'ke' ? 'chạy ké' : 'tab sàn')
        + '<br><small class="xam">Chrome ' + esc(n.v.ten) + ' · trang ' + esc(n.v.tr || (n.loai === 'san' ? tenSan(n.san).toLowerCase() : n.loai === 'nhanh' ? 'chưa rõ (Nhanh cũ)' : 'chưa rõ (script cũ)')) + '</small>';
      const mt = n.song ? 'đang canh' : moTaNguon(n.v, now).replace(/^[^:]+: /, '');
      const lopN = n.song ? 'ok' : CAN_NGUOI.indexOf(n.v.tt) >= 0 && now - n.v.t <= cuaSo(n.v.ck) ? 'cam' : 'xam';
      ct += '<tr><td>' + esc(n.loai === 'nhanh' ? n.shop + ' ' + tenSan(n.san) : tenShop(n.san, n.shop) + ' ' + tenSan(n.san)) + '</td><td>' + loai + '</td><td class="' + lopN + '">' + esc(mt) + '</td><td>' + luc(now, n.v.t) + '</td><td>' + esc(n.v.ban || '') + '</td></tr>';
    });
    if (!m.nguon.length) ct += '<tr><td colspan=5 class="xam">Máy này không gửi tín hiệu canh đơn</td></tr>';
    ct += '</table>';
    if (f.length) ct += '<p><small>Script trên máy: ' + f.map(function (x) { const v = m.file[x]; return esc(CFG.TEN_FILE[x] || x) + ' ' + esc(v.ban || '?') + (v.gh ? ' (GitHub ' + esc(v.gh) + ')' : '') + ', thấy ' + luc(now, v.t); }).join(' · ') + '</small></p>';
    h += '<tr class="ct" id="ct' + i + '" style="display:none" data-may="' + esc(m.ten) + '"><td colspan=4>' + ct + '</td></tr>';
  });
  return h + '</table><p><small>★ = máy Main (máy Cao) · bấm 1 dòng để xem chi tiết · xám = máy đang tắt (bình thường, không báo) · ✗ đỏ = chưa lên bản mới trên GitHub · mỗi máy = 1 Chrome (tên đặt trong Tampermonkey, không phân biệt hoa/thường) · script im lặng quá ' + CFG.GIO_AN_SCRIPT_GO + ' giờ khi Chrome đó vẫn chạy script khác thì tự ẩn (Chrome tắt hẳn thì giữ ' + CFG.GIO_AN_SCRIPT + ' giờ) · nguồn im lặng quá ' + CFG.GIO_BO_NGUON + ' giờ tự xoá (vẫn giữ nguồn cuối của mỗi shop), script 1 shop đã thay bằng bản gộp tự xoá sau ' + CFG.GIO_BO_SCRIPT_CU + ' giờ.</small></p>';
}


/* ---------------- NƠI TỔNG TỰ ĐỌC ĐƠN NHANH.VN (API chính thức, 1.0.4) ----------------
   Phương án B khi máy tắt / Chrome lỗi / Tampermonkey xám: Apps Script gọi Open API của Nhanh.vn
   (POST {NHANH_API}/order/list?appId=&businessId=, header Authorization = accessToken).
   Đơn hoả tốc tạo trong 3 giờ gần đây, chưa xong → đưa vào hàng chờ CHO_NHANH (10 phút), máy sàn báo
   rồi thì bỏ, chưa thì nơi tổng báo nhóm Hoả tốc. Chỉ ĐỌC đơn. Lỗi thì ghi nhật ký, không làm gì khác. */
const HT_RE = /h[oỏ][aả]\s*t[oố]c|si[eê]u\s*t[oố]c|instant|trong\s*ng[aà]y|same\s*day|2h|4h/i;
// Hằng số Nhanh.vn (developers.nhanh.group/pos/model-constant): kênh bán, hãng giao, trạng thái đơn.
const NH_KENH = { 41: 'lazada', 42: 'shopee', 48: 'tiktok' };
const NH_HANG_NHANH = { 18: 'Ahamove', 31: 'Grab' };                       // hãng chỉ chạy giao nhanh trong ngày
// 1.1.4: Nhanh.vn ghi đơn hoả tốc bằng loại dịch vụ carrier.service.type, không ghi chữ "hoả tốc":
// Shopee (kênh 42) loại 5, TikTok (kênh 48) loại 17. Đối chiếu 12–17/12/2026: 36/36 đơn nhóm Lark "Hoả tốc"
// khớp, thêm 2 đơn huỷ sớm chưa kịp báo. Cách đoán theo chữ cũ giữ lại làm dự phòng (vd Lazada).
const NH_LOAI_HT = { 42: [5], 48: [17] };
// 1.1.4: đơn Nhanh.vn chỉ ghi mã shop (channel.shopId), không ghi tên: bảng mã -> shop, đối chiếu đơn nhóm Lark 12–17/12.
const NH_SHOP = { '887926612': 'SMH', '541091594': 'THHX', '7494975343457503909': 'SMH', '7494653003840916348': 'THHX' };
function nhShop(ch, txt) { return NH_SHOP[String((ch || {}).shopId || '')] || shopTen((ch || {}).shopName) || shopTen((ch || {}).sellerName) || shopTen(txt); }
function laHoaToc(o) {
  const ch = o.channel || {}, car = o.carrier || {}, dv = car.service || {}, hangId = Number(car.id || car.carrierId || 0);
  const loai = NH_LOAI_HT[Number(ch.saleChannel)];
  if (loai && dv.type !== undefined && dv.type !== null && dv.type !== '') return loai.indexOf(Number(dv.type)) >= 0;
  return HT_RE.test([dv.name, dv.typeName, dv.code, car.name].join(' ')) || !!NH_HANG_NHANH[hangId]
    || HT_RE.test(JSON.stringify(car)) || HT_RE.test(String(timKhoa(o, /service|shipping.*type/i) || ''));
}
const NH_CHUA_XONG = [40, 42, 43, 54, 55, 56, 57, 73];                    // đã/đang đóng gói, chờ thu gom, mới, xác nhận, đổi kho
const NH_XONG = [58, 59, 60, 61, 63, 64, 68, 71, 72, 74];                 // hãng huỷ, đang chuyển, thành công, thất bại, huỷ, hết hàng, hoàn
const XONG_RE2 = /h[uủ]y|cancel|thành công|success|đang chuyển|đang giao|shipping|delivered|trả hàng|return|hoàn|thất bại|failed|đã giao/i;
function shopTen(s) { s = String(s || ''); return /THHX|H[àa]\s*X[áa]/i.test(s) ? 'THHX' : /SMH|S[ơo]n\s*M[ộo]c/i.test(s) ? 'SMH' : ''; }
function sanTen(s) { s = String(s || ''); return /tik\s*tok/i.test(s) ? 'tiktok' : /shopee/i.test(s) ? 'shopee' : /lazada/i.test(s) ? 'lazada' : ''; }
function timKhoa(o, re, sau) {   // tìm giá trị đầu tiên có tên khoá khớp re (đi sâu tối đa 3 tầng)
  sau = sau || 0;
  if (!o || typeof o !== 'object' || sau > 3) return undefined;
  for (const k in o) if (re.test(k) && o[k] !== null && typeof o[k] !== 'object' && o[k] !== '') return o[k];
  for (const k in o) if (o[k] && typeof o[k] === 'object') { const v = timKhoa(o[k], re, sau + 1); if (v !== undefined) return v; }
  return undefined;
}
// Mã đơn trên sàn: ưu tiên khoá có chữ "order", bỏ qua mã shop / người bán / khách (TikTok shopId cũng dài 18–19 số).
function maKenh(o) {
  let uu = '', phu = '';
  (function di(x, sau) {
    if (!x || typeof x !== 'object' || sau > 2) return;
    Object.keys(x).forEach(function (k) {
      const v = x[k];
      if (/shop|seller|user|customer|phone|business|depot|store/i.test(k)) return;
      if (v && typeof v === 'object') { di(v, sau + 1); return; }
      const m = maDon(String(v == null ? '' : v).toUpperCase())[0];
      if (!m) return;
      if (/order|ecom|code|sn$/i.test(k)) { if (!uu) uu = m; } else if (!phu) phu = m;
    });
  })(o, 0);
  return uu || phu;
}
function nhanhGoi(duong, body) {
  const p = P(), id = p.getProperty('NHANH_APP_ID'), tk = p.getProperty('NHANH_TOKEN'), bid = p.getProperty('NHANH_BID') || CFG.NHANH_BID;
  if (!id || !tk) throw new Error('chưa nối Nhanh.vn API');
  const r = UrlFetchApp.fetch(CFG.NHANH_API + duong + '?appId=' + encodeURIComponent(id) + '&businessId=' + encodeURIComponent(bid), {
    method: 'post', contentType: 'application/json', headers: { Authorization: tk }, payload: JSON.stringify(body || {}), muteHttpExceptions: true,
  });
  let j; try { j = JSON.parse(r.getContentText()); } catch (e) { throw new Error('HTTP ' + r.getResponseCode() + ' không phải JSON'); }
  return j;
}
function nhanhApi(now, snap) {
  const p = P();
  if (!p.getProperty('NHANH_APP_ID') || !p.getProperty('NHANH_TOKEN')) return;      // chưa nối: bỏ qua, không báo
  const khoa = Number(p.getProperty('NHANH_KHOA') || 0);
  if (now < khoa) return;                                                             // đang bị Nhanh.vn chặn vì gọi nhiều
  // 1.1.8: đọc từ lần đọc được gần nhất lùi 3 giờ, tối đa 14 giờ (trước: 3 giờ và không trước 0:00 -> đơn đặt
  // 21:00–7:40 không có dự phòng). Có phân trang (trước chỉ đọc 100 đơn đầu).
  const okCu = docJ('NHANH_OK', null), lienMach = !!(okCu && now - okCu.t <= 5 * 60000), tuS = Math.max(Math.floor(now / 1000) - 14 * 3600, Math.floor(((okCu && okCu.t) || now) / 1000) - 3 * 3600);
  let doc;
  try { doc = nhanhDocKhoang_(tuS, Math.floor(now / 1000), 5); }
  catch (e) { nhanhLoi(now, e.message); return; }
  if (!doc.ok) { nhanhLoi(now, doc.loi); return; }
  const ds = doc.ds;
  if (doc.thieu) lanMot('NHL|thieu', function () { nk('nhanh_api_thieu', 'nơi tổng', 'Nhanh.vn API', 'quá 5 trang, còn đơn chưa đọc'); });
  p.setProperty('NHANH_OK', JSON.stringify({ t: now, n: ds.length, tu: tuS * 1000 }));   // n = số đơn tạo từ mốc tu
  const het = p.getProperty('NHANH_HET');                                             // token Nhanh hạn 1 năm, không tự gia hạn
  if (het && sapHet(het, now)) lanMot('NHL|het', function () {
    nk('nhanh_api_het', 'nơi tổng', 'Nhanh.vn API', 'quyền hết hạn ' + ngayHet(het));
    tinNhom('he_thong', 'orange', '⚠️ Quyền đọc Nhanh.vn sắp hết hạn (' + ngayHet(het) + ')', 'Mở trang trạng thái nơi tổng, bấm "cấp quyền lại".', '[Hệ thống] nơi tổng · ' + gioPhut(now));
  });
  if (p.getProperty('NHANH_LOI')) { nk('nhanh_api_lai', 'nơi tổng', 'Nhanh.vn API', 'đọc đơn lại được'); p.deleteProperty('NHANH_LOI'); }
  const ngay = ngayVN(now);
  if (ds.length && p.getProperty('NHANH_MAU') !== ngay) {                 // mỗi ngày ghi 1 mẫu cấu trúc đơn để rà soát
    p.setProperty('NHANH_MAU', ngay);
    const o = ds[0];
    nk('nhanh_api_mau', 'nơi tổng', 'khoá', Object.keys(o).join(','));
    ['info', 'channel', 'carrier'].forEach(function (k) { if (o[k]) nk('nhanh_api_mau', 'nơi tổng', k, JSON.stringify(o[k])); });
  }
  const da = docJ('NAPI_DA', {});
  Object.keys(da).forEach(function (m) { if (now - da[m] > 30 * 3600000) delete da[m]; });
  let moi = 0, ht = 0;
  const ttMoi = {};                                                   // 1.1.7: trạng thái Nhanh mới nhất của đơn hoả tốc
  const ccMoi = {};                                                   // 1.2: đơn có carrier.carrierCode (= kho đã xử lý trên sàn)
  ds.forEach(function (o) {
    const info = o.info || {}, ch = o.channel || {}, car = o.carrier || {};
    const tMs = gioTaoNhanh_(info);                                 // 1.2.1: đọc đúng info.createdAt (trước bị khoá createdById = 0 che)               // số giây / mili giây hoặc chữ "yyyy-MM-dd HH:mm:ss" giờ VN
    if (tMs && tMs < tuS * 1000) return;
    if (!laHoaToc(o)) return;
    ht++;
    const tt = Number(info.status);
    const ma = String(ch.appOrderId || '').trim().toUpperCase() || maKenh(ch) || maKenh(info);
    if (ma && tt) ttMoi[ma] = tt;
    if (ma && String(car.carrierCode || '').trim()) ccMoi[ma] = 1;
    if (tt && NH_XONG.indexOf(tt) >= 0) return;
    if (tt && NH_CHUA_XONG.indexOf(tt) < 0) lanMot('NHL|tt|' + tt, function () { nk('nhanh_api_la', 'nơi tổng', 'trạng thái lạ', String(tt)); });
    if (!tt && XONG_RE2.test(String(timKhoa(info, /status.*name|statusText/i) || ''))) return;
    if (!ma || da[ma]) return;
    const txt = JSON.stringify(ch) + ' ' + JSON.stringify(info);
    const shop = nhShop(ch, txt);
    const san = NH_KENH[Number(ch.saleChannel)] || sanTen(txt) || sanTen(JSON.stringify(o));
    if (!shop) { lanMot('NHL|shop|' + (ch.shopId || ch.shopName || '?'), function () { nk('nhanh_api_la', 'nơi tổng', 'shop lạ', sach(String(ch.shopName || ch.shopId || '?'), 60)); }); return; }
    const text = tinDonNhanh_(o, ma, san, shop, tMs, 'Nhanh.vn API · nơi tổng tự đọc');
    const tTT = timKhoa(o, /^(paid|paidAt|paymentTime|paymentDate|payTime|paidTime|paidDateTime)$/i, 0);   // 1.2: giờ thanh toán nếu Nhanh.vn có ghi
    const hk = hangTuKho_(o);                                       // 1.3.6: tên từ kho riêng (đủ mọi dòng mới có)
    const kq = donDuPhong({ ten: 'Nhanh.vn API' }, { ma: ma, san: san, shop: shop, text: text, tc: tMs, lm: lienMach, gio_tt: tTT === undefined ? 0 : hetMs(tTT), hang: hk, hn: 'kho' });
    if (kq.ok) { da[ma] = now; if (kq.cho) moi++; }
  });
  // 1.1.1: giữ dưới 9 KB/ô: quá thì bỏ mã cũ nhất (mã đã báo vẫn được Cache M| 6 giờ chặn báo lại).
  const maDa = Object.keys(da).sort(function (a, b) { return da[a] - da[b]; });
  while (maDa.length > 1 && soByte(JSON.stringify(da)) > 8500) delete da[maDa.shift()];
  ghiJ('NAPI_DA', da);
  try { theoDoiNhanh(now, ttMoi, snap, ccMoi); } catch (e) { nk('theo_doi_loi', 'nơi tổng', 'Nhanh.vn', String(e && e.message || e)); }
  if (phutTrongNgay(now) % 5 === 0) { try { theoDoiRong(now); } catch (e) { nk('theo_doi_loi', 'nơi tổng', 'Nhanh.vn 72 giờ', String(e && e.message || e)); } }
  dem('nhanh_api|nơi tổng');
  if (moi) nk('nhanh_api', 'nơi tổng', 'Nhanh.vn API', ds.length + ' đơn từ ' + gioPhut(tuS * 1000) + ' · ' + ht + ' hoả tốc · ' + moi + ' đơn mới vào hàng chờ');
}
/* ---------- 1.1.7: THEO DÕI ĐƠN ĐÃ BÁO NHÓM QUA NHANH.VN (huỷ / huỷ sau khi xử lý / đã xử lý) ----------
   Vì sao: máy sàn chỉ báo huỷ khi đơn đã báo còn nằm trong danh sách chờ của nó; đơn huỷ sau khi đã xử lý
   (vd 587899426440251329 TikTok THHX 19/12) hoặc đơn do Nhanh.vn báo thay thì không ai báo huỷ.
   NAPI_TT = { mã: [trạng thái, lúc thấy trạng thái này] } cho đơn trong hàng chờ và đơn đã báo nhóm (72 giờ từ 1.2.3). */
const NH_DA_XU_LY = [42, 43, 59, 60];                   // đang/đã đóng gói, đang chuyển, thành công
const NH_KET_THUC = [60, 63, 64, 68, 61, 71, 72, 74];   // không cần theo dõi nữa (1.2: bỏ 58 – tài xế huỷ, đơn còn giao / còn có thể huỷ)
const PHUT_CHO_MAY_BAO_HUY = 3;                          // (1.1.x; từ 1.2 dùng choHuyMs_: Shopee 5, TikTok 12, máy mất tín hiệu 1)
function donDaBao_(r) { return !!(r && (r.b || (r.ng && r.ng[0] && r.ng[0][2] === 'x'))); }
// 1.2: "đơn đã báo nhóm" = bảng đơn ghi đã báo (b / nạp từ lịch sử Lark) HOẶC dấu bền DB| (tin đơn mới, tin ĐÃ XỬ LÝ gửi nhóm,
// tin gộp đầu ngày). KHÔNG dùng M| một mình: M| cũng bật khi máy báo im "ĐÃ HUỶ trước khi báo" (E2).
function daBaoNhom_(tatCa, r, ma) { return donDaBao_(r) || !!(tatCa && tatCa['DB|' + ma]); }
const BU_XL_TU = Date.parse('2026-12-26T00:00:00+07:00');   // 1.2.4: gửi bù ĐÃ XỬ LÝ chỉ cho đơn đặt từ 26/12 (lên bản tối 25/12)
const GIU_THEO_DOI_MS = 72 * 3600000;   // 1.2.3: theo dõi đơn đã báo nhóm 72 giờ (trước 48)
function donCanTheoDoi_(tatCa, now) {
  const o = {};
  for (let i = 0; i < 4; i++) {
    const x = donDocNgay(tatCa, ngayVN(now - i * 86400000));
    Object.keys(x).forEach(function (m) {
      const r = x[m];
      if (!daBaoNhom_(tatCa, r, m) || r.huy || (r.nt && NH_KET_THUC.indexOf(r.nt) >= 0 && !canGtb_(r))) return;   // 1.2.2: đơn chờ tin giao thất bại vẫn theo dõi
      if (now - (r.tc || r.b || 0) > GIU_THEO_DOI_MS) return;
      o[m] = r;
    });
  }
  return o;
}
// 1.2: chờ máy báo huỷ trước (máy 1.2 tự báo "ĐÃ HUỶ" / "ĐÃ HUỶ SAU KHI XỬ LÝ"): máy của shop còn tín hiệu -> Shopee 5 phút,
// TikTok 12 phút (đọc 5 phút/lần, tra lại tối đa vài vòng – E9); máy mất tín hiệu -> 1 phút. Tính từ lúc nơi tổng THẤY trạng thái huỷ.
function choHuyMs_(tatCa, now, san, shop) {
  return (mayDangCanh_(tatCa, now, san, shop) ? (DP.PHUT_CHO_HUY[san] || 5) : DP.PHUT_CHO_HUY_MAY_CHET) * 60000;
}
// 1.2: tin huỷ dự phòng = thẻ xám như máy, chỉ ghi mã (trả { text, body }).
function tinHuyNoiTong(r, sauXuLy) {
  return tinDuPhong_(sauXuLy ? 'huy_xl' : 'huy', { ma: r.m, san: r.s, shop: r.h, tc: r.tc, goc: r.tc, hang: tenBang_(r) });
}
// 1.2.2: đơn còn cần xét tin GIAO THẤT BẠI (Nhanh.vn thất bại / hoàn, hoặc huỷ sau khi đã giao đi; chưa có tin; không sau 60).
function canGtb_(r) {
  if (!r || r.gtb || r.gtbBo || (r.tc || 0) < GTB_TU) return false;
  return NH_THAT_BAI.indexOf(r.nt) >= 0 || (NH_HUY_BAO.indexOf(r.nt) >= 0 && !!r.dg && r.dg !== 60);
}
function choGtbMs_(tatCa, now, san, shop) { return (mayDangCanh_(tatCa, now, san, shop) ? DP.PHUT_CHO_GTB : DP.PHUT_CHO_GTB_MAY_CHET) * 60000; }
// 1.2.2: xét gửi tin GIAO THẤT BẠI dự phòng cho 1 đơn đã báo nhóm. t = trạng thái Nhanh.vn mới, lucThay = lúc nơi tổng thấy t.
// Trả 'gui' | 'cho' | 'may' (máy đã báo) | 'bo' (không thuộc diện) | 'loi'.
function xetGtb_(tatCa, now, m, r, t, lucThay, nguon) {
  if (!r || r.gtb || r.gtbBo || (r.tc || 0) < GTB_TU) return 'bo';
  const thatBai = NH_THAT_BAI.indexOf(t) >= 0, huySauGiao = NH_HUY_BAO.indexOf(t) >= 0 && !!r.dg;
  if (!thatBai && !huySauGiao) return 'bo';
  const truoc = r.nt !== t ? r.nt : (r.ntTruoc || 0);
  if (r.dg === 60 || truoc === 60) {   // đã giao thành công rồi mới hoàn = khách trả hàng, không phải giao thất bại
    if (!r.gtbBo) { donSua(m, false, function (x) { x.gtbBo = 1; x.ntTruoc = truoc; x.nt = t; }); nk('gtb_bo', 'nơi tổng', m, 'Nhanh.vn ' + t + ' sau 60 (thành công): khách trả hàng, không báo giao thất bại'); }
    return 'bo';
  }
  const c = CacheService.getScriptCache();
  if (c.get('GTB|' + m)) { donSua(m, false, function (x) { x.gtb = x.gtb || now; x.nt = t; }); return 'may'; }
  if (c.get('GL|' + m)) return 'cho';
  if (now - (lucThay || now) < choGtbMs_(tatCa, now, r.s, r.h)) return 'cho';
  if (!trongGio(now)) return 'cho';
  const kq = guiDuPhong_(nguon, tinDuPhong_('gtb', { ma: m, san: r.s, shop: r.h, tc: r.tc, goc: r.tc, hang: tenBang_(r) }), m);
  nk('gtb', 'nơi tổng', m, (kq.ok ? (kq.gui_lai ? 'xếp hàng gửi lại' : kq.trung ? 'trùng, đã có tin' : 'đã gửi') : 'lỗi ' + kq.loi) + ' tin GIAO THẤT BẠI · Nhanh.vn ' + t + ' · ' + nguon);
  if (kq.ok && !kq.gui_lai) donSua(m, false, function (x) { x.gtb = now; x.nt = t; });
  return kq.ok ? 'gui' : 'loi';
}
// Mốc tính hạn của 1 đơn trong bảng đơn (như máy gocHan): giờ thanh toán nếu trễ hơn giờ đặt quá 5 phút, không thì giờ đặt.
function gocBang_(r) { return r.tt && r.tt > (r.tc || 0) + 300000 ? r.tt : (r.tc || 0); }
function theoDoiNhanh(now, ttMoi, snap, ccMoi) {
  ccMoi = ccMoi || {};
  const ma = Object.keys(ttMoi);
  if (!ma.length) return;
  const p = P(), tt = docJ('NAPI_TT', {}), c = CacheService.getScriptCache();
  let doi = false;
  // NAPI_TT = { mã: [trạng thái, lúc thấy trạng thái này, lúc ĐẦU thấy carrierCode (0 = chưa)] }
  ma.forEach(function (m) {
    const t = ttMoi[m], cu = tt[m];
    if (!cu || cu[0] !== t) { tt[m] = [t, now, (cu && cu[2]) || 0]; doi = true; }
    if (ccMoi[m] && !tt[m][2]) { tt[m][2] = now; doi = true; }
  });
  // 1) Hàng chờ báo thay: đơn Nhanh đã ghi huỷ / xong -> bỏ ngay
  const cho = docJ('CHO_NHANH', []), boCho = {};
  cho.forEach(function (x) { const t = ttMoi[x.ma]; if (t && NH_XONG.indexOf(t) >= 0) boCho[x.ma] = t; });
  if (Object.keys(boCho).length) {
    let bo = [];
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try { bo = ghiCho_(docJ('CHO_NHANH', []).filter(function (x) { return !boCho[x.ma]; })); } finally { lock.releaseLock(); }
    nkBoCho_(bo);
    Object.keys(boCho).forEach(function (m) { nk('du_phong_bo', 'nơi tổng', m, 'Nhanh.vn ghi trạng thái ' + boCho[m] + (BC.HUY.indexOf(boCho[m]) >= 0 ? ' (đã huỷ)' : ' (đã xong)') + ', bỏ khỏi hàng chờ báo thay'); });
  }
  // 2) Đơn đã báo nhóm
  const tatCa = snap || p.getProperties();
  const theo = donCanTheoDoi_(tatCa, now);
  Object.keys(theo).forEach(function (m) {
    const t = ttMoi[m], r = theo[m];
    if (!t) return;
    if (NH_HUY_BAO.indexOf(t) >= 0) {
      if (r.dg) {                                                     // đã giao đi rồi huỷ = giao thất bại / hoàn -> 1.2.2: tin GIAO THẤT BẠI
        if (xetGtb_(tatCa, now, m, r, t, tt[m] && tt[m][0] === t ? tt[m][1] : now, 'nơi tổng (Nhanh.vn)') === 'bo' && r.nt !== t) donSua(m, false, function (x) { x.nt = t; });
        return;
      }
      if (now - ((tt[m] && tt[m][1]) || now) < choHuyMs_(tatCa, now, r.s, r.h)) return;   // chờ máy sàn báo trước
      if (!trongGio(now)) return;
      if (c.get('HUY|' + m)) { donSua(m, false, function (x) { x.huy = 1; x.nt = t; }); return; }   // máy sàn đã báo huỷ
      if (c.get('GL|' + m)) return;                                   // tin huỷ đang ở hàng gửi lại
      const sau = !!r.xl || !!(tt[m] && tt[m][2]) || NH_DA_XU_LY.indexOf(r.nt) >= 0;
      const kq = guiDuPhong_('nơi tổng (Nhanh.vn)', tinHuyNoiTong(r, sau), m);
      nk('theo_doi_huy', 'nơi tổng', m, (sau ? 'huỷ sau khi xử lý' : 'huỷ') + ' · Nhanh.vn trạng thái ' + t + ' · máy ' + (mayDangCanh_(tatCa, now, r.s, r.h) ? 'còn tín hiệu, chờ đủ ' : 'mất tín hiệu, chờ ') + Math.round(choHuyMs_(tatCa, now, r.s, r.h) / 60000) + ' phút · ' + (kq.ok ? (kq.gui_lai ? 'xếp gửi lại' : kq.trung ? 'trùng (đã có)' : 'đã báo nhóm') : 'lỗi ' + kq.loi));
      if (kq.ok && !kq.gui_lai) donSua(m, false, function (x) { x.huy = 1; x.nt = t; });
      return;
    }
    if (NH_THAT_BAI.indexOf(t) >= 0 && !r.gtb && !r.gtbBo) {         // 1.2.2: thất bại / hoàn -> tin GIAO THẤT BẠI (chờ máy trước)
      if (r.nt !== t && r.nt) donSua(m, false, function (x) { x.ntTruoc = x.nt; });
      const kqG = xetGtb_(tatCa, now, m, r, t, tt[m] && tt[m][0] === t ? tt[m][1] : now, 'nơi tổng (Nhanh.vn)');
      if (kqG === 'cho' || kqG === 'loi') return;                    // chưa ghi nt cuối: lượt sau xét lại
    }
    const ccT = tt[m] && tt[m][2];
    const canXl = (NH_DA_XU_LY.indexOf(t) >= 0 || !!ccT) && !r.xl;
    const canDg = NH_DA_GIAO.indexOf(t) >= 0 && !r.dg;
    if (t !== r.nt || canXl || canDg) donSua(m, false, function (x) {
      x.nt = t;
      if (canXl && !x.xl) { const g = gocBang_(x); x.xl = ccT && g ? Math.max(1, Math.ceil((ccT - g) / 60000)) : -2; }
      if (canDg && !x.dg) x.dg = t;
    });
  });
  // giữ NAPI_TT gọn: chỉ mã trong 72 giờ (1.2.3), dưới 8,5 KB
  if (!doi) doi = Object.keys(tt).some(function (m) { return now - tt[m][1] > GIU_THEO_DOI_MS; });
  if (doi) ghiNapiTT_(tt, now);
}
// 5 phút/lần: đọc trạng thái đơn đã báo tạo trước 3 giờ (vòng 1 phút chỉ thấy đơn tạo trong 3 giờ).
function theoDoiRong(now) {
  const theo = donCanTheoDoi_(P().getProperties(), now);
  const cu = Object.keys(theo).map(function (m) { return theo[m].tc || theo[m].b || now; }).filter(function (t) { return now - t > 3 * 3600000 - 120000; });
  if (!cu.length) return;
  const tu = Math.floor(Math.max(Math.min.apply(null, cu) - 60000, now - GIU_THEO_DOI_MS) / 1000), den = Math.floor((now - 3 * 3600000 + 120000) / 1000);
  const ttMoi = {}, ccMoi = {}; let next = null, trang = 0;
  for (trang = 0; trang < 8; trang++) {   // 1.2.3: 8 trang (72 giờ ~ 400 đơn Nhanh.vn)
    const pg = { size: 100 }; if (next) pg.next = next;
    const j = nhanhGoi('/order/list', { filters: { createdAtFrom: tu, createdAtTo: den }, paginator: pg });
    if (j.code !== 1) { nk('theo_doi_loi', 'nơi tổng', 'Nhanh.vn 72 giờ', String(j.errorCode || '') + ' ' + sach(JSON.stringify(j.messages || ''), 100)); return; }
    const ds = Array.isArray(j.data) ? j.data : Object.keys(j.data || {}).map(function (k) { return j.data[k]; });
    ds.forEach(function (o) { const d = bcDon(o); if (d && d.tt && theo[d.ma]) { ttMoi[d.ma] = d.tt; if (d.cc) ccMoi[d.ma] = 1; } });
    next = j.paginator && j.paginator.next;
    if (!next) break;
    Utilities.sleep(300);
  }
  if (next) lanMot('THEO_DOI_THIEU', function () { nk('theo_doi_loi', 'nơi tổng', 'Nhanh.vn 72 giờ', 'đọc hết 8 trang vẫn còn trang sau — đơn cũ nhất có thể chưa được xét (đối soát mỗi giờ vẫn xét đơn từ 20:40 hôm trước)'); });   // 1.2.3
  theoDoiNhanh(now, ttMoi, null, ccMoi);
}
function nhanhLoi(now, loi) {
  const p = P(), cu = docJ('NHANH_LOI', null);
  nk('nhanh_api_loi', 'nơi tổng', 'Nhanh.vn API', loi);
  if (!cu) ghiJ('NHANH_LOI', { t: now, loi: loi });
  else if (now - cu.t > 30 * 60000 && !cu.bao) {           // lỗi liền 30 phút: nhắn 1 lần (chế độ yên thì chỉ ghi)
    cu.bao = true; ghiJ('NHANH_LOI', cu);
    tinNhom('he_thong', 'orange', '⚠️ Nơi tổng không đọc được đơn Nhanh.vn 30 phút', loi, '[Hệ thống] nơi tổng · ' + gioPhut(now));
  }
}
// Chạy fn 1 lần mỗi ngày cho mỗi khoá (dùng Cache 6 giờ + ngày), để nhật ký không bị lặp.
function lanMot(khoa, fn) {
  const c = CacheService.getScriptCache(), k = khoa + '|' + ngayVN(Date.now());
  if (c.get(k)) return; c.put(k, '1', 21600); fn();
}
function dauNgayVN(t) { const d = ngayVN(t); return new Date(d + 'T00:00:00+07:00').getTime(); }
// Theo developers.nhanh.group/app/access-token: oauth?appId&service=pos&verifyCode&returnLink.
// verifyCode là mã ngẫu nhiên nơi tổng tự tạo, giữ 1 giờ, để chắc mã cấp quyền quay về là do chính nơi tổng xin.
function maXacMinh() {
  const p = P(), cu = docJ('NHANH_VERIFY', null), now = Date.now();
  if (cu && now - cu.t < 3600000) return cu.v;
  const v = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
  ghiJ('NHANH_VERIFY', { v: v, t: now });
  return v;
}
function linkCapQuyen(chiDoc) {
  const id = P().getProperty('NHANH_APP_ID');
  if (!id) return '';
  let vc;
  if (chiDoc) {                    // 1.1.2: trang tự làm mới không tạo mã mới; mã sắp hết thì trỏ về trang (tải lại tạo mã)
    const cu = docJ('NHANH_VERIFY', null);
    if (!cu || Date.now() - cu.t > 50 * 60000) return urlApp();
    vc = cu.v;
  } else vc = maXacMinh();
  return 'https://nhanh.vn/oauth?appId=' + encodeURIComponent(id) + '&service=pos&verifyCode=' + vc
    + '&returnLink=' + encodeURIComponent(urlApp());
}
// Nhanh.vn quay về link web app kèm ?accessCode=… sau khi Cao bấm Cho phép: đổi lấy accessToken, lưu lại.
function nhanTuNhanh(code, vc) {
  const p = P(), id = p.getProperty('NHANH_APP_ID'), sec = p.getProperty('NHANH_SECRET'), cu = docJ('NHANH_VERIFY', null);
  let kq;
  if (!id || !sec) kq = 'Chưa dán NHANH_APP_ID / NHANH_SECRET trong Script Properties.';
  else if (!cu || !vc || String(vc) !== cu.v || Date.now() - cu.t > 3600000) {
    kq = 'Mã xác minh không khớp hoặc đã quá 1 giờ. Bấm lại "Cấp quyền Nhanh.vn" trên trang trạng thái.';
    nk('nhanh_api_loi', 'nơi tổng', 'cấp quyền', 'mã xác minh không khớp');
  } else {
    const r = UrlFetchApp.fetch(CFG.NHANH_API + '/app/getaccesstoken?appId=' + encodeURIComponent(id), {
      method: 'post', contentType: 'application/json', headers: { Authorization: sec },
      payload: JSON.stringify({ accessCode: String(code), verifyCode: String(vc) }), muteHttpExceptions: true,
    });
    let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
    const tk = timKhoa(j, /^accessToken$/i), bid = String(timKhoa(j, /^businessId$/i) || ''), het = timKhoa(j, /expire|expiredAt|depriecatedAt/i);
    if (j.code === 1 && tk) {
      if (bid && bid !== CFG.NHANH_BID) { kq = 'Mã cấp quyền thuộc doanh nghiệp khác (' + bid + '), không lưu.'; nk('nhanh_api_loi', 'nơi tổng', 'cấp quyền', kq); }
      else {
        p.setProperty('NHANH_TOKEN', String(tk)); p.setProperty('NHANH_BID', bid || CFG.NHANH_BID);
        if (het) p.setProperty('NHANH_HET', String(het)); else p.deleteProperty('NHANH_HET');
        p.deleteProperty('NHANH_LOI'); p.deleteProperty('NHANH_VERIFY');
        kq = 'Đã nối Nhanh.vn API. Nơi tổng sẽ tự đọc đơn ' + CFG.NHANH_PHUT + ' phút 1 lần trong giờ canh.' + (het ? ' Hạn: ' + ngayHet(het) : '');
        nk('nhanh_api_noi', 'nơi tổng', 'cấp quyền', 'đã nối, businessId ' + (bid || CFG.NHANH_BID));
      }
    } else { kq = 'Nhanh.vn không cấp mã: ' + esc(sach(JSON.stringify(j.messages || j.errorCode || j).slice(0, 200), 200)); nk('nhanh_api_loi', 'nơi tổng', 'cấp quyền', kq); }
  }
  return HtmlService.createHtmlOutput('<!DOCTYPE html><meta charset="utf-8"><base target="_top"><body style="font:16px system-ui;margin:24px"><h3>Nối Nhanh.vn API</h3><p>' + kq + '</p><p><a href="' + urlApp() + '">Về trang trạng thái</a></p></body>');
}
// 1.2.1: giờ tạo đơn Nhanh.vn API (ms). Đo thật 25/12: info có createdById (= 0) đứng TRƯỚC createdAt (giây unix),
// bản cũ tìm theo /^created/ nên lấy nhầm createdById -> giờ đặt = 0 (tin dự phòng không có dòng giờ, đơn đêm tính từ lúc thấy).
// Thứ tự: createdAt -> createdDateTime -> createdTime -> createdDate; chỉ nhận giờ hợp lệ (sau 2020, không quá 1 ngày tới).
function gioTaoNhanh_(info) {
  const ks = ['createdAt', 'createdDateTime', 'createdTime', 'createdDate'];
  for (let i = 0; i < ks.length; i++) {
    const v = info && info[ks[i]];
    if (v === undefined || v === null || v === '' || typeof v === 'object') continue;
    const t = hetMs(v);
    if (t > 1577836800000 && t < Date.now() + 86400000) return t;
  }
  return 0;
}
function hetMs(h) { const n = Number(h); return n > 1e12 ? n : n > 1e9 ? n * 1000 : Date.parse(String(h).replace(' ', 'T') + '+07:00') || 0; }
function ngayHet(h) { const t = hetMs(h); return t ? Utilities.formatDate(new Date(t), CFG.TZ, 'dd/MM/yyyy') : esc(String(h)); }
function sapHet(h, now) { const t = hetMs(h); return t && t - now < 14 * 86400000; }
// Dòng "Ghép máy mới" trên trang trạng thái
function htmlGhep(now, tatCa) {
  let mo = null; try { mo = tatCa.GHEP_MO ? JSON.parse(tatCa.GHEP_MO) : null; } catch (x) {}
  let dp = null; try { dp = tatCa.MA_DU_PHONG ? JSON.parse(tatCa.MA_DU_PHONG) : null; } catch (x) {}
  const maDp = '<p><b>Mã dự phòng:</b> ' + (dangKhoaMa_() ? '<span class="loi">tạm khoá 1 giờ vì gõ sai nhiều lần</span> · ' : '')
    + (dp ? 'đã đặt lúc ' + ngayGio(dp.t) + ' (máy ' + esc(dp.boi || '?') + ') · máy mới gõ mã vào ô "Mã ghép"'
      : 'chưa đặt · đặt bằng máy Main: biểu tượng Tampermonkey → "Đặt mã dự phòng"') + '</p>';
  if (!mo || now >= mo.het) return '<p><b>Ghép máy mới:</b> đang đóng · mở bằng máy Main: biểu tượng Tampermonkey → "Mở ghép máy mới (15 phút)"</p>' + maDp;
  return '<p><b>Ghép máy mới:</b> <span class="ok">đang mở tới ' + gioPhut(mo.het) + '</span> (do ' + esc(mo.boi) + ' mở) · đã vào: '
    + esc((mo.vao || []).join(', ') || 'chưa máy nào') + ' · <a href="' + urlApp() + '?dong_ghep=1">đóng ghép</a></p>' + maDp;
}
function htmlNhanhApi(now, tatCa, chiDoc) {
  let t;
  if (!tatCa.NHANH_APP_ID || !tatCa.NHANH_SECRET) t = 'chưa có khoá (Cao dán NHANH_APP_ID, NHANH_SECRET trong Script Properties)';
  else if (!tatCa.NHANH_TOKEN) t = 'chưa cấp quyền · <a href="' + linkCapQuyen(chiDoc) + '">Cấp quyền Nhanh.vn</a>';
  else {
    const ok = tatCa.NHANH_OK ? JSON.parse(tatCa.NHANH_OK) : null, loi = tatCa.NHANH_LOI ? JSON.parse(tatCa.NHANH_LOI) : null;
    t = (loi ? '<span class="loi">lỗi từ ' + gioPhut(loi.t) + ': ' + esc(loi.loi) + '</span>' : '<span class="ok">đang đọc</span>')
      + (ok ? ' · lần đọc được gần nhất ' + gioPhut(ok.t) + ' (' + ok.n + ' đơn trong 3 giờ)' : ' · chưa đọc lần nào') + ' · ' + CFG.NHANH_PHUT + ' phút/lần trong giờ canh'
      + (tatCa.NHANH_HET ? ' · hạn ' + (sapHet(tatCa.NHANH_HET, now) ? '<span class="loi">' + ngayHet(tatCa.NHANH_HET) + ', sắp hết, cấp quyền lại</span>' : ngayHet(tatCa.NHANH_HET)) : '')
      + ' · <a href="' + linkCapQuyen(chiDoc) + '">cấp quyền lại</a>';
  }
  return '<p><b>Nơi tổng tự đọc đơn Nhanh.vn (API):</b> ' + t + '</p>';
}

/* -------------------- NHẬT KÝ + CHẾ ĐỘ YÊN (bản 1.0.3) -------------------- */
// Cao dặn 17/12: ghi nhận nhật ký 1 tuần đầu để nắm toàn bộ, chưa cần báo nhóm Lark thường xuyên.
// Ghi vào bộ đệm Cache (NKB), mỗi phút kiemTra dồn sang Script Properties:
//   NK|yyyy-MM-dd|n  : các dòng "giờ  loại  máy  nơi  nội dung" (mỗi khúc ≤ 8 KB, tối đa NK_KHUC khúc/ngày)
//   NKT|yyyy-MM-dd   : đếm theo loại trong ngày (vẫn đếm khi đã hết chỗ ghi dòng)
// Đếm số lần mỗi máy gọi nơi tổng theo giờ (DEM|giờ trong Cache), đầu giờ sau ghi 1 dòng 'dem'.
// 1.1.6 (18/12, Cao: "tắt cho tôi, tôi cần hệ thống liên tục hoạt động"): mặc định TẮT; chỉ IM_NHOM = 1 mới bật lại.
function imNhom() { return String(P().getProperty('IM_NHOM') || '0') === '1'; }
function ngayVN(t) { return Utilities.formatDate(new Date(t || Date.now()), CFG.TZ, 'yyyy-MM-dd'); }
function gioVN(t) { return Utilities.formatDate(new Date(t || Date.now()), CFG.TZ, 'yyyy-MM-dd HH'); }
function sach(x, n) { return String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '[link]').replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 180); }
function soByte(x) { return unescape(encodeURIComponent(x)).length; }
function nk(loai, ai, noi, nd) {
  try {
    const c = CacheService.getScriptCache(), lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) { console.log('nk bo', loai); return; }
    try {
      const a = JSON.parse(c.get('NKB') || '[]');
      a.push([Date.now(), sach(loai, 20), sach(ai, 40), sach(noi, 40), sach(nd)]);
      if (a.length > 300) a.splice(0, a.length - 300);
      while (a.length > 1 && soByte(JSON.stringify(a)) > 90000) a.shift();   // 1.1.10: Cache tối đa 100 KB/khoá
      c.put('NKB', JSON.stringify(a), 21600);
    } finally { lock.releaseLock(); }
  } catch (e) { console.log('nk loi', e); }
}
function dem(k) {
  try {
    const c = CacheService.getScriptCache(), key = 'DEM|' + gioVN();
    const o = JSON.parse(c.get(key) || '{}');
    o[k] = (o[k] || 0) + 1;
    c.put(key, JSON.stringify(o), 21600);
  } catch (e) {}
}
// Đầu mỗi giờ: ghi tổng số lần gọi của giờ trước thành 1 dòng nhật ký.
function donDem(now) {
  const truoc = gioVN(now - 3600000), c = CacheService.getScriptCache();
  const raw = c.get('DEM|' + truoc);
  if (!raw) return;
  c.remove('DEM|' + truoc);
  const o = JSON.parse(raw), keys = Object.keys(o).sort();
  const tong = keys.reduce(function (s, k) { return s + o[k]; }, 0);
  nk('dem', '', truoc + 'h', 'tổng ' + tong + ' lần · ' + keys.map(function (k) { return k + '=' + o[k]; }).join(', '));
}
// 1.2: dòng nhật ký quan trọng (được giữ chỗ riêng cuối ngày): báo đơn, huỷ, đối soát, dự phòng, GẤP, gộp, tin im, trùng, lỗi.
const NK_UU_RE = /^(bao_don|bao_qua_han|theo_doi|doi_soat|du_phong|gap_|gop_|tin_im|trung|lark_loi|gui_lai|kho_day|dung_luong|the_loi|mat_canh|canh_lai|cao_|cpc_|ban_moi|tin_he_thong_gui|tin_he_thong_an|qh_gom)|_loi$/;   // 1.3.3: + CAO PC mất mạng, báo lên bản, tin lỗi gộp
function nkUuTien_(loai) { return NK_UU_RE.test(String(loai || '')); }
function donNhatKy(now) {
  const c = CacheService.getScriptCache(), p = P(), lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  let a;
  try { a = JSON.parse(c.get('NKB') || '[]'); c.remove('NKB'); } finally { lock.releaseLock(); }
  if (a.length) {
    const theoNgay = {};
    a.forEach(function (x) { const ng = ngayVN(x[0]); (theoNgay[ng] = theoNgay[ng] || []).push(x); });
    Object.keys(theoNgay).forEach(function (ng) {
      const tong = docJ('NKT|' + ng, { n: 0, bo: 0, k: 0, loai: {} });
      let k = tong.k || 0, cu = p.getProperty('NK|' + ng + '|' + k) || '';
      const kb = tong.kz || 0;   // 1.2.8: ngày đã nén thì khúc thô mới bắt đầu từ kz (giới hạn khúc tính từ đó)
      const ghi = {};
      // 1.2 (E10): khúc 0..(NK_KHUC − NK_KHUC_UU − 1) nhận mọi dòng; các khúc cuối CHỈ nhận dòng quan trọng (nkUuTien_),
      // để ngày đông tin vặt (vd dang_ky) dòng báo đơn / huỷ / đối soát / lỗi vẫn còn. Hết chỗ: chỉ đếm (bo; boUu = dòng quan trọng bị bỏ).
      const hetThuong = CFG.NK_KHUC - (CFG.NK_KHUC_UU || 0);
      theoNgay[ng].forEach(function (x) {
        tong.n++; tong.loai[x[1]] = (tong.loai[x[1]] || 0) + 1;
        const uu = nkUuTien_(x[1]);
        if (!uu && k - kb >= hetThuong) { tong.bo++; return; }
        const dong = Utilities.formatDate(new Date(x[0]), CFG.TZ, 'HH:mm:ss') + '\t' + x.slice(1).join('\t') + '\n';
        if (soByte(cu + dong) > 8000) {
          if (k - kb + 1 >= CFG.NK_KHUC || (!uu && k - kb + 1 >= hetThuong)) { tong.bo++; if (uu) tong.boUu = (tong.boUu || 0) + 1; return; }   // hết chỗ trong ngày: chỉ đếm
          ghi['NK|' + ng + '|' + k] = cu; k++; cu = '';
        }
        cu += dong;
      });
      ghi['NK|' + ng + '|' + k] = cu; tong.k = k;
      ghi['NKT|' + ng] = JSON.stringify(tong);
      p.setProperties(ghi);
    });
  }
  // Mỗi ngày lúc 05:00: xoá nhật ký cũ hơn NK_GIU_NGAY ngày.
  if (phutTrongNgay(now) >= 5 * 60 && p.getProperty('NK_DON_NGAY') !== ngayVN(now)) { p.setProperty('NK_DON_NGAY', ngayVN(now));   // 1.1.10
    const moc = ngayVN(now - CFG.NK_GIU_NGAY * 86400000);
    Object.keys(p.getProperties()).forEach(function (key) {
      const m = /^NK[TZ]?\|(\d{4}-\d{2}-\d{2})/.exec(key);   // 1.2.8: cả khúc nén NKZ|
      if (m && m[1] < moc) p.deleteProperty(key);
    });
  }
}
// Đọc nhật ký 1 ngày: [[giờ, loại, máy, nơi, nội dung], ...]
function docNhatKy(ng, tatCa) {
  const tong = tatCa['NKT|' + ng] ? JSON.parse(tatCa['NKT|' + ng]) : null;
  if (!tong) return { tong: null, dong: [] };
  const txt = docNhatKyTxt_(ng, tatCa, tong);
  return { tong: tong, dong: txt.split('\n').filter(String).map(function (l) { return l.split('\t'); }) };
}
// 1.2.8: chữ nhật ký 1 ngày = phần nén (NKZ|ngày|lần|khúc, nếu có) + khúc thô từ kz tới k.
function docNhatKyTxt_(ng, tatCa, tong) {
  let txt = '';
  if (tong.z && tong.z.n) {
    let b = '';
    for (let i = 0; i < tong.z.n; i++) b += tatCa['NKZ|' + ng + '|' + tong.z.g + '|' + i] || '';
    try { txt = moNk_(b); } catch (e) { txt = '00:00:00\tnk_nen_loi\tnơi tổng\t' + ng + '\tkhông mở được phần nhật ký nén\n'; }
  }
  for (let k = tong.kz || 0; k <= (tong.k || 0); k++) txt += tatCa['NK|' + ng + '|' + k] || '';
  return txt;
}
/* 1.2.8 — NÉN NHẬT KÝ NGÀY ĐÃ QUA. Đo 26/12 09:35: Script Properties 286/500 KB, riêng nhật ký 231,7 KB (chữ thô 8 ngày × tới 40 KB).
   Chữ nhật ký lặp nhiều nên gzip + base64 còn khoảng 1/4 – 1/6. Một ông làm (nén, ghi), một ông kiểm (giải nén so, đọc lại so). */
function nenNk_(txt) { return Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(txt, 'text/plain', 'nk.txt')).getBytes()); }
function moNk_(b64) { return Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip', 'nk.gz')).getDataAsString('UTF-8'); }
function nenNhatKyCu_(now) {
  const p = P(), homNay = ngayVN(now);
  if (phutTrongNgay(now) < 15 || p.getProperty('NKZ_NGAY') === homNay) return;
  const tatCa = p.getProperties();
  const can = Object.keys(tatCa).filter(function (k) { return k.indexOf('NKT|') === 0 && k.slice(4) < homNay; }).map(function (k) { return k.slice(4); }).sort().filter(function (ng) {
    let t; try { t = JSON.parse(tatCa['NKT|' + ng]); } catch (e) { return false; }
    if (t.zBo) return false;
    return Object.keys(tatCa).some(function (k) { return k.indexOf('NK|' + ng + '|') === 0; });
  });
  can.slice(0, CFG.NKZ_MOI_LUOT).forEach(function (ng) { nenMotNgay_(ng, tatCa); });
  if (can.length <= CFG.NKZ_MOI_LUOT) p.setProperty('NKZ_NGAY', homNay);
}
function nenMotNgay_(ng, tatCa) {
  const p = P(), tong = JSON.parse(tatCa['NKT|' + ng]);
  const tho = Object.keys(tatCa).filter(function (k) { return k.indexOf('NK|' + ng + '|') === 0; });
  const zCu = Object.keys(tatCa).filter(function (k) { return k.indexOf('NKZ|' + ng + '|') === 0; });
  const goc = docNhatKyTxt_(ng, tatCa, tong);
  const truoc = tho.concat(zCu).reduce(function (s, k) { return s + soByte(k) + soByte(tatCa[k]); }, 0);
  const boQua = function (lyDo) { tong.zBo = lyDo; p.setProperty('NKT|' + ng, JSON.stringify(tong)); nk('nk_nen', 'nơi tổng', ng, 'giữ chữ thô: ' + lyDo); };
  if (!goc) return;
  const b64 = nenNk_(goc);
  if (moNk_(b64) !== goc) return boQua('giải nén không khớp bản gốc');               // ông kiểm 1
  if (b64.length >= soByte(goc)) return boQua('nén không nhỏ hơn');
  const g = ((tong.z && tong.z.g) || 0) + 1, n = Math.ceil(b64.length / CFG.NKZ_CHU), ghi = {};
  for (let i = 0; i < n; i++) ghi['NKZ|' + ng + '|' + g + '|' + i] = b64.slice(i * CFG.NKZ_CHU, (i + 1) * CFG.NKZ_CHU);
  p.setProperties(ghi);
  let doc = ''; for (let i = 0; i < n; i++) doc += p.getProperty('NKZ|' + ng + '|' + g + '|' + i) || '';
  if (doc !== b64 || moNk_(doc) !== goc) {                                               // ông kiểm 2: đọc lại từ bộ nhớ
    Object.keys(ghi).forEach(function (k) { p.deleteProperty(k); });
    nk('nk_nen_loi', 'nơi tổng', ng, 'đọc lại phần nén không khớp, giữ chữ thô, lượt sau thử lại');
    return;
  }
  const kMax = tong.k || 0;
  tong.z = { g: g, n: n, b: soByte(goc) }; tong.kz = kMax + 1; tong.k = kMax + 1;
  p.setProperty('NKT|' + ng, JSON.stringify(tong));                                       // ghi dấu trước, rồi mới bỏ khúc thô
  tho.concat(zCu).forEach(function (k) { p.deleteProperty(k); });
  nk('nk_nen', 'nơi tổng', ng, 'nén nhật ký ' + (truoc / 1024).toFixed(1) + ' KB → ' + ((b64.length + n * 24) / 1024).toFixed(1) + ' KB · ' + tho.length + ' khúc thô');
}
function trangNhatKy(e, tatCa) {
  const U = urlApp();
  const ngays = Object.keys(tatCa).filter(function (k) { return k.indexOf('NKT|') === 0; }).map(function (k) { return k.slice(4); }).sort().reverse();
  if (e.parameter.tai === '1') {      // tải toàn bộ dạng TSV (để phân tích sau 1 tuần)
    let out = 'ngay\tgio\tloai\tmay\tnoi\tnoi_dung\n';
    ngays.slice().reverse().forEach(function (ng) { docNhatKy(ng, tatCa).dong.forEach(function (d) { out += ng + '\t' + d.join('\t') + '\n'; }); });
    return ContentService.createTextOutput(out).setMimeType(ContentService.MimeType.TEXT);
  }
  const ng = /^\d{4}-\d{2}-\d{2}$/.test(e.parameter.ngay || '') ? e.parameter.ngay : (ngays[0] || ngayVN());
  const loc = String(e.parameter.loai || '');
  const nkNgay = docNhatKy(ng, tatCa);
  const tatLoai = {};
  ngays.forEach(function (d) { Object.keys(JSON.parse(tatCa['NKT|' + d]).loai || {}).forEach(function (l) { tatLoai[l] = 1; }); });
  const cot = Object.keys(tatLoai).sort();
  let tomTat = '<table><tr><th>Ngày</th><th>Tổng</th>' + cot.map(function (l) { return '<th>' + esc(l) + '</th>'; }).join('') + '<th>Bỏ (hết chỗ)</th></tr>';
  ngays.forEach(function (d) {
    const t = JSON.parse(tatCa['NKT|' + d]);
    tomTat += '<tr><td><a href="' + U + '?xem=nk&ngay=' + d + '">' + d + '</a></td><td>' + t.n + '</td>' + cot.map(function (l) { return '<td>' + (t.loai[l] || '') + '</td>'; }).join('') + '<td>' + (t.bo || '') + (t.boUu ? ' (quan trọng ' + t.boUu + ')' : '') + '</td></tr>';
  });
  tomTat += '</table>';
  const dong = nkNgay.dong.filter(function (d) { return !loc || d[1] === loc; }).reverse();
  const html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nhật ký nơi tổng</title><base target="_top">'
    + '<style>body{font:14px system-ui,sans-serif;margin:16px;color:#151311;background:#f4f2ee}table{border-collapse:collapse;width:100%;background:#fff;margin-bottom:16px}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}a{color:#1d5fc0}</style></head><body>'
    + '<h2>Nhật ký nơi tổng · ' + ng + '</h2><p>Chế độ yên: ' + (imNhom() ? 'BẬT (tin hệ thống chỉ ghi ở đây)' : 'tắt') + ' · <a href="' + U + '?">về trang trạng thái</a> · <a href="' + U + '?xem=nk&tai=1">tải toàn bộ (TSV)</a></p>'
    + tomTat + '<p>Lọc loại: <a href="' + U + '?xem=nk&ngay=' + ng + '">tất cả</a>' + cot.map(function (l) { return ' · <a href="' + U + '?xem=nk&ngay=' + ng + '&loai=' + encodeURIComponent(l) + '">' + esc(l) + '</a>'; }).join('') + '</p>'
    + '<table><tr><th>Giờ</th><th>Loại</th><th>Máy</th><th>Nơi</th><th>Nội dung</th></tr>'
    + (dong.map(function (d) { return '<tr>' + d.map(function (x) { return '<td>' + esc(x) + '</td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan=5>Chưa có dòng nào</td></tr>')
    + '</table></body></html>';
  return HtmlService.createHtmlOutput(html).setTitle('Nhật ký nơi tổng');
}

/* ------------------------------ cài đặt 1 lần ------------------------------ */
// Chạy hàm này 1 lần (nút Run) để tạo trigger kiểm mỗi phút.
function caiDat() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'kiemTra') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('kiemTra').timeBased().everyMinutes(1).create();
  kiemTra();
  return 'đã cài trigger kiemTra mỗi phút';
}
// Thử gọi đổ chuông Cao (chạy tay để kiểm app CAOA).
function thuGoi() { const k = JSON.stringify(goiCao('🧪 Thử gọi từ nơi tổng canh đơn hoả tốc')); console.log(k); return k; }

/* ---------------------- BÁO CÁO THÁNG ĐƠN HOẢ TỐC (bản 1.1.4) ----------------------
   Cao dặn 18/12: 8:00 sáng ngày 1 hàng tháng báo vào nhóm Lark riêng (custom bot, webhook trong Script
   Property BC_HOOK, KHÔNG có trên GitHub) số đơn hoả tốc tháng trước: tổng + số huỷ, tổng 4 shop và
   từng shop. Cuối tin ghi nguồn. Bot có từ khoá an toàn: tin phải chứa "Hệ thống" hoặc "lỗi".
   Không dùng API Lark (webhook không tính lượt).
   Nguồn số liệu:
   A. Nhanh.vn API: mỗi ngày tạo đơn đọc 1 lượt (/order/list theo createdAt trong ngày), lọc hoả tốc,
      lấy trạng thái mới nhất. Nhanh chỉ cho lấy đơn trong 31 ngày, nên:
   B. Bản lưu DHT|yyyy-MM-dd (đơn hoả tốc + trạng thái), 5:10 sáng mỗi ngày làm mới 7 ngày gần nhất
      (bắt kịp đơn huỷ muộn), lần đầu tự lấy lại 31 ngày; giữ 40 ngày. Ngày Nhanh không trả thì dùng bản lưu.
   C. Đơn nơi tổng đã báo nhóm Hoả tốc (bảng DON, giữ 31 ngày): dùng khi ngày đó không có A và B
      (chỉ đếm tổng, số huỷ ghi "không xác định được"), và để đối chiếu.
   Gửi lỗi: ghi nhật ký (bao_cao_loi), thử lại 30 phút/lần tới 21:00 ngày 1; vẫn lỗi thì gửi nhóm
   Cao hệ thống. Báo cáo luôn xem được trên nơi tổng: link web app + ?xem=bc. */
const BC = {
  HUY: [58, 63, 64, 68],                // hãng vận chuyển huỷ, khách huỷ, hệ thống huỷ, hết hàng
  HOAN: [61, 71, 72, 74],               // thất bại, đang/đã chuyển hoàn, xác nhận hoàn
  NGAY_GIU: 40,
  NGAY_LAM_MOI: 7,
  NGAY_MOI_LUOT: 2,                     // 1.2.8: mỗi phút đọc lại tối đa 2 ngày (trước 7 ngày 1 lượt, 20–27 giây)
  GIO_GUI: 8,
  NGUON: 'Nguồn: Hệ thống nơi tổng canh đơn hoả tốc · báo cáo tháng',
};
function bcShops() { return CFG.SHOPS.map(function (s) { return s[0] + '|' + s[1]; }); }
function bcTenShop(k) { const a = k.split('|'); return tenSan(a[0]) + ' ' + a[1]; }
// Đơn Nhanh -> {ma, san, shop, tt} nếu là đơn hoả tốc, không thì null. Dùng chung cách nhận như nhanhApi.
function bcDon(o) {
  const info = o.info || {}, ch = o.channel || {}, car = o.carrier || {};
  if (!laHoaToc(o)) return null;
  const ma = String(ch.appOrderId || ch.apiOrderId || '').trim().toUpperCase() || maKenh(ch) || maKenh(info) || ('NH' + (info.id || o.id || ''));
  const txt = JSON.stringify(ch) + ' ' + JSON.stringify(info);
  const shop = nhShop(ch, txt) || '?';
  const san = NH_KENH[Number(ch.saleChannel)] || sanTen(txt) || '?';
  return { ma: ma, san: san, shop: shop, tt: Number(info.status) || 0, cc: String(car.carrierCode || '').trim() ? 1 : 0 };   // 1.2: cc = có mã vận đơn = kho đã xử lý
}
// Đọc mọi đơn tạo trong 1 ngày VN (đủ trang). Trả {ok, don:{ma:'san|shop|tt'}, n} hoặc {ok:false, loi}.
function bcDocNgay(ng) {
  const tu = Math.floor(new Date(ng + 'T00:00:00+07:00').getTime() / 1000), den = tu + 86399;
  const don = {}; let next = null, n = 0;
  for (let trang = 0; trang < 30; trang++) {
    const pg = { size: 100 }; if (next) pg.next = next;
    let j;
    try { j = nhanhGoi('/order/list', { filters: { createdAtFrom: tu, createdAtTo: den }, paginator: pg }); }
    catch (e) { return { ok: false, loi: String(e.message || e) }; }
    if (j.code !== 1) {
      const ma = String(j.errorCode || ''), unl = Number(timKhoa(j, /unlockedAt/i) || 0);
      if (/429/.test(ma)) P().setProperty('NHANH_KHOA', String(unl ? unl * 1000 : Date.now() + 5 * 60000));
      return { ok: false, loi: (ma ? ma + ' ' : '') + sach(JSON.stringify(j.messages || j.message || j.errorCode || ''), 120) };
    }
    const ds = Array.isArray(j.data) ? j.data : (j.data && typeof j.data === 'object' ? Object.keys(j.data).map(function (k) { return j.data[k]; }) : []);
    n += ds.length;
    ds.forEach(function (o) { const d = bcDon(o); if (d) don[d.ma] = d.san + '|' + d.shop + '|' + d.tt; });
    next = j.paginator && j.paginator.next;
    if (!next) return { ok: true, don: don, n: n };
    Utilities.sleep(400);
  }
  return { ok: false, loi: 'quá 30 trang' };
}
function bcNgayLui(ng, k) { return ngayVN(new Date(ng + 'T12:00:00+07:00').getTime() - k * 86400000); }
// Làm mới bản lưu DHT cho danh sách ngày. Trả số ngày lỗi.
function bcLamMoi(ngays, lyDo) {
  const p = P(); let loi = 0, tong = 0;
  ngays.forEach(function (ng, i) {
    if (i) Utilities.sleep(400);
    const r = bcDocNgay(ng);
    if (!r.ok) { loi++; nk('bao_cao_nguon', 'nơi tổng', ng, 'Nhanh.vn không trả: ' + r.loi); return; }
    p.setProperty('DHT|' + ng, JSON.stringify({ t: Date.now(), n: r.n, don: r.don }));
    tong += Object.keys(r.don).length;
  });
  nk('bao_cao_luu', 'nơi tổng', lyDo, ngays.length + ' ngày · ' + tong + ' đơn hoả tốc · ' + loi + ' ngày lỗi');
  return loi;
}
// 1.2.8: 1 lượt hàng làm mới bản lưu: đọc tối đa BC.NGAY_MOI_LUOT ngày; hết ngày thì 1 lượt riêng dọn DHT cũ + dọn bộ nhớ.
// Hàng kẹt quá 3 giờ (Nhanh.vn lỗi mãi) thì bỏ, ghi nhật ký (ngày lỗi vẫn dùng bản lưu cũ như trước).
function bcHangTick_(hang, now) {
  const p = P();
  if (now - (hang.t || now) > 3 * 3600000) { p.deleteProperty('BC_LM_HANG'); nk('bao_cao_luu_loi', 'nơi tổng', hang.lyDo, 'hàng kẹt quá 3 giờ, còn ' + (hang.ds || []).length + ' ngày chưa đọc, bỏ'); return; }
  if ((hang.ds || []).length) {
    const lan = hang.ds.splice(0, BC.NGAY_MOI_LUOT);
    lan.forEach(function (ng, i) {
      if (i) Utilities.sleep(400);
      const r = bcDocNgay(ng);
      if (!r.ok) { hang.loi++; nk('bao_cao_nguon', 'nơi tổng', ng, 'Nhanh.vn không trả: ' + r.loi); return; }
      p.setProperty('DHT|' + ng, JSON.stringify({ t: Date.now(), n: r.n, don: r.don }));
      hang.tong += Object.keys(r.don).length;
    });
    if (hang.ds.length || hang.don) { ghiJ('BC_LM_HANG', hang); return; }
  }
  p.deleteProperty('BC_LM_HANG');
  nk('bao_cao_luu', 'nơi tổng', hang.lyDo, hang.so + ' ngày · ' + hang.tong + ' đơn hoả tốc · ' + hang.loi + ' ngày lỗi');
  if (!hang.don) return;
  const moc = bcNgayLui(ngayVN(now), BC.NGAY_GIU);
  Object.keys(p.getProperties()).forEach(function (k) { const m = /^DHT\|(\d{4}-\d{2}-\d{2})$/.exec(k); if (m && m[1] < moc) p.deleteProperty(k); });
  try { donDon(now); } catch (e) { console.log('don don loi', e); }
}
// Tính báo cáo cho tháng 'yyyy-MM'. lamMoi = thử đọc lại Nhanh.vn từng ngày trước khi tính.
function bcTinh(thang, lamMoi) {
  const y = Number(thang.slice(0, 4)), m = Number(thang.slice(5, 7));
  const soNgay = new Date(y, m, 0).getDate(), homNay = ngayVN();
  const ngays = [];
  for (let d = 1; d <= soNgay; d++) { const ng = thang + '-' + (d < 10 ? '0' : '') + d; if (ng < homNay) ngays.push(ng); }
  if (lamMoi) bcLamMoi(ngays, 'tháng ' + thang);
  return bcTinhDs(ngays, thang);
}
// Tính theo danh sách ngày bất kỳ (báo cáo tháng, hoặc tổng hợp N ngày gần nhất: kq.khoang = true).
function bcTinhDs(ngays, thang, khoang) {
  const p = P(), tatCa = p.getProperties(), shops = bcShops();
  const kq = { thang: thang, khoang: !!khoang, tu: ngays[0], den: ngays[ngays.length - 1], shop: {}, khac: { tong: 0, huy: 0, hoan: 0 }, ngayA: 0, ngayC: [], ngayThieu: [], daBao: 0, soNgay: ngays.length };
  shops.forEach(function (s) { kq.shop[s] = { tong: 0, huy: 0, hoan: 0 }; });
  ngays.forEach(function (ng) {
    const donNg = donDocNgay(tatCa, ng), daBao = {};
    Object.keys(donNg).forEach(function (ma) { const r = donNg[ma]; if (r.b || (r.ng[0] && r.ng[0][2] === 'x')) daBao[ma] = r.s + '|' + r.h + '|' + (r.huy ? 63 : 0); });
    kq.daBao += Object.keys(daBao).length;
    let don = null, coHuy = true;
    if (tatCa['DHT|' + ng]) { try { don = JSON.parse(tatCa['DHT|' + ng]).don; kq.ngayA++; } catch (e) {} }
    if (!don && Object.keys(daBao).length) { don = daBao; coHuy = false; kq.ngayC.push(ng); }
    if (!don) { kq.ngayThieu.push(ng); return; }
    Object.keys(don).forEach(function (ma) {
      const a = String(don[ma]).split('|'), k = a[0] + '|' + a[1], tt = Number(a[2] || 0);
      const o = kq.shop[k] || kq.khac;
      o.tong++;
      if (coHuy && BC.HUY.indexOf(tt) >= 0) o.huy++;
      if (coHuy && BC.HOAN.indexOf(tt) >= 0) o.hoan++;
    });
  });
  return kq;
}
function bcDm(d) { return d.slice(8) + '/' + d.slice(5, 7); }
function bcNoiDung(kq, thu) {
  const shops = bcShops(), y = kq.thang.slice(0, 4), m = kq.thang.slice(5, 7);
  let tong = 0, huy = 0, hoan = 0;
  shops.forEach(function (s) { tong += kq.shop[s].tong; huy += kq.shop[s].huy; hoan += kq.shop[s].hoan; });
  const pt = function (a, b) { return b ? ' (' + Math.round(a * 100 / b) + '%)' : ''; };
  const dong = ['**Tổng 4 shop: ' + tong + ' đơn · huỷ ' + huy + pt(huy, tong) + '**'];
  shops.forEach(function (s) { const o = kq.shop[s]; dong.push('• ' + bcTenShop(s) + ': ' + o.tong + ' đơn · huỷ ' + o.huy + pt(o.huy, o.tong)); });
  if (hoan) dong.push('Thất bại / hoàn hàng (không tính vào huỷ): ' + hoan + ' đơn');
  if (kq.khac.tong) dong.push('Ngoài 4 shop (Lazada, web, Facebook hoặc chưa rõ shop): ' + kq.khac.tong + ' đơn · huỷ ' + kq.khac.huy);
  if (kq.ngayC.length) dong.push('⚠️ ' + kq.ngayC.length + ' ngày chỉ có số đơn nơi tổng đã báo nhóm, số huỷ những ngày đó không xác định được: ' + kq.ngayC.map(bcDm).join(', '));
  if (kq.ngayThieu.length) dong.push('⚠️ ' + kq.ngayThieu.length + ' ngày không có số liệu (Nhanh.vn không trả, nơi tổng chưa lưu): ' + kq.ngayThieu.map(bcDm).join(', '));
  if (kq.daBao) dong.push('Đối chiếu: nơi tổng đã báo nhóm Hoả tốc ' + kq.daBao + ' mã đơn trong ' + (kq.khoang ? 'khoảng này' : 'tháng') + '.');
  const tieuDe = (thu ? '🧪 TIN THỬ · ' : '📊 ') + (kq.khoang
    ? 'Báo cáo đơn hoả tốc ' + kq.soNgay + ' ngày qua (' + bcDm(kq.tu) + ' – ' + bcDm(kq.den) + '/' + kq.den.slice(0, 4) + ')'
    : 'Báo cáo đơn hoả tốc tháng ' + m + '/' + y) + ' [Hệ thống]';
  const chan = (kq.khoang ? BC.NGUON.replace('báo cáo tháng', 'báo cáo ' + kq.soNgay + ' ngày') : BC.NGUON) + ' · số liệu Nhanh.vn API ' + kq.ngayA + '/' + kq.soNgay + ' ngày · huỷ = hãng huỷ, khách huỷ, hệ thống huỷ, hết hàng'
    + (thu ? ' · đây là tin thử, chưa phải báo cáo chính thức' : '');
  // 1.1.5: dòng sau danh sách tách bằng dòng trống, để Lark không dính vào dòng TikTok THHX.
  const than = dong.slice(0, shops.length + 1).join('\n') + (dong.length > shops.length + 1 ? '\n\n' + dong.slice(shops.length + 1).join('\n\n') : '');
  return { tieuDe: tieuDe, than: than, chan: chan, tong: tong, huy: huy };
}
// Gửi: nhóm báo cáo (BC_HOOK); lỗi thì trả lỗi để thử lại; duPhong = gửi nhóm Cao hệ thống.
function bcGui(nd, duPhong) {
  const hooks = docJ('HOOKS', {}), url = duPhong ? hooks.he_thong : P().getProperty('BC_HOOK');
  if (!url || !CFG.HOOK_RE.test(url)) return { ok: false, loi: duPhong ? 'chưa có webhook nhóm hệ thống' : 'chưa có BC_HOOK trong Thuộc tính script' };
  const chuThuong = nd.tieuDe + '\n' + nd.than.replace(/\*\*/g, '') + '\n' + nd.chan;
  let kq = postLark(url, theDon(nd.huy ? 'orange' : 'blue', nd.tieuDe, nd.than, nd.chan));
  if (!kq.ok) kq = postLark(url, { msg_type: 'text', content: { text: chuThuong } });
  return kq;
}
// Chạy trong kiemTra mỗi phút. Chỉ làm việc vào 5:10 (làm mới bản lưu) và ngày 1 từ 8:00 (gửi).
function bcTick(now) {
  const p = P(), phut = phutTrongNgay(now), ng = ngayVN(now);
  // Lần đầu (chưa có bản lưu nào): lấy lại 31 ngày gần nhất, 1 lần.
  // 1.2.8: không đọc hết trong 1 lượt nữa mà xếp hàng BC_LM_HANG, mỗi phút đọc BC.NGAY_MOI_LUOT ngày (bcHangTick_).
  if (!p.getProperty('BC_KHOI_TAO')) {
    p.setProperty('BC_KHOI_TAO', String(now));
    const ds = []; for (let k = 31; k >= 1; k--) ds.push(bcNgayLui(ng, k));
    ghiJ('BC_LM_HANG', { ds: ds, lyDo: 'khởi tạo 31 ngày', so: ds.length, tong: 0, loi: 0, t: now, don: 0 });
  }
  if (phut >= 5 * 60 + 10 && p.getProperty('BC_LM_NGAY') !== ng) { p.setProperty('BC_LM_NGAY', ng);   // 1.1.10: không lỡ khi lệch phút
    const ds = []; for (let k = BC.NGAY_LAM_MOI; k >= 1; k--) ds.push(bcNgayLui(ng, k));
    ghiJ('BC_LM_HANG', { ds: ds, lyDo: 'làm mới ' + BC.NGAY_LAM_MOI + ' ngày', so: ds.length, tong: 0, loi: 0, t: now, don: 1 });
  }
  const hang = docJ('BC_LM_HANG', null);
  if (hang) { bcHangTick_(hang, now); return; }
  if (ng.slice(8) !== '01' || phut < BC.GIO_GUI * 60) return;
  const thang = bcNgayLui(ng, 1).slice(0, 7), trang = docJ('BC|' + thang, null);
  if (trang && (trang.gui || trang.duPhong)) return;
  if (trang && now - (trang.lanThu || 0) < 30 * 60000) return;
  if (trang && phut >= CFG.GIO_KT) {                       // hết ngày 1 vẫn lỗi: gửi nhóm Cao hệ thống 1 lần
    const kq2 = bcGui(trang.nd, true);
    trang.duPhong = kq2.ok ? now : 0; trang.loi2 = kq2.ok ? '' : kq2.loi; trang.lanThu = now; ghiJ('BC|' + thang, trang);
    nk(kq2.ok ? 'bao_cao_du_phong' : 'bao_cao_loi', 'nơi tổng', thang, kq2.ok ? 'đã gửi nhóm Cao hệ thống thay' : kq2.loi);
    return;
  }
  const kq = bcTinh(thang, !trang);
  const nd = bcNoiDung(kq, false);
  const g = bcGui(nd, false);
  const moi = { thang: thang, nd: nd, t: now, gui: g.ok ? now : 0, loi: g.ok ? '' : g.loi, lanThu: now, so: (trang && trang.so || 0) + 1 };
  ghiJ('BC|' + thang, moi);
  nk(g.ok ? 'bao_cao_thang' : 'bao_cao_loi', 'nơi tổng', thang, g.ok ? nd.tong + ' đơn · huỷ ' + nd.huy : 'lần ' + moi.so + ': ' + g.loi);
}
// Chạy tay trong trình soạn thảo: gửi 1 tin thử vào nhóm báo cáo (tháng này tới hôm qua, đọc lại Nhanh.vn).
// Tổng hợp N ngày gần nhất (không tính hôm nay), gửi BC_HOOK hoặc webhook truyền vào. Chạy tay khi cần.
function baoCaoNgay(soNgay, url) {
  soNgay = soNgay || 30;
  const ng = ngayVN(), ds = []; for (let k = soNgay; k >= 1; k--) ds.push(bcNgayLui(ng, k));
  bcLamMoi(ds, 'tổng hợp ' + soNgay + ' ngày');
  const nd = bcNoiDung(bcTinhDs(ds, ng.slice(0, 7), true), false);
  const u = url || P().getProperty('BC_HOOK');
  const g = u && CFG.HOOK_RE.test(u) ? postLark(u, theDon(nd.huy ? 'orange' : 'blue', nd.tieuDe, nd.than, nd.chan)) : { ok: false, loi: 'chưa có webhook' };
  nk(g.ok ? 'bao_cao_ngay' : 'bao_cao_loi', 'nơi tổng', soNgay + ' ngày', g.ok ? nd.tong + ' đơn · huỷ ' + nd.huy : g.loi);
  const s = JSON.stringify({ gui: g, tieuDe: nd.tieuDe, than: nd.than, chan: nd.chan });
  console.log(s); return s;
}
function thuBaoCaoThang() {
  const thang = ngayVN().slice(0, 7), kq = bcTinh(thang, true), nd = bcNoiDung(kq, true), g = bcGui(nd, false);
  ghiJ('BC_THU', { nd: nd, t: Date.now(), gui: g.ok, loi: g.ok ? '' : g.loi });
  nk(g.ok ? 'bao_cao_thu' : 'bao_cao_loi', 'nơi tổng', thang, g.ok ? 'tin thử · ' + nd.tong + ' đơn · huỷ ' + nd.huy : g.loi);
  const s = JSON.stringify({ gui: g, tieuDe: nd.tieuDe, than: nd.than, chan: nd.chan });
  console.log(s); return s;
}
function htmlBaoCao(tatCa) {
  const ks = Object.keys(tatCa).filter(function (k) { return /^BC\|\d{4}-\d{2}$/.test(k); }).sort();
  const k = ks[ks.length - 1];
  if (!k) return '<p><b>Báo cáo tháng:</b> chưa gửi lần nào (8:00 ngày 1 hàng tháng) · <a href="' + urlApp() + '?xem=bc">xem</a></p>';
  const b = JSON.parse(tatCa[k]);
  return '<p><b>Báo cáo tháng ' + esc(b.thang) + ':</b> ' + (b.gui ? '<span class="ok">đã gửi ' + ngayGio(b.gui) + '</span>'
    : b.duPhong ? '<span class="cam">gửi nhóm báo cáo lỗi, đã gửi nhóm Cao hệ thống ' + ngayGio(b.duPhong) + '</span>'
    : '<span class="loi">CHƯA GỬI ĐƯỢC (' + esc(b.loi || b.loi2 || '?') + ')</span>') + ' · <a href="' + urlApp() + '?xem=bc">xem báo cáo</a></p>';
}
function trangBaoCao(tatCa) {
  const ks = Object.keys(tatCa).filter(function (k) { return /^BC\|\d{4}-\d{2}$/.test(k) || k === 'BC_THU'; }).sort().reverse();
  let h = '';
  ks.forEach(function (k) {
    const b = JSON.parse(tatCa[k]), nd = b.nd || {};
    h += '<div style="background:#fff;padding:12px;margin:12px 0"><h3>' + esc(nd.tieuDe) + '</h3><pre style="white-space:pre-wrap;font:inherit">' + esc(String(nd.than || '').replace(/\*\*/g, '')) + '</pre><small>' + esc(nd.chan)
      + '<br>Tạo lúc ' + ngayGio(b.t) + ' · ' + (b.gui ? 'đã gửi' : b.duPhong ? 'gửi nhóm Cao hệ thống thay' : 'chưa gửi được: ' + esc(b.loi || b.loi2 || '')) + '</small></div>';
  });
  const dht = Object.keys(tatCa).filter(function (k) { return k.indexOf('DHT|') === 0; }).sort();
  h += '<p><small>Bản lưu đơn hoả tốc: ' + dht.length + ' ngày' + (dht.length ? ' (' + dht[0].slice(4) + ' → ' + dht[dht.length - 1].slice(4) + ')' : '') + ', giữ ' + BC.NGAY_GIU + ' ngày.</small></p>';
  return HtmlService.createHtmlOutput('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Báo cáo tháng</title><base target="_top"><style>body{font:15px system-ui,sans-serif;margin:16px;background:#f4f2ee;color:#151311}a{color:#1d5fc0}</style></head><body><h2>Báo cáo tháng đơn hoả tốc</h2><p><a href="' + urlApp() + '">về trang trạng thái</a></p>'
    + (h || '<p>Chưa có báo cáo.</p>') + '</body></html>').setTitle('Báo cáo tháng');
}

/* ---------------------- BẢNG "ĐƠN ĐÃ BÁO" (bản 1.1.4) ----------------------
   Cao dặn 18/12: trang nơi tổng hiện từng đơn hoả tốc 1 hàng: shop, sàn, mã, sản phẩm, giờ đặt, giờ thanh
   toán, giờ báo nhóm, hạn, các tín hiệu đã thấy đơn (máy nào, giờ nào; nguồn đầu tiên in đậm), trạng thái có
   màu (đã báo, quá hạn, lỗi gửi, huỷ, chỉ 1 nguồn thấy). Mặc định đơn trong ngày; nút "Lịch sử" = 30 ngày.
   Lưu: DON|yyyy-MM-dd|k (mỗi khúc ≤ 8,5 KB) theo ngày thấy đơn lần đầu, giữ 31 ngày. Mỗi đơn:
   {m mã, s sàn, h shop, sp sản phẩm, tc giờ đặt, tt giờ thanh toán, han, b giờ báo nhóm, ng [[máy, giờ, kiểu]],
    loi, huy, xl phút xử lý, qh quá hạn, gap}. Kiểu tín hiệu: b báo nhóm, t trùng (máy khác cũng thấy),
   n Nhanh.vn dự phòng (máy), a Nhanh.vn API (nơi tổng), l gửi lỗi, x nạp từ lịch sử nhóm Lark. */
const DON = { NGAY_GIU: 31, TIN_HIEU_TOI_DA: 8, KHUC: 8500 };
function donNgayMs(ms) { return ngayVN(ms); }
// "HH:mm" + "dd/MM/yyyy" (giờ VN) -> ms
function donMs(hm, dmy) { const a = /(\d\d)\/(\d\d)\/(\d{4})/.exec(dmy || ''); if (!a || !/^\d\d:\d\d$/.test(hm || '')) return 0; return new Date(a[3] + '-' + a[2] + '-' + a[1] + 'T' + hm + ':00+07:00').getTime(); }
// Hạn như script sàn: gốc = giờ thanh toán (nếu trễ hơn giờ đặt quá 5 phút) hoặc giờ đặt;
// 8:00–18:00 -> +90 phút; ngoài khung -> 09:30 sáng (hôm sau nếu từ 18:00).
function donHan(tc, tt) {
  const g = tt && tt > tc + 300000 ? tt : tc; if (!g) return 0;
  const h = Number(Utilities.formatDate(new Date(g), CFG.TZ, 'H'));
  if (h >= 8 && h < 18) return g + 90 * 60000;
  const ng = h >= 18 ? ngayVN(g + 12 * 3600000) : ngayVN(g);
  return new Date(ng + 'T09:30:00+07:00').getTime();
}
// Tách tin đơn mới của script sàn / Nhanh: "1 đơn hoả tốc SMH Shopee: HÀNG\n09:33 - 01/10/2026 - MÃ (SPX Instant · thanh toán 10:05)"
function donTach(text) {
  const s = String(text || '').replace(/\s*\[[^\]]{1,20}\]\s*$/, '');
  const a = /^(\d+) đơn hoả tốc (.+?):\s*([\s\S]*?)\n(\d\d:\d\d) - (\d\d\/\d\d\/\d{4}) - ([0-9A-Z]{10,22})(?: \(([^()]*)\))?/.exec(s);
  if (!a) return null;
  const tc = donMs(a[4], a[5]), tm = /thanh toán (\d\d:\d\d)/.exec(a[7] || '');
  let tt = tm ? donMs(tm[1], a[5]) : 0; if (tt && tt < tc) tt += 86400000;
  return { m: a[6], s: sanTen(a[2]) || '?', h: shopTen(a[2]) || '?', sp: sach(a[3], 60), tc: tc, tt: tt, vc: sach(String(a[7] || '').replace(/\s*·?\s*thanh toán \d\d:\d\d/, ''), 30) };
}
function donKhoaNgay(tatCa, ng) { return Object.keys(tatCa).filter(function (k) { return k.indexOf('DON|' + ng + '|') === 0; }).sort(); }
// Sửa 1 đơn (tìm trong 3 ngày gần nhất; chưa có thì tạo nếu taoMoi). fn(rec) sửa tại chỗ. Ghi nhật ký SAU khi nhả khoá.
function donSua(ma, taoMoi, fn) {
  if (!ma) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(5000)) { console.log('don sua bo', ma); try { nk('don_sua_bo', 'nơi tổng', ma, 'khoá bận 25 giây, không ghi được bảng đơn'); } catch (e) {} return; }
  try {
    // 1.1.10: chỉ đọc các ô bảng đơn 3 ngày (trước đọc cả kho ~400 KB mỗi lần ghi 1 đơn, giữ khoá lâu)
    const p = P(), now = Date.now(), tatCa = {}, ngs = [0, 1, 2].map(function (i) { return 'DON|' + ngayVN(now - i * 86400000) + '|'; });
    p.getKeys().forEach(function (k) { if (ngs.some(function (x) { return k.indexOf(x) === 0; })) tatCa[k] = p.getProperty(k); });
    let khoa = null, o = null;
    for (let i = 0; i < 3 && !khoa; i++) {
      donKhoaNgay(tatCa, ngayVN(now - i * 86400000)).forEach(function (k) { if (!khoa) { const x = JSON.parse(tatCa[k] || '{}'); if (x[ma]) { khoa = k; o = x; } } });
    }
    if (!khoa) {
      if (!taoMoi) return;
      const ng = ngayVN(now), ks = donKhoaNgay(tatCa, ng);
      khoa = ks.length ? ks[ks.length - 1] : 'DON|' + ng + '|0';
      o = JSON.parse(tatCa[khoa] || '{}');
      if (soByte(JSON.stringify(o)) > DON.KHUC - 600) { khoa = 'DON|' + ng + '|' + ks.length; o = {}; }
      o[ma] = { m: ma, s: '?', h: '?', sp: '', tc: 0, tt: 0, han: 0, b: 0, ng: [] };
    }
    fn(o[ma]);
    if (o[ma].ng.length > DON.TIN_HIEU_TOI_DA) o[ma].ng = [o[ma].ng[0]].concat(o[ma].ng.slice(-(DON.TIN_HIEU_TOI_DA - 1)));
    let chu = JSON.stringify(o);
    while (soByte(chu) > 9000) {                       // khúc đầy: rút gọn sản phẩm các đơn cũ
      Object.keys(o).some(function (k) { if (o[k].sp && o[k].sp.length > 20) { o[k].sp = o[k].sp.slice(0, 20) + '…'; return true; } return false; }) || Object.keys(o).forEach(function (k) { o[k].ng = o[k].ng.slice(0, 2); });
      chu = JSON.stringify(o);
      if (soByte(chu) > 9000 && Object.keys(o).every(function (k) { return o[k].ng.length <= 2 && (o[k].sp || '').length <= 21; })) break;
    }
    p.setProperty(khoa, chu);
  } catch (e) { console.log('don sua loi', e); } finally { try { lock.releaseLock(); } catch (x) {} }
}
function donTinHieu(r, ten, kieu, t) {
  const ten2 = String(ten || '?').slice(0, 30);
  if (r.ng.some(function (x) { return x[0] === ten2 && x[2] === kieu && Math.abs(x[1] - t) < 120000; })) return;
  r.ng.push([ten2, t, kieu]);
}
// Gọi trong guiTin: ghi mọi tin đơn của máy (đơn mới, trùng, huỷ, xử lý xong, GẤP, quá hạn).
function donGhiTin(may, dich, text, kieu, loi) {
  if (dich === 'he_thong') return;
  const s = String(text || ''), now = Date.now(), d = donTach(s);
  if (d && dich === 'don') {
    donSua(d.m, true, function (r) {
      if (r.s === '?') r.s = d.s; if (r.h === '?') r.h = d.h; if (!r.sp || /chưa đọc/.test(r.sp)) r.sp = d.sp; if (d.vc && !r.vc) r.vc = d.vc;
      if (!r.tc) r.tc = d.tc; if (!r.tt && d.tt) r.tt = d.tt; r.han = donHan(r.tc, r.tt);
      if (kieu === 'b' && !r.b) r.b = now;
      if (kieu === 'l') r.loi = sach(loi, 60);
      if (kieu === 'b') delete r.loi;
      donTinHieu(r, may.ten, kieu, now);
    });
    return;
  }
  let m;
  if (/^ĐÃ HUỶ /.test(s)) { maDon(s).forEach(function (ma) { donSua(ma, false, function (r) { r.huy = 1; }); }); return; }
  if ((m = /^ĐÃ XỬ LÝ trong vòng (\d+) phút/.exec(s))) {
    // 1.2: tin ĐÃ XỬ LÝ đã lên nhóm (kieu 'b') = nhóm đã biết đơn -> tạo dòng nếu chưa có, ghi b (để theo dõi huỷ sau khi xử lý)
    const sh = /\(\d+ đơn hoả tốc (.+?):/.exec(s), daLen = kieu === 'b';
    maDon(s).forEach(function (ma) { donSua(ma, daLen, function (r) {
      r.xl = Number(m[1]);
      if (r.xl > 0 && !r.xlt) r.xlt = now;   // 1.3.1: giờ in
      if (sh) { if (r.s === '?') r.s = sanTen(sh[1]) || '?'; if (r.h === '?') r.h = shopTen(sh[1]) || '?'; }
      if (daLen && !r.b) r.b = now;
      donTinHieu(r, may.ten, kieu, now);
    }); });
    return;
  }
  if (/^KHÁCH XIN HUỶ /.test(s)) { maDon(s).forEach(function (ma) { donSua(ma, false, function (r) { if (!r.xh) r.xh = now; }); }); return; }   // 1.2
  if (/^✅ Trước \S+ đã xử lý/.test(s)) { maDon(s).forEach(function (ma) { donSua(ma, false, function (r) { if (!r.xl) r.xl = -1; if (kieu === 'b' && !r.b) r.b = now; }); }); return; }   // 1.2.5: tin gộp đã lên nhóm -> ghi giờ báo nhóm
  if ((m = /^\(GẤP\) (\S+) .+?ĐÃ QUÁ HẠN/.exec(s))) { donSua(m[1], false, function (r) { r.qh = now; }); return; }
  if ((m = /^\(GẤP\) (\S+) .+? chỉ còn (\d+) phút/.exec(s))) { donSua(m[1], false, function (r) { r.gap = Number(m[2]); }); return; }
}
// Gọi trong donDuPhong: đơn từ Nhanh.vn (script Nhanh trên máy hoặc nơi tổng đọc API).
function donGhiNhanh(may, d) {
  const t = donTach(d.text), kieu = /API/.test(may.ten) ? 'a' : 'n';
  donSua(String(d.ma), true, function (r) {
    if (r.s === '?') r.s = String(d.san || (t && t.s) || '?'); if (r.h === '?') r.h = String(d.shop || (t && t.h) || '?');
    if (t) { if ((!r.sp || /chưa đọc/.test(r.sp)) && t.sp !== String(d.ma)) r.sp = t.sp; if (!r.tc) r.tc = t.tc; }   // 1.2: Nhanh 1.0.8 ghi mã thay tên hàng
    if (!r.tc && Number(d.gio_dat)) r.tc = Number(d.gio_dat);
    if (!r.tt && Number(d.gio_tt) > (r.tc || 0) + 300000) r.tt = Number(d.gio_tt);
    r.han = donHan(r.tc, r.tt);
    donTinHieu(r, may.ten + (kieu === 'n' ? ' (Nhanh)' : ''), kieu, Date.now());
  });
}
function donDocNgay(tatCa, ng) {
  const o = {};
  donKhoaNgay(tatCa, ng).forEach(function (k) { try { const x = JSON.parse(tatCa[k]); Object.keys(x).forEach(function (m) { o[m] = x[m]; }); } catch (e) {} });
  return o;
}
function donHuyNhanh(tatCa, r) {          // Nhanh.vn báo huỷ (bản lưu báo cáo tháng)
  const k = 'DHT|' + ngayVN(r.tc || r.b || (r.ng[0] && r.ng[0][1]) || 0);
  if (!tatCa[k]) return false;
  try { const v = JSON.parse(tatCa[k]).don[r.m]; return !!v && BC.HUY.indexOf(Number(String(v).split('|')[2])) >= 0; } catch (e) { return false; }
}
function donTrangThai(tatCa, r, now) {
  const may = {}; r.ng.forEach(function (x) { if (x[2] !== 'x') may[x[0].replace(/ \(Nhanh\)$/, '')] = 1; });
  const mot = Object.keys(may).length === 1 && r.ng.length && r.ng[0][2] !== 'x';
  let t;
  if (r.huy || donHuyNhanh(tatCa, r)) t = '<span class="xam">❌ huỷ</span>';
  else if (r.qh) t = '<span class="loi">⛔ quá hạn</span>';
  else if (r.loi && !r.b) t = '<span class="loi">⚠ lỗi gửi</span>';
  else if (r.xl > 0) t = '<span class="ok">✅ xử lý ' + r.xl + ' phút</span>';
  else if (r.xl === -2) t = '<span class="ok">✅ đã xử lý (Nhanh.vn)</span>';
  else if (r.xl) t = '<span class="ok">✅ đã xử lý</span>';
  else if (r.b) t = '<span class="cam">🔥 đã báo</span>' + (r.han && now > r.han && !hanMien_(r.han) ? ' <span class="loi">(quá giờ hạn)</span>' : '');
  else if (r.ng[0] && r.ng[0][2] === 'x') t = '<span class="cam">🔥 đã báo</span>';
  else t = '<span class="cam">⏳ chờ máy sàn</span>';
  if (r.gap && !r.xl && !r.huy) t += ' <span class="loi">GẤP</span>';
  if (r.xh && !r.huy) t += ' <span class="cam">· khách xin huỷ ' + Utilities.formatDate(new Date(r.xh), CFG.TZ, 'HH:mm') + '</span>';   // 1.2
  if (mot) t += ' <span class="cam">· chỉ 1 nguồn</span>';
  return t;
}
function donHang(tatCa, r, now, coNgay) {
  const g = function (t) { return t ? Utilities.formatDate(new Date(t), CFG.TZ, coNgay ? 'HH:mm dd/MM' : 'HH:mm') : '—'; };
  const th = r.ng.map(function (x, i) {
    const nhan = { b: '', t: '', n: '', a: '', l: ' lỗi gửi', x: '', h: ' huỷ trước khi báo' }[x[2]] || '';
    const chu = esc(x[0]) + ' ' + (x[2] === 'x' ? '' : g(x[1])) + nhan;
    return i === 0 ? '<b>' + chu + '</b>' : chu;
  }).join(', ');
  return '<tr><td>' + donTrangThai(tatCa, r, now) + '</td><td>' + esc(r.h) + ' ' + esc(tenSan(r.s)) + '</td><td>' + esc(r.m) + (r.vc ? '<br><small class="xam">' + esc(r.vc) + '</small>' : '')
    + '</td><td>' + esc(r.sp || '—') + '</td><td>' + g(r.tc) + (r.tt ? '<br><small>TT ' + g(r.tt) + '</small>' : '') + '</td><td>' + g(r.b) + '</td><td>' + g(donGioIn_(r)) + '</td><td>' + (r.han && hanMien_(r.han) ? '<span class="xam">' + hanMienChu_(r.han) + '</span>' : g(r.han)) + '</td><td>' + th + '</td></tr>';
}
const DON_DAU = '<tr><th>Trạng thái</th><th>Shop</th><th>Mã đơn</th><th>Sản phẩm</th><th>Đặt / TT</th><th>Báo nhóm</th><th>Giờ in</th><th>Hạn</th><th>Tín hiệu (đậm = thấy đầu tiên)</th></tr>';
// 1.3.1: giờ in = lúc máy thấy đơn đã xử lý. Ưu tiên giờ nơi tổng nhận tin ĐÃ XỬ LÝ (xlt); đơn cũ: mốc + số phút (máy làm tròn lên,
// nên lệch ≤ 1 phút so với lúc máy thấy). Không có số phút thật (chưa xử lý, -1 tin gộp trước đầu ca, -2 chỉ Nhanh.vn) -> trống.
function donGioIn_(r) {
  if (!r || !(r.xl > 0)) return 0;
  if (r.xlt) return r.xlt;
  const goc = gocBang_(r);
  return goc ? goc + r.xl * 60000 : 0;
}
function donSapXep(o) { return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return (b.tc || b.b || 0) - (a.tc || a.b || 0); }); }
function htmlDonHomNay(now, tatCa) {
  const ds = donSapXep(donDocNgay(tatCa, ngayVN(now)));
  return '<h3>Đơn hoả tốc hôm nay (' + ds.length + ') · <a class="nut" href="' + urlApp() + '?xem=don">Lịch sử 30 ngày</a></h3>'
    + '<table class="don">' + DON_DAU + (ds.map(function (r) { return donHang(tatCa, r, now, false); }).join('') || '<tr><td colspan=9 class="xam">Hôm nay chưa có đơn hoả tốc nào.</td></tr>') + '</table>'
    + htmlDonHomQua_(now, tatCa);
}
// 1.2.9: bảng "hôm qua" (anh Cao 26/12: đơn 18h–24h tối qua sáng vào làm không thấy). Giờ đặt = tc, không có thì giờ báo / tín hiệu đầu.
function donHomQuaTom_(now, tatCa) {
  const ngQua = ngayVN(now - 86400000), ds = donSapXep(donDocNgay(tatCa, ngQua));
  const moc18 = new Date(ngQua + 'T18:00:00+07:00').getTime();
  const gioDat = function (r) { return r.tc || r.b || (r.ng && r.ng[0] && r.ng[0][1]) || 0; };
  const huy = function (r) { return !!(r.huy || donHuyNhanh(tatCa, r)); };
  return { ng: ngQua, ds: ds, tu18: ds.filter(function (r) { return gioDat(r) >= moc18; }).length,
    chuaXl: ds.filter(function (r) { return !huy(r) && !r.xl; }).length, huy: ds.filter(huy).length };
}
function htmlDonHomQua_(now, tatCa) {
  const q = donHomQuaTom_(now, tatCa), ngay = q.ng.slice(8) + '/' + q.ng.slice(5, 7);
  const tom = q.ds.length ? q.ds.length + ' đơn · từ 18:00: ' + q.tu18 + ' · chưa thấy xử lý: ' + q.chuaXl + (q.huy ? ' · huỷ: ' + q.huy : '') : '';
  return '<h3>Đơn hoả tốc hôm qua ' + ngay + ' (' + q.ds.length + ')</h3>' + (tom ? '<p>' + tom + '</p>' : '')
    + '<table class="don">' + DON_DAU + (q.ds.map(function (r) { return donHang(tatCa, r, now, false); }).join('') || '<tr><td colspan=9 class="xam">Hôm qua không có đơn hoả tốc nào.</td></tr>') + '</table>';
}
// 1.2.4: tải bảng đơn 30 ngày dạng chữ (mỗi dòng: ngày, mã, JSON bản ghi) – cùng dữ liệu trang "Lịch sử 30 ngày", để đối chiếu từng đơn.
function taiDon_(tatCa) {
  const now = Date.now(), out = ['ngay\tma\tban_ghi'];
  for (let i = 0; i < 30; i++) {
    const ng = ngayVN(now - i * 86400000), x = donDocNgay(tatCa, ng);
    Object.keys(x).forEach(function (m) { out.push(ng + '\t' + m + '\t' + JSON.stringify(x[m])); });
  }
  return ContentService.createTextOutput(out.join('\n')).setMimeType(ContentService.MimeType.TEXT);
}
function trangDon(tatCa) {
  const now = Date.now(); let h = '', tong = 0;
  for (let i = 0; i < 30; i++) {
    const ng = ngayVN(now - i * 86400000), ds = donSapXep(donDocNgay(tatCa, ng));
    if (!ds.length) continue; tong += ds.length;
    h += '<h3>' + Utilities.formatDate(new Date(ng + 'T12:00:00+07:00'), CFG.TZ, 'dd/MM/yyyy') + ' · ' + ds.length + ' đơn</h3><table class="don">' + DON_DAU + ds.map(function (r) { return donHang(tatCa, r, now, true); }).join('') + '</table>';
  }
  return HtmlService.createHtmlOutput('<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lịch sử đơn hoả tốc</title><base target="_top"><style>' + CSS_DON
    + '</style></head><body><h2>Lịch sử đơn hoả tốc · 30 ngày · ' + tong + ' đơn</h2><p><a class="nut" href="' + urlApp() + '">về trang trạng thái</a> · đơn trước 18/12 nạp từ nhóm Lark Hoả tốc (chỉ có mã, giờ đặt, shop)</p>'
    + (h || '<p>Chưa có đơn.</p>') + '</body></html>').setTitle('Lịch sử đơn hoả tốc');
}
const CSS_DON = 'body{font:14px system-ui,sans-serif;margin:16px;color:#151311;background:#f4f2ee}table.don{border-collapse:collapse;width:100%;background:#fff;margin-bottom:12px}table.don td,table.don th{border-bottom:1px solid #ddd;padding:6px;text-align:left;vertical-align:top}.ok{color:#14853b;font-weight:700}.loi{color:#c0341d;font-weight:700}.xam{color:#8a857d}.cam{color:#b86e00;font-weight:700}a{color:#1d5fc0}a.nut{display:inline-block;background:#1d5fc0;color:#fff;padding:4px 10px;border-radius:6px;text-decoration:none;font-size:14px}';
// Xoá DON quá 31 ngày; nếu Script Properties gần đầy thì bỏ nhật ký cũ nhất rồi DON cũ nhất.
// 1.2 — BỘ NHỚ (Script Properties, Google cho 500 KB; sáng 24/12 254 KB, tăng ~3 KB/giờ). Suy ra từ mã, CHƯA đo theo khoá:
//   khoá tăng đều theo giờ là NHẬT KÝ (NK|ngày|khúc: tới 5 × 8 KB mỗi ngày, giữ 8 ngày = tới ~320 KB; ngày 24/12 đầy 40 KB vì
//   434 dòng dang_ky) và BẢNG ĐƠN (DON|ngày|khúc, ~1–3 KB/ngày, giữ 31 ngày). Các khoá khác có trần: CHO_NHANH, NAPI_DA, NAPI_TT,
//   GUI_LAI ≤ 8,5 KB mỗi ô; DB| 3 ngày; DHT| 40 ngày (~0,2 KB/ngày); TGN| 8 ngày; S| 30 ngày; MAY| (1 dòng/script, ẩn mãi).
// Sửa: (1) dang_ky lặp chỉ ghi 1 dòng/máy/giờ (dangKy); (2) gần đầy (CFG.KHO_GAN_DAY 380 KB) tự dọn: nhật ký cũ hơn 3 ngày ->
//   DON cũ hơn 14 ngày -> nhật ký cũ hơn 1 ngày -> DON cũ hơn 7 ngày; (3) MAY| đã ẩn và im quá 90 ngày thì xoá; (4) mỗi giờ ghi
//   dung lượng theo nhóm khoá (dòng 'dung_luong') để đo thật; dọn xong vẫn quá 450 KB thì báo nhóm hệ thống 1 lần/ngày.
function donDon(now) {
  const p = P(); let tatCa = p.getProperties();
  const moc = ngayVN(now - DON.NGAY_GIU * 86400000);
  Object.keys(tatCa).forEach(function (k) { if (k.indexOf('DB|') === 0 && now - Number(tatCa[k]) > 3 * 86400000) { p.deleteProperty(k); delete tatCa[k]; } });   // 1.1.10
  Object.keys(tatCa).forEach(function (k) { const m = /^DON\|(\d{4}-\d{2}-\d{2})\|/.exec(k); if (m && m[1] < moc) { p.deleteProperty(k); delete tatCa[k]; } });
  Object.keys(tatCa).forEach(function (k) {                          // 1.2: script đã ẩn (im 24 giờ+) và im quá 90 ngày -> xoá khoá nối
    if (k.indexOf('MAY|') !== 0) return;
    let m; try { m = JSON.parse(tatCa[k]); } catch (e) { return; }
    if (m && m.an && now - (m.t || 0) > 90 * 86400000) { p.deleteProperty(k); delete tatCa[k]; nk('don_may', m.ten || '?', CFG.TEN_FILE[m.file] || m.file || '', 'xoá khoá nối script im quá 90 ngày (bật lại phải ghép lại)'); }
  });
  const co = function () { return Object.keys(tatCa).reduce(function (s, k) { return s + soByte(k) + soByte(tatCa[k]); }, 0); };
  let n = co(), vong = 0;
  const nkCu = function (soNgay) { return Object.keys(tatCa).filter(function (k) { return /^NK[TZ]?\|/.test(k); }).map(function (k) { return k.split('|')[1]; }).sort().filter(function (d) { return d < ngayVN(now - soNgay * 86400000); }); };
  const donCu = function (soNgay) { return Object.keys(tatCa).filter(function (k) { return k.indexOf('DON|') === 0; }).map(function (k) { return k.split('|')[1]; }).sort().filter(function (d) { return d < ngayVN(now - soNgay * 86400000); }); };
  while (n > CFG.KHO_GAN_DAY && vong++ < 60) {
    let bo = null, a;
    if ((a = nkCu(3)).length) bo = function (k) { return /^NK[TZ]?\|/.test(k) && k.split('|')[1] === a[0]; };
    else if ((a = donCu(14)).length) bo = function (k) { return k.indexOf('DON|' + a[0] + '|') === 0; };
    else if ((a = nkCu(1)).length) bo = function (k) { return /^NK[TZ]?\|/.test(k) && k.split('|')[1] === a[0]; };
    else if ((a = donCu(7)).length) bo = function (k) { return k.indexOf('DON|' + a[0] + '|') === 0; };
    if (!bo) break;
    const xoa = Object.keys(tatCa).filter(bo);
    xoa.forEach(function (k) { p.deleteProperty(k); delete tatCa[k]; });
    nk('kho_don', 'nơi tổng', '', 'gần đầy, xoá ' + xoa.length + ' khoá ' + (xoa[0] || '').split('|').slice(0, 2).join('|'));
    n = co();
  }
  // dung lượng theo nhóm khoá (phần trước dấu |), 6 nhóm lớn nhất
  const nhom = {};
  Object.keys(tatCa).forEach(function (k) { const g = k.split('|')[0]; nhom[g] = (nhom[g] || 0) + soByte(k) + soByte(tatCa[k]); });
  const top = Object.keys(nhom).sort(function (a, b) { return nhom[b] - nhom[a]; }).slice(0, 6).map(function (g) { return g + ' ' + (nhom[g] / 1024).toFixed(1); }).join(', ');
  nk('dung_luong', 'nơi tổng', '', Math.round(n / 1024) + ' KB / 500 KB Script Properties · ' + top + ' KB');
  if (n > CFG.KHO_BAO) lanMot('KHO|bao', function () {
    tinNhom('he_thong', 'orange', '⚠️ Bộ nhớ nơi tổng gần đầy: ' + Math.round(n / 1024) + ' KB / 500 KB (lỗi tiềm ẩn)', 'Đã tự dọn nhật ký và bảng đơn cũ mà vẫn còn nhiều. Nhóm khoá lớn nhất: ' + top + ' KB. Quá 500 KB nơi tổng không ghi được dữ liệu mới.', '[Hệ thống] nơi tổng · ' + gioPhut(now), true);
  });
}

/* ===== 1.1.8 (23/12/2026): VÁ 5 CHỖ HỞ — "một ông làm, một ông kiểm" ===== */
// --- Chỗ 1: bot nhóm hệ thống chỉ nhận tin có từ khoá "Hệ thống" hoặc "lỗi" (thiếu thì Lark trả 19024 và bỏ tin).
function coTuKhoa_(s) { s = String(s || ''); return s.indexOf('Hệ thống') >= 0 || s.indexOf('lỗi') >= 0; }   // 1.3.3: thử thật 29/12 — "hệ thống" chữ thường KHÔNG qua bot
function themTuKhoa_(s) { s = String(s || ''); return coTuKhoa_(s) ? s : s + ' [Hệ thống]'; }
function thieuTuKhoa_(kq) { return !!(kq && !kq.ok && /19024|key ?words? not found/i.test(String(kq.loi || ''))); }
// Tin hệ thống gửi hỏng (Lark lỗi, mạng, quá lượt) -> xếp hàng GUI_LAI, kiemTra gửi lại 1, 2, 4, 8, 15, 15… phút, tối đa 6 giờ.
// 1.2 (E16): thêm tin DỰ PHÒNG nhóm Hoả tốc (dich 'don', chỉ tin do nơi tổng tự tạo; tin máy hỏng thì máy tự gửi thẳng).
// Tin 'don' giữ kèm thẻ (b) để lần gửi lại vẫn ra thẻ; thẻ bị từ chối thì gửi chữ. Gửi được -> đặt dấu đã báo (danhDauDaGui_).
function xepGuiLai_(dich, text, ten, loi, the) {
  text = String(text || '').slice(0, 1500);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) { nk('gui_lai_bo', ten, dich, 'khoá bận, không xếp được · ' + sach(text, 120)); return false; }
  try {
    const ds = docJ('GUI_LAI', []);
    if (ds.some(function (x) { return x.dich === dich && x.text === text; })) return true;
    const x = { dich: dich, text: text, ten: String(ten || '').slice(0, 40), t: Date.now(), lan: 0, cuoi: Date.now() };
    if (dich === 'don' && the && typeof the === 'object' && soByte(JSON.stringify(the)) < 2500) x.b = the;
    ds.push(x);
    while (ds.length > 30 || (ds.length > 1 && soByte(JSON.stringify(ds)) > 8500)) ds.shift();
    ghiJ('GUI_LAI', ds);
  } finally { lock.releaseLock(); }
  nk('gui_lai_xep', ten, dich, sach(loi, 60) + ' · ' + sach(text, 120));
  return true;
}
function guiLai_(now) {
  const ds = docJ('GUI_LAI', []);
  if (!ds.length) return;
  const hooks = docJ('HOOKS', {}), kq = {}, c = CacheService.getScriptCache();
  ds.forEach(function (x) {
    const cho = Math.min(15, Math.pow(2, x.lan || 0)) * 60000;
    const k = x.t + '|' + x.text;
    if (now - x.t > 6 * 3600000) { kq[k] = 'bo'; nk('gui_lai_bo', x.ten, x.dich, 'quá 6 giờ, ' + x.lan + ' lần gửi lại vẫn hỏng · ' + sach(x.text, 120)); return; }
    if (now - (x.cuoi || x.t) < cho - 20000) return;
    const url = hooks[x.dich] || (x.dich === 'qua_han' ? hooks.don : hooks.he_thong);
    if (!url) return;
    let r;
    if (x.dich === 'don') {
      // 1.2: tin dự phòng: trong lúc chờ mà nhóm đã có tin khác cho đơn này (máy sống lại báo trước) -> bỏ, không gửi trùng
      const ma = maDon(x.text);
      if (ma.length && trungTheoMa_(x.text, ma, c)) { kq[k] = 'bo'; nk('gui_lai_bo', x.ten, 'don', 'nhóm đã có tin cho ' + ma.join(',') + ', không gửi lại'); return; }
      const chu = x.text + (x.text.indexOf('hoả tốc') >= 0 ? '' : ' [hoả tốc]');
      r = x.b ? postLark(url, x.b) : { ok: false, tuChoi: true };
      if (!r.ok) r = postLark(url, { msg_type: 'text', content: { text: chu } });
      if (r.ok) { danhDauDaGui_({ ten: x.ten || 'nơi tổng (gửi lại)' }, 'don', x.text, x.b); try { c.remove('GL|' + (ma[0] || '')); } catch (e) {} }
    } else r = postLark(url, { msg_type: 'text', content: { text: (x.dich === 'qua_han' && /hạn/.test(x.text) ? x.text : themTuKhoa_(x.text)) + '\n(gửi bù lúc ' + gioPhut(now) + ', tin gốc ' + gioPhut(x.t) + ')' } });
    if (r.ok) { kq[k] = 'ok'; nk('gui_lai_ok', x.ten, x.dich, 'sau ' + Math.round((now - x.t) / 60000) + ' phút · ' + sach(x.text, 120)); }
    else kq[k] = 'loi';
  });
  if (!Object.keys(kq).length) return;
  const lock = LockService.getScriptLock(); if (!lock.tryLock(10000)) return;
  try {
    const moi = docJ('GUI_LAI', []).filter(function (x) {
      const r = kq[x.t + '|' + x.text];
      if (r === 'loi') { x.lan = (x.lan || 0) + 1; x.cuoi = now; }
      return r !== 'ok' && r !== 'bo';
    });
    if (moi.length) ghiJ('GUI_LAI', moi); else P().deleteProperty('GUI_LAI');
  } finally { lock.releaseLock(); }
}

// --- Cổng chung: "tín hiệu sống" (nhịp) cho mọi script. Script gửi {loai:'nhip', token, ten, han, gio}.
// Im quá hạn (trong khung giờ của script) -> nhắn nhóm hệ thống, nhắc lại 30 phút/lần tối đa 3 lần; chạy lại -> báo "đã chạy lại".
function nhip(may, d) {
  const ten = String(d.ten || '').trim().slice(0, 60);
  if (!ten) return { ok: false, loi: 'thieu_ten' };
  const k = 'NHIP|' + tenK(ten);
  if (d.tat) { P().deleteProperty(k); P().deleteProperty('NHIPB|' + tenK(ten)); nk('nhip_tat', may.ten, ten, 'script xin thôi theo dõi'); return { ok: true, tat: true }; }
  const han = Math.max(2, Math.min(1440, Math.round(Number(d.han) || 10)));
  let gio = null;
  const m = /^(\d{1,2})(?::(\d{2}))?\s*-\s*(\d{1,2})(?::(\d{2}))?$/.exec(String(d.gio || '').trim());
  if (m) gio = [Number(m[1]) * 60 + Number(m[2] || 0), Number(m[3]) * 60 + Number(m[4] || 0)];
  const cu = docJ(k, null), now = Date.now();
  const v = { ten: ten, may: may.ten, han: han, gio: gio, t: now, mt: String(d.mo_ta || '').slice(0, 80), tt: String(d.tt || 'ok').slice(0, 40), ban: String(d.ban || '').slice(0, 12) };
  ghiJ(k, v);
  if (!cu) nk('nhip_moi', may.ten, ten, 'bắt đầu gửi tín hiệu sống · hạn ' + han + ' phút' + (gio ? ' · giờ ' + d.gio : ''));
  return { ok: true, han: han };
}
function trongKhung_(now, gio) {
  if (!gio) return true;
  const p = phutTrongNgay(now);
  return gio[0] <= gio[1] ? p >= gio[0] && p < gio[1] : p >= gio[0] || p < gio[1];
}
function kiemNhip_(now, tatCa) {
  Object.keys(tatCa).forEach(function (k) {
    if (k.indexOf('NHIP|') !== 0) return;
    let v; try { v = JSON.parse(tatCa[k]); } catch (e) { return; }
    const kb = 'NHIPB|' + k.slice(5), b = tatCa[kb] ? JSON.parse(tatCa[kb]) : null;
    const im = now - v.t, quaHan = im > v.han * 60000 + 60000;
    if (now - v.t > 7 * 86400000) { P().deleteProperty(k); if (b) P().deleteProperty(kb); nk('nhip_xoa', v.may, v.ten, 'im 7 ngày, bỏ theo dõi'); return; }
    if (!quaHan) {
      if (b) {
        P().deleteProperty(kb);
        nk('nhip_lai', v.may, v.ten, 'chạy lại sau ' + Math.round((now - b.tu) / 60000) + ' phút');
        if (b.lan) tinNhom('he_thong', 'green', '✅ Script "' + v.ten + '" đã chạy lại', 'Máy: ' + v.may + ' · gián đoạn ' + Math.round((now - b.tu) / 60000) + ' phút', '[Hệ thống] nơi tổng · ' + gioPhut(now), true);
      }
      return;
    }
    if (!trongKhung_(now, v.gio)) return;
    const bb = b || { tu: v.t, lan: 0, cuoi: 0 };
    if (bb.lan >= 3 || now - bb.cuoi < 30 * 60000 - 20000) { if (!b) ghiJ(kb, bb); return; }
    bb.lan++; bb.cuoi = now; ghiJ(kb, bb);
    nk('nhip_im', v.may, v.ten, 'im ' + Math.round(im / 60000) + ' phút (hạn ' + v.han + ') · báo lần ' + bb.lan);
    tinNhom('he_thong', 'red', '⚠️ Script "' + v.ten + '" im lặng ' + Math.round(im / 60000) + ' phút (lỗi?)',
      'Máy: ' + v.may + ' · tín hiệu cuối ' + gioPhut(v.t) + ' · hạn ' + v.han + ' phút' + (v.mt ? '\n' + v.mt : '') + '\nCần mở máy đó xem script còn chạy không.',
      '[Hệ thống] nơi tổng · lần ' + bb.lan + '/3 · ' + gioPhut(now), true);
  });
}
function htmlNhip_(now, tatCa) {
  const ds = Object.keys(tatCa).filter(function (k) { return k.indexOf('NHIP|') === 0; }).map(function (k) { try { return JSON.parse(tatCa[k]); } catch (e) { return null; } }).filter(Boolean);
  if (!ds.length) return '';
  return '<h3>Script khác gửi tín hiệu sống</h3><table><tr><th>Script</th><th>Máy</th><th>Tín hiệu cuối</th><th>Hạn</th></tr>' + ds.map(function (v) {
    const qua = now - v.t > v.han * 60000 + 60000, ngoai = !trongKhung_(now, v.gio);
    return '<tr><td>' + esc(v.ten) + (v.ban ? ' <small class="xam">' + esc(v.ban) + '</small>' : '') + '</td><td>' + esc(v.may) + '</td><td class="' + (qua ? (ngoai ? 'xam' : 'loi') : 'ok') + '">' + luc(now, v.t) + (v.tt && v.tt !== 'ok' ? ' · ' + esc(v.tt) : '') + '</td><td>' + v.han + ' phút' + (v.gio ? ' · ' + gioPhut(dauNgayVN(now) + v.gio[0] * 60000) + '–' + gioPhut(dauNgayVN(now) + v.gio[1] * 60000) : '') + '</td></tr>';
  }).join('') + '</table>';
}

// --- Chỗ 3: ĐỐI SOÁT Nhanh.vn ↔ đơn đã báo nhóm ↔ tin huỷ (8:07…20:07 mỗi giờ + 21:05 tổng kết).
// Đơn hoả tốc chưa xử lý mà chưa báo nhóm sau 15 phút -> gửi bù; đơn đã báo mà khách huỷ chưa có tin huỷ -> gửi bù tin huỷ.
function donTim_(tatCa, ma, now) {
  for (let i = 0; i < 4; i++) { const x = donDocNgay(tatCa, ngayVN(now - i * 86400000)); if (x[ma]) return x[ma]; }   // 1.2.3: 4 ngày
  return null;
}
function nhanhDocKhoang_(tu, den, trangMax) {   // đọc đơn Nhanh.vn tạo trong [tu, den] (giây), có phân trang
  const ds = []; let next = null;
  for (let trang = 0; trang < (trangMax || 10); trang++) {
    const pg = { size: 100 }; if (next) pg.next = next;
    const j = nhanhGoi('/order/list', { filters: { createdAtFrom: tu, createdAtTo: den }, paginator: pg });
    if (j.code !== 1) {
      const ma = String(j.errorCode || ''), unl = Number(timKhoa(j, /unlockedAt/i) || 0);
      if (/429/.test(ma)) P().setProperty('NHANH_KHOA', String(unl ? unl * 1000 : Date.now() + 5 * 60000));
      return { ok: false, loi: (ma ? ma + ' ' : '') + sach(JSON.stringify(j.messages || j.message || j.errorCode || ''), 120), ds: ds };
    }
    const a = Array.isArray(j.data) ? j.data : (j.data && typeof j.data === 'object' ? Object.keys(j.data).map(function (k) { return j.data[k]; }) : []);
    a.forEach(function (o) { ds.push(o); });
    next = j.paginator && j.paginator.next;
    if (!next) return { ok: true, ds: ds };
    Utilities.sleep(300);
  }
  return { ok: true, ds: ds, thieu: true };
}
// Tin đưa vào hàng chờ CHO_NHANH (chỉ dùng nội bộ: ghi bảng đơn, đọc giờ đặt). 1.2: KHÔNG ghi tên hàng Nhanh.vn (Nhanh gộp SKU nên
// tên sai, Cao chốt 24/12 "chỉ cần báo mã đơn"); tin gửi nhóm dựng lại bằng tinDuPhong_.
function tinDonNhanh_(o, ma, san, shop, tMs, ghiChu) {
  const moc = tMs ? Utilities.formatDate(new Date(tMs), CFG.TZ, 'HH:mm - dd/MM/yyyy') + ' - ' : '';
  return '1 đơn hoả tốc ' + shop + ' ' + (san === 'tiktok' ? 'TikTok' : san === 'shopee' ? 'Shopee' : san || 'sàn') + ': ' + DP.HANG + '\n' + moc + ma + '\n(' + ghiChu + ')';
}
// 1.2: ghi NAPI_TT gọn (mã trong 72 giờ từ 1.2.3, dưới 8,5 KB).
function ghiNapiTT_(tt, now) {
  Object.keys(tt).forEach(function (m) { if (now - tt[m][1] > GIU_THEO_DOI_MS) delete tt[m]; });   // 1.2.3: 72 giờ
  const ks = Object.keys(tt).sort(function (a, b) { return tt[a][1] - tt[b][1]; });
  while (ks.length > 1 && soByte(JSON.stringify(tt)) > 8500) delete tt[ks.shift()];
  ghiJ('NAPI_TT', tt);
}
// ĐỐI SOÁT ("ông kiểm"): đọc lại Nhanh.vn từ 20:40 hôm trước, so với đơn đã báo / tin huỷ, gửi bù chỗ sót.
// 1.2: "đã báo" cho tin HUỶ = bảng đơn / DB| (không dùng M| một mình, E2); chờ máy báo huỷ như theo dõi huỷ (Shopee 5, TikTok 12,
// máy mất tín hiệu 1 phút, tính từ lúc nơi tổng thấy trạng thái huỷ); bỏ 58 (E1); đã giao đi rồi huỷ = luật 4, không báo.
// Đơn chưa báo: có carrierCode -> "ĐÃ XỬ LÝ trong vòng N phút" (E3; đơn đêm thuộc tin gộp đầu ngày), không thì tin đơn mới. Chỉ ghi mã.
function doiSoat(now, tongKet, thu) {   // thu = true: chỉ đếm, không gửi gì (thử trên dữ liệu thật)
  if (!P().getProperty('NHANH_APP_ID') || !P().getProperty('NHANH_TOKEN')) return { ok: false, loi: 'chua_noi_nhanh' };
  if (now < Number(P().getProperty('NHANH_KHOA') || 0)) return { ok: false, loi: 'nhanh_dang_khoa' };
  const tuMs = dauCaHomNay(now) - 11 * 3600000;                      // từ 20:30 hôm trước (1.3.3: đầu ca 7:30)
  const doc = nhanhDocKhoang_(Math.floor(tuMs / 1000), Math.floor(now / 1000), 10);
  if (!doc.ok) { nk('doi_soat_loi', 'nơi tổng', 'Nhanh.vn', doc.loi); return doc; }
  const tatCa = P().getProperties(), c = CacheService.getScriptCache(), cho = docJ('CHO_NHANH', []), da = docJ('NAPI_DA', {}), tt = docJ('NAPI_TT', {});
  const kq = { tong: 0, bao: 0, baoXl: 0, baoGop: 0, huyTruoc: 0, huyMay: 0, demGop: 0, hongTruoc: 0, cuXl: 0, dangCho: 0, moi: 0, choMay: 0, giaoHong: 0, buBao: [], buXl: [], buHuy: [], lech: [] };   // 1.2.4: bỏ xlKhongBao
  const gio = trongGio(now), dauCa = dauCaHomNay(now);
  let doiTT = false;
  doc.ds.forEach(function (o) {
    if (!laHoaToc(o)) return;
    const info = o.info || {};
    const tMs = gioTaoNhanh_(info);
    if (tMs && tMs < tuMs) return;
    const d = bcDon(o); if (!d || d.shop === '?') return;
    kq.tong++;
    const cu = tt[d.ma], ccTruoc = (cu && cu[2]) || 0;               // ghi trạng thái + lần đầu thấy carrierCode (để chờ / tính phút); 1.2.4: ccTruoc = thấy từ lượt trước
    if (d.tt && (!cu || cu[0] !== d.tt)) { tt[d.ma] = [d.tt, now, (cu && cu[2]) || 0]; doiTT = true; }
    if (d.cc && tt[d.ma] && !tt[d.ma][2]) { tt[d.ma][2] = now; doiTT = true; }
    const r = donTim_(tatCa, d.ma, now), daBao = daBaoNhom_(tatCa, r, d.ma);
    if (NH_HUY_BAO.indexOf(d.tt) >= 0) {
      if (!daBao) { kq.huyTruoc++; return; }                         // luật 1: nhóm chưa biết đơn -> không báo huỷ
      kq.bao++;
      if ((r && r.huy) || c.get('HUY|' + d.ma) || c.get('GL|' + d.ma)) return;
      if (!r) { kq.lech.push(d.ma + ' (huỷ, đã báo nhưng thiếu bảng đơn)'); return; }
      if (r.dg) { kq.giaoHong++; if (!thu) xetGtb_(tatCa, now, d.ma, r, d.tt, tt[d.ma] && tt[d.ma][0] === d.tt ? tt[d.ma][1] : now, 'nơi tổng (đối soát)'); return; }   // 1.2.2
      const thay = tt[d.ma] && tt[d.ma][0] === d.tt ? tt[d.ma][1] : now;
      if (now - thay < choHuyMs_(tatCa, now, r.s || d.san, r.h || d.shop)) { kq.choMay++; return; }   // chờ máy báo huỷ trước
      if (thu) { kq.buHuy.push(d.ma + '?'); return; }
      const sau = !!r.xl || !!d.cc || NH_DA_XU_LY.indexOf(r.nt) >= 0;
      const g = guiDuPhong_('nơi tổng (đối soát)', tinHuyNoiTong(r, sau), d.ma);
      nk('doi_soat_bu_huy', 'nơi tổng', d.ma, (g.ok ? (g.gui_lai ? 'xếp hàng gửi lại tin huỷ' : g.trung ? 'trùng, đã có tin huỷ' : 'đã gửi bù tin huỷ') : 'lỗi ' + g.loi) + (sau ? ' (sau khi xử lý)' : ''));
      if (g.ok) { if (!g.gui_lai) donSua(d.ma, false, function (x) { x.huy = 1; x.nt = d.tt; }); kq.buHuy.push(d.ma + (g.gui_lai ? ' (chờ gửi lại)' : '')); } else kq.lech.push(d.ma + ' (gửi bù tin huỷ lỗi)');
      return;
    }
    if (daBao && r && NH_THAT_BAI.indexOf(d.tt) >= 0 && !thu) xetGtb_(tatCa, now, d.ma, r, d.tt, tt[d.ma] && tt[d.ma][0] === d.tt ? tt[d.ma][1] : now, 'nơi tổng (đối soát)');   // 1.2.2: tự kiểm tin giao thất bại
    if (daBao || c.get('M|' + d.ma)) {                                // nhóm đã biết / máy đã nhắc mã (kể cả tin im)
      kq.bao++;
      if (r && r.xl > 0) kq.baoXl++; else if (r && r.xl === -1) kq.baoGop++;   // 1.2.4: tách tin ĐÃ XỬ LÝ / tin gộp đầu ngày
      return;
    }
    if (r && r.huy) { kq.huyMay++; return; }                         // máy sàn ghi huỷ trước khi báo: luật 1, không báo
    if (NH_THAT_BAI.indexOf(d.tt) >= 0) { kq.hongTruoc++; return; }  // thất bại / hoàn trước khi nhóm biết: luật hiện có, không báo
    // 1.2.4: kho đã xử lý (carrierCode, Nhanh.vn đóng gói / đang giao / đã giao / tài xế huỷ chờ giao lại, máy ghi xl) mà nhóm
    // chưa có tin nào -> gửi bù "ĐÃ XỬ LÝ" (trước: chỉ đếm "xử lý xong không cần báo"). Đơn đêm vẫn để tin gộp đầu ngày.
    const daXl = !!d.cc || NH_DA_XU_LY.indexOf(d.tt) >= 0 || d.tt === 58 || !!(r && r.xl);
    if (cho.some(function (x) { return x.ma === d.ma; }) || c.get('GL|' + d.ma)) { kq.dangCho++; return; }
    if (!tMs) { kq.lech.push(d.ma + ' (không đọc được giờ tạo, chưa gửi bù)'); return; }
    if (now - tMs < 15 * 60000) { kq.moi++; return; }
    if (daXl && tMs < dauCa) { kq.demGop++; return; }                // đơn đêm đã xử lý: tin gộp đầu ngày (anh chọn C 25/12 21:47)
    if (daXl && tMs < BU_XL_TU) { kq.cuXl++; return; }               // 1.2.4: đơn đặt trước khi lên bản: không gửi bù loạt tin cũ
    if (!daXl && dpGiuTT_().indexOf(d.tt) >= 0) { kq.lech.push(d.ma + ' (' + d.shop + ' ' + tenSan(d.san) + ', Nhanh.vn ' + d.tt + ' chưa xác nhận, chưa gửi bù)'); return; }
    if (!gio) { kq.lech.push(d.ma + ' (' + d.shop + ' ' + tenSan(d.san) + ', chưa báo, ngoài giờ canh)'); return; }
    if (daXl) {
      if (thu) { kq.buXl.push(d.ma + '?'); return; }
      // số phút: máy đo (r.xl) -> tới lúc nơi tổng đầu thấy carrierCode -> không rõ thì "khoảng", tính tới lúc gửi
      const ccT = ccTruoc, khoang = !(r && r.xl > 0);                  // chỉ máy đo mới biết giờ xử lý thật; còn lại là giới hạn trên -> "khoảng"
      const phut = r && r.xl > 0 ? r.xl : Math.max(1, Math.ceil(((ccT || now) - tMs) / 60000));
      const g = guiDuPhong_('nơi tổng (đối soát)', tinDuPhong_('xl', { ma: d.ma, san: d.san, shop: d.shop, tc: tMs, goc: tMs, phut: phut, khoang: khoang, hang: hangTuKho_(o) }), d.ma);
      nk('doi_soat_bu_xl', 'nơi tổng', d.ma, (g.ok ? (g.gui_lai ? 'xếp hàng gửi lại' : g.trung ? 'trùng, nhóm đã có tin' : 'đã gửi bù') : 'lỗi ' + g.loi) + ' · ĐÃ XỬ LÝ trong ' + (khoang ? 'khoảng ' : '') + phut + ' phút (' + (r && r.xl > 0 ? 'máy đo' : ccT ? 'tới lần đầu nơi tổng thấy carrierCode' : 'không rõ giờ xử lý, tính tới lúc gửi') + ') · Nhanh.vn ' + d.tt);
      if (g.ok) { kq.buXl.push(d.ma); da[d.ma] = now; } else kq.lech.push(d.ma + ' (gửi bù ĐÃ XỬ LÝ lỗi)');
      return;
    }
    if (thu) { kq.buBao.push(d.ma + '?'); return; }
    const g = guiDuPhong_('nơi tổng (đối soát)', tinDuPhong_('don', { ma: d.ma, san: d.san, shop: d.shop, tc: tMs, goc: tMs, hang: hangTuKho_(o) }), d.ma);
    nk('doi_soat_bu_bao', 'nơi tổng', d.ma, (g.ok ? (g.gui_lai ? 'xếp hàng gửi lại' : 'đã gửi bù') : 'lỗi ' + g.loi) + ' · Nhanh.vn trạng thái ' + d.tt);
    if (g.ok) { kq.buBao.push(d.ma); da[d.ma] = now; } else kq.lech.push(d.ma + ' (gửi bù lỗi)');
  });
  if (thu) { kq.ok = true; kq.thu = true; return kq; }
  if (doiTT) ghiNapiTT_(tt, now);
  if (kq.buBao.length || kq.buXl.length) ghiJ('NAPI_DA', da);
  const tom = kq.tong + ' đơn hoả tốc · đã báo nhóm ' + kq.bao + (kq.baoXl || kq.baoGop ? ' (tin ĐÃ XỬ LÝ ' + kq.baoXl + ', tin gộp đầu ngày ' + kq.baoGop + ')' : '')
    + ' · huỷ trước khi báo ' + (kq.huyTruoc + kq.huyMay) + (kq.demGop ? ' · đơn đêm đã xử lý, không tin lẻ ' + kq.demGop : '') + (kq.hongTruoc ? ' · thất bại/hoàn trước khi nhóm biết ' + kq.hongTruoc : '') + (kq.cuXl ? ' · đã xử lý mà nhóm chưa có tin (đơn trước 26/12, không gửi bù) ' + kq.cuXl : '')
    + ' · đang chờ ' + kq.dangCho + ' · mới đặt ' + kq.moi + (kq.choMay ? ' · huỷ đang chờ máy báo ' + kq.choMay : '') + (kq.giaoHong ? ' · huỷ sau khi giao đi (không báo) ' + kq.giaoHong : '')
    + ' · gửi bù ' + kq.buBao.length + ' tin đơn, ' + kq.buXl.length + ' tin đã xử lý, ' + kq.buHuy.length + ' tin huỷ' + (kq.lech.length ? ' · lệch ' + kq.lech.length : '') + (doc.thieu ? ' · Nhanh.vn còn trang chưa đọc' : '');
  nk('doi_soat', 'nơi tổng', tongKet ? 'tổng kết ngày' : 'mỗi giờ', tom);
  if (tongKet || kq.buBao.length || kq.buXl.length || kq.buHuy.length || kq.lech.length) {
    // 1.3.3 mẫu mới (mục 16): "🧮HH:mm đủ N đơn, không sót" / "Nơi tổng"; có gửi bù / lệch thì nói rõ ở tiêu đề
    // (vd "🧮HH:mm 7 đơn, gửi bù 1 tin"), mã đơn gửi bù / cần xem ở dòng nhỏ. Tóm tắt đầy đủ vẫn ở nhật ký (doi_soat).
    const soBu = kq.buBao.length + kq.buXl.length + kq.buHuy.length;
    const tieuDe = '🧮' + gioPhut(now) + ' ' + (soBu || kq.lech.length
      ? kq.tong + ' đơn' + (soBu ? ', gửi bù ' + soBu + ' tin' : '') + (kq.lech.length ? ', ' + kq.lech.length + ' đơn cần xem' : '')
      : 'đủ ' + kq.tong + ' đơn, không sót');
    const nho = [kq.buBao.length ? 'Gửi bù tin đơn: ' + kq.buBao.join(', ') : '', kq.buXl.length ? 'Gửi bù tin đã xử lý: ' + kq.buXl.join(', ') : '',
      kq.buHuy.length ? 'Gửi bù tin huỷ: ' + kq.buHuy.join(', ') : '', kq.lech.length ? 'Cần xem: ' + kq.lech.join('; ') : ''].filter(String).join('\n');
    guiTheHT_('he_thong', soBu || kq.lech.length ? 'orange' : 'green', tieuDe, 'Nơi tổng', boMd_(nho), true);
  }
  kq.ok = true; return kq;
}
function doiSoatTick_(now) {
  const p = phutTrongNgay(now);
  const tk = p >= 21 * 60 + 5 && p < 22 * 60 && P().getProperty('DS_TK_NGAY') !== ngayVN(now);   // 1.1.10: tổng kết không lỡ khi lệch phút
  const lich = tk || (p % 60 === 7 && p >= 8 * 60 && p <= 20 * 60);
  if (!lich) return;
  if (tk) P().setProperty('DS_TK_NGAY', ngayVN(now));
  try { doiSoat(now, tk); } catch (e) { nk('doi_soat_loi', 'nơi tổng', '', String(e && e.message || e)); }
}

// ===== 1.3.9: TỰ GIÃN NHỊP KIỂM THEO HẠN 90 PHÚT/NGÀY =====
// Google tính mỗi lượt trigger = thời gian chạy trong mã + thời gian khởi động (đo 02/01 19:00–19:08: Google ghi trung bình ~6,4 giây,
// mã đo ~5,5 giây/lượt -> ~0,9 giây khởi động). Lượt bỏ sớm (ngoài giờ không chia hết 5, lượt bị giãn) ước 0,3 giây.
// Ước cả ngày = đã dùng (TGN|ngày + giờ đang chạy + khởi động) + phần còn lại (giờ canh: mỗi phút 1 lượt, k càng lớn càng ít lượt đủ; chưa có số đo thì lấy 4,5 giây/lượt = trung bình ban ngày 29/12–02/01;
// sau 21h: 1 lượt đủ/5 phút). Chọn k nhỏ nhất trong [1, 2, 3, 5] để ước ≤ 86 phút. Tính lại 5 phút/lần (Cache NHIP_K).
const NHIP = { MUC_PHUT: 86, HAN_PHUT: 90, MO_MAY_MS: 900, BO_SOM_MS: 300, DEM_MS: 3000, MAC_DINH_MS: 4500, CAC_K: [1, 2, 3, 5] };
function tyLeChay_(k) { if (k <= 1) return 1; let n = 0; for (let p = 0; p < 60; p++) if (p % k === 0 || p % 5 === 0 || p % 60 === 7) n++; return n / 60; }
function uocNgay_(daDung, phut, tb, k) {
  const conNgay = Math.max(0, CFG.GIO_KT - phut), conDem = Math.max(0, 24 * 60 - Math.max(phut, CFG.GIO_KT)), f = tyLeChay_(k);
  return daDung + conNgay * (f * (NHIP.MO_MAY_MS + tb) + (1 - f) * NHIP.BO_SOM_MS) + conDem * ((NHIP.MO_MAY_MS + NHIP.DEM_MS) / 5 + NHIP.BO_SOM_MS * 4 / 5);
}
// Khởi động đã tốn từ 0h tới phút p: lượt đủ (ngoài giờ 5 phút/lần, trong giờ mỗi phút) tốn MO_MAY_MS, lượt bỏ sớm BO_SOM_MS
function khoiDongDaDung_(p) {
  const bd = CFG.GIO_BD, dem = Math.min(p, bd), ngay = Math.max(0, Math.min(p, CFG.GIO_KT) - bd);
  return dem / 5 * NHIP.MO_MAY_MS + dem * 4 / 5 * NHIP.BO_SOM_MS + ngay * NHIP.MO_MAY_MS;
}
function nhipKiem_(now) {
  const c = CacheService.getScriptCache(), nho = c.get('NHIP_K');
  if (nho) return Number(nho) || 1;
  const ng = ngayVN(now), phut = phutTrongNgay(now);
  const tg = docJ('TGN|' + ng, null), cur = JSON.parse(c.get('TG|' + gioVN(now)) || '[0,0,0]');
  if (!tg && phut >= 9 * 60) { lanMot('NHIP|loi', function () { nk('gian_nhip', 'nơi tổng', '', 'không đọc được số phút đã chạy hôm nay -> chạy mỗi phút như cũ'); }); c.put('NHIP_K', '1', 300); return 1; }
  const tb = Math.max(1000, cur[0] >= 10 ? cur[1] / cur[0] : (tg && tg.tb) || NHIP.MAC_DINH_MS);
  const daDung = (tg ? tg.ms : 0) + cur[1] + khoiDongDaDung_(phut);
  let k = NHIP.CAC_K[NHIP.CAC_K.length - 1];
  for (let i = 0; i < NHIP.CAC_K.length; i++) if (uocNgay_(daDung, phut, tb, NHIP.CAC_K[i]) <= NHIP.MUC_PHUT * 60000) { k = NHIP.CAC_K[i]; break; }
  const uoc = uocNgay_(daDung, phut, tb, k);
  c.put('NHIP_K', String(k), 300);
  const p = P(), kCu = Number(p.getProperty('NHIP_K_CU') || 1);
  if (k !== kCu) {
    p.setProperty('NHIP_K_CU', String(k));
    nk('gian_nhip', 'nơi tổng', k > 1 ? '1 trong ' + k + ' phút' : 'mỗi phút', 'đã dùng ~' + Math.round(daDung / 60000) + ' phút, ước cả ngày ~' + Math.round(uoc / 60000) + ' phút, 1 lượt ~' + (tb / 1000).toFixed(1) + ' giây');
  }
  // Giãn hết cỡ vẫn có thể vượt 90 phút -> báo nhóm hệ thống 1 lần/ngày, lời thường
  if (uoc > NHIP.HAN_PHUT * 60000) lanMot('NHIP|bao', function () {
    tinNhom('he_thong', 'orange', '⚠️ Nơi tổng có thể hết giờ chạy miễn phí của Google hôm nay', 'Nơi tổng đã tự kiểm thưa hơn nhưng vẫn có thể hết giờ trước nửa đêm. Nếu hết, phần kiểm và báo thay tạm dừng tới 0h; tin đơn từ máy canh vẫn vào nhóm bình thường.', '[Hệ thống] nơi tổng · ' + gioPhut(now), true);
  });
  return k;
}

// --- Chỗ 4: đo thời gian chạy mỗi phút (Apps Script tài khoản thường: trigger tối đa 90 phút/ngày).
function doThoiGian_(now, ms) {
  const c = CacheService.getScriptCache(), kGio = 'TG|' + gioVN(now);
  const a = JSON.parse(c.get(kGio) || '[0,0,0]'); a[0]++; a[1] += ms; a[2] = Math.max(a[2], ms);
  c.put(kGio, JSON.stringify(a), 21600);
  const truoc = 'TG|' + gioVN(now - 3600000), b = c.get(truoc);
  if (!b) return;
  c.remove(truoc);
  const x = JSON.parse(b), ng = ngayVN(now - 3600000), tg = docJ('TGN|' + ng, { ms: 0, n: 0 });
  tg.ms += x[1]; tg.n += x[0];
  if (x[0] >= 10) tg.tb = Math.round(x[1] / x[0]);   // 1.3.9: giây trung bình 1 lượt của giờ vừa xong (ước phần còn lại trong ngày)
  ghiJ('TGN|' + ng, tg);
  nk('thoi_gian', '', gioVN(now - 3600000) + 'h', x[0] + ' lần · trung bình ' + (x[1] / Math.max(1, x[0]) / 1000).toFixed(1) + ' giây · lâu nhất ' + (x[2] / 1000).toFixed(1) + ' giây · cả ngày tới giờ ' + Math.round(tg.ms / 60000) + ' phút'
    + ' · nhịp ' + (Number(P().getProperty('NHIP_K_CU') || 1) > 1 ? '1 trong ' + P().getProperty('NHIP_K_CU') + ' phút' : 'mỗi phút'));
  // 1.3.9: bỏ tin "quá 70 phút" mỗi ngày (trước báo cả khi vẫn đủ hạn); chỉ báo khi giãn hết cỡ vẫn có thể thiếu (nhipKiem_)
  Object.keys(P().getProperties()).forEach(function (k) { const m = /^TGN\|(\d{4}-\d{2}-\d{2})$/.exec(k); if (m && m[1] < ngayVN(now - 8 * 86400000)) P().deleteProperty(k); });
}

// --- 1.1.9: canh máy bot TDG-duoke (đọc bảng máy TDG-duoke 1.3.12 qua webhook của nó: POST {kind:'songXem'}; link cất ở
// Script Property DUOKE_SONG_URL, không để trong mã). 15 phút/lần, 8:00–22:00. Báo nhóm hệ thống (mỗi loại tối đa 1 lần/giờ,
// hết lỗi báo 1 tin): 35 phút không máy nào vừa báo sống vừa đăng nhập Duoke · máy có từ 50 dòng nhật ký chờ · 2 lần liền không đọc được.
// Bỏ máy tên bắt đầu "THỬ".
function duokeBao_(st, loai, coLoi, now, tieuDe, than, tieuDeHet, thanHet) {
  const x = st[loai];
  if (coLoi) {
    if (x && now - x.cuoi < 60 * 60000 - 20000) return;
    st[loai] = { tu: x ? x.tu : now, cuoi: now };
    nk('duoke_' + loai, 'nơi tổng', 'TDG-duoke', tieuDe + ' · ' + than);
    tinNhom('he_thong', loai === 'khong' ? 'red' : 'orange', tieuDe, than, '[Hệ thống] nơi tổng · ' + gioPhut(now), true);
  } else if (x) {
    delete st[loai];
    nk('duoke_' + loai + '_het', 'nơi tổng', 'TDG-duoke', tieuDeHet);
    tinNhom('he_thong', 'green', tieuDeHet, (thanHet ? thanHet + ' · ' : '') + 'gián đoạn khoảng ' + Math.round((now - x.tu) / 60000) + ' phút', '[Hệ thống] nơi tổng · ' + gioPhut(now), true);
  }
}
function kiemDuoke_(now, ep) {
  const ph = phutTrongNgay(now);
  if (!ep && (ph < 8 * 60 || ph >= 22 * 60 || ph % 15 !== 0)) return null;
  const url = P().getProperty('DUOKE_SONG_URL');
  if (!url) return null;
  const st = docJ('DUOKE_TT', {});
  let j = null, loi = '';
  for (let lan = 0; lan < 2; lan++) {
    loi = ''; j = null;
    try {
      const r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ kind: 'songXem' }), muteHttpExceptions: true, followRedirects: true });
      try { j = JSON.parse(r.getContentText()); } catch (e) { loi = 'HTTP ' + r.getResponseCode() + ' không phải JSON'; }
    } catch (e) { loi = 'mạng: ' + (e && e.message || e); }
    if (!loi && (!j || !j.ok || !j.song)) loi = 'trả về lạ: ' + sach(JSON.stringify(j), 80);
    if (!loi) break;
    Utilities.sleep(1500);
  }
  if (loi) {
    st.soLoi = (st.soLoi || 0) + 1;
    nk('duoke_doc_loi', 'nơi tổng', 'TDG-duoke', loi + ' · lần ' + st.soLoi);
    if (st.soLoi >= 2) duokeBao_(st, 'loi', true, now, '⚠️ Nơi tổng không đọc được bảng máy TDG-duoke (lỗi)', loi + ' · ' + st.soLoi + ' lần liền, không biết máy bot Duoke còn chạy không.');
    ghiJ('DUOKE_TT', st); return { ok: false, loi: loi };
  }
  st.soLoi = 0;
  duokeBao_(st, 'loi', false, now, '', '', '✅ Nơi tổng đọc lại được bảng máy TDG-duoke', '');
  const n = Number(j.now) || now;
  const may = Object.keys(j.song).map(function (k) { const v = j.song[k] || {}; return { id: k, who: String(v.who || k), t: Number(v.t) || 0, dn: !!v.dn, q: Number(v.q) || 0, ver: String(v.ver || '') }; })
    .filter(function (v) { return !/^\s*THỬ/i.test(v.who); });
  const song = may.filter(function (v) { return n - v.t < 35 * 60000; });
  const tot = song.filter(function (v) { return v.dn; });
  const chuaDn = song.filter(function (v) { return !v.dn; });
  const cuoi = may.slice().sort(function (a, b) { return b.t - a.t; }).slice(0, 4).map(function (v) { return v.who + ' ' + (v.t ? gioPhut(v.t) : '?') + (v.dn ? '' : ' (chưa đăng nhập)'); }).join(' · ');
  duokeBao_(st, 'khong', !tot.length, now, '⚠️ TDG-duoke: không máy bot nào đang chạy và đăng nhập Duoke (lỗi?)',
    'Trong 35 phút không máy nào vừa báo sống vừa đăng nhập Duoke.' + (chuaDn.length ? '\nĐang chạy mà CHƯA ĐĂNG NHẬP Duoke: ' + chuaDn.map(function (v) { return v.who; }).join(', ') : '') + '\nBáo sống gần nhất: ' + (cuoi || 'chưa có máy'),
    '✅ TDG-duoke: đã có máy bot chạy lại', 'Máy đang chạy: ' + tot.map(function (v) { return v.who; }).join(', '));
  const nhieu = song.filter(function (v) { return v.q >= 50; });
  duokeBao_(st, 'q', nhieu.length > 0, now, '⚠️ TDG-duoke: nhật ký chưa lên Sheet (lỗi?)',
    nhieu.map(function (v) { return v.who + ': ' + v.q + ' dòng chờ'; }).join(' · ') + '\nBot tự gửi lại 2 phút/lần; nếu không giảm cần xem webhook Sheet.',
    '✅ TDG-duoke: nhật ký đã lên Sheet lại', '');
  ghiJ('DUOKE_TT', st);
  return { ok: true, may: may.length, song: song.length, tot: tot.length, chuaDn: chuaDn.map(function (v) { return v.who; }), qNhieu: nhieu.length };
}
