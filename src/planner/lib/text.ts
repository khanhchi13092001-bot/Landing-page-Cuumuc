import type { Basis, Category, Evidence, ExamStatus, Priority, Status, VaccineState, Who } from '../types';

export const STATUS_LABEL: Record<Status, [vi: string, en: string]> = {
  not_started: ['Chưa bắt đầu', 'Not Started'], in_progress: ['Đang thực hiện', 'In Progress'],
  completed: ['Hoàn thành', 'Completed'], medical_review: ['Cần bác sĩ đánh giá', 'Needs Medical Review'],
};
export const PRIORITY_LABEL: Record<Priority, [string, string]> = {
  essential: ['Essential', 'Khuyến nghị quan trọng'], recommended: ['Recommended', 'Nên cân nhắc'],
  conditional: ['Conditional', 'Chỉ cần trong một số trường hợp'], medical: ['Medical Review', 'Cần bác sĩ đánh giá'],
};
export const BASIS_LABEL: Record<Basis, string> = { official: 'Kiến thức y khoa chính thức', case: 'Tùy trường hợp', confirm: 'Cần bác sĩ xác nhận' };
export const EVIDENCE_LABEL: Record<Evidence, [string, string]> = {
  guideline: ['Mạnh', 'Dựa trên hướng dẫn của Bộ Y tế, CDC, WHO, ACOG, ASRM, NHS hoặc NIH'],
  moderate: ['Trung bình', 'Có hướng dẫn hoặc nghiên cứu ủng hộ nhưng còn giới hạn'],
  limited: ['Hạn chế', 'Nghiên cứu ít, nhỏ hoặc kết quả chưa thống nhất'],
  insufficient: ['Chưa đủ', 'Chưa đủ dữ liệu để kết luận'],
};
export const WHO_LABEL: Record<Who, string> = { wife: 'Vợ', husband: 'Chồng', couple: 'Cả hai' };
export const CATEGORY_LABEL: Record<Category, string> = { exam: 'Khám', lab: 'Xét nghiệm', vaccine: 'Vaccine', supplement: 'Vi chất', nutrition: 'Dinh dưỡng', lifestyle: 'Lối sống', fertility: 'Thụ thai', prep: 'Chuẩn bị' };
export const EXAM_LABEL: Record<ExamStatus, string> = { unbooked: 'Chưa đặt lịch', booked: 'Đã đặt lịch', done: 'Đã thực hiện', awaiting: 'Đang chờ kết quả', resulted: 'Đã có kết quả', review: 'Cần bác sĩ đánh giá' };
export const VAX_LABEL: Record<VaccineState, string> = {
  unknown: 'Chưa rõ', none: 'Chưa tiêm', partial: 'Tiêm chưa đủ', declared_complete: 'Đã tiêm đủ (theo khai báo)',
  had_disease: 'Từng mắc bệnh (theo lời kể)', immune_confirmed: 'Có miễn dịch (y tế xác nhận)', not_indicated: 'Bác sĩ: không cần tiêm',
};
/** Bỏ dấu để tìm kiếm không phân biệt “sắt” và “sat”. */
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
