import type { KNode, Person, Priority, Row, VaccineId } from '../types';
import { k } from './build';
import type { SourceId } from './sources';

/** Quy tắc lịch tiêm dùng để KIỂM TRA ngày người dùng nhập – không dùng để chỉ định tiêm. */
export interface VaccineInfo {
  id: VaccineId; name: string; en: string; live: boolean; doses: number;
  /** Khoảng cách tối thiểu (ngày) từ mũi trước, theo thứ tự mũi 2, 3… */
  minGap: number[];
  prevents: string; who: string; schedule: string; interval: string; immunity: string;
  inPregnancy: string; wait: string; note: string;
  priority: Record<Person, Priority>;
  src: SourceId[];
}

/** Thời gian tránh thai sau vaccine sống. */
export const LIVE_WAIT = {
  /** CDC: 28 ngày (MMR) / 1 tháng (thủy đậu). */
  minMonths: 1,
  /** Bộ Y tế VN 2026: 1–3 tháng tùy vaccine, theo nhà sản xuất. */
  maxMonths: 3,
};
/** QĐ 1139/2026 (tr. 3): HPV nằm trong nhóm nên tiêm trước khi có thai 1–3 tháng; CDC không nêu khoảng chờ. Chỉ cảnh báo, không chặn. */
export const HPV_MOH_WAIT = { minMonths: 1, maxMonths: 3 };
/** Hai vaccine sống khác ngày phải cách nhau ít nhất 28 ngày (CDC). */
export const LIVE_SPACING_DAYS = 28;
/** HPV: mũi 1→3 tối thiểu 5 tháng (CDC). */
export const HPV_D1_D3_MONTHS = 5;
export const HPV_PLAN_MONTHS = [0, 2, 6];

const LIVE_WAIT_TEXT = 'Tránh mang thai ít nhất 1 tháng sau mũi cuối (CDC). Hướng dẫn 2026 của Bộ Y tế Việt Nam nêu khoảng 1–3 tháng theo từng nhà sản xuất – hỏi cơ sở tiêm con số áp dụng cho đúng loại vaccine bạn tiêm.';

