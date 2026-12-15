#!/usr/bin/env python3
"""
Build script for NeuroToon 3D — 3-Day Science-Backed Neuroscience Review Web App.
Parses all 489 questions across 8 sections from the cached Google Doc markdown,
converts formulas safely to HTML & Unicode, enriches every question with accurate
Vietnamese neuroscience mnemonics & cloze chunks, and compiles a self-contained HTML app.
"""

import argparse
import html
import json
import os
import re
import urllib.request
from pathlib import Path

DOC_ID = "1MSAZvyD7OTt1TfBflcGl0dBXeciBslT2BVNu2uvI7QQ"
DOC_URL = f"https://docs.google.com/document/d/{DOC_ID}/export?format=md"

BASE_DIR = Path("/home/antigravity/neuro-sprint")
DATA_FILE = BASE_DIR / "data" / "source.md"
TEMPLATE_FILE = BASE_DIR / "src" / "template.html"
CSS_FILE = BASE_DIR / "src" / "styles.css"
JS_FILE = BASE_DIR / "src" / "app.js"
OUT_INDEX = BASE_DIR / "index.html"
DEFAULT_ARTIFACT = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "88ab98af-c06d-4e00-9068-190bb65d54a7/neuro_sprint_3days.html"
)

EXPECTED_COUNTS = [83, 77, 67, 71, 29, 62, 47, 53]

SECTIONS_META = [
    {
        "id": 1,
        "day": 1,
        "short": "Tế bào & Điện thế",
        "title": "PHẦN 1: TẾ BÀO THẦN KINH, ĐIỆN THẾ MÀNG VÀ SYNAPSE",
        "color": "#FF5A36",
        "tint": "#FFE5DC",
        "darkTint": "#3A221D",
        "icon": "neuron",
        "boss": "Đại Đế Ion Na⁺/K⁺",
        "bossTag": "Canh gác cổng điện thế -70mV → +30mV",
        "focus": "Cấu tạo neuron, Myelin/Ranvier, Bơm 3Na⁺/2K⁺, Điện thế cân bằng & Synapse",
    },
    {
        "id": 2,
        "day": 1,
        "short": "Mạch & Giải phẫu",
        "title": "PHẦN 2: MẠCH THẦN KINH VÀ GIẢI PHẪU HỆ THẦN KINH",
        "color": "#00B884",
        "tint": "#DCF8EF",
        "darkTint": "#18332B",
        "icon": "brain",
        "boss": "Kiến Trúc Sư Thân Não",
        "bossTag": "Nắm giữ rễ tủy, hành não & vỏ tiểu não",
        "focus": "Hội tụ/Phân kỳ, 31 đôi dây tủy (Sau=Cảm giác, Trước=Vận động), Thân não & Vỏ não",
    },
    {
        "id": 3,
        "day": 2,
        "short": "Cảm giác & Vận động",
        "title": "PHẦN 3: HỆ CẢM GIÁC VÀ VẬN ĐỘNG",
        "color": "#35B5FF",
        "tint": "#DDF3FF",
        "darkTint": "#19303E",
        "icon": "sensory",
        "boss": "Chiến Binh Phản Xạ",
        "bossTag": "Điều phối cung phản xạ & sai số dự đoán",
        "focus": "Thụ thể, Củ não sinh tư (Trên=Thị, Dưới=Thính), Phản xạ tủy & Tháp vận động",
    },
    {
        "id": 4,
        "day": 2,
        "short": "Tự chủ & Nội tiết",
        "title": "PHẦN 4: HỆ THẦN KINH TỰ CHỦ, NỘI TIẾT VÀ ĐIỀU HÒA NỘI MÔI",
        "color": "#FF4D79",
        "tint": "#FFE0E8",
        "darkTint": "#3C1E28",
        "icon": "heart",
        "boss": "Cân Bằng Sư HPA",
        "bossTag": "Cầm trịch Giao cảm, Dây X & Trục HPA",
        "focus": "Giao cảm vs Đối giao cảm (Dây X), Tủy thượng thận, Baroreceptor & Tuyến yên",
    },
    {
        "id": 5,
        "day": 2,
        "short": "Giấc ngủ & Sinh học",
        "title": "PHẦN 5: GIẤC NGỦ VÀ NHỊP SINH HỌC",
        "color": "#7C5CFF",
        "tint": "#EAE4FF",
        "darkTint": "#282240",
        "icon": "sleep",
        "boss": "Thần Mộng Mị REM",
        "bossTag": "Biến đổi sóng chậm N3 đầu đêm sang REM gần sáng",
        "focus": "N1-N2-N3 (sóng chậm đầu đêm) vs REM (đảo mắt, mất trương lực, gần sáng) & Hiệu suất ngủ",
    },
    {
        "id": 6,
        "day": 3,
        "short": "Học tập & Ngôn ngữ",
        "title": "PHẦN 6: HỌC TẬP, TRÍ NHỚ VÀ NGÔN NGỮ",
        "color": "#FF9F1C",
        "tint": "#FFF0D6",
        "darkTint": "#3A2C16",
        "icon": "memory",
        "boss": "Thủ Thư Hải Mã",
        "bossTag": "Phân loại Ngữ nghĩa, Tình tiết & Cú pháp",
        "focus": "Điều kiện hóa, Trí nhớ làm việc, Mã hóa vs Truy hồi, Ngữ nghĩa/Cú pháp/Âm vị",
    },
    {
        "id": 7,
        "day": 3,
        "short": "Chú ý & Luria",
        "title": "PHẦN 7: CHÚ Ý, ĐIỀU HÀNH NHẬN THỨC VÀ MÔ HÌNH LURIA",
        "color": "#0EA5E9",
        "tint": "#E0F2FE",
        "darkTint": "#182D3B",
        "icon": "focus",
        "boss": "Nhạc Trưởng Luria",
        "bossTag": "Điều khiển 3 khối chức năng & ức chế đáp ứng",
        "focus": "Chú ý chọn lọc/duy trì, Ức chế thói quen, Giám sát lỗi & 3 Khối Luria",
    },
    {
        "id": 8,
        "day": 3,
        "short": "Cảm xúc & Phương pháp",
        "title": "PHẦN 8: CẢM XÚC VÀ PHƯƠNG PHÁP NGHIÊN CỨU THẦN KINH – HÀNH VI",
        "color": "#10B981",
        "tint": "#DCFCE7",
        "darkTint": "#173327",
        "icon": "lab",
        "boss": "Thám Tử BOLD",
        "bossTag": "Bắt bài thiết kế chéo, đường nền & phân ly kép",
        "focus": "Valence/Arousal, Tái đánh giá nhận thức, Bắt chéo 2×2, Tương quan ≠ Nhân quả & BOLD",
    },
]

DAYS_PLAN = [
    {
        "day": 1,
        "title": "Ngày 1: Nền Tảng Điện Sinh Học & Bản Đồ Não",
        "subtitle": "Phần 1 + Phần 2 • 160 câu • Xây móng chắc từ Neuron lên Vỏ não",
        "sections": [1, 2],
        "color": "#FF5A36",
        "goalLabel": "Mục tiêu: Thuộc 100% cơ chế ion + giải phẫu tủy/thân/vỏ não",
        "blocks": [
            {"time": "Sáng (45p)", "task": "Xem Sơ đồ Điện thế hoạt động + Lật thẻ Phần 1 (3 chặng × 15 câu)"},
            {"time": "Chiều (45p)", "task": "Ghép cặp Giải phẫu Phần 2 + Chơi Đúng/Bẫy (phân biệt Dây tủy & Thân não)"},
            {"time": "Tối (25p)", "task": "Săn từ khóa 20 câu khó + Dọn sạch Bệnh viện Câu Sai trước khi ngủ (tối ưu củng cố trí nhớ!)"},
        ],
    },
    {
        "day": 2,
        "title": "Ngày 2: Cảm Giác – Vận Động, Tự Chủ & Giấc Ngủ",
        "subtitle": "Phần 3 + Phần 4 + Phần 5 • 167 câu • Nắm trọn vòng điều hòa cơ thể",
        "sections": [3, 4, 5],
        "color": "#35B5FF",
        "goalLabel": "Mục tiêu: Thạo phản xạ, Giao cảm vs Đối giao cảm, Trục HPA & N3/REM",
        "blocks": [
            {"time": "Sáng (45p)", "task": "Ôn lại thẻ SRS Ngày 1 đến hạn (10p) + Đấu Boss Phần 3 (Cảm giác & Vận động)"},
            {"time": "Chiều (45p)", "task": "Chơi Công tắc Tự chủ + Săn từ khóa Phần 4 (Trục HPA, Baroreceptor) & Phần 5 (Giấc ngủ)"},
            {"time": "Tối (30p)", "task": "Thi thử nhanh 30 câu trộn P1→P5 (Interleaving) + Chữa toàn bộ câu sai"},
        ],
    },
    {
        "day": 3,
        "title": "Ngày 3: Nhận Thức, Luria, Cảm Xúc & Tổng Lực Thực Chiến",
        "subtitle": "Phần 6 + Phần 7 + Phần 8 • 162 câu • Chinh phục câu thí nghiệm & Thi thử",
        "sections": [6, 7, 8],
        "color": "#FF9F1C",
        "goalLabel": "Mục tiêu: Bắt gọn bẫy phương pháp nghiên cứu & đạt ≥ 9.0 đề thi thử",
        "blocks": [
            {"time": "Sáng (45p)", "task": "Tháp Luria + Lật thẻ Phần 6 & Phần 7 (Trí nhớ, Ngôn ngữ, Điều hành nhận thức)"},
            {"time": "Chiều (45p)", "task": "5 Thần chú Giải đề Thí nghiệm + Đấu Boss Phần 8 (Tái đánh giá, Phân ly kép, BOLD)"},
            {"time": "Tối (45p)", "task": "Thi thử tổng hợp 60 câu bấm giờ 45p + Quét sạch Bệnh viện Câu Sai lần cuối!"},
        ],
    },
]

