import type { Category, Status, Task, Who } from '../types';

type Extra = Partial<Pick<Task, 'nodeId' | 'dose' | 'conditional' | 'exam'>>;
const t = (id: string, title: string, desc: string, who: Who, category: Category, due: string, extra: Extra = {}, status: Status = 'not_started'): Task => ({
  id, title, desc, who, category, status, due, doneDate: '', note: '', files: [],
  ...(category === 'exam' || category === 'lab' ? { exam: 'unbooked' as const } : {}), ...extra,
});

/** Checklist khởi tạo. Ngày là dự kiến, người dùng sửa được. Không có mũi MMR/thủy đậu nào được xếp sẵn. */
export const DEFAULT_TASKS: Task[] = [
  // ---- Người vợ
  t('w-folic', 'Bắt đầu axit folic 400 mcg/ngày', 'Đọc nhãn và hỏi bác sĩ trước nếu có yếu tố nguy cơ cao. Duy trì đến hết 12 tuần đầu thai kỳ.', 'wife', 'supplement', '2027-01-04', { nodeId: 'b1.nutri.folic' }),
  t('w-checkup', 'Khám tiền thai kỳ', 'Mang sổ tiêm, kết quả cũ, danh sách thuốc. Hỏi rõ khi nào có thể ngừng tránh thai.', 'wife', 'exam', '2027-01-16', { nodeId: 'b1.check.pre' }),
  t('w-gyn', 'Khám sản phụ khoa và hỏi lịch tầm soát cổ tử cung', 'Có thể làm cùng buổi khám tiền thai kỳ.', 'wife', 'exam', '2027-01-16', { nodeId: 'b1.check.gyn' }),
  t('w-history', 'Lập hồ sơ tiền sử bệnh bản thân và gia đình', 'Bệnh từng mắc, phẫu thuật, dị ứng, bệnh di truyền hai bên.', 'wife', 'prep', '2027-01-10', { nodeId: 'b1.check.history' }),
  t('w-meds', 'Rà soát thuốc, mỹ phẩm, thực phẩm chức năng', 'Chú ý retinoid, isotretinoin, vitamin A. Không tự ngừng thuốc kê đơn.', 'wife', 'prep', '2027-01-10', { nodeId: 'b1.check.meds' }),
  t('w-rubella', 'Rubella IgG (trao đổi chỉ định)', 'Đánh giá miễn dịch rubella vì chưa tiêm MMR.', 'wife', 'lab', '2027-01-20', { nodeId: 'b1.labs.rubella' }),
  t('w-mmr', 'Bác sĩ đánh giá: có cần tiêm MMR không?', 'Nếu có chỉ định, thêm mũi tiêm ở trang Tiêm chủng để tính thời gian tránh thai.', 'wife', 'prep', '2027-02-10', { nodeId: 'b3.mmr.wife' }, 'medical_review'),
  t('w-varicella', 'Bác sĩ đánh giá: tiền sử thủy đậu đã đủ tin cậy chưa?', 'Từng mắc theo lời kể; có thể cần Varicella IgG.', 'wife', 'prep', '2027-02-10', { nodeId: 'b3.var.wife' }, 'medical_review'),
  t('w-iron', 'Hỏi bác sĩ về bổ sung sắt', 'Dựa trên công thức máu, ferritin nếu cần. Bộ Y tế khuyến nghị sắt và axit folic từ 3 tháng trước khi có thai.', 'wife', 'supplement', '2027-02-01', { nodeId: 'b1.nutri.iron' }, 'medical_review'),
  t('w-vita', 'Kiểm tra mọi sản phẩm có vitamin A dạng retinol', 'Tìm chữ retinol, retinyl palmitate, retinyl acetate.', 'wife', 'supplement', '2027-01-15', { nodeId: 'b1.nutri.vita' }),
  t('w-cycle', 'Ghi 3 chu kỳ kinh nguyệt liên tiếp', 'Nhập ở trang Chu kỳ.', 'wife', 'fertility', '2027-04-15', { nodeId: 'b1.repro.length' }),
  t('w-dental', 'Khám răng', 'Xử trí răng miệng trước khi có thai.', 'wife', 'exam', '2027-06-12', { nodeId: 'b1.repro.notes' }),
  t('w-livewait', 'Xác nhận đã hết thời gian tránh thai sau vaccine sống', 'Chỉ áp dụng nếu đã tiêm MMR hoặc thủy đậu. Cần bác sĩ xác nhận ngày.', 'wife', 'prep', '2027-04-20', { nodeId: 'b9.before.wait', conditional: true }, 'medical_review'),
  t('w-final', 'Buổi khám chốt kế hoạch trước khi ngừng tránh thai', 'Xem lại mọi mục “cần bác sĩ đánh giá”.', 'wife', 'exam', '2027-07-24', { nodeId: 'b9.before.health' }),
  // ---- Người chồng
  t('h-records', 'Tìm sổ tiêm chủng, hỏi tiền sử MMR và thủy đậu', 'Hỏi bố mẹ: đã mắc sởi, quai bị, rubella, thủy đậu chưa, có sưng tinh hoàn không.', 'husband', 'prep', '2027-01-12', { nodeId: 'b3.mmr.husband' }),
  t('h-checkup', 'Khám sức khỏe tổng quát', 'Huyết áp, BMI, tiền sử nam khoa, thuốc đang dùng.', 'husband', 'exam', '2027-01-23', { nodeId: 'b2.check.general' }),
  t('h-meds', 'Rà soát thuốc, testosterone, sản phẩm tăng cơ', 'Chụp nhãn tất cả sản phẩm đang dùng.', 'husband', 'prep', '2027-01-12', { nodeId: 'b2.check.meds' }),
  t('h-mmr', 'Bác sĩ đánh giá: có cần tiêm bù MMR không?', 'Chưa rõ tình trạng. Cần sổ tiêm hoặc bằng chứng miễn dịch.', 'husband', 'prep', '2027-02-10', { nodeId: 'b2.vax.mmr' }, 'medical_review'),
  t('h-varicella', 'Bác sĩ đánh giá: miễn dịch thủy đậu', 'Chưa rõ tình trạng. Xét nghiệm miễn dịch khi cần.', 'husband', 'prep', '2027-02-10', { nodeId: 'b3.var.husband' }, 'medical_review'),
  t('h-smoke', 'Không thuốc lá, không vape', 'Nếu không hút: đánh dấu hoàn thành và giữ nhà không khói thuốc.', 'husband', 'lifestyle', '2027-01-15', { nodeId: 'b2.harm.smoke' }),
  t('h-alcohol', 'Giảm rượu bia, tránh uống say', 'Ghi ngày không rượu bia ở trang Lối sống.', 'husband', 'lifestyle', '2027-01-31', { nodeId: 'b2.harm.alcohol' }),
  t('h-heat', 'Giảm nhiệt vùng tinh hoàn', 'Hạn chế xông hơi, bồn nước nóng, laptop trên đùi, ngồi lâu.', 'husband', 'lifestyle', '2027-02-15', { nodeId: 'b2.harm.heat' }),
  t('h-vaxcheck', 'Kiểm tra lại tình trạng tiêm chủng', 'Đối chiếu giấy tờ với dữ liệu trong ứng dụng.', 'husband', 'prep', '2027-06-20', { nodeId: 'b2.vax' }),
  // ---- HPV: lịch dự kiến 0–2–6 tháng
  ...(['wife', 'husband'] as const).flatMap((p) => (['2027-01-15', '2027-03-15', '2027-07-15'] as const).map((d, i) =>
    t(`${p[0]}-hpv-${i + 1}`, `HPV (Gardasil 9) – mũi ${i + 1}`, 'Lịch dự kiến, cần cơ sở tiêm chủng xác nhận trước khi tiêm.', p, 'vaccine', d, { nodeId: `${p === 'wife' ? 'b1' : 'b2'}.vax.hpv`, dose: { vaccine: 'hpv', n: i + 1 } }))),
  // ---- Chung
  t('c-basiclab', 'Xét nghiệm cơ bản cho hai vợ chồng', 'Công thức máu, nhóm máu, HIV, HBsAg, anti-HCV, giang mai – bác sĩ chọn mục phù hợp.', 'couple', 'lab', '2027-01-23', { nodeId: 'b4.basic' }),
  t('c-risklab', 'Hỏi bác sĩ về xét nghiệm theo nguy cơ', 'Chỉ làm khi có yếu tố nguy cơ hoặc chỉ định.', 'couple', 'lab', '2027-02-15', { nodeId: 'b4.risk', conditional: true }),
  t('c-hepb', 'Tìm giấy tờ chứng minh đã tiêm đủ viêm gan B', 'Không cần tiêm lại nếu đã đủ mũi.', 'couple', 'prep', '2027-01-31', { nodeId: 'b3.hepb' }),
  t('c-menu', 'Lên thực đơn tuần đầu tiên và đi chợ', 'Dùng trang Dinh dưỡng, đổi món theo khẩu vị.', 'couple', 'nutrition', '2027-02-06', { nodeId: 'b5.planner' }),
  t('c-move', 'Đạt 150 phút vận động mỗi tuần', 'Bắt đầu từ mức hiện tại và tăng dần.', 'couple', 'lifestyle', '2027-02-28', { nodeId: 'b6.move.dose' }),
  t('c-sleep', 'Ngủ từ 7 giờ mỗi đêm', 'Cố định giờ ngủ và giờ dậy.', 'couple', 'lifestyle', '2027-02-28', { nodeId: 'b6.sleep.duration' }),
  t('c-consult', 'Tư vấn chung: kết quả, di truyền, mốc thả bầu', 'Mang đầy đủ kết quả xét nghiệm của hai người.', 'couple', 'exam', '2027-03-20', { nodeId: 'b4.couple' }),
  t('c-flu', 'Hỏi cơ sở tiêm về vaccine cúm mùa', 'Có thể tiêm bất kỳ thời điểm nào trong năm.', 'couple', 'prep', '2027-03-15', { nodeId: 'b3.other.flu' }),
  t('c-meds2', 'Rà soát thuốc đang dùng lần 2', 'Gồm cả thuốc mới thêm vài tháng gần đây.', 'couple', 'prep', '2027-05-15', { nodeId: 'b9.before.meds' }),
  t('c-finance', 'Thống nhất tài chính, nơi sinh, phân công hỗ trợ', 'Lập quỹ dự phòng thai sản.', 'couple', 'lifestyle', '2027-06-26', { nodeId: 'b6.mind.relation' }),
  t('c-window', 'Cùng đọc về cửa sổ thụ thai', 'Thống nhất cách làm thoải mái cho hai người.', 'couple', 'fertility', '2027-07-31', { nodeId: 'b9.before.window' }),
  t('c-ttc', 'Trao đổi với bác sĩ: có thể bắt đầu thả bầu chưa?', 'Mốc dự kiến. Chỉ bác sĩ mới xác nhận được điều kiện phù hợp.', 'couple', 'fertility', '2027-08-01', { nodeId: 'b9.before' }, 'medical_review'),
];
