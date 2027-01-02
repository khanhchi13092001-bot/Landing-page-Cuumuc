import type { KNode, Who } from '../types';
import { k } from './build';
import type { SourceId } from './sources';
import { MONTHS } from './timeline';

const c = (id: string, title: string, who: Who, pr: KNode['priority'], explain: string | string[], why: string, when: string, steps: string[], src: SourceId[], extra: Partial<KNode> = {}) =>
  k(id, title, who, pr, { explain, why, when, steps, src, ...extra } as Parameters<typeof k>[4]);

export const fertility: KNode = k('b7', 'Theo dõi thụ thai', 'wife', 'recommended', {
  en: 'Fertility Tracking', src: ['asrmNatural', 'acogFab'],
  explain: ['Ứng dụng chỉ ước tính ngày rụng trứng từ dữ liệu bạn nhập; không có cách nào ở nhà xác định chính xác tuyệt đối.', 'Không dùng các ước tính này làm biện pháp tránh thai, nhất là trong thời gian chờ sau vaccine sống.'],
}, [
  k('b7.cycle', 'Chu kỳ kinh nguyệt', 'wife', 'recommended', { explain: 'Nhập dữ liệu ở trang Chu kỳ. Bốn thông tin sau là đủ.', src: ['acogAub'] }, [
    c('b7.cycle.start', 'Ngày bắt đầu kỳ kinh', 'wife', 'recommended', 'Ngày đầu có máu kinh đỏ rõ, không tính ngày chỉ ra vài giọt hồng trước đó.', 'Là mốc tính tuổi thai khi có thai.', 'Ngày đầu mỗi kỳ.', ['Nhập vào trang Chu kỳ'], ['acogAub']),
    c('b7.cycle.end', 'Ngày kết thúc', 'wife', 'recommended', 'Ngày cuối còn ra máu. Kinh trên 8 ngày hoặc phải thay băng mỗi giờ cần đi khám.', 'Giúp nhận ra rong kinh – nguyên nhân hay gặp của thiếu sắt.', 'Khi sạch kinh.', ['Nhập vào trang Chu kỳ'], ['acogAub']),
    c('b7.cycle.length', 'Độ dài chu kỳ', 'wife', 'recommended', 'Ứng dụng tự tính từ hai ngày bắt đầu liên tiếp và lấy trung bình tối đa 6 chu kỳ gần nhất.', 'Cơ sở của ước tính rụng trứng.', 'Sau từ 2 kỳ kinh trở lên.', ['Xem khoảng ngắn nhất – dài nhất'], ['acogFab', 'asrmEval']),
    c('b7.cycle.symptom', 'Triệu chứng bất thường', 'wife', 'medical', 'Đau dữ dội, ra máu giữa kỳ, máu cục lớn, chóng mặt, mất kinh. Ghi lại để bác sĩ đánh giá; ứng dụng không chẩn đoán.', 'Ghi chép cụ thể giúp buổi khám hiệu quả hơn.', 'Khi xuất hiện.', ['Ghi ngày, mức độ, thuốc đã dùng'], ['acogAub']),
  ]),
  k('b7.ov', 'Theo dõi rụng trứng', 'wife', 'recommended', { explain: 'Bốn phương pháp, xếp từ đơn giản đến cần công sức hơn. Không cần dùng tất cả.', src: ['acogFab', 'asrmNatural'] }, [
    c('b7.ov.calendar', 'Tính theo lịch', 'wife', 'recommended', ['Pha hoàng thể thường kéo dài khoảng 14 ngày (dao động 12–16), nên ngày rụng trứng ước tính = ngày kinh kế tiếp dự kiến trừ 14.', 'Sai số lớn khi chu kỳ dao động nhiều.'], 'Cho điểm khởi đầu để biết khi nào thử LH.', 'Khi có dữ liệu từ 2–3 chu kỳ.', ['Xem khoảng ước tính, không chỉ một ngày'], ['acogFab', 'nhsPlan'], { evidence: 'moderate' }),
    c('b7.ov.lh', 'Que thử LH', 'wife', 'recommended', 'Phát hiện đỉnh LH trong nước tiểu; dương tính gợi ý rụng trứng trong 24–48 giờ tới. Có thể sai ở người có hội chứng buồng trứng đa nang hoặc đang dùng thuốc kích thích rụng trứng.', 'Là tín hiệu báo trước, hữu ích để chọn ngày.', 'Bắt đầu vài ngày trước ngày ước tính.', ['Thử cùng giờ mỗi ngày', 'Đọc đúng thời gian ghi trên hộp'], ['acogFab', 'asrmNatural']),
    c('b7.ov.mucus', 'Dịch nhầy cổ tử cung', 'wife', 'recommended', 'Khô → dính → kem → trong, trơn, kéo sợi. Giai đoạn trơn và trong là dễ thụ thai nhất.', 'Miễn phí và phản ánh thay đổi estrogen theo thời gian thực.', 'Quan sát hằng ngày ngoài kỳ kinh.', ['Ghi vào nhật ký quan sát'], ['acogFab', 'asrmNatural']),
    c('b7.ov.bbt', 'Nhiệt độ cơ thể cơ bản', 'wife', 'conditional', 'Đo ngay khi thức dậy, trước khi rời giường. Nhiệt độ tăng nhẹ và giữ cao cho thấy rụng trứng ĐÃ xảy ra.', 'Chỉ xác nhận về sau, không báo trước; dễ nhiễu do thiếu ngủ, sốt, rượu.', 'Dùng khi muốn hiểu quy luật qua vài tháng.', ['Dùng nhiệt kế 2 số lẻ', 'Ngừng nếu thấy áp lực'], ['acogFab'], { evidence: 'moderate' }),
  ]),
  k('b7.window', 'Cửa sổ thụ thai', 'couple', 'recommended', { explain: 'Khoảng 5 ngày trước rụng trứng và chính ngày rụng trứng.', src: ['asrmNatural'] }, [
    c('b7.window.six', 'Khoảng 6 ngày', 'couple', 'recommended', 'Tinh trùng có thể sống nhiều ngày trong đường sinh dục nữ, trứng chỉ khoảng 24 giờ. Xác suất cao nhất khi quan hệ trong 2 ngày trước rụng trứng.', 'Có nhiều cơ hội trong mỗi chu kỳ, không phải một ngày duy nhất.', 'Khi được xác nhận có thể ngừng tránh thai.', ['Xem khoảng ngày ở trang Chu kỳ'], ['asrmNatural', 'acogFab']),
    c('b7.window.freq', 'Tần suất phù hợp', 'couple', 'recommended', 'Mỗi 1–2 ngày trong cửa sổ thụ thai. Quan hệ 2–3 lần/tuần suốt chu kỳ cho kết quả gần tương đương. Không cần “để dành” tinh trùng.', 'Kiêng quá lâu không tăng cơ hội.', 'Trong cửa sổ thụ thai.', ['Chọn nhịp hai người thấy thoải mái'], ['asrmNatural', 'nhsPlan']),
    c('b7.window.pressure', 'Không áp lực một ngày', 'couple', 'recommended', 'Bỏ lỡ ngày “đẹp” không làm mất cơ hội của cả chu kỳ. Tư thế và nằm yên sau quan hệ chưa được chứng minh là giúp tăng khả năng thụ thai.', 'Áp lực làm giảm ham muốn và hài lòng ở cả hai.', 'Mọi lúc.', ['Nói với nhau khi thấy mệt mỏi vì canh ngày'], ['asrmNatural']),
  ]),
  c('b7.when', 'Khi nào nên khám hiếm muộn?', 'couple', 'medical', ['Vợ dưới 35 tuổi: sau 12 tháng quan hệ đều đặn không tránh thai mà chưa có thai. Từ 35 tuổi: sau 6 tháng. Trên 40 tuổi: sớm hơn nữa.', 'Khám sớm, không chờ, nếu: chu kỳ dưới 25 hoặc trên 35 ngày, mất kinh, ra máu giữa kỳ, nghi bệnh tử cung – ống dẫn trứng, lạc nội mạc, sảy thai liên tiếp, chồng có yếu tố nguy cơ, khó khăn khi quan hệ.'], 'Phần lớn cặp đôi có thai tự nhiên trong năm đầu, nên khám quá sớm ít lợi ích; nhưng có yếu tố nguy cơ thì không nên chờ.', 'Tính từ tháng thực sự ngừng tránh thai.', ['Khám cả hai vợ chồng cùng lúc', 'Mang nhật ký chu kỳ'], ['asrmEval', 'whoInfertility', 'asrmMale1']),
]);