export const VACCINES: VaccineInfo[] = [
  {
    id: 'hpv', name: 'HPV (Gardasil 9)', en: 'Human papillomavirus vaccine', live: false, doses: 3, minGap: [28, 84],
    prevents: '9 type HPV: 16, 18, 31, 33, 45, 52, 58 (gây phần lớn ung thư liên quan HPV) và 6, 11 (gây phần lớn mụn cóc sinh dục).',
    who: 'Khuyến nghị thường quy đến hết 26 tuổi; 27–45 tuổi quyết định cùng bác sĩ (CDC). Tại Việt Nam, Gardasil 9 được tiêm cho nam và nữ 9–45 tuổi; cơ sở tiêm xác nhận chỉ định hiện hành.',
    schedule: '3 mũi nếu bắt đầu từ 15 tuổi trở lên.',
    interval: 'Lịch 0 – 2 – 6 tháng (CDC chấp nhận 0, 1–2, 6 tháng). Tối thiểu: mũi 1→2 là 4 tuần, mũi 2→3 là 12 tuần, mũi 1→3 là 5 tháng. Trễ lịch thì tiêm tiếp, không tiêm lại từ đầu.',
    immunity: 'Không cần xét nghiệm HPV, Pap hay kháng thể trước khi tiêm.',
    inPregnancy: 'Không khuyến nghị tiêm khi đang mang thai. Nếu có thai giữa chừng: hoãn các mũi còn lại đến sau sinh; lỡ tiêm khi chưa biết có thai thì không cần can thiệp, báo cho bác sĩ.',
    wait: 'CDC không nêu khoảng chờ sau mũi cuối vì đây không phải vaccine sống. Tuy nhiên QĐ 1139/2026 của Bộ Y tế liệt kê HPV trong nhóm nên tiêm trước khi có thai 1–3 tháng, theo hướng dẫn của nhà sản xuất. Hỏi cơ sở tiêm và bác sĩ mốc áp dụng cho bạn.',
    note: 'Vaccine phòng nhiễm mới, không điều trị nhiễm HPV đang có; người vợ vẫn cần tầm soát ung thư cổ tử cung.',
    priority: { wife: 'recommended', husband: 'recommended' },
    src: ['moh1139', 'cdcHpv', 'cdcAdult', 'cdcHpvAdult', 'nciHpv', 'cdcPregVax'],
  },
  {
    id: 'mmr', name: 'MMR (Sởi – Quai bị – Rubella)', en: 'Measles, mumps, rubella', live: true, doses: 2, minGap: [28],
    prevents: 'Sởi, quai bị và rubella. Rubella trong thai kỳ, nhất là giai đoạn đầu, có thể gây hội chứng rubella bẩm sinh, sảy thai hoặc thai lưu.',
    who: 'Người lớn chưa có bằng chứng miễn dịch. Bộ Y tế khuyến cáo tiêm cho phụ nữ tuổi sinh sản nếu chưa từng tiêm.',
    schedule: '1 hoặc 2 mũi tùy chỉ định; bác sĩ tiêm chủng quyết định.',
    interval: 'Nếu cần 2 mũi: cách nhau ít nhất 28 ngày. Nếu tiêm vaccine sống khác không cùng ngày: cũng cách ít nhất 28 ngày.',
    immunity: 'Có thể xem giấy tờ tiêm chủng hoặc làm Rubella IgG. Không có giấy tờ thì bác sĩ có thể chỉ định tiêm mà không cần xét nghiệm.',
    inPregnancy: 'KHÔNG – chống chỉ định khi mang thai.',
    wait: LIVE_WAIT_TEXT,
    note: 'Không tiêm khi suy giảm miễn dịch nặng hoặc dị ứng nặng với thành phần vaccine (gelatin, neomycin). Mới truyền máu hoặc dùng globulin miễn dịch: phải báo bác sĩ vì cần giãn lịch. Nếu lỡ có thai trong thời gian chờ: liên hệ bác sĩ; CDC và Bộ Y tế đều nêu đây không phải lý do để chấm dứt thai kỳ.',
    priority: { wife: 'medical', husband: 'medical' },
    src: ['moh1139', 'cdcRubella', 'cdcPregVax', 'cdcAdult', 'cdcSpacing'],
  },
  {
    id: 'varicella', name: 'Thủy đậu', en: 'Varicella', live: true, doses: 2, minGap: [28],
    prevents: 'Thủy đậu. Mắc thủy đậu khi mang thai có thể gây viêm phổi nặng ở mẹ và hội chứng thủy đậu bẩm sinh ở thai.',
    who: 'Người lớn chưa có bằng chứng miễn dịch (chưa đủ 2 mũi, không có xác nhận y tế đã mắc bệnh, không có kháng thể).',
    schedule: '2 mũi ở người lớn chưa có miễn dịch.',
    interval: 'Cách nhau 4–8 tuần (tối thiểu 4 tuần).',
    immunity: 'Theo CDC, tiền sử thủy đậu được tính là bằng chứng miễn dịch khi do nhân viên y tế xác nhận; nếu không chắc có thể làm Varicella IgG. QĐ 1139 của Bộ Y tế chỉ định tiêm cho người chưa từng tiêm hoặc chưa từng mắc; bác sĩ quyết định lời kể của bạn đã đủ tin cậy chưa.',
    inPregnancy: 'KHÔNG – chống chỉ định khi mang thai.',
    wait: LIVE_WAIT_TEXT + ' Với lịch 2 mũi, CDC yêu cầu tránh thai 1 tháng sau MỖI mũi.',
    note: 'Không tiêm khi suy giảm miễn dịch nặng hoặc dị ứng nặng với thành phần vaccine. Báo bác sĩ nếu mới truyền máu, dùng globulin miễn dịch.',
    priority: { wife: 'medical', husband: 'medical' },
    src: ['cdcVaricella', 'cdcAdult', 'cdcPregVax', 'moh1139', 'cdcSpacing'],
  },
  {
    id: 'hepb', name: 'Viêm gan B', en: 'Hepatitis B', live: false, doses: 0, minGap: [],
    prevents: 'Viêm gan B cấp và mạn, xơ gan, ung thư gan; phòng lây từ mẹ sang con.',
    who: 'Người chưa tiêm đủ. Hai vợ chồng khai báo đã tiêm đủ nên không nằm trong lịch tiêm.',
    schedule: 'Đã hoàn thành theo khai báo.',
    interval: 'Không áp dụng.',
    immunity: 'CDC không khuyến nghị xét nghiệm kháng thể hay tiêm nhắc thường quy cho người miễn dịch bình thường đã tiêm đủ. Kiểm tra anti-HBs khi bác sĩ thấy cần (ví dụ nhân viên y tế, lọc máu, bạn tình nhiễm HBV).',
    inPregnancy: 'Không phải vaccine sống; có thể tiêm trong thai kỳ khi có chỉ định.',
    wait: 'CDC không nêu khoảng chờ. QĐ 1139/2026 của Bộ Y tế khuyên phụ nữ tiêm trước khi có thai 1–3 tháng theo nhà sản xuất, với người cần tiêm.',
    note: 'Đã tiêm đủ không thay thế xét nghiệm HBsAg: khi mang thai vẫn cần sàng lọc HBsAg trong mỗi thai kỳ.',
    priority: { wife: 'conditional', husband: 'conditional' },
    src: ['cdcHepB', 'cdcHepBTest', 'cdcPregVax', 'cdcPregScreen'],
  },
  {
    id: 'flu', name: 'Cúm mùa', en: 'Influenza (bất hoạt)', live: false, doses: 1, minGap: [],
    prevents: 'Cúm mùa và biến chứng nặng, vốn dễ gặp hơn ở người mang thai.',
    who: 'Người lớn, đặc biệt người mang thai hoặc dự định mang thai trong mùa cúm.',
    schedule: '1 mũi mỗi năm/mùa.',
    interval: 'Nhắc lại hằng năm.',
    immunity: 'Không cần xét nghiệm.',
    inPregnancy: 'CÓ – vaccine cúm bất hoạt tiêm được ở mọi tam cá nguyệt. Không dùng dạng xịt mũi sống khi mang thai.',
    wait: 'CDC không nêu khoảng chờ với dạng tiêm bất hoạt. QĐ 1139/2026 của Bộ Y tế khuyên phụ nữ tiêm trước khi có thai 1–3 tháng theo nhà sản xuất, nhưng cũng nêu cúm bất hoạt tiêm được ở mọi thời điểm trong thai kỳ.',
    note: 'Bộ Y tế nêu có thể tiêm bất kỳ thời điểm nào trong năm. Hoãn khi đang sốt hoặc nhiễm trùng cấp.',
    priority: { wife: 'recommended', husband: 'recommended' },
    src: ['moh1139', 'acogResp', 'cdcPregVax'],
  },
  {
    id: 'covid', name: 'COVID-19', en: 'COVID-19', live: false, doses: 1, minGap: [],
    prevents: 'COVID-19 nặng. Mắc bệnh khi mang thai làm tăng nguy cơ diễn biến nặng và sinh non.',
    who: 'Các tổ chức chưa thống nhất: ACOG khuyến nghị tiêm khi mang thai hoặc dự định mang thai; CDC hiện dùng quyết định chung giữa người dân và bác sĩ.',
    schedule: 'Theo sản phẩm và khuyến cáo tại thời điểm tiêm.',
    interval: 'Theo sản phẩm.',
    immunity: 'Không cần xét nghiệm.',
    inPregnancy: 'ACOG: có thể tiêm ở mọi tam cá nguyệt.',
    wait: 'Không có khoảng chờ với vaccine không sống.',
    note: 'Cần hỏi cơ sở tiêm về vaccine đang có và khuyến cáo hiện hành của Bộ Y tế. Cần bác sĩ xác nhận.',
    priority: { wife: 'conditional', husband: 'conditional' },
    src: ['acogResp', 'acogImm', 'cdcPregVax'],
  },
];