SCIENCE_TRICKS = [
    {
        "id": "active-recall",
        "badge": "Karpicke & Roediger (2008)",
        "title": "1. Active Recall (Chủ động gợi nhớ)",
        "color": "#FF5A36",
        "summary": "Đọc lại đáp án tô đậm chỉ tạo 'ảo giác quen thuộc'. Tự ép não rút đáp án ra trước khi lật thẻ giúp tăng độ bền trí nhớ gấp 2–3 lần.",
        "how": "Dùng chế độ 'Lật Thẻ Thần Tốc' và bấm 'Gợi ý từ khóa' thay vì đọc vẹt đáp án.",
    },
    {
        "id": "srs",
        "badge": "Ebbinghaus & Leitner",
        "title": "2. Spaced Repetition (Lặp lại ngắt quãng 4 hộp)",
        "color": "#00B884",
        "summary": "Đường cong quên rơi tự do sau 1 giờ nếu không nhắc lại. Hệ thống Leitner tự đẩy câu hay sai về ngay lập tức và giãn câu đã thuộc.",
        "how": "Đánh giá trung thực 4 nút (Quên sạch → Quá dễ) để app tự lên lịch ôn giữa Ngày 1–2–3.",
    },
    {
        "id": "dual-coding",
        "badge": "Paivio Dual-Coding Theory",
        "title": "3. Dual Coding (Mã hóa kép Hình + Chữ)",
        "color": "#35B5FF",
        "summary": "Não xử lý kênh thị giác và kênh ngôn ngữ song song. Gắn điện thế -70mV hay 3 khối Luria vào hình hoạt hình giúp nhớ đường đôi.",
        "how": "Mở tab 'Sơ đồ tương tác' bấm trực tiếp vào đồ thị sóng xung, công tắc tự chủ, hypnogram.",
    },
    {
        "id": "generation",
        "badge": "Slamecka & Graf (1978)",
        "title": "4. Generation Effect (Tự hoàn tất từ khóa)",
        "color": "#FF9F1C",
        "summary": "Câu dài khó nhớ nhưng chỉ cần nhớ đúng 'mỏ neo từ khóa' là loại sạch 3 đáp án nhiễu.",
        "how": "Chơi chế độ 'Săn Từ Khóa' — điền đúng mấu chốt bị đục lỗ của đáp án.",
    },
    {
        "id": "interleaving",
        "badge": "Bjork Desirable Difficulties",
        "title": "5. Interleaving (Học xen kẽ các chương)",
        "color": "#7C5CFF",
        "summary": "Ôn từng phần riêng lẻ dễ nhầm khi vào đề thi thật trộn 8 phần. Trộn câu giúp não luyện kỹ năng phân biệt bối cảnh.",
        "how": "Cuối mỗi ngày bật chế độ 'Đúng hay Bẫy?' hoặc 'Thi Thử' chọn trộn nhiều phần.",
    },
    {
        "id": "sleep-chunking",
        "badge": "Chunking + Sleep Consolidation",
        "title": "6. Chia nhỏ 15 câu + Ngủ sâu củng cố",
        "color": "#FF4D79",
        "summary": "Trí nhớ làm việc chỉ ôm tối đa ~4–7 cụm một lúc; học chặng 10–15 câu rồi nghỉ 3 phút và ngủ đủ giấc (đừng cắt N3/REM!) giúp hải mã chuyển trí nhớ sang vỏ não.",
        "how": "Bật đồng hồ Pomodoro 15/3 ngay trên thanh menu và ôn lại câu sai trước giờ ngủ.",
    },
]

