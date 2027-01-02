import { useState } from 'react';
import { CalendarCheck2, Pencil, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import { vaccine, VACCINES, type VaccineInfo } from '../content/vaccines';
import { addDays, fmt, today } from '../lib/dates';
import { newId } from '../lib/normalize';
import { update, useStore } from '../lib/store';
import { VAX_LABEL } from '../lib/text';
import { checkDoses, checkLiveSpacing, doseDate, dosesOf, isGiven, liveWindow, suggestHpv, ttcCheck, hpvTtcCheck } from '../lib/vaccineRules';
import type { AppState, Person, Task, VaccineId, VaccineState } from '../types';
import { blankTask, removeTask, StatusSelect, TaskEditor } from '../components/tasks';
import { H2, Modal, Note, notify, Page, PriorityBadge, SourceList } from '../components/ui';

const NEXT: Partial<Record<VaccineState, string>> = {
  unknown: 'Tìm sổ tiêm hoặc hỏi bác sĩ. Chưa rõ không có nghĩa là đã tiêm.',
  had_disease: 'Lời kể chưa đủ để kết luận đã miễn dịch. Cần y tế xác nhận hoặc xét nghiệm Varicella IgG.',
  declared_complete: 'Đây là thông tin tự khai báo. Nên có giấy tờ để bác sĩ đối chiếu.',
  immune_confirmed: 'Giữ lại kết quả xét nghiệm hoặc giấy xác nhận.',
};

function AddDose({ person, v, n, state, onClose }: { person: Person; v: VaccineInfo; n: number; state: AppState; onClose: () => void }) {
  const prev = dosesOf(state.tasks, person, v.id).at(-1);
  const min = prev && v.minGap[n - 2] ? addDays(doseDate(prev) || today(), v.minGap[n - 2]) : today();
  const [date, setDate] = useState(min > today() ? min : today());
  const [ok, setOk] = useState<Record<number, boolean>>({});
  const wife = person === 'wife';
  const gates = ['Bác sĩ hoặc cơ sở tiêm chủng đã xem tiền sử và đồng ý với mũi này', 'Đã báo dị ứng, bệnh nền và thuốc đang dùng', ...(wife ? [v.live ? 'Hiện không mang thai và không nghi ngờ mang thai' : 'Đã báo cơ sở tiêm nếu có khả năng mang thai'] : []), ...(v.live && wife ? ['Đã hiểu cần tránh thai ít nhất 1 tháng, có loại đến 3 tháng, sau mũi này'] : [])];
  const blocked = wife && state.pregnancy && (v.live || v.id === 'hpv');
  const ready = gates.every((_, i) => ok[i]) && date && !blocked;
  const save = () => {
    update((s) => { s.tasks.push(blankTask({ id: newId('v'), title: `${v.name} – mũi ${n}`, desc: 'Lịch dự kiến, cần cơ sở tiêm chủng xác nhận trước khi tiêm.', who: person, category: 'vaccine', due: date, nodeId: `b3.${{ hpv: 'hpv', mmr: 'mmr', varicella: 'var', hepb: 'hepb', flu: 'other.flu', covid: 'other.covid' }[v.id]}${v.id === 'mmr' || v.id === 'varicella' ? `.${person}` : ''}`, dose: { vaccine: v.id, n } })); });
    notify('Đã thêm mũi tiêm vào lịch'); onClose();
  };
  return (
    <Modal title={`Thêm mũi ${n}: ${v.name}`} onClose={onClose}>
      {blocked ? <Note kind="error">Đang ở chế độ đã có thai. {v.live ? 'Vaccine sống chống chỉ định trong thai kỳ.' : 'HPV được hoãn đến sau sinh.'} Hãy trao đổi với bác sĩ.</Note> : <>
        <p className="mb-3 text-sm text-ink-2">Xác nhận trước khi đưa vào lịch. Ứng dụng không chỉ định tiêm.</p>
        <ul className="space-y-1">{gates.map((g, i) => <li key={g}><label className="flex min-h-10 items-start gap-3 py-1.5"><input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={!!ok[i]} onChange={(e) => setOk({ ...ok, [i]: e.target.checked })} /><span>{g}</span></label></li>)}</ul>
        <label className="mt-4 block max-w-56"><span className="label">Ngày dự kiến</span><input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        {n > 1 && v.minGap[n - 2] && <p className="mt-2 text-sm text-ink-2">Khoảng tối thiểu từ mũi trước: {v.minGap[n - 2]} ngày.</p>}
      </>}
      <div className="mt-5 flex justify-end gap-2"><button className="btn btn-soft" onClick={onClose}>Hủy</button>{!blocked && <button className="btn btn-main" disabled={!ready} onClick={save}>Thêm vào lịch</button>}</div>
    </Modal>
  );
}

function PersonTable({ person, state }: { person: Person; state: AppState }) {
  const [edit, setEdit] = useState<Task | null>(null);
  const [add, setAdd] = useState<{ v: VaccineInfo; n: number } | null>(null);
  const now = today(), name = state.profile[person === 'wife' ? 'wifeName' : 'husbandName'];
  const spacing = checkLiveSpacing(state.tasks, person);
  const applyHpv = () => {
    const plan = suggestHpv(dosesOf(state.tasks, person, 'hpv'));
    if (!Object.keys(plan).length) { notify('Không có mũi HPV nào cần tính lại.'); return; }
    const old = new Map(state.tasks.map((t) => [t.id, t.due]));
    update((s) => { s.tasks.forEach((t) => { if (plan[t.id]) t.due = plan[t.id]; }); });
    notify('Đã tính lại ngày theo lịch 0–2–6 tháng', { undo: () => update((s) => { s.tasks.forEach((t) => { if (plan[t.id]) t.due = old.get(t.id) ?? t.due; }); }) });
  };
  return (
    <section aria-label={`Vaccine của ${name}`} className="mt-6">
      <h2 className={`rounded-t-2xl px-5 py-3 text-lg font-bold ${person === 'wife' ? 'bg-lav-100 text-lav-800' : 'bg-sky-100 text-sky-800'}`}>{name}</h2>
      <div className="divide-y divide-line rounded-b-2xl border border-t-0 border-line bg-card">
        {VACCINES.map((v) => {
          const st = state.vaccines[person][v.id], doses = dosesOf(state.tasks, person, v.id), issues = checkDoses(state.tasks, person, v.id, now), given = doses.filter(isGiven).length;
          const n = Math.max(0, ...doses.map((d) => d.dose!.n)) + 1;
          return (
            <div key={v.id} className="grid gap-4 p-4 sm:p-5 md:grid-cols-[15rem_minmax(0,1fr)]" data-testid={`vax-${person}-${v.id}`}>
              <div>
                <h3 className="font-bold text-teal-950">{v.name}</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5"><span className={`chip ${v.live ? 'bg-coral-100 text-coral-800' : 'bg-sage-100 text-sage-700'}`}>{v.live ? 'Vaccine sống' : 'Không phải vaccine sống'}</span><PriorityBadge p={v.priority[person]} /></div>
                <label className="mt-3 block"><span className="label">Tình trạng</span><select className="field" value={st.state} onChange={(e) => update((s) => { s.vaccines[person][v.id].state = e.target.value as VaccineState; })}>{Object.entries(VAX_LABEL).filter(([k]) => k !== 'had_disease' || v.id === 'varicella' || v.id === 'mmr').map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
                {NEXT[st.state] && <p className="mt-2 text-sm leading-snug text-ink-2">{NEXT[st.state]}</p>}
              </div>
              <div className="min-w-0">
                {doses.length > 0 && <ul className="divide-y divide-line/70 rounded-xl border border-line">{doses.map((d) => <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5"><b className="w-12 text-sm">Mũi {d.dose!.n}</b><dl className="flex min-w-40 flex-1 flex-wrap gap-x-5 text-sm"><div><dt className="text-xs text-ink-2">Dự kiến</dt><dd className="tabular-nums">{fmt(d.due)}</dd></div><div><dt className="text-xs text-ink-2">Thực tế</dt><dd className="font-semibold tabular-nums">{fmt(d.doneDate)}</dd></div></dl><div className="flex items-center"><StatusSelect task={d} /><button className="icon-btn" aria-label={`Sửa ${v.name} mũi ${d.dose!.n}`} onClick={() => setEdit(d)}><Pencil size={16} /></button><button className="icon-btn" aria-label={`Xóa ${v.name} mũi ${d.dose!.n}`} onClick={() => removeTask(d)}><Trash2 size={16} /></button></div>{d.note && <p className="w-full text-sm text-ink-2">{d.note}</p>}</li>)}</ul>}
                {doses.length === 0 && <p className="text-sm leading-relaxed text-ink-2">{v.id === 'hepb' ? 'Đã hoàn thành theo khai báo, không có mũi nào trong lịch.' : v.live ? 'Chưa xếp mũi nào. Chỉ thêm khi bác sĩ xác nhận có chỉ định.' : 'Chưa có mũi nào được ghi.'}</p>}
                {issues.map((i) => <div key={i.text} className="mt-2"><Note kind={i.level === 'error' ? 'error' : 'warn'}>{i.text}</Note></div>)}
                <div className="mt-3 flex flex-wrap items-center gap-2">{!(st.state === 'not_indicated' || (v.id === 'hepb' && st.state === 'declared_complete')) && <button className="btn btn-soft" onClick={() => setAdd({ v, n })}><Plus size={16} />Thêm mũi</button>}{v.id === 'hpv' && doses.length > 1 && given < doses.length && <button className="btn btn-soft" onClick={applyHpv}><CalendarCheck2 size={16} />Tính lại lịch 0–2–6</button>}</div>
                <details className="mt-3"><summary className="min-h-8 text-sm font-medium text-teal-700">Lịch, chống chỉ định và nguồn</summary>
                  <dl className="mt-2 space-y-2.5 text-sm leading-relaxed">{([['Phòng bệnh gì', v.prevents], ['Ai cần', v.who], ['Số mũi', v.schedule], ['Khoảng cách', v.interval], ['Kiểm tra miễn dịch', v.immunity], ['Khi đang mang thai', v.inPregnancy], ['Tránh thai sau tiêm', person === 'wife' || !v.live ? v.wait : 'Khoảng tránh thai áp dụng cho người sẽ mang thai. Hỏi cơ sở tiêm nếu cần.'], ['Lưu ý', v.note]] as const).map(([a, b]) => <div key={a}><dt className="font-semibold">{a}</dt><dd className="text-ink-2">{b}</dd></div>)}</dl><div className="mt-3"><SourceList ids={v.src} /></div></details>
              </div>
            </div>
          );
        })}
      </div>
      {spacing.map((i) => <div key={i.text} className="mt-3"><Note kind="error">{i.text}</Note></div>)}
      {edit && <TaskEditor task={edit} onClose={() => setEdit(null)} />}
      {add && <AddDose person={person} {...add} state={state} onClose={() => setAdd(null)} />}
    </section>
  );
}

export default function VaccineTracker() {
  const s = useStore();
  const w = liveWindow(s.tasks), ttc = ttcCheck(s), hpv = s.pregnancy ? null : hpvTtcCheck(s);
  const names = (live: boolean) => (['hpv', 'mmr', 'varicella', 'hepb', 'flu', 'covid'] as VaccineId[]).map(vaccine).filter((v) => v.live === live).map((v) => v.name).join(', ');
  return (
    <Page title="Tiêm chủng" en="Vaccination tracker" lead="Ghi tình trạng và lịch của từng người. Ngày trong lịch là dự kiến; cơ sở tiêm chủng xác nhận trước mỗi mũi.">
      {s.pregnancy && <div className="mb-3"><Note kind="error"><b>Đã có thai: không tiêm MMR và thủy đậu, hoãn các mũi HPV còn lại.</b> Cúm bất hoạt và vaccine khác theo tư vấn của bác sĩ.</Note></div>}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl bg-coral-50 p-4"><h2 className="flex items-center gap-2 font-bold text-coral-800"><ShieldAlert size={18} aria-hidden />Vaccine sống</h2><p className="mt-1 text-sm leading-relaxed"><b>{names(true)}.</b> Không tiêm khi mang thai. Người vợ tránh thai ít nhất 1 tháng sau mũi cuối (CDC), có loại đến 3 tháng (Bộ Y tế, theo nhà sản xuất).</p></div>
        <div className="rounded-2xl bg-sage-100 p-4"><h2 className="font-bold text-sage-700">Không phải vaccine sống</h2><p className="mt-1 text-sm leading-relaxed"><b>{names(false)}.</b> CDC không nêu khoảng chờ mang thai, nhưng Bộ Y tế (QĐ 1139) khuyên phụ nữ tiêm HPV, cúm, viêm gan B trước khi có thai 1–3 tháng theo nhà sản xuất. Không tiêm HPV khi đang mang thai.</p></div>
      </div>
      <div className="mt-3 space-y-2.5">
        {w && <Note kind="warn"><b>Khoảng tránh thai sau {w.name} {w.given ? 'đã tiêm' : 'dự kiến'} ngày {fmt(w.last)}:</b> ít nhất đến {fmt(w.min)}; nếu nhà sản xuất yêu cầu 3 tháng thì đến {fmt(w.max)}. Cần cơ sở tiêm xác nhận.</Note>}
        {hpv && <Note kind="warn">{hpv.text}</Note>}
        {ttc && <Note kind={ttc.level === 'error' ? 'error' : 'warn'}>{ttc.text}</Note>}
      </div>
      <PersonTable person="wife" state={s} /><PersonTable person="husband" state={s} />
      <H2>Chưa chắc tiền sử thì làm gì?</H2>
      <p className="max-w-3xl leading-relaxed">Tìm sổ tiêm, hỏi trạm y tế nơi ở thời nhỏ hoặc tra hồ sơ tiêm chủng. Nếu không có giấy tờ, bác sĩ quyết định làm xét nghiệm miễn dịch hay tiêm luôn. Với MMR, CDC chấp nhận tiêm mà không cần xét nghiệm trước.</p>
    </Page>
  );
}