const plural = (title: string, items: string[]) => `${title}: ${items.join('; ')}.`;

export const timelineBranch: KNode = k('b8', 'Lộ trình 2027', 'couple', 'recommended', {
  en: 'Six-Month Timeline', src: ['moh1139', 'cdcAdult'],
  explain: ['Kế hoạch dự kiến từ tháng 01 đến tháng 08/2027, không phải chỉ định y tế. Mọi mốc đều sửa được ở trang Kế hoạch 6 tháng.', 'Tháng thả bầu chỉ là dự kiến cho đến khi bác sĩ xác nhận; nó không phụ thuộc vào phần trăm checklist.'],
}, MONTHS.map((m) => k(`b8.${m.month}`, `Tháng ${m.month.slice(5)}/2027`, 'couple', m.month === '2027-08' ? 'medical' : 'recommended', {
  explain: [m.goal, plural('Vợ', m.wife), plural('Chồng', m.husband), plural('Chung', m.couple)],
  why: m.why, when: `Tháng ${m.month.slice(5)}/2027 (dự kiến, có thể điều chỉnh).`, steps: [...m.wife, ...m.husband, ...m.couple],
  table: [['Vaccine', m.vaccines], ['Vi chất', m.supplements], ['Xét nghiệm', m.labs]], src: m.src,
})));