export const vaccine = (id: VaccineId) => VACCINES.find((v) => v.id === id)!;

const rows = (v: VaccineInfo): Row[] => [
  ['Loại vaccine', v.live ? 'Vaccine SỐNG giảm độc lực' : 'Không phải vaccine sống'],
  ['Phòng bệnh gì?', v.prevents], ['Đối tượng', v.who], ['Số mũi', v.schedule], ['Khoảng cách', v.interval],
  ['Có cần kiểm tra miễn dịch?', v.immunity], ['Tiêm khi mang thai?', v.inPregnancy],
  ['Tránh mang thai sau tiêm', v.wait],
];

const personal: Record<Person, Partial<Record<VaccineId, string>>> = {
  wife: {
    hpv: 'Khai báo: chưa tiêm. Dự kiến Gardasil 9 vào tháng 01, 03 và 07/2027, cần cơ sở tiêm xác nhận.',
    mmr: 'Khai báo: chưa tiêm. Việc đầu tiên là đánh giá miễn dịch rubella; chỉ tiêm khi bác sĩ chỉ định.',
    varicella: 'Khai báo: đã từng mắc. Đây là thông tin tiền sử, chưa phải kết luận đã miễn dịch; cũng không tự động xếp vào nhóm cần tiêm.',
    hepb: 'Khai báo: đã tiêm đủ.',
    flu: 'Chưa có thông tin – hãy bổ sung ở trang Tiêm chủng.', covid: 'Chưa có thông tin – hãy bổ sung ở trang Tiêm chủng.',
  },
  husband: {
    hpv: 'Khai báo: chưa tiêm. Nam giới cũng được bảo vệ khỏi mụn cóc sinh dục và các ung thư hậu môn, dương vật, hầu họng liên quan HPV.',
    mmr: 'Chưa rõ tình trạng. Tìm sổ tiêm, hỏi bố mẹ; nếu không có bằng chứng miễn dịch, bác sĩ đánh giá tiêm bù.',
    varicella: 'Chưa rõ tình trạng. Hỏi tiền sử mắc bệnh và sổ tiêm; xét nghiệm miễn dịch khi cần.',
    hepb: 'Khai báo: đã tiêm đủ.',
    flu: 'Chưa có thông tin – hãy bổ sung ở trang Tiêm chủng.', covid: 'Chưa có thông tin – hãy bổ sung ở trang Tiêm chủng.',
  },
};

