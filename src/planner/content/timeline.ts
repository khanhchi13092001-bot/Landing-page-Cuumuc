import type { SourceId } from './sources';

export interface MonthPlan {
  month: string; goal: string; why: string; wife: string[]; husband: string[]; couple: string[];
  vaccines: string; supplements: string; labs: string; src: SourceId[];
}

/** Nội dung mẫu. Việc cần làm thực tế lấy từ checklist, mục tiêu tháng người dùng sửa được. */
export const MONTHS: MonthPlan[] = [
  { month: '2027-01', goal: 'Bắt đầu chuẩn bị: khám lần đầu, làm rõ tiền sử tiêm chủng, khởi động thói quen nền.', why: 'Những việc mất nhiều thời gian nhất (vaccine sống, kết quả xét nghiệm) cần bắt đầu sớm nhất.',
    wife: ['Bắt đầu axit folic 400 mcg/ngày', 'Khám tiền thai kỳ', 'Trao đổi Rubella IgG'], husband: ['Tìm sổ tiêm, hỏi tiền sử MMR và thủy đậu', 'Khám tổng quát'], couple: ['Tiêm HPV mũi 1 nếu đủ điều kiện', 'Rà soát thuốc đang dùng'],
    vaccines: 'HPV mũi 1 (cả hai, nếu đủ điều kiện). Rà soát MMR, thủy đậu.', supplements: 'Vợ: axit folic. Sắt: hỏi bác sĩ.', labs: 'Các xét nghiệm cơ bản và Rubella IgG theo chỉ định.', src: ['moh1139', 'cdcFolic', 'cdcHpv'] },
  { month: '2027-02', goal: 'Hoàn thiện xét nghiệm và quyết định về vaccine sống.', why: 'Nếu cần MMR hoặc thủy đậu, quyết định trong quý 1 giúp không phải dời mốc thả bầu.',
    wife: ['Bác sĩ đánh giá chỉ định MMR', 'Đánh giá tiền sử thủy đậu'], husband: ['Bác sĩ đánh giá tiêm bù MMR, thủy đậu', 'Bắt đầu lịch vận động'], couple: ['Nhận và lưu kết quả xét nghiệm', 'Xây dựng thực đơn tuần'],
    vaccines: 'MMR chỉ khi có chỉ định và chưa có miễn dịch. Nếu tiêm: tính thời gian tránh thai.', supplements: 'Duy trì axit folic.', labs: 'Hoàn thiện các mục còn thiếu; xét nghiệm theo nguy cơ nếu được chỉ định.', src: ['cdcRubella', 'cdcVaricella', 'moh1139'] },
  { month: '2027-03', goal: 'HPV mũi 2, đánh giá kết quả khám cùng bác sĩ.', why: 'Mũi 2 cách mũi 1 hai tháng theo lịch 0–2–6.',
    wife: ['Trao đổi kết quả với bác sĩ'], husband: ['Trao đổi kết quả với bác sĩ'], couple: ['HPV mũi 2', 'Khám và tư vấn chung'],
    vaccines: 'HPV mũi 2 (cách mũi 1 tối thiểu 4 tuần).', supplements: 'Duy trì axit folic; các chất khác theo bác sĩ.', labs: 'Xét nghiệm lại khi được yêu cầu.', src: ['cdcHpv', 'acogPre'] },
  { month: '2027-04', goal: 'Hoàn thiện tiêm chủng cần thiết, kiểm tra thời gian chờ sau vaccine sống.', why: 'Còn đủ thời gian chờ tối đa 3 tháng trước tháng 8.',
    wife: ['Kiểm tra ngày hết thời gian tránh thai sau vaccine sống (nếu đã tiêm)'], husband: ['Duy trì không thuốc lá, hạn chế rượu bia'], couple: ['Điều chỉnh dinh dưỡng và vận động'],
    vaccines: 'Mũi vaccine sống còn lại nếu có chỉ định.', supplements: 'Duy trì axit folic.', labs: 'Theo chỉ định.', src: ['cdcPregVax', 'moh1139', 'whoActivity'] },
  { month: '2027-05', goal: 'Duy trì sức khỏe, rà soát việc còn thiếu.', why: 'Giữa chặng là lúc dễ bỏ sót thuốc mới và việc treo.',
    wife: ['Ghi chu kỳ đều đặn'], husband: ['Xem lại thói quen: ngủ, nhiệt, rượu bia'], couple: ['Rà soát thuốc đang dùng lần 2', 'Rà soát checklist còn thiếu'],
    vaccines: 'Không có mũi dự kiến.', supplements: 'Duy trì axit folic.', labs: 'Không có mục thường quy.', src: ['acogPre'] },
  { month: '2027-06', goal: 'Hoàn thiện các mục chuẩn bị, kiểm tra lại tiêm chủng.', why: 'Từ tháng 6 chế độ sinh hoạt ảnh hưởng trực tiếp đến tinh trùng của tháng 8–9.',
    wife: ['Khám răng', 'Kiểm tra lại tình trạng tiêm chủng'], husband: ['Kiểm tra lại tình trạng tiêm chủng'], couple: ['Trao đổi tài chính và kế hoạch thai sản'],
    vaccines: 'Xác nhận lịch HPV mũi 3.', supplements: 'Duy trì axit folic.', labs: 'Không có mục thường quy.', src: ['moh1139', 'acogPre'] },
  { month: '2027-07', goal: 'HPV mũi 3 và buổi khám chốt kế hoạch.', why: 'Mũi 3 cách mũi 1 sáu tháng. CDC không nêu khoảng chờ sau mũi này, nhưng Bộ Y tế khuyên tiêm trước khi có thai 1–3 tháng, nên mốc tháng 8 cần hỏi bác sĩ.',
    wife: ['Buổi khám xác nhận trước khi ngừng tránh thai'], husband: ['Cập nhật tiền sử, thuốc mới'], couple: ['HPV mũi 3', 'Đọc về cửa sổ thụ thai'],
    vaccines: 'HPV mũi 3 (cách mũi 2 tối thiểu 12 tuần, cách mũi 1 tối thiểu 5 tháng).', supplements: 'Duy trì axit folic.', labs: 'Theo bác sĩ.', src: ['moh1139', 'cdcHpv', 'acogPre'] },
  { month: '2027-08', goal: 'Mốc dự kiến có thể bắt đầu thả bầu, nếu bác sĩ xác nhận điều kiện phù hợp.', why: 'Đây là mốc kế hoạch. Có thể sớm hơn, muộn hơn tùy vaccine sống, kết quả khám và mong muốn của hai bạn.',
    wife: ['Tiếp tục axit folic', 'Theo dõi chu kỳ và cửa sổ thụ thai'], husband: ['Duy trì lối sống lành mạnh'], couple: ['Quan hệ mỗi 1–2 ngày trong cửa sổ thụ thai, không áp lực'],
    vaccines: 'Không tiêm vaccine sống cho vợ từ đây. Có thai thì hoãn mũi HPV còn lại.', supplements: 'Axit folic đến hết 12 tuần đầu thai kỳ.', labs: 'Thử thai khi trễ kinh.', src: ['asrmNatural', 'cdcFolic', 'cdcPregVax'] },
];
