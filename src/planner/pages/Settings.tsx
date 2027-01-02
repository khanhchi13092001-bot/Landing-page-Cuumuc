import { update, useStore } from '../lib/store';
import type { AppState } from '../types';
import { DataBackup } from '../components/DataBackup';
import { DraftInput, H2, Note, Page } from '../components/ui';

type Key = keyof AppState['profile'];
export default function Settings() {
  const { profile } = useStore();
  const F = ({ k, label, area }: { k: Key; label: string; area?: boolean }) => <label className="block"><span className="label">{label}</span><DraftInput area={area} value={profile[k]} onSave={(v) => update((s) => { const t = v.trim(); if (t || !k.endsWith('Name')) s.profile[k] = t; })} /></label>;
  return (
    <Page title="Cài đặt và sao lưu" lead="Thông tin tự lưu khi bạn rời khỏi ô nhập.">
      <DataBackup />
      <H2>Thông tin hai vợ chồng</H2>
      <div className="grid gap-4 md:grid-cols-2"><section className="card space-y-4 p-5"><h3 className="font-bold text-lav-800">Vợ</h3>{F({ k: 'wifeName', label: 'Tên hiển thị' })}{F({ k: 'wifeAge', label: 'Tuổi' })}{F({ k: 'wifeHistory', label: 'Tiền sử', area: true })}{F({ k: 'cycleNote', label: 'Chu kỳ kinh nguyệt' })}</section><section className="card space-y-4 p-5"><h3 className="font-bold text-sky-800">Chồng</h3>{F({ k: 'husbandName', label: 'Tên hiển thị' })}{F({ k: 'husbandAge', label: 'Tuổi' })}{F({ k: 'husbandHistory', label: 'Tiền sử', area: true })}{F({ k: 'goal', label: 'Mục tiêu chung', area: true })}</section></div>
      <p className="mt-3 text-sm text-ink-2">Đổi tháng bắt đầu và mốc dự kiến ở <a className="link" href="#/ke-hoach">Kế hoạch 6 tháng</a>, tình trạng vaccine ở <a className="link" href="#/tiem-chung">Tiêm chủng</a>.</p>
      <H2>Giới hạn của ứng dụng</H2>
      <Note kind="warn">Ứng dụng không chẩn đoán, không kê đơn, không chỉ định xét nghiệm hay tiêm vaccine, và không kết luận hai bạn đã sẵn sàng mang thai. Mục ghi “Cần bác sĩ xác nhận” cần được hỏi trước khi làm theo. Cấp cứu: gọi 115.</Note>
    </Page>
  );
}