export function vaccineNode(v: VaccineInfo, person: Person, parent: string): KNode {
  return k(`${parent}.${v.id}`, v.name, person, v.priority[person], {
    en: v.en, vaccine: { id: v.id, person }, alert: v.live || undefined, src: v.src,
    explain: [personal[person][v.id]!, v.note, ...(v.live && person === 'husband' ? ['Khoảng tránh thai sau vaccine sống áp dụng cho người mang thai (người vợ). CDC không xem việc người nhà tiếp xúc gần được tiêm MMR là chống chỉ định khi trong nhà có người mang thai.'] : [])],
    why: v.prevents, when: v.interval, avoid: v.live ? 'Không tiêm khi đang mang thai, nghi ngờ có thai, hoặc suy giảm miễn dịch nặng.' : 'Hoãn khi đang sốt hoặc bệnh cấp tính; không tiêm nếu từng phản vệ với thành phần vaccine.',
    risks: 'Thường gặp: đau chỗ tiêm, mệt, sốt nhẹ' + (v.live ? ', có thể phát ban nhẹ vài tuần sau tiêm.' : '.') + ' Phản vệ hiếm gặp – ở lại theo dõi tại cơ sở tiêm theo hướng dẫn.',
    table: rows(v),
    steps: ['Chuẩn bị sổ tiêm và tiền sử dị ứng', 'Xác nhận chỉ định với bác sĩ tiêm chủng', 'Ghi ngày tiêm thực tế vào trang Tiêm chủng'],
  });
}