MNEMONICS_32 = [
    # Part 1
    {"sec": 1, "title": "Bơm Na⁺/K⁺: 3 Ra – 2 Vào", "hook": "“Bà Na đi RA (3 Na⁺), Hai Ka đi VÀO (2 K⁺)”", "detail": "Chữ 'Na' dài hơn 'K' -> 3 Na⁺ đẩy ra ngoài, 2 K⁺ kéo vào trong. Duy trì chênh lệch nồng độ lâu dài (dùng ATP), không trực tiếp tạo đỉnh xung."},
    {"sec": 1, "title": "Vỏ Myelin: TƯ – ÍT | NGẠI – SCHWANN", "hook": "“Trung ương ÍT nhánh – Ngoại biên SCHWANN”", "detail": "Tế bào ít nhánh (Oligodendrocyte) bọc nhiều đoạn ở Hệ TKTW; Schwann bọc ở TK Ngoại biên. Myelin tăng điện trở màng -> giảm rò dòng -> xung nhảy cóc qua eo Ranvier."},
    {"sec": 1, "title": "Pha Điện Thế Hoạt Động", "hook": "“Lên Na⁺ VÀO – Xuống K⁺ RA – Quá đà tại K⁺ chậm đóng”", "detail": "Nghỉ (-70mV) → Ngưỡng (-55mV) → Khử cực (Na⁺ ồ ạt vào) → Tái phân cực (K⁺ thoát ra) → Ưu phân cực (độ dẫn K⁺ còn cao tạm thời). Trơ tuyệt đối: không kích cỡ nào nổ; Trơ tương đối: kích mạnh hơn mới nổ."},
    {"sec": 1, "title": "Tổng hợp & Điện thế cân bằng", "hook": "“Nhiều nhánh = KHÔNG GIAN | Liên tiếp = THỜI GIAN”", "detail": "Tổng hợp không gian: nhiều đầu vào cùng lúc từ các nhánh khác nhau. Tổng hợp thời gian: 1 đầu vào bắn dồn dập sát nhau. Tại E_ion, dòng ròng tức thời = 0; mở kênh ion nào, điện thế màng kéo về E của ion đó."},
    # Part 2
    {"sec": 2, "title": "Quy tắc Rễ Tủy 31 đôi", "hook": "“SAU Cảm giác – TRƯỚC Vận động (SAU-CẢM, TRƯỚC-VẬN)”", "detail": "Lưng (Sau) nhận cảm giác đi VÀO (qua hạch rễ sau); Bụng (Trước) xuất lệnh vận động đi RA cơ. Khoanh da (dermatome) là vùng da do 1 rễ tủy chi phối. Có 31 đôi dây thần kinh tủy."},
    {"sec": 2, "title": "3 Tầng Thân Não", "hook": "“TRUNG Cống-Củ | CẦU Nối | HÀNH Thở-Tim-Ho”", "detail": "Trung não chứa Cống não & Củ não sinh tư. Cầu não nối giữa trung & hành não. Hành não giữ sinh mạng: nhịp thở tự động, huyết áp, phản xạ ho/nuốt."},
    {"sec": 2, "title": "Tiểu não & Não trung gian", "hook": "“Nhộng giữa – Purkinje ra – Đồi thị trạm chuyển – Dưới đồi nội môi”", "detail": "Thùy nhộng nằm giữa hai bán cầu tiểu não; tế bào Purkinje tạo đầu ra chủ yếu từ vỏ tiểu não (dùng GABA ức chế). Não trung gian gồm Đồi thị (trạm chuyển tiếp cảm giác) + Vùng dưới đồi (nội môi/nội tiết)."},
    {"sec": 2, "title": "Rãnh Trung Tâm & 3 Loại Sợi Trắng", "hook": "“Trước VẬN – Sau CẢM | Liên hợp CÙNG – MéP QUA – Chiếu DỌC”", "detail": "Rãnh trung tâm chia Hồi trước trung tâm (Vận động) & Hồi sau trung tâm (Cảm giác). Sợi liên hợp: cùng bán cầu; Sợi mép (thể chai): nối hai bán cầu; Sợi chiếu: lên/xuống vỏ ↔ dưới vỏ."},
    # Part 3
    {"sec": 3, "title": "Củ Não Sinh Tư: TRÊN Mắt – DƯỚI Tai", "hook": "“Mắt ở TRÊN nhìn xa – Tai ở DƯỚI nghe ngóng”", "detail": "Củ não sinh tư TRÊN = định hướng thị giác (mắt/đầu); Củ não sinh tư DƯỚI = đường thính giác. Trên vỏ cảm giác/vận động, vùng bàn tay & môi chiếm diện tích cực lớn vì cần tinh vi."},
    {"sec": 3, "title": "Phản Xạ Tủy & Ức Chế Tương Hỗ", "hook": "“Co Gấp phải Tắt Duỗi nhờ Neuron Trung Gian Ức Chế”", "detail": "Khi cơ gấp co, nhánh sợi cảm giác kích neuron trung gian ức chế làm giảm cơ duỗi cùng bên -> không giằng co nhau. Phản xạ tủy vẫn có thể bị tín hiệu từ não đi xuống điều biến."},
    {"sec": 3, "title": "Phân Biệt Vị Trí Tổn Thương Vận Động", "hook": "“Thụ thể → Sợi cảm giác → Tủy → Đường vận động chung → Cơ”", "detail": "Nếu ghi được xung cảm giác tới tủy & kích trực tiếp dây vận động cơ vẫn co, nhưng phản xạ mất -> đứt mạch nối trong tủy! Nếu cơ yếu cả theo lệnh não lẫn phản xạ tủy -> lỗi ở đường vận động chung cuối cùng."},
    {"sec": 3, "title": "Phản Hồi vs Sai Số Dự Đoán", "hook": "“Phản hồi = Thực tế | Sai số dự đoán = Thực tế − Dự kiến”", "detail": "Tiểu não dùng mô hình dự đoán: so sánh cảm giác thực nhận với dự kiến. Thấy tay lệch mục tiêu chưa đủ kết luận do tiểu não — phải loại trừ lỗi cảm giác, yếu cơ hay hiểu nhầm luật."},
    # Part 4
    {"sec": 4, "title": "Giao Cảm vs Đối Giao Cảm (Dây X)", "hook": "“Giao cảm = CHIẾN/CHẠY (tim nhanh, mồ hôi, đồng tử giãn) | Dây X = NGHỈ/TIÊU (tim chậm)”", "detail": "Hạch tự chủ dùng thụ thể Nicotinic. Tim nhận phần lớn tín hiệu đối giao cảm qua Dây X (Phế vị). Giao cảm không bật đồng đều 'tất cả hoặc không' cho mọi cơ quan cùng lúc; tủy thượng thận có tế bào ưa crôm tiết catecholamine vào máu."},
    {"sec": 4, "title": "Phản Xạ Áp Lực (Baroreceptor)", "hook": "“Huyết áp TĂNG → Hành não TĂNG đối giao cảm + GIẢM giao cảm → Tim CHẬM”", "detail": "Thụ thể áp lực báo về hành não giúp giữ huyết áp ổn định theo cơ chế phản hồi âm. Lưu ý: nhịp thở nhanh cũng điều biến nhịp tim (RSA), nên phải kiểm soát hô hấp khi đo tự chủ!"},
    {"sec": 4, "title": "Tuyến Yên: Trước Cửa – Sau Sợi Trục", "hook": "“Thùy TRƯỚC nhận qua mạch CỬA (ACTH, TSH) | Thùy SAU là SỢI TRỤC dưới đồi (Vasopressin/ADH)”", "detail": "Trục HPA: Dưới đồi (CRH) → Thùy trước tuyến yên (ACTH) → Vỏ thượng thận (Cortisol). Vasopressin (ADH) giữ nước -> nước tiểu giảm thể tích, cô đặc hơn."},
    {"sec": 4, "title": "Điều Hòa Nhiệt & Nội Thân", "hook": "“Lạnh: Co mạch da + Run + Tìm chỗ ấm (Sinh lý + Hành vi)”", "detail": "Vùng dưới đồi tích hợp nhiệt độ để phát cả đáp ứng tự chủ (co mạch, tiết mồ hôi khi nóng) lẫn hành vi. Tín hiệu nội thân đi VÀO báo trạng thái; lệnh tự chủ đi RA điều khiển cơ quan."},
    # Part 5
    {"sec": 5, "title": "Bản Đồ 1 Đêm Ngủ (Hypnogram)", "hook": "“Đầu đêm N3 SÓNG CHẬM – Gần sáng REM DÀI DẦN”", "detail": "NREM (N1→N2→N3): N3 có sóng chậm (delta) nhiều ở 1/3 đầu đêm. REM: mắt đảo nhanh, điện não tần số hỗn hợp (giống thức), mất trương lực cơ vận động, đoạn REM dài hơn về sáng."},
    {"sec": 5, "title": "Công Thức Chỉ Số Giấc Ngủ", "hook": "“Độ trễ = Ngủ − Tắt đèn | Hiệu suất = (Ngủ thực / Nằm giường) × 100%”", "detail": "Ví dụ: tắt đèn 23:00, ngủ 23:18 -> độ trễ 18 phút. Nằm 8 giờ (480p), ngủ 6h24p (384p) -> 384/480 = 80%."},
    {"sec": 5, "title": "Nhịp Sinh Học 24 Giờ (SCN)", "hook": "“Đồng hồ nội tại tự chạy ~24h – Ánh sáng ngoài trời là mốc kéo đồng bộ (Zeitgeber)”", "detail": "Đổi múi giờ/lịch sinh hoạt mới -> đồng hồ sinh học cần nhiều ngày để dịch pha theo ánh sáng. Một đêm REM thấp chưa đủ kết luận thói quen ngủ (biến thiên giữa các đêm)."},
    {"sec": 5, "title": "Mất Ngủ & Tái Phân Bổ Sóng", "hook": "“Ngủ bù ưu tiên N3 trước – Một lần đo chưa phản ánh toàn bộ”", "detail": "Biến thiên sinh học giữa các đêm đòi hỏi đo nhiều đêm hoặc điều kiện nền tương đương để đánh giá kiểu ngủ thường lệ."},
    # Part 6
    {"sec": 6, "title": "2 Kiểu Học Liên Kết", "hook": "“Cổ điển = Kích thích ↔ Kích thích | Hệ quả = Hành vi ↔ Phần thưởng/Phạt”", "detail": "Âm báo đi TRƯỚC sự kiện mới có giá trị dự báo (dự đoán điều sắp tới). So sánh điều kiện hóa cần nhóm chứng không ghép cặp có chủ đích."},
    {"sec": 6, "title": "3 Ngăn Trí Nhớ Cốt Lõi", "hook": "“Làm việc = Đang giữ & xoay trở | Tình tiết = Kỷ niệm có thời/nơi | Ngữ nghĩa = Sự thật chung”", "detail": "Nhớ 'nước đóng băng ở 0°C' = Ngữ nghĩa. Nhớ 'ngày tốt nghiệp ở đâu lúc nào' = Tình tiết. Vừa nhớ cặp số vừa nhìn hình đổi phép ghép = Trí nhớ làm việc."},
    {"sec": 6, "title": "Mã Hóa – Củng Cố – Truy Hồi", "hook": "“MÃ HÓA (nạp vào) ≠ TRUY HỒI (gọi ra) | TỰ GỌI LẠI khó hơn NHẬN RA”", "detail": "Muốn biết giấc ngủ có giúp củng cố không, phải test ngay sau khi học để chắc 2 nhóm xuất phát bằng nhau. Tự viết ý chính (Recall) đo sâu hơn trắc nghiệm nhận diện (Recognition)."},
    {"sec": 6, "title": "3 Tầng Ngôn Ngữ", "hook": "“Âm vị (âm thanh) – Ngữ nghĩa (nghĩa từ) – Cú pháp (trật tự câu)”", "detail": "'Mèo đuổi chó' ≠ 'Chó đuổi mèo': cùng từ nhưng đổi vị trí làm đổi vai chủ thể/đối tượng -> Cú pháp! Đọc hiểu đoạn văn huy động phối hợp nhiều mạng não (chữ + nghĩa + nhớ + chọn đáp án)."},
    # Part 7
    {"sec": 7, "title": "3 Mặt Của Chú Ý", "hook": "“CHỌN LỌC (lọc 1 nguồn) – ĐỊNH HƯỚNG (chỉ vị trí) – DUY TRÌ (bám 20 phút)”", "detail": "Tín hiệu 'sắp có' tăng sẵn sàng (Alerting); tín hiệu 'bên trái' giúp Định hướng không gian. Tiếng động bất ngờ kéo chú ý = cạnh tranh từ dưới lên (bottom-up) thắng mục tiêu."},
    {"sec": 7, "title": "Điều Hành Nhận Thức (Executive)", "hook": "“Ức chế thói quen + Chuyển quy tắc + Giám sát sai sót”", "detail": "Biết luật nhưng lỡ tay bấm theo thói quen ở lượt cần dừng = lỗi ức chế đáp ứng. Tự đối chiếu kết quả đang làm với mục tiêu = Giám sát thực hiện (Monitoring)."},
    {"sec": 7, "title": "Mô Hình 3 Khối Chức Năng Luria", "hook": "“Khối 1: TỈNH TÁO (thân não) | Khối 2: NHẬN & PHÂN TÍCH (sau) | Khối 3: LẬP TRÌNH & KIỂM TRA (trước trán)”", "detail": "Sinh viên tỉnh táo và hiểu bài nhưng không tự lập kế hoạch làm bài nhiều bước -> trục trặc Khối 3! Khối 1 cấp năng lượng/thức tỉnh để Khối 2 & 3 chạy."},
    {"sec": 7, "title": "Bẫy Đọc Đề & Hai Nhiệm Vụ", "hook": "“Giảm điểm B khi ưu tiên A = Phân bổ tài nguyên chú ý”", "detail": "Nếu chậm ở bài đổi quy tắc tăng vọt hơn bài đơn giản -> chi phí chuyển đổi nhận thức (task-switching), chứ không chỉ chậm vận động chung."},
    # Part 8
    {"sec": 8, "title": "Cảm Xúc 2 Chiều & Điều Tiết", "hook": "“VALENCE (Dễ/Khó chịu) × AROUSAL (Êm dịu/Kích hoạt) | TÁI ĐÁNH GIÁ đổi cách nghĩ ≠ CHE GIẤU chỉ nén mặt”", "detail": "Hạch hạnh nhân học liên hệ tín hiệu – mối đe dọa. Tái đánh giá nhận thức diễn ra trước/đổi nghĩa; Điều tiết biểu lộ chỉ nén vẻ ngoài sau khi cảm xúc đã bùng lên."},
    {"sec": 8, "title": "Chuỗi Phân Tích Thần Kinh – Hành Vi", "hook": "“Cấu trúc → Cơ chế → Chức năng → Hành vi”", "detail": "'Tăng hiệu lực dẫn truyền synapse' = Cơ chế. 'Bỏ sót kích thích bên trái' = Biểu hiện hành vi. Tim nhanh có thể xuất hiện ở cả phim vui lẫn phim sợ -> đo cả arousal tự báo cáo!"},
    {"sec": 8, "title": "4 Quy Tắc Vàng Thiết Kế Thí Nghiệm", "hook": "“Đo Nền (Baseline) + Bắt chéo 2×2 + Không gộp biến nhiễu + Đọc Đúng tỷ lệ %”", "detail": "Chạy cầu thang trước khi đo tim -> phải chuẩn hóa nghỉ & vận động. Nhiệt độ phòng nóng lẫn với bài khó -> thiết kế bắt chéo 2×2 (Nhiệt × Độ khó). Tỷ lệ % mất chia cho mức ban đầu."},
    {"sec": 8, "title": "Kết Nối Cấu Trúc vs Chức Năng & BOLD", "hook": "“Cấu trúc = ĐƯỜNG DÂY VẬT LÝ | Chức năng = TƯƠNG QUAN THỐNG KÊ (chưa chỉ chiều!)”", "detail": "Hai vùng đồng biến có thể do cùng nghe 1 nhịp kích thích chung! Giảm BOLD kèm tăng tốc độ sau luyện tập = xử lý hiệu quả hơn. Phân ly kép (A hỏng X giữ Y, B ngược lại) chứng tỏ 2 thành phần xử lý khác nhau."},
]