export const pregnancy: KNode = k('b9', 'Chuẩn bị & 3 tháng đầu', 'couple', 'essential', {
  en: 'Pregnancy Preparation & First Trimester', src: ['moh1139', 'whoAnc', 'cdcWarning'],
  explain: 'Ba chặng: trước khi thả bầu, khi thử thai dương tính, và ba tháng đầu.',
}, [
  k('b9.before', 'Trước khi thả bầu', 'couple', 'medical', { en: 'Before trying', explain: 'Danh sách này để bạn trao đổi với bác sĩ. Hoàn thành hết trong ứng dụng không có nghĩa là đủ điều kiện mang thai.', src: ['acogPre', 'moh1139'] }, [
    c('b9.before.vax', 'Hoàn thành vaccine cần thiết', 'wife', 'medical', 'Trọng tâm là vaccine sống (MMR, thủy đậu) nếu bác sĩ xác định cần. HPV chưa xong không phải chống chỉ định mang thai.', 'Không tiêm được vaccine sống khi đã có thai.', 'Trước tháng dự kiến thả bầu.', ['Xác nhận với cơ sở tiêm'], ['cdcPregVax', 'moh1139']),
    c('b9.before.wait', 'Đủ thời gian tránh thai sau vaccine sống', 'wife', 'medical', 'Tối thiểu 1 tháng theo CDC, 1–3 tháng theo Bộ Y tế tùy nhà sản xuất, tính từ mũi vaccine sống cuối của người vợ.', 'Giảm nguy cơ lý thuyết cho thai.', 'Tự động tính ở trang Tiêm chủng khi bạn nhập ngày tiêm.', ['Kiểm tra ngày ước tính', 'Nhờ bác sĩ xác nhận'], ['cdcPregVax', 'cdcVaricella', 'moh1139']),
    c('b9.before.folic', 'Duy trì axit folic', 'wife', 'essential', 'Đã dùng 400 mcg/ngày ít nhất 1 tháng (CDC), tốt hơn là từ 3 tháng (Bộ Y tế) trước khi có thai.', 'Ống thần kinh đóng trong khoảng 4 tuần đầu sau thụ thai.', 'Hằng ngày.', ['Xem chuỗi ngày ở trang Vi chất'], ['cdcFolic', 'moh1139']),
    c('b9.before.meds', 'Kiểm tra thuốc đang dùng', 'couple', 'medical', 'Rà soát lần cuối mọi thuốc, kể cả thuốc mới thêm trong vài tháng qua.', 'Danh sách thuốc thay đổi theo thời gian.', 'Tháng ngay trước khi thả bầu.', ['Mang danh sách đến bác sĩ'], ['acogPre']),
    c('b9.before.health', 'Đánh giá sức khỏe chung', 'couple', 'medical', 'Xem lại kết quả khám, huyết áp, cân nặng, sức khỏe tinh thần; các mục “cần bác sĩ đánh giá” đã được giải đáp chưa.', 'Khép lại các việc còn treo.', 'Tháng 07/2027.', ['Đặt một buổi khám chốt kế hoạch'], ['acogPre', 'moh1139']),
    c('b9.before.window', 'Hiểu về cửa sổ thụ thai', 'couple', 'recommended', 'Đọc nhánh Theo dõi thụ thai và thống nhất cách làm thoải mái cho hai người.', 'Giảm áp lực, tăng cơ hội.', 'Trước khi ngừng tránh thai.', ['Đọc cùng nhau'], ['asrmNatural']),
  ]),
  k('b9.positive', 'Khi thử thai dương tính', 'couple', 'essential', { en: 'Positive test', explain: 'Bật chế độ “Đã có thai” ở trang Chu kỳ để hiển thị danh sách việc cần làm và cảnh báo vaccine.', alert: true, src: ['cdcPregVax', 'acogPre'] }, [
    c('b9.positive.vax', 'Ngừng các vaccine còn lại', 'wife', 'medical', 'Hoãn HPV đến sau sinh; không tiêm MMR, thủy đậu. Vaccine cúm bất hoạt và các vaccine dành cho thai kỳ vẫn theo bác sĩ.', 'An toàn cho thai.', 'Ngay lập tức.', ['Gọi cơ sở tiêm hủy lịch'], ['cdcPregVax', 'cdcHpv']),
    c('b9.positive.call', 'Liên hệ bác sĩ', 'wife', 'essential', 'Thông báo ngày kinh cuối, thuốc đang dùng, vaccine vừa tiêm, bệnh nền.', 'Bác sĩ hẹn thời điểm khám phù hợp và dặn dò dấu hiệu nguy hiểm.', 'Trong vài ngày đầu.', ['Gọi điện hoặc đặt lịch'], ['acogPre']),
    c('b9.positive.meds', 'Không tự ngừng thuốc kê đơn', 'wife', 'medical', 'Với thuốc động kinh, tuyến giáp, trầm cảm, huyết áp, hen: ngừng đột ngột có thể nguy hiểm cho cả mẹ và thai. Gọi bác sĩ trong ngày để được hướng dẫn.', 'Nhiều thuốc cần tiếp tục hoặc chỉnh liều chứ không ngừng.', 'Ngay khi biết có thai.', ['Gọi bác sĩ kê đơn'], ['acogPre', 'acogThyroid']),
    c('b9.positive.folic', 'Tiếp tục axit folic', 'wife', 'essential', 'Ít nhất đến hết 12 tuần; nhiều bác sĩ chuyển sang viên tổng hợp dành cho thai kỳ. Bộ Y tế: sắt 30–60 mg và axit folic 400–1.000 mcg mỗi ngày suốt thai kỳ đến hết 6 tuần sau sinh.', 'Bảo vệ hệ thần kinh của thai và phòng thiếu máu.', 'Hằng ngày.', ['Hỏi bác sĩ loại viên phù hợp'], ['moh1139', 'cdcFolic', 'whoIron', 'nhsPlan']),
    c('b9.positive.book', 'Đặt lịch khám thai', 'wife', 'essential', 'Hướng dẫn 2026 của Bộ Y tế nêu lần khám đầu sau trễ kinh 2–3 tuần; WHO: tiếp xúc đầu tiên trong 12 tuần đầu.', 'Xác nhận thai trong tử cung, tính tuổi thai, sàng lọc sớm.', 'Khoảng tuần thai 6–7.', ['Chọn cơ sở khám thai', 'Hỏi về đăng ký sổ khám thai'], ['moh1139', 'whoAnc']),
    c('b9.positive.lmp', 'Ghi ngày đầu kỳ kinh cuối', 'wife', 'essential', 'Tuổi thai tính từ ngày này, không phải từ ngày thụ thai. Siêu âm sớm giúp hiệu chỉnh khi chu kỳ không đều.', 'Mọi mốc sàng lọc dựa trên tuổi thai.', 'Ngay khi thử thai dương tính.', ['Nhập ở trang Chu kỳ'], ['moh1139']),
  ]),
  k('b9.tri', '3 tháng đầu thai kỳ', 'couple', 'essential', { en: 'First trimester', explain: 'Giai đoạn hình thành cơ quan của thai. Lịch cụ thể do cơ sở khám thai quyết định.', src: ['moh1139', 'moh2818'] }, [
    c('b9.tri.visits', 'Lịch khám thai', 'wife', 'essential', ['Bộ Y tế 2026: lần đầu sau trễ kinh 2–3 tuần, lần hai ở 11 tuần – 13 tuần 6 ngày; khuyến cáo 6–8 lần khám trong cả thai kỳ (tối thiểu 4).', 'WHO khuyến nghị 8 lần tiếp xúc: trước 12 tuần, rồi tuần 20, 26, 30, 34, 36, 38, 40.'], 'Phát hiện sớm biến chứng.', 'Suốt thai kỳ.', ['Ghi lịch hẹn kế tiếp sau mỗi lần khám'], ['moh1139', 'whoAnc']),
    c('b9.tri.labs', 'Xét nghiệm cần thực hiện', 'wife', 'essential', 'Công thức máu (trong 3 tháng đầu, QĐ 2818 dùng để sàng lọc thalassemia), nhóm máu, HIV, HBsAg, giang mai, viêm gan C theo cơ sở, nước tiểu, đường huyết nếu có nguy cơ, Rubella nếu chưa biết tình trạng.', 'Nhiều tình trạng điều trị được nếu phát hiện sớm.', 'Lần khám đầu.', ['Mang kết quả trước thai kỳ để tránh làm trùng'], ['moh2818', 'cdcPregScreen', 'moh1139']),
    c('b9.tri.us', 'Siêu âm theo lịch', 'wife', 'essential', 'Lần đầu xác nhận vị trí thai, tim thai, tuổi thai. Lần 11 tuần – 13 tuần 6 ngày: đo khoảng sáng sau gáy và khảo sát hình thái sớm.', 'Mốc 11–13 tuần 6 ngày không làm bù được sau đó.', 'Theo hẹn.', ['Đặt lịch trước cho mốc 11–13 tuần 6 ngày'], ['moh2818', 'moh1139']),
    c('b9.tri.screen', 'Sàng lọc trước sinh', 'couple', 'recommended', ['Tam cá nguyệt 1: siêu âm kết hợp xét nghiệm sinh hóa máu mẹ ở 11 tuần – 13 tuần 6 ngày; hoặc NIPT từ khoảng tuần 10 sau khi siêu âm.', 'Thalassemia: càng sớm càng tốt, trước 21 tuần; chồng làm xét nghiệm khi vợ có nguy cơ. Đây là sàng lọc, không phải chẩn đoán: nguy cơ cao cần tư vấn và chẩn đoán xác định.'], 'Cho gia đình thông tin để chuẩn bị và lựa chọn.', 'Tuần 10–14.', ['Hỏi ưu, nhược điểm từng phương pháp', 'Hỏi bước tiếp theo nếu kết quả nguy cơ cao'], ['moh2818']),
    c('b9.tri.nutrition', 'Dinh dưỡng', 'wife', 'recommended', 'Chưa cần “ăn cho hai người” trong 3 tháng đầu. Chia nhỏ bữa nếu buồn nôn; ăn chín uống sôi; tránh rượu, cá nhiều thủy ngân, gan và vitamin A liều cao.', 'Đủ chất quan trọng hơn nhiều năng lượng.', 'Hằng ngày.', ['Uống đủ nước', 'Hỏi bác sĩ khi nôn nhiều'], ['odsPreg', 'fdaFish', 'nhsPlan']),
    c('b9.tri.danger', 'Dấu hiệu nguy hiểm – khám ngay', 'couple', 'medical', ['Ra máu âm đạo, đau bụng dữ dội, ra nước âm đạo.', 'Sốt từ 38°C; đau đầu dữ dội hoặc kéo dài; nhìn mờ; khó thở, đau ngực, tim đập nhanh; ngất.', 'Nôn không ăn uống được; sưng nhiều ở mặt, tay; sưng đau một bên chân; ý nghĩ tự làm hại bản thân.'], 'Có thể là thai ngoài tử cung, sảy thai, nhiễm trùng hoặc biến chứng khác cần xử trí khẩn.', 'Bất cứ lúc nào – không chờ lịch hẹn.', ['Gọi cấp cứu 115 hoặc đến bệnh viện gần nhất', 'Nói rõ: “Tôi đang mang thai”'], ['cdcWarning', 'moh1139'], { risks: 'Đau bụng một bên kèm ra máu hoặc choáng váng trong những tuần đầu: nghĩ đến thai ngoài tử cung, cần cấp cứu.' }),
  ]),
]);
