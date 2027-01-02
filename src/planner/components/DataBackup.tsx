import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { fmt, today } from '../lib/dates';
import { download } from '../lib/download';
import { exportBackup, parseBackup, resetAll, restoreBackup, useStore } from '../lib/store';
import { Confirm, Note, notify } from './ui';

export function DataBackup() {
  const s = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<ReturnType<typeof parseBackup> | null>(null);
  const [err, setErr] = useState('');
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); try { download(await exportBackup(), `preconception-planner-${today()}.json`); notify('Đã xuất bản sao lưu'); return true; } catch { setErr('Không tạo được bản sao lưu. Thử lại hoặc gỡ bớt tệp đính kèm lớn.'); return false; } finally { setBusy(false); } };
  const read = async (f?: File) => { if (!f) return; setErr(''); try { setIncoming(parseBackup(await f.text())); } catch (e) { setErr(e instanceof Error ? e.message : 'Không đọc được tệp.'); } if (file.current) file.current.value = ''; };
  return (
    <section className="card p-5" id="sao-luu">
      <h2 className="text-lg font-bold text-teal-950">Sao lưu dữ liệu</h2>
      <p className="mt-1 max-w-2xl leading-relaxed text-ink-2">Mọi thứ nằm trong trình duyệt này và không gửi đi đâu. Xóa dữ liệu duyệt web hoặc đổi máy là mất, nên hãy xuất bản sao lưu mỗi tháng. Tệp chứa thông tin sức khỏe, kể cả giấy tờ đính kèm: cất ở nơi riêng tư.</p>
      <p className="mt-3 text-sm">Lần xuất gần nhất: <b>{s.lastBackup ? fmt(s.lastBackup) : 'chưa có'}</b></p>
      <div className="mt-4 flex flex-wrap gap-2"><button className="btn btn-main" disabled={busy} onClick={() => void save()}><Download size={16} />Xuất JSON</button><button className="btn btn-soft" onClick={() => file.current?.click()}><Upload size={16} />Nhập JSON</button><input ref={file} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Chọn tệp sao lưu" onChange={(e) => void read(e.target.files?.[0])} /><button className="btn btn-danger sm:ml-auto" onClick={() => setReset(true)}><Trash2 size={16} />Xóa dữ liệu, bắt đầu lại</button></div>
      {err && <div className="mt-3"><Note kind="error">{err}</Note></div>}
      {incoming && <Confirm title="Thay dữ liệu hiện tại?" action="Thay bằng bản sao lưu" danger onClose={() => setIncoming(null)} onConfirm={() => { restoreBackup(incoming).then(() => notify('Đã khôi phục dữ liệu'), () => setErr('Không khôi phục được tệp đính kèm. Dữ liệu hiện tại chưa bị thay.')); }}><p>Bản sao lưu {incoming.exportedAt && `ngày ${new Date(incoming.exportedAt).toLocaleDateString('vi-VN')} `}có {incoming.state.tasks.length} nhiệm vụ và {incoming.state.labs.length} kết quả xét nghiệm. Nó sẽ thay toàn bộ dữ liệu đang có trên trình duyệt này.</p><p className="mt-2">Nếu chưa chắc, hãy hủy và xuất bản hiện tại trước.</p></Confirm>}
      {reset && <Confirm title="Xóa toàn bộ dữ liệu?" action="Xóa và bắt đầu lại" danger onClose={() => setReset(false)} onConfirm={() => void resetAll().then(() => notify('Đã trả về dữ liệu ban đầu'))}><p>Checklist, lịch tiêm, kết quả, chu kỳ, ghi chú và tệp đính kèm sẽ bị xóa khỏi trình duyệt này. Không hoàn tác được nếu chưa có bản sao lưu.</p><button className="btn btn-soft mt-4" onClick={() => void save()}><Download size={16} />Xuất bản sao lưu trước</button></Confirm>}
    </section>
  );
}