def convert_math_token(tok: str) -> tuple[str, str]:
    """Convert one $...$ token into (html_str, plain_unicode_str)."""
    inner = tok.strip()
    if inner.startswith("$") and inner.endswith("$"):
        inner = inner[1:-1]
    inner = inner.strip()

    # Exact chemical / Greek / symbol mapping
    exact_map = {
        r"N{a}^{+}/{K}^{+}": ("Na<sup>+</sup>/K<sup>+</sup>", "Na⁺/K⁺"),
        r"N{a}^{+}": ("Na<sup>+</sup>", "Na⁺"),
        r"{K}^{+}": ("K<sup>+</sup>", "K⁺"),
        r"C{a}^{2+}": ("Ca<sup>2+</sup>", "Ca²⁺"),
        r"C{l}^{-}": ("Cl<sup>−</sup>", "Cl⁻"),
        r"C{O}_{2}": ("CO<sub>2</sub>", "CO₂"),
        r"{E}_{K}": ("E<sub>K</sub>", "Eₖ"),
        r"{\alpha }_{1}": ("α<sub>1</sub>", "α₁"),
        r"{\beta }_{1}": ("β<sub>1</sub>", "β₁"),
        r"\rightarrow": ("→", "→"),
        r"{0}^{\circ }C": ("0°C", "0°C"),
        r"30\\%": ("30%", "30%"),
        r"30\%": ("30%", "30%"),
    }
    if inner in exact_map:
        return exact_map[inner]

    # Numeric + unit tokens like -90mV, 0,5giây, 16Hz, 180m/s, 6cm, +10mV
    m = re.match(r"^([+-]?\d+(?:[.,]\d+)?)\s*([a-zA-ZÀ-ỹ/%]+)$", inner)
    if m:
        num, unit = m.group(1), m.group(2)
        num_disp = num.replace("-", "−") if num.startswith("-") else num
        txt = f"{num_disp} {unit}"
        return (txt, txt)

    # Fallback: strip braces cleanly
    cleaned = inner.replace("{", "").replace("}", "")
    return (cleaned, cleaned)


def convert_text(raw: str) -> tuple[str, str]:
    """Convert raw markdown string to (safe_html, clean_plain_unicode)."""
    # Normalize Google Docs markdown escapes BEFORE html escaping
    s = raw.strip()
    s = s.replace(r"\$30\\%\$", "30%")
    s = s.replace(r"\-", "-")
    s = s.replace(r"\.", ".")

    # Collect math segments first using placeholder tokens so html.escape doesn't touch tags we create
    tokens: list[tuple[str, str]] = []

    def repl_math(m: re.Match) -> str:
        idx = len(tokens)
        tokens.append(convert_math_token(m.group(0)))
        return f"@@MATH{idx}@@"

    s_tok = re.sub(r"\$[^$]+\$", repl_math, s)

    # Escape HTML special chars in plain prose
    s_html = html.escape(s_tok, quote=False)
    s_plain = s_tok

    for idx, (h_rep, p_rep) in enumerate(tokens):
        marker = f"@@MATH{idx}@@"
        s_html = s_html.replace(marker, h_rep)
        s_plain = s_plain.replace(marker, p_rep)

    assert "$" not in s_html and "$" not in s_plain, f"Leftover $: {raw}"
    assert "\\" not in s_html and "\\" not in s_plain, f"Leftover \\: {raw}"
    return s_html, s_plain


def classify_archetype(q_plain: str) -> str:
    ql = q_plain.lower()
    if any(k in ql for k in ["tính ", "bao nhiêu", "mv", "ms", "hz", "m/s", "tỷ lệ", "phút", "giây", "30%", "80%", "0°c"]):
        return "calc"
    if any(k in ql for k in ["thí nghiệm", "thiết kế", "mô hình", "phép đo", "nhóm a", "nhóm b", "tổn thương", "giả định", "chứng minh", "kết luận nào", "đo gì"]):
        return "case"
    if any(k in ql for k in ["khác nhau", "khác ", "so với", "điểm chung"]):
        return "compare"
    if any(k in ql for k in ["vì sao", "tại sao", "giải thích"]):
        return "why"
    return "fact"


