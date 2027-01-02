import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { NUTRIENTS, type Nutrient } from '../content/supplements';
import { addDays, today, weekStart } from '../lib/dates';
import { update, useStore } from '../lib/store';
import type { Person, SupplementEntry, SupplementState } from '../types';
import { DraftInput, EvidenceBadge, H2, Note, Page, PriorityBadge, Segmented, SourceList } from '../components/ui';
import { DAYS } from '../content/meals';

const STATE: Record<SupplementState, string> = { not_using: 'Chưa dùng', discuss: 'Cần hỏi bác sĩ', using: 'Đang dùng', stopped: 'Đã ngừng' };

function Card({ n, entry }: { n: Nutrient; entry: SupplementEntry }) {
  const [open, setOpen] = useState(false);
  const set = (p: Partial<SupplementEntry>) => update((s) => { Object.assign(s.supplements[n.person][n.id], p); });
  const rows: [string, string | undefined][] = [['Vai trò', n.role], ['Nhu cầu', n.need], ['Nguồn thực phẩm', n.food], ['Có cần bổ sung không?', n.supplement], ['Bằng chứng về sinh sản nam', n.proof], ['Khi nào', n.when], ['Liều', n.dose], ['Không tự bổ sung khi', n.avoid], ['Rủi ro', n.risks], ['Lưu ý y tế', n.note]];
  return (
    <li className="card" data-testid={`supp-${n.id}`}>
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="font-bold text-teal-950">{n.name} <span className="font-sans text-sm font-normal text-ink-2">{n.en}</span></h3><div className="mt-1.5 flex flex-wrap gap-1.5"><PriorityBadge p={n.priority} /><EvidenceBadge e={n.evidence} /></div></div>
          <select className="field !w-auto" aria-label={`Trạng thái ${n.name}`} value={entry.state} onChange={(e) => { const state = e.target.value as SupplementState; set({ state, ...(state === 'using' && !entry.start ? { start: today() } : {}) }); }}>{Object.entries(STATE).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed">{n.supplement}</p>
        {entry.state === 'using' && <div className="mt-4 grid gap-3 rounded-xl bg-paper p-3 sm:grid-cols-3"><label><span className="label">Sản phẩm</span><DraftInput value={entry.product} placeholder="Tên trên nhãn" onSave={(product) => set({ product })} /></label><label><span className="label">Liều ghi trên nhãn hoặc đơn</span><DraftInput value={entry.doseNote} placeholder="Ví dụ: 1 viên/ngày" onSave={(doseNote) => set({ doseNote })} /></label><label><span className="label">Bắt đầu</span><input type="date" className="field" value={entry.start} onChange={(e) => set({ start: e.target.value })} /></label></div>}
        {entry.state === 'using' && n.priority === 'medical' && <div className="mt-3"><Note kind="warn">Mục này cần bác sĩ đánh giá trước khi dùng. Mang nhãn sản phẩm đến buổi khám.</Note></div>}
        <button className="mt-3 inline-flex min-h-8 items-center gap-1 text-sm font-medium text-teal-700" aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={16} className={open ? 'rotate-180' : ''} />{open ? 'Thu gọn' : 'Nhu cầu, thực phẩm, liều và rủi ro'}</button>
        {open && <div className="mt-3 border-t border-line pt-3"><dl className="space-y-3">{rows.filter(([, v]) => v).map(([a, b]) => <div key={a}><dt className="text-sm font-semibold text-teal-900">{a}</dt><dd className="text-[15px] leading-relaxed">{b}</dd></div>)}</dl><label className="mt-4 block"><span className="label">Ghi chú riêng</span><DraftInput area value={entry.note} onSave={(note) => set({ note })} /></label><h4 className="mt-4 mb-2 text-sm font-semibold text-teal-900">Nguồn</h4><SourceList ids={n.src} /></div>}
      </div>
    </li>
  );
}

export default function SupplementTracker() {
  const s = useStore();
  const [who, setWho] = useState<Person>('wife');
  const list = NUTRIENTS.filter((n) => n.person === who), using = list.filter((n) => s.supplements[who][n.id].state === 'using');
  const start = weekStart(today()), week = DAYS.map((_, i) => addDays(start, i));
  return (
    <Page title="Vi chất" en="Supplements" lead="Không phải ai cũng cần mọi loại viên. Chỉ axit folic được khuyến nghị thường quy cho người vợ; các chất khác tùy chế độ ăn, xét nghiệm và bác sĩ.">
      <Segmented label="Chọn người" value={who} onChange={setWho} options={[['wife', s.profile.wifeName], ['husband', s.profile.husbandName]]} />
      {who === 'husband' && <div className="mt-4"><Note>Chưa có viên bổ sung nào được chứng minh chắc chắn làm tăng tỷ lệ sinh con ở nam giới khỏe mạnh. Hướng dẫn AUA/ASRM đánh giá lợi ích của các chất này còn đáng ngờ.</Note></div>}
      <H2>Uống trong tuần này</H2>
      {using.length ? <div className="card overflow-x-auto"><table className="w-full min-w-[34rem] text-sm"><thead><tr className="border-b border-line text-ink-2"><th className="p-3 text-left font-medium">Vi chất</th>{week.map((d, i) => <th key={d} className={`p-2 font-medium ${d === today() ? 'text-teal-800' : ''}`}>{DAYS[i].replace('Thứ ', 'T').replace('Chủ nhật', 'CN')}<span className="block text-xs font-normal">{d.slice(8)}/{d.slice(5, 7)}</span></th>)}</tr></thead><tbody>{using.map((n) => <tr key={n.id} className="border-b border-line/60 last:border-0"><th scope="row" className="p-3 text-left font-medium">{n.name}</th>{week.map((d) => { const on = !!s.logs[who][d]?.supplements[n.id]; return <td key={d} className="p-1 text-center"><button disabled={d > today()} aria-pressed={on} aria-label={`${n.name}, ${d}`} onClick={() => update((x) => { const l = (x.logs[who][d] ??= { habits: {}, supplements: {} }); l.supplements[n.id] = !on; })} className={`grid size-9 place-items-center rounded-lg border mx-auto disabled:opacity-30 ${on ? 'border-teal-800 bg-teal-800 text-white' : 'border-line bg-white text-transparent hover:border-teal-500'}`}><Check size={17} /></button></td>; })}</tr>)}</tbody></table></div>
        : <p className="card p-4 text-sm text-ink-2">Chưa có vi chất nào ở trạng thái “Đang dùng”. Đổi trạng thái bên dưới để bắt đầu theo dõi mỗi ngày.</p>}
      <H2>Từng vi chất</H2>
      <ul className="space-y-3">{list.map((n) => <Card key={n.id} n={n} entry={s.supplements[who][n.id]} />)}</ul>
    </Page>
  );
}