# Comprehensive accurate neuroscience tip rules (checked in order; combines Q + correct Answer)
TIP_RULES = [
    # Part 1
    (["nơi nào của neuron chứa nhân", "thân tế bào"], "Thân tế bào (Soma) là 'trụ sở trung ương' chứa nhân & bào quan tổng hợp; sợi nhánh nhận tin, sợi trục gửi tin đi."),
    (["diện tích nhận tiếp xúc synapse", "sợi nhánh"], "Sợi nhánh tỏa như tán cây giúp tăng diện tích tiếp xúc với hàng ngàn cúc tận cùng từ neuron khác."),
    (["nhô nhỏ của sợi nhánh", "gai sợi nhánh"], "Gai sợi nhánh (Dendritic spines) là các 'ăng-ten tí hon' mọc trên sợi nhánh để đón tiếp xúc synapse."),
    (["thuận lợi cho tích hợp"], "Nhiều nhánh = nhiều điểm nhận cả tín hiệu hưng phấn lẫn ức chế để cộng gộp chung trước khi quyết định phát xung."),
    (["điện thế hoạt động về phía các cúc tận cùng"], "Sợi trục (Axon) là 'cáp quang một chiều' dẫn điện thế hoạt động từ thân tới cúc tận cùng."),
    (["khởi phát ở phần nào", "đoạn đầu sợi trục"], "Đoạn đầu sợi trục (Axon hillock / Initial segment) có mật độ kênh Na⁺ dày đặc nhất -> ngưỡng thấp nhất -> nơi phát xung!"),
    (["trung ương", "tế bào ít nhánh"], "Mẹo nhớ: 'Trung ương ÍT nhánh (Oligodendrocyte) – Ngoại biên SCHWANN'. Cả hai đều quấn vỏ myelin cách điện."),
    (["ngoại biên", "tế bào schwann"], "Mẹo nhớ: 'Ngoại biên có tế bào SCHWANN' (1 Schwann bọc 1 đoạn myelin ở dây thần kinh ngoại biên)."),
    (["giảm thất thoát dòng", "tăng điện trở màng"], "Vỏ myelin giống lớp nhựa bọc dây đồng: tăng điện trở màng -> dòng điện không bị rò ra ngoài -> đi xa và nhanh hơn."),
    (["tái sinh chủ yếu ở đâu", "eo ranvier"], "Xung nhảy cóc (Saltatory conduction) tái sinh tại Eo Ranvier — khe hở không bọc myelin giàu kênh Na⁺."),
    (["mất myelin khu trú", "đạt ngưỡng chậm hơn"], "Mất vỏ cách điện -> dòng rò nhiều hơn -> đoạn sau nạp điện chậm tới ngưỡng hơn -> tốc độ dẫn truyền sụt giảm."),
    (["tế bào hình sao", "thu nhận một số chất dẫn truyền"], "Tế bào hình sao (Astrocyte) như 'nhân viên dọn vệ sinh & hậu cần': thu dọn chất dẫn truyền dư ở khe synapse và giữ cân bằng ion ngoại bào."),
    (["đơn vị nào thường dùng để ghi điện thế màng", "millivolt"], "Điện thế màng đo bằng Millivolt (mV), thời gian đo bằng Millisecond (ms), tần số đo bằng Hertz (Hz)."),
    (["mốc điện thế tối thiểu", "ngưỡng phát xung"], "Ngưỡng phát xung (Threshold, khoảng -55 mV) là 'giới hạn kích nổ' tối thiểu để mở ồ ạt kênh Na⁺ tạo xung."),
    (["gradient điện hóa"], "Ion mang điện tích nên vừa chịu lực chênh lệch NỒNG ĐỘ (hóa), vừa chịu lực đẩy/hút của ĐIỆN THẾ màng (điện)."),
    (["kênh ion và bơm ion", "kênh cho ion đi theo lực điện hóa"], "Kênh = Cửa trôi thụ động (xuôi dốc điện hóa, không tốn ATP). Bơm = Máy bơm chủ động (dùng ATP kéo ngược dốc để giữ chênh lệch)."),
    (["vận chuyển theo tỷ lệ nào", "3 na⁺ ra và 2 k⁺ vào"], "Thần chú bất hủ: 'Bà Na đi RA (3 Na⁺), Hai Ka đi VÀO (2 K⁺)'. Đẩy 3 dương ra, kéo 2 dương vào -> bơm góp phần giữ bên trong âm hơn."),
    (["vai trò lâu dài", "duy trì chênh lệch nồng độ"], "Bơm Na⁺/K⁺ không tạo từng xung trực tiếp mà duy trì kho dự trữ gradient nồng độ lâu dài để các kênh ion còn chạy được."),
    (["ký hiệu e", "điện thế cân bằng"], "E_ion (VD: E_K) là Điện thế cân bằng của ion đó — mức điện thế mà lực điện và lực hóa cân bằng triệt tiêu nhau."),
    (["nằm ngay tại điện thế cân bằng", "xấp xỉ bằng không"], "Ở đúng E_ion, lực kéo vào = lực đẩy ra -> dòng ion ròng tức thời xấp xỉ bằng 0!"),
    (["mở thêm kênh", "kéo điện thế theo hướng nào", "về gần điện thế cân bằng"], "Quy tắc vàng: Mở kênh của ion X thì điện thế màng luôn bị kéo về phía E_X! (VD: E_K = -90 mV, đang -65 mV mở K⁺ sẽ kéo âm xuống gần -90 mV)."),
    (["tăng k⁺ ngoại bào", "bớt âm"], "Tăng K⁺ bên ngoài làm giảm chênh lệch trong/ngoài -> K⁺ ít muốn thoát ra ngoài hơn -> chỉ cần điện thế ít âm hơn (bớt âm) để cân bằng."),
    (["ưu phân cực"], "Màng càng âm sâu hơn mức nghỉ (VD -65 mV xuống -75 mV) gọi là Ưu phân cực (Hyperpolarization) — khó phát xung hơn."),
    (["pha khử cực nhanh", "na⁺ đi vào"], "Khử cực nhanh (sườn lên): Na⁺ mang điện dương ồ ạt ĐI VÀO tế bào làm bên trong bớt âm rồi đảo cực dương."),
    (["tái phân cực", "k⁺ đi ra"], "Tái phân cực (sườn xuống trở về mức nghỉ): kênh Na⁺ bất hoạt, kênh K⁺ mở để K⁺ mang điện dương ĐI RA ngoài."),
    (["âm hơn mức nghỉ sau một xung", "độ dẫn k⁺ còn cao"], "Sườn xuống trượt lố xuống sâu hơn mức nghỉ (ưu phân cực sau xung) do kênh K⁺ đóng chậm nên độ dẫn K⁺ còn cao tạm thời."),
    (["trơ tương đối", "kích thích mạnh hơn bình thường"], "Trơ TUYỆT ĐỐI = không xung nào nổ được; Trơ TƯƠNG ĐỐI = kích đủ mạnh vẫn nổ được xung thứ hai."),
    (["trơ tuyệt đối"], "Trong giai đoạn trơ tuyệt đối, kênh Na⁺ đang ở trạng thái bất hoạt -> dù kích mạnh đến mấy cũng không mở lại ngay được."),
    (["tất cả hoặc không"], "Xung thần kinh tuân theo luật 'Tất cả hoặc không': hễ vượt ngưỡng là nổ biên độ chuẩn như nhau; kích mạnh hơn chỉ tăng TẦN SỐ xung, không làm xung cao hơn."),
    (["tổng hợp theo không gian"], "Tổng hợp KHÔNG GIAN = cộng các tín hiệu đến đồng thời từ nhiều nhánh/synapse khác nhau."),
    (["tổng hợp theo thời gian"], "Tổng hợp THỜI GIAN = cộng các tín hiệu bắn liên tiếp dồn dập tại cùng một synapse trong thời gian ngắn."),
    (["túi synapse và thụ thể"], "Túi synapse (trước synapse) phóng thích chất dẫn truyền; Thụ thể (sau synapse) nhận gắn kết và đổi thành đáp ứng điện/hóa."),
    (["synapse điện", "ghép điện", "liên kết khe"], "Synapse điện truyền thẳng dòng ion qua kênh ghép (gap junction) cực nhanh hai chiều; Synapse hóa học chậm hơn chút nhưng linh hoạt (khuếch đại, ức chế, dẻo dai)."),
    (["ltp", "tăng hiệu lực synapse"], "LTP (Long-Term Potentiation) = tăng hiệu lực synapse bền vững sau kích thích mạnh; LTD = giảm hiệu lực (suy yếu)."),

    # Part 2
    (["mạng lưới thần kinh", "các phần tử thần kinh phối hợp"], "Hành vi phức tạp không do một 'tế bào đơn lẻ' làm hết mà nhờ nhiều neuron nối mạch phối hợp cùng nhau."),
    (["phân kỳ"], "Phân kỳ (Divergence): 1 neuron tỏa ra chia sẻ tín hiệu tới nhiều neuron đích cùng lúc (khuếch đại/phân phối)."),
    (["hội tụ"], "Hội tụ (Convergence): nhiều đầu vào gom chung lại đổ về một neuron tích hợp duy nhất."),
    (["khoanh da"], "Khoanh da (Dermatome) = vùng da được chi phối cảm giác chủ yếu bởi một rễ tủy sống duy nhất."),
    (["31", "đôi dây thần kinh tủy"], "Nhớ nhanh: Cơ thể người có 31 đôi dây thần kinh tủy sống (8 cổ, 12 ngực, 5 thắt lưng, 5 cùng, 1 cụt)."),
    (["rễ sau", "mặt lưng"], "Quy tắc tủy sống: Rễ SAU (Mặt lưng) = đường CẢM GIÁC đi vào; Rễ TRƯỚC (Mặt bụng) = đường VẬN ĐỘNG đi ra."),
    (["rễ trước", "mặt bụng"], "Rễ TRƯỚC nằm ở mặt bụng tủy sống, mang sợi trục của neuron vận động đi ra tới cơ."),
    (["hạch rễ sau", "hạch gai"], "Thân của neuron cảm giác ngoại vi nằm tập trung trong hạch rễ sau trước khi sợi vào tủy."),
    (["cống não", "trung não"], "Cống não (Cerebral aqueduct) chạy xuyên qua TRUNG NÃO, nối não thất III với não thất IV."),
    (["hành não", "nhịp thở", "phản xạ ho"], "Hành não (Medulla) nằm đáy thân não — trung tâm sinh tồn điều hòa nhịp thở tự động, huyết áp, nuốt, ho."),
    (["cầu não"], "Cầu não (Pons) nằm giữa trung não và hành não, là cầu nối thông tin giữa vỏ não và tiểu não."),
    (["tiểu não", "phía sau", "thùy nhộng"], "Tiểu não nằm PHÍA SAU cầu não và hành não; phần dải hẹp ở giữa hai bán cầu gọi là Thùy nhộng (Vermis)."),
    (["purkinje"], "Tế bào Purkinje là đầu ra duy nhất và chủ yếu từ vỏ tiểu não tới các nhân sâu (phóng thích chất ức chế GABA)."),
    (["gaba"], "GABA là chất dẫn truyền thần kinh ỨC CHẾ chính trong hệ thần kinh trung ương (giúp hãm/lọc bớt hưng phấn quá mức)."),
    (["não trung gian", "đồi thị và vùng dưới đồi"], "Não trung gian (Diencephalon) = Đồi thị (trạm chuyển cảm giác lên vỏ) + Vùng dưới đồi (trung tâm nội môi, nội tiết, đồng hồ sinh học)."),
    (["rãnh trung tâm", "hồi trước trung tâm", "hồi sau trung tâm"], "Rãnh trung tâm là ranh giới vàng: Hồi TRƯỚC trung tâm = Vận động sơ cấp; Hồi SAU trung tâm = Cảm giác thân thể sơ cấp."),
    (["sợi liên hợp"], "Sợi LIÊN HỢP = nối các vùng vỏ não trong CÙNG một bán cầu."),
    (["sợi mép", "thể chai"], "Sợi MÉP (như thể chai) = bắt cầu sang nối HAI bán cầu trái–phải với nhau."),
    (["sợi chiếu"], "Sợi CHIẾU = chạy thẳng đứng lên/xuống nối vỏ não với các vùng dưới vỏ hoặc tủy sống."),

    # Part 3
    (["từ da về hệ thần kinh trung ương"], "Đường cảm giác (Hướng tâm) luôn đi từ thụ thể ngoại vi (da) về hệ thần kinh trung ương."),
    (["củ não sinh tư trên"], "Củ não sinh tư TRÊN (Superior colliculi) ở mái trung não -> xử lý định hướng THỊ GIÁC."),
    (["củ não sinh tư dưới"], "Củ não sinh tư DƯỚI (Inferior colliculi) ở mái trung não -> trạm đường THÍNH GIÁC."),
    (["biểu diễn bàn tay trên vỏ", "tinh vi nhiều động tác"], "Bản đồ Homunculus trên vỏ não tỷ lệ theo độ tinh vi điều khiển (bàn tay, môi, lưỡi cực lớn), không theo kích thước giải phẫu."),
    (["đơn vị nào tiếp nhận", "neuron"], "Neuron là đơn vị cấu trúc và chức năng cơ bản tiếp nhận (sợi nhánh), tích hợp (thân) và truyền xung (sợi trục)."),
    (["nhân bó đơn độc"], "Nhân bó đơn độc (NTS) ở hành não là trạm hội tụ nhận tín hiệu nội tạng (áp lực, hóa học, tạng) để điều phối nhiều phản xạ tự chủ."),
    (["tổn thương a", "ngược lại"], "Phân ly kép (Double Dissociation): A hỏng việc 1 giữ việc 2, B hỏng việc 2 giữ việc 1 -> hai nhiệm vụ phụ thuộc vào các thành phần xử lý khác nhau."),
    (["cơ gấp", "cơ duỗi"], "Ức chế tương hỗ: một nhánh cảm giác kích cơ gấp co, nhánh kia qua neuron trung gian ức chế làm giãn cơ duỗi đối kháng."),
    (["đường vận động chung"], "Nếu cơ yếu cả khi ra lệnh chủ ý lẫn khi kích phản xạ tủy, vấn đề nằm ở 'đường vận động chung cuối cùng' (neuron vận động dưới / cơ) chứ không chỉ ở não."),
    (["sai số dự đoán"], "Sai số dự đoán = Phản hồi thực tế NHẬN ĐƯỢC − Kết quả ĐÃ DỰ KIẾN (tín hiệu phản hồi chỉ đơn thuần báo trạng thái thực tế)."),
    (["tiểu não", "với tay", "chưa đủ để quy nguyên nhân"], "Độ lệch động tác chưa đủ kết luận lỗi tiểu não nếu chưa loại trừ sai lệch cảm giác, sức cơ hoặc hiểu sai nhiệm vụ."),

    # Part 4
    (["tín hiệu nội thân và lệnh tự chủ"], "Vòng phản hồi nội môi: Tín hiệu nội thân (hướng tâm) báo trạng thái bên trong lên não; Lệnh tự chủ (ly tâm) từ não đi ra điều chỉnh cơ quan."),
    (["nicotinic", "hạch tự chủ"], "Ở cả giao cảm lẫn đối giao cảm, khớp nối giữa sợi trước hạch và neuron sau hạch đều dùng ACh gắn thụ thể Nicotinic."),
    (["tế bào ưa crôm", "tủy thượng thận"], "Tủy thượng thận chứa tế bào ưa crôm (Chromaffin) hoạt động như hạch giao cảm đặc biệt, phóng thích Adrenaline/Noradrenaline trực tiếp vào máu."),
    (["đối giao cảm tới tim", "dây x"], "Dây X (Thần kinh phế vị / Lang thang) mang phần lớn sợi đối giao cảm tới tim giúp làm chậm nhịp tim."),
    (["thụ thể áp lực", "baroreceptor", "hành não"], "Huyết áp tăng -> thụ thể áp lực báo hành não -> tăng đối giao cảm (Dây X) & giảm giao cảm -> hạ nhịp tim & giãn mạch."),
    (["thở nhanh", "nhịp tim", "hô hấp điều biến"], "Hô hấp tự nhiên làm nhịp tim dao động (loạn nhịp xoang hô hấp - RSA) -> đổi kiểu thở sẽ làm lệch phép đo nhịp tim!"),
    (["thùy trước", "tuyến yên", "mạch cửa"], "Dưới đồi điều khiển Thùy TRƯỚC tuyến yên qua hệ MẠCH CỬA tĩnh mạch; còn Thùy SAU nối trực tiếp bằng SỢI TRỤC."),
    (["acth", "cortisol", "trục hpa"], "Chuỗi trục HPA: Dưới đồi (CRH) → Thùy trước tuyến yên (ACTH) → Vỏ thượng thận (Cortisol)."),
    (["tsh", "tuyến giáp"], "TSH là hormone từ thùy trước tuyến yên kích thích tuyến giáp."),
    (["vasopressin", "adh", "nước tiểu"], "Vasopressin (ADH - hormone chống bài niệu) tăng giữ nước ở thận -> nước tiểu ít đi (giảm thể tích) và đặc lại (tăng cô đặc)."),
    (["môi trường lạnh", "co mạch da"], "Phản ứng giữ nhiệt khi lạnh: tự chủ co mạch da giảm tỏa nhiệt + run + hành vi mặc ấm/tìm nơi ấm."),

    # Part 5
    (["nrem", "không có chuyển động mắt nhanh"], "NREM = Non-Rapid Eye Movement (Giấc ngủ không chuyển động mắt nhanh), chia làm N1, N2, N3."),
    (["n3", "sóng chậm"], "N3 là giai đoạn ngủ sâu nhất với sóng chậm (Delta) nổi bật, tập trung nhiều ở NỬA ĐẦU ĐÊM."),
    (["rem", "mắt chuyển động nhanh", "trương lực cơ"], "REM: mắt đảo nhanh thành cụm, sóng não hỗn hợp gần giống lúc thức, nhưng trương lực cơ thân thể bị ức chế gần như hoàn toàn (để khỏi cử động theo giấc mơ!)."),
    (["n3 thiên về đầu đêm", "rem có thể dài hơn về sau"], "Quy luật Hypnogram: Đầu đêm ưu tiên ngủ sâu N3 để phục hồi; càng gần sáng các chu kỳ REM càng kéo dài hơn."),
    (["biểu đồ các giai đoạn ngủ", "trục ngang", "thời gian"], "Trên Hypnogram: trục ngang = Thời gian suốt đêm; trục dọc = Các giai đoạn ngủ (Thức, REM, N1, N2, N3)."),
    (["độ trễ vào giấc"], "Độ trễ vào giấc (Sleep latency) = Thời điểm bắt đầu ngủ − Thời điểm tắt đèn lên giường."),
    (["hiệu suất ngủ", "số phút ngủ chia", "80%"], "Hiệu suất giấc ngủ = (Tổng thời gian ngủ thực tế / Tổng thời gian nằm trên giường) × 100%."),
    (["đồng hồ sinh học", "đồng bộ với lịch mới"], "Đổi múi giờ hoặc giờ ngủ đột ngột gây lệch pha (Jet lag); đồng hồ sinh học cần nhiều ngày tiếp xúc ánh sáng đúng lịch để đồng bộ lại."),

    # Part 6
    (["điều kiện hóa cổ điển", "học qua hệ quả"], "Cổ điển (Pavlov): gắn Kích thích – Kích thích (bấm chuông -> thức ăn); Hệ quả (Skinner): gắn Hành động – Hậu quả (làm đúng -> được thưởng)."),
    (["xuất hiện trước sự kiện", "dự báo"], "Tín hiệu muốn có giá trị dự báo (như âm báo) phải xuất hiện TRƯỚC sự kiện sắp tới; đến sau thì không báo trước được gì."),
    (["trí nhớ làm việc"], "Trí nhớ làm việc (Working memory) không chỉ giữ tạm thông tin mà còn THAO TÁC / xử lý trực tiếp trên thông tin đó trong lúc giải quyết vấn đề."),
    (["trí nhớ tình tiết"], "Trí nhớ TÌNH TIẾT (Episodic) gắn với trải nghiệm cá nhân tại một thời gian & địa điểm cụ thể (nhớ kỷ niệm của chính mình)."),
    (["trí nhớ ngữ nghĩa"], "Trí nhớ NGỮ NGHĨA (Semantic) là kho kiến thức sự thật chung, khái niệm (VD: nước đóng băng ở 0°C, Hà Nội là thủ đô) không cần nhớ học lúc nào ở đâu."),
    (["mã hóa và truy hồi"], "Mã hóa = biến trải nghiệm thành dấu vết ký ức; Truy hồi = lôi thông tin đã lưu ra dùng lại khi cần."),
    (["tự gọi lại", "tự viết ý chính"], "Nhận ra trong danh sách (Recognition) dễ hơn Tự gọi lại không gợi ý (Free Recall — tự viết lại sau khi đóng sách)."),
    (["kiểm tra ngay sau học", "mức tương đương trước khi ngủ"], "Muốn quy khác biệt trí nhớ cho giấc ngủ, phải kiểm tra ngay sau lúc học để chứng minh 2 nhóm ban đầu học giỏi ngang nhau."),
    (["mèo đuổi chó", "vị trí các từ"], "Đổi vị trí làm đổi vai chủ thể và đối tượng dù giữ nguyên từ -> đây là vai trò của CÚ PHÁP (Syntax)."),
    (["âm gần giống nhau", "so mẫu âm"], "Phân biệt hai âm giống nhau chỉ đòi hỏi xử lý âm vị (so mẫu âm); giải thích nghĩa đòi hỏi truy cập kho ngữ nghĩa."),

    # Part 7
    (["chú ý chọn lọc"], "Chú ý CHỌN LỌC = ưu tiên lọc một nguồn thông tin quan trọng giữa nhiều nguồn gây nhiễu cùng lúc."),
    (["tín hiệu báo chung", "bên trái", "định hướng"], "Báo chung chỉ tăng 'Mức sẵn sàng' (Alerting); báo vị trí cụ thể cung cấp thêm thông tin không gian cho 'Định hướng' (Orienting)."),
    (["duy trì chú ý theo thời gian"], "Theo dõi chuỗi dài 20–30 phút đánh giá Chú ý DUY TRÌ (Vigilance / Sustained attention), dễ suy giảm ở cuối phiên."),
    (["bỏ sót", "hai bên không gian", "cạnh tranh"], "Một bên riêng lẻ vẫn thấy tốt nhưng hai bên cùng hiện lại bỏ sót một bên -> cạnh tranh phân bổ chú ý giữa hai trường thị giác (Extinction)."),
    (["bấm theo thói quen ở lượt cần dừng", "lượt cần dừng"], "Không kìm lại được thói quen ở lượt Stop/No-go phản ánh suy giảm chức năng ỨC CHẾ ĐÁP ỨNG (Inhibition)."),
    (["giám sát thực hiện"], "Đối chiếu tiến độ đang làm với mục tiêu ban đầu để phát hiện sai lệch gọi là Giám sát thực hiện (Performance monitoring)."),
    (["luria", "khối điều chỉnh mức thức tỉnh", "khối thứ nhất"], "Luria Khối 1 (Thân não/Lưới): giữ mức thức tỉnh & trương lực vỏ não để Khối 2 và Khối 3 hoạt động được."),
    (["luria", "tiếp nhận và phân tích", "khối thứ hai"], "Luria Khối 2 (Thùy chẩm, thái dương, đỉnh): tiếp nhận, giải mã và lưu trữ thông tin cảm giác."),
    (["luria", "lập chương trình", "khối thứ ba"], "Luria Khối 3 (Thùy trán trước): lập kế hoạch, điều chỉnh thực hiện và kiểm tra hành động phức tạp nhiều bước."),

    # Part 8
    (["valence", "tính dễ chịu"], "Mô hình 2 chiều cảm xúc: Valence = Dễ chịu ↔ Khó chịu (tích cực/tiêu cực); Arousal = Mức độ kích hoạt/hưng phấn cao ↔ thấp."),
    (["hạch hạnh nhân", "mối đe dọa"], "Hạch hạnh nhân (Amygdala) là 'còi báo động' trung tâm học liên hệ giữa tín hiệu và mối đe dọa / cảm xúc sợ hãi."),
    (["tái đánh giá nhận thức", "cách diễn giải"], "Tái đánh giá nhận thức (Cognitive reappraisal): đổi cách hiểu/diễn giải ý nghĩa tình huống để giảm nhẹ cảm xúc tiêu cực từ gốc."),
    (["điều tiết biểu lộ cảm xúc", "biểu hiện ra ngoài"], "Điều tiết biểu lộ (Expressive suppression): kìm nén nét mặt/cử chỉ bên ngoài sau khi cảm xúc đã nảy sinh bên trong."),
    (["độ dẫn điện da", "tuyến mồ hôi"], "Độ dẫn điện da (EDA/SCR) tăng chủ yếu do hoạt hóa Giao cảm lên tuyến mồ hôi lòng bàn tay — đo mức kích hoạt (Arousal)."),
    (["cấu trúc", "cơ chế", "chức năng", "hành vi"], "Chuỗi 4 tầng giải thích: Cấu trúc (bộ phận giải phẫu) → Cơ chế (cách vận hành sinh học) → Chức năng (nhiệm vụ xử lý) → Hành vi (biểu hiện quan sát được)."),
    (["giá trị nền", "tư thế và điều kiện nghỉ", "chuẩn hóa"], "Muốn so sánh mức thay đổi sinh lý (tim, mồ hôi), bắt buộc đo Giá trị nền (Baseline) trong cùng điều kiện nghỉ/tư thế chuẩn hóa."),
    (["bắt chéo", "tách hai nguồn ảnh hưởng", "kết hợp có hoặc không"], "Thiết kế Bắt chéo / Giai thừa 2×2 (ghép đủ 4 tổ hợp của 2 biến) giúp tách rạch ròi tác động riêng của từng yếu tố không bị gộp nhiễu."),
    (["kết nối cấu trúc và kết nối chức năng"], "Kết nối CẤU TRÚC = đường dây sợi trục vật lý thật; Kết nối CHỨC NĂNG = hai vùng hoạt động đồng biến thống kê theo thời gian (chưa chắc nối trực tiếp hay ai gây ra ai!)."),
    (["đồng biến", "kích thích chung"], "Hai vùng tăng giảm cùng nhịp chưa chắc truyền tin trực tiếp cho nhau — rất có thể cả hai chỉ đang cùng phản ứng với một kích thích bên ngoài chung!"),
    (["giảm hoạt hóa", "giảm bold", "ít huy động"], "Sau khi tập luyện thành thạo, não xử lý hiệu quả hơn nên đôi khi tín hiệu BOLD giảm nhẹ mà hiệu suất lại tăng!"),
    (["phân ly", "tổn thương a", "tổn thương b", "phụ thuộc khác nhau"], "Phân ly kép (A hỏng việc 1 nhưng giỏi việc 2; B hỏng việc 2 nhưng giỏi việc 1) chứng minh hai nhiệm vụ dựa vào hai thành phần xử lý tách biệt nhau."),
]


def generate_tip(q_plain: str, a_plain: str, all_opts_plain: list[str], sec: int, arch: str) -> str:
    combined = f"{q_plain} || {a_plain}".lower()
    for keywords, tip in TIP_RULES:
        if all(k in combined for k in keywords):
            return tip

    # Smart archetype-based honest memory cues (no hallucinated facts)
    if arch == "calc":
        return "Mẹo tính nhanh: Đọc kỹ đơn vị (mV, ms, Hz, %) và lấy đúng công thức gốc (tỷ lệ chia ban đầu, độ lệch = sau − trước, chu kỳ T = 1/f)."
    if arch == "case":
        return "Mẹo giải ca thí nghiệm: Tìm biến kiểm soát / điều kiện đối chứng giữ mọi yếu tố khác cố định — tránh kết luận nhân quả vội khi còn biến nhiễu!"
    if arch == "compare":
        return "Mẹo phân biệt: Đặt hai khái niệm cạnh nhau, khóa 1 cặp từ trái nghĩa cốt lõi (VD: vào vs ra, thụ động vs chủ động, cấu trúc vs thống kê)."
    if arch == "why":
        return "Mẹo 'Vì sao': Liên kết ngay CƠ CHẾ sinh học trực tiếp (ion, tế bào, mạch nối) thay vì đáp án mô tả chung chung không có cơ chế."
    return f"Chốt từ khóa cốt lõi: \"{a_plain}\" — liên tưởng ngay về chức năng/vị trí đặc trưng trong Phần {sec}."


STOPWORDS_VI = {
    "của", "và", "là", "có", "trong", "cho", "với", "các", "một", "những",
    "để", "từ", "khi", "về", "đến", "tới", "bởi", "này", "đó", "nên",
    "thì", "mà", "hoặc", "hay", "như", "sau", "trước", "giữa", "trên", "dưới",
    "theo", "qua", "bằng", "làm", "gây", "tạo", "chỉ", "cùng", "hơn", "nhiều",
    "ít", "cả", "mọi", "không", "chưa", "đã", "đang", "sẽ", "vẫn", "đều",
    "nếu", "vì", "do", "tại", "ở", "ra", "vào", "lên", "xuống", "lại",
    "bị", "được", "nó", "họ", "chúng", "hai", "ba", "bốn", "câu", "điều",
    "thể", "loại", "mức", "cách", "phần", "sự", "việc", "tính", "người", "đoạn", "vùng",
}

DOMAIN_CLOZE_TERMS = [
    "3 Na⁺ ra và 2 K⁺ vào", "3 Na⁺ ra", "2 K⁺ vào", "Na⁺/K⁺", "Na⁺", "K⁺", "Ca²⁺", "Cl⁻", "CO₂", "Eₖ", "α₁", "β₁",
    "phần tử thần kinh", "tín hiệu nội tạng", "thành phần xử lý", "chất dẫn truyền", "độ dẫn K⁺",
    "Oligodendrocyte", "Schwann", "Ranvier", "Purkinje", "Baroreceptor",
    "Vasopressin", "Cortisol", "ACTH", "TSH", "GABA", "LTP", "LTD",
    "NREM", "REM", "N3", "BOLD", "Luria", "Valence", "valence", "Arousal",
    "Broca", "Wernicke", "Neuron", "synapse", "myelin", "Myelin",
    "khử cực", "tái phân cực", "ưu phân cực", "đảo cực", "trơ tuyệt đối", "trơ tương đối",
    "điện thế cân bằng", "điện thế hoạt động", "điện thế nghỉ", "ngưỡng phát xung",
    "điện trở màng", "chênh lệch nồng độ", "gradient điện hóa",
    "tổng hợp theo không gian", "tổng hợp theo thời gian",
    "đoạn đầu sợi trục", "gai sợi nhánh", "sợi nhánh", "sợi trục", "thân tế bào",
    "tế bào ít nhánh", "tế bào hình sao", "tế bào ưa crôm",
    "khoanh da", "mặt lưng", "mặt bụng", "rễ sau", "rễ trước",
    "trung não", "cầu não", "hành não", "tiểu não", "đồi thị", "vùng dưới đồi",
    "rãnh trung tâm", "sợi liên hợp", "sợi mép", "sợi chiếu", "thùy nhộng",
    "củ não sinh tư trên", "củ não sinh tư dưới",
    "đối giao cảm", "giao cảm", "Dây X", "dây X", "nicotinic",
    "thùy trước", "thùy sau", "hệ mạch cửa", "nhịp tim", "tuyến mồ hôi",
    "độ trễ", "sóng chậm", "đồng hồ sinh học",
    "điều kiện hóa cổ điển", "trí nhớ làm việc", "trí nhớ tình tiết", "trí nhớ ngữ nghĩa",
    "mã hóa", "truy hồi", "cú pháp", "ngữ nghĩa", "âm vị",
    "chú ý chọn lọc", "duy trì chú ý", "giám sát thực hiện", "khối thứ nhất", "khối thứ hai", "khối thứ ba",
    "hạch hạnh nhân", "tái đánh giá nhận thức", "điều tiết biểu lộ",
    "giá trị nền", "bắt chéo", "kết nối cấu trúc", "kết nối chức năng", "đồng biến",
    "cấu trúc", "cơ chế", "chức năng", "hành vi", "phân ly",
]


def extract_cloze_span(ans_plain: str) -> tuple[str, str, str]:
    """Return (pre, target_phrase, post) cleanly splitting ans_plain."""
    s = ans_plain.strip()
    words = s.split()
    # Short answer (<= 3 words): blank the whole phrase!
    if len(words) <= 3:
        return ("", s, "")

    # Try domain high-value phrases first (must match whole token boundary where sensible)
    best_match = None
    for term in sorted(DOMAIN_CLOZE_TERMS, key=len, reverse=True):
        idx = s.lower().find(term.lower())
        if idx != -1:
            # Verify word boundary on left and right if alphanumeric
            left_ok = idx == 0 or not s[idx - 1].isalnum()
            right_idx = idx + len(term)
            right_ok = right_idx == len(s) or not s[right_idx].isalnum()
            if left_ok and right_ok:
                best_match = (idx, right_idx)
                break

    if best_match:
        i0, i1 = best_match
        return (s[:i0], s[i0:i1], s[i1:])

    # Next: find a numeric/unit token inside the answer
    m_num = re.search(r"[+−-]?\d+(?:[.,]\d+)?\s*(?:mV|ms|Hz|m/s|cm|%|°C|phút|giây)?", s)
    if m_num and len(m_num.group(0).strip()) >= 1:
        i0, i1 = m_num.start(), m_num.end()
        return (s[:i0], s[i0:i1], s[i1:])

    # Otherwise select a dense 2-to-3 word non-stopword span near the middle/end
    clean_words = [(m.start(), m.end(), m.group(0)) for m in re.finditer(r"\S+", s)]
    best_score = -1
    best_span = None
    for win in (3, 2, 1):
        for i in range(len(clean_words) - win + 1):
            chunk_words = [w[2].strip(".,;:()\"“”") for w in clean_words[i:i + win]]
            content_cnt = sum(1 for w in chunk_words if w.lower() not in STOPWORDS_VI and len(w) >= 2)
            # Prefer spans not at very word 0 if possible, with high content word density
            pos_bonus = 0.5 if i > 0 else 0.0
            score = content_cnt * 2 + (win == 2) * 0.4 + pos_bonus
            if score > best_score and content_cnt >= 1:
                best_score = score
                best_span = (clean_words[i][0], clean_words[i + win - 1][1])
        if best_score >= 3.5:
            break

    if best_span:
        i0, i1 = best_span
        # Trim trailing punctuation from target
        target = s[i0:i1]
        trail = ""
        while target and target[-1] in ".,;:":
            trail = target[-1] + trail
            target = target[:-1]
        if target:
            return (s[:i0], target, trail + s[i1:])

    # Ultimate fallback: last 2 words
    i0 = clean_words[-2][0] if len(clean_words) >= 2 else 0
    return (s[:i0], s[i0:], "")


def build_cloze_chips(q_item: dict, all_items: list[dict]) -> dict:
    ans_plain = q_item["op"][q_item["a"]]
    pre, target, post = extract_cloze_span(ans_plain)
    target_words = max(1, len(target.split()))

    chips = [target]
    seen_lower = {target.lower()}

    # 1) Try drawing proportional distractors from the question's other 3 options
    for idx, opt in enumerate(q_item["op"]):
        if idx == q_item["a"] or len(chips) >= 4:
            continue
        if len(opt.split()) <= 4:
            cand = opt.strip(".,;:")
        else:
            _, cand, _ = extract_cloze_span(opt)
            cand = cand.strip(".,;:")
        if cand and cand.lower() not in seen_lower and len(cand) <= max(44, len(target) * 2 + 12):
            seen_lower.add(cand.lower())
            chips.append(cand)

    # 2) Fill any remaining slots from same-section answers of similar length
    if len(chips) < 4:
        sec_cands = []
        for other in all_items:
            if other["s"] == q_item["s"] and other["id"] != q_item["id"]:
                o_ans = other["op"][other["a"]].strip(".,;:")
                if len(o_ans.split()) <= 4:
                    sec_cands.append(o_ans)
                else:
                    _, sub, _ = extract_cloze_span(o_ans)
                    sec_cands.append(sub.strip(".,;:"))
        # Sort by closeness in word count to target
        sec_cands.sort(key=lambda c: abs(len(c.split()) - target_words))
        for cand in sec_cands:
            if len(chips) >= 4:
                break
            if cand and cand.lower() not in seen_lower:
                seen_lower.add(cand.lower())
                chips.append(cand)

    # 3) Fallback global pool if still < 4 (edge case)
    if len(chips) < 4:
        for other in all_items:
            if len(chips) >= 4:
                break
            cand = other["op"][other["a"]].strip(".,;:")
            if len(cand.split()) <= 3 and cand.lower() not in seen_lower:
                seen_lower.add(cand.lower())
                chips.append(cand)

    assert len(chips) == 4 and len(set(c.lower() for c in chips)) == 4, f"Bad chips for Q{q_item['id']}: {chips}"
    assert pre + target + post == ans_plain, f"Cloze mismatch Q{q_item['id']}"
    return {"pre": pre, "ans": target, "post": post, "chips": chips}


def parse_source(md_text: str) -> list[dict]:
    questions = []
    cur_sec = 0
    cur_q = None

    for line in md_text.splitlines():
        s = line.strip()
        if s.startswith("## "):
            cur_sec += 1
            continue
        m_q = re.match(r"^\*\*Câu\s+(\d+)\\?\.\*\*\s*(.+)$", s)
        if m_q:
            if cur_q:
                questions.append(cur_q)
            cur_q = {
                "id": int(m_q.group(1)),
                "s": cur_sec,
                "raw_q": m_q.group(2).strip(),
                "raw_opts": [],
                "a": None,
            }
            continue
        m_o = re.match(r"^\*\s+(.+)$", s)
        if m_o and cur_q is not None:
            raw = m_o.group(1).strip()
            is_bold = "**" in raw
            clean = raw.replace("**", "").strip()
            m_l = re.match(r"^([A-D])\\?\.\s*(.*)$", clean)
            if m_l:
                letter = m_l.group(1)
                cur_q["raw_opts"].append(m_l.group(2).strip())
                if is_bold:
                    cur_q["a"] = ord(letter) - 65

    if cur_q:
        questions.append(cur_q)

    assert len(questions) == 489, f"Expected 489 questions, got {len(questions)}"
    counts = [sum(1 for q in questions if q["s"] == i) for i in range(1, 9)]
    assert counts == EXPECTED_COUNTS, f"Section counts mismatch: {counts} vs {EXPECTED_COUNTS}"

    enriched = []
    for q in questions:
        assert len(q["raw_opts"]) == 4, f"Q{q['id']} has {len(q['raw_opts'])} options"
        assert q["a"] in (0, 1, 2, 3), f"Q{q['id']} bad answer index {q['a']}"

        q_html, q_plain = convert_text(q["raw_q"])
        opts_html = []
        opts_plain = []
        for ro in q["raw_opts"]:
            oh, op = convert_text(ro)
            opts_html.append(oh)
            opts_plain.append(op)

        arch = classify_archetype(q_plain)
        tip = generate_tip(q_plain, opts_plain[q["a"]], opts_plain, q["s"], arch)
        assert tip and len(tip) > 12, f"Empty tip Q{q['id']}"

        enriched.append({
            "id": q["id"],
            "s": q["s"],
            "d": SECTIONS_META[q["s"] - 1]["day"],
            "t": arch,
            "q": q_html,
            "qp": q_plain,
            "o": opts_html,
            "op": opts_plain,
            "a": q["a"],
            "tip": tip,
        })

    # Second pass: build Cloze generation data
    for item in enriched:
        item["cz"] = build_cloze_chips(item, enriched)

    return enriched


def ensure_source():
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists() or DATA_FILE.stat().st_size < 10000:
        print(f"Downloading source doc from {DOC_URL}...")
        data = urllib.request.urlopen(DOC_URL).read().decode("utf-8")
        DATA_FILE.write_text(data, encoding="utf-8")
    return DATA_FILE.read_text(encoding="utf-8")


def build_bundle(output_paths: list[Path], verify_only: bool = False):
    md_text = ensure_source()
    questions = parse_source(md_text)

    payload = {
        "title": "NeuroToon 3D — Ôn Thi Khoa Học Thần Kinh Trong 3 Ngày",
        "total": len(questions),
        "sections": SECTIONS_META,
        "days": DAYS_PLAN,
        "scienceTricks": SCIENCE_TRICKS,
        "mnemonics": MNEMONICS_32,
        "questions": questions,
    }

    counts = [sum(1 for q in questions if q["s"] == i) for i in range(1, 9)]
    day_counts = [sum(1 for q in questions if q["d"] == d) for d in (1, 2, 3)]
    print(f"Validated {len(questions)} questions across 8 sections: {counts}")
    print(f"Day distribution (D1/D2/D3): {day_counts}")
    print(f"Cloze items verified: {sum(1 for q in questions if q.get('cz'))}/489")
    print(f"Tips verified: {sum(1 for q in questions if q.get('tip'))}/489")

    if verify_only:
        return

    if not TEMPLATE_FILE.exists() or not CSS_FILE.exists() or not JS_FILE.exists():
        raise FileNotFoundError("Missing template.html, styles.css, or app.js in src/")

    template = TEMPLATE_FILE.read_text(encoding="utf-8")
    css = CSS_FILE.read_text(encoding="utf-8")
    js = JS_FILE.read_text(encoding="utf-8")
    json_str = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    base_compiled = (
        template
        .replace("/*__INLINE_CSS__*/", css)
        .replace("/*__NEURO_DATA_JSON__*/", json_str)
        .replace("/*__INLINE_JS__*/", js)
    )

    pwa_head = (
        '  <link rel="manifest" href="./manifest.webmanifest" />\n'
        '  <meta name="theme-color" content="#FFD147" />\n'
        '  <link rel="apple-touch-icon" href="./icon-192.png" />'
    )
    pwa_sw = (
        "    if ('serviceWorker' in navigator && /^https?:/.test(window.location.protocol)) {\n"
        "      const hadCtrl = Boolean(navigator.serviceWorker.controller);\n"
        "      let swReloaded = false;\n"
        "      navigator.serviceWorker.addEventListener('controllerchange', () => {\n"
        "        if (hadCtrl && !swReloaded) { swReloaded = true; window.location.reload(); }\n"
        "      });\n"
        "      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })\n"
        "        .then((reg) => { reg.update().catch(() => {}); })\n"
        "        .catch(() => {});\n"
        "    }"
    )

    for path in output_paths:
        is_pwa_site = path.resolve() == OUT_INDEX.resolve()
        final_html = (
            base_compiled
            .replace("<!--__PWA_HEAD__-->", pwa_head if is_pwa_site else "")
            .replace("/*__PWA_SW__*/", pwa_sw if is_pwa_site else "")
        )
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(final_html, encoding="utf-8")
        print(f"Wrote {path} ({len(final_html):,} bytes, pwa={is_pwa_site})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify-only", action="store_true", help="Only validate parsing & enrichment")
    parser.add_argument("--with-artifact", action="store_true", help="Also write the User-Facing artifact HTML")
    args = parser.parse_args()

    outputs = [OUT_INDEX]
    if args.with_artifact:
        outputs.append(DEFAULT_ARTIFACT)
    build_bundle(outputs, verify_only=args.verify_only)


if __name__ == "__main__":
    main()
