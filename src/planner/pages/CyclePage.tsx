import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { cycleStats } from '../lib/cycle';
import { addDays, diffDays, fmt, isDate, today } from '../lib/dates';
import { newId } from '../lib/normalize';
import { update, useStore } from '../lib/store';
import { ttcCheck } from '../lib/vaccineRules';
import type { Cycle, FertilityObs } from '../types';
import { Confirm, DraftInput, H2, Note, notify, Page, SourceList } from '../components/ui';

const LH = { '': 'Không thử', neg: 'Âm tính', pos: 'Dương tính' } as const;
const MUCUS = { '': 'Không ghi', dry: 'Khô', sticky: 'Dính', creamy: 'Dạng kem', eggwhite: 'Trong, dai như lòng trắng trứng' } as const;
const TODO = ['Tiếp tục axit folic 400 mcg mỗi ngày', 'Đặt lịch khám thai lần đầu (2–3 tuần sau trễ kinh theo Bộ Y tế)', 'Báo bác sĩ mọi thuốc và thực phẩm chức năng đang dùng', 'Ngừng hoàn toàn rượu bia, thuốc lá', 'Hoãn HPV; không tiêm MMR, thủy đậu', 'Ăn chín, uống sôi; tránh cá nhiều thủy ngân', 'Ghi mốc 11 tuần – 13 tuần 6 ngày để khám và sàng lọc'];

function Pregnancy() {
  const s = useStore();
  const [end, setEnd] = useState(false);
  const pg = s.pregnancy!;
  const ok = isDate(pg.lmp) && pg.lmp <= today();
  const days = ok ? diffDays(pg.lmp, today()) : 0;
  return (
    <section className="card p-5">
      <h2 className="text-lg font-bold text-teal-950">Sau khi thử thai dương tính</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2"><label><span className="label">Ngày thử thai dương tính</span><input type="date" className="field" max={today()} value={pg.positiveDate} onChange={(e) => update((x) => { x.pregnancy!.positiveDate = e.target.value; })} /></label><label><span className="label">Ngày đầu kỳ kinh cuối</span><input type="date" className="field" max={today()} value={pg.lmp} onChange={(e) => update((x) => { x.pregnancy!.lmp = e.target.value; })} /></label></div>
      {ok && days <= 300 && <p className="mt-4 rounded-xl bg-paper p-3.5 leading-relaxed">Ước tính <b>{Math.floor(days / 7)} tuần {days % 7} ngày</b>. Mốc 11 tuần – 13 tuần 6 ngày rơi vào {fmt(addDays(pg.lmp, 77))} – {fmt(addDays(pg.lmp, 97))}. Tính theo chu kỳ 28 ngày; siêu âm sẽ xác định tuổi thai chính xác hơn.</p>}
      {ok && days > 300 && <p className="mt-4 text-sm text-coral-800">Ngày kinh cuối cách đây hơn 42 tuần. Hãy kiểm tra lại ngày.</p>}
      <ul className="mt-4">{TODO.map((t, i) => <li key={t}><label className="flex items-start gap-3 py-2"><input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={!!s.gates[`preg#${i}`]} onChange={(e) => update((x) => { x.gates[`preg#${i}`] = e.target.checked; })} />{t}</label></li>)}</ul>
      <div className="mt-4"><Note kind="error"><b>Gọi 115 hoặc đến bệnh viện ngay khi:</b> ra máu âm đạo, đau bụng dữ dội, ngất, sốt từ 38°C, đau đầu dữ dội hoặc nhìn mờ, khó thở, đau ngực, nôn không ăn uống được, sưng đau một chân.</Note></div>
      <p className="mt-4 text-sm"><a className="link" href="#/mindmap/b9.tri">Xem ba tháng đầu trong mindmap</a> · <a className="link" href="#/tai-lieu/first-trimester">Bài viết đầy đủ</a></p>
      <button className="btn btn-soft mt-5" onClick={() => setEnd(true)}>Tắt chế độ đã có thai</button>
      {end && <Confirm title="Tắt chế độ đã có thai?" action="Tắt" onClose={() => setEnd(false)} onConfirm={() => { update((x) => { x.pregnancy = null; Object.keys(x.gates).filter((k) => k.startsWith('preg#')).forEach((k) => { delete x.gates[k]; }); }); notify('Đã tắt', { undo: () => update((x) => { x.pregnancy = pg; }) }); }}><p>Các ngày đã nhập ở phần này sẽ được xóa, checklist giữ nguyên. Nếu hai bạn vừa trải qua mất thai, hãy gặp bác sĩ để được theo dõi và hỗ trợ tinh thần; không cần vội cập nhật gì ở đây.</p></Confirm>}
    </section>
  );
}

export default function CyclePage() {
  const s = useStore();
  const empty = { start: today(), end: '', symptoms: '' };
  const [c, setC] = useState(empty);
  const [o, setO] = useState<Omit<FertilityObs, 'id'>>({ date: today(), lh: '', mucus: '', bbt: '', note: '' });
  const [err, setErr] = useState(''), [oErr, setOErr] = useState('');
  const st = cycleStats(s.cycles, s.typicalCycle), ttc = ttcCheck(s);
  const cycles = [...s.cycles].sort((a, b) => b.start.localeCompare(a.start));
  const addCycle = () => {
    if (!isDate(c.start) || c.start > today()) return setErr('Ngày bắt đầu phải là hôm nay hoặc trước đó.');
    if (c.end && (c.end < c.start || diffDays(c.start, c.end) > 30)) return setErr('Ngày kết thúc phải sau ngày bắt đầu và trong vòng 30 ngày.');
    if (c.end > today()) return setErr('Ngày kết thúc không thể ở tương lai. Để trống nếu chưa hết kinh.');
    if (s.cycles.some((x) => x.start === c.start)) return setErr('Kỳ kinh bắt đầu ngày này đã được ghi.');
    update((x) => { x.cycles.push({ id: newId('c'), ...c }); }); setC(empty); setErr(''); notify('Đã ghi kỳ kinh');
  };
  const addObs = () => {
    const t = parseFloat(o.bbt.replace(',', '.'));
    if (!isDate(o.date) || o.date > today()) return setOErr('Chọn ngày hôm nay hoặc trước đó.');
    if (o.bbt && !(t >= 34 && t <= 42)) return setOErr('Thân nhiệt phải trong khoảng 34–42°C.');
    if (!o.lh && !o.mucus && !o.bbt && !o.note.trim()) return setOErr('Ghi ít nhất một dấu hiệu.');
    update((x) => { x.observations.push({ id: newId('o'), ...o }); }); setO({ date: today(), lh: '', mucus: '', bbt: '', note: '' }); setOErr(''); notify('Đã ghi dấu hiệu');
  };
  const edit = (id: string, p: Partial<Cycle>) => update((x) => { x.cycles = x.cycles.map((y) => (y.id === id ? { ...y, ...p } : y)); });
  return (
    <Page title="Chu kỳ" en="Cycle and ovulation tracking" lead="Ghi vài chu kỳ để hiểu nhịp cơ thể. Ước tính rụng trứng theo lịch không chính xác tuyệt đối và không dùng để tránh thai.">
      {s.pregnancy ? <Pregnancy /> : <>
        {ttc && <div className="mb-4"><Note kind={ttc.level === 'error' ? 'error' : 'warn'}>{ttc.text}</Note></div>}
        <div className="grid gap-4 lg:grid-cols-2">
          <form className="card space-y-4 p-5" onSubmit={(e) => { e.preventDefault(); addCycle(); }}><h2 className="font-bold text-teal-950">Ghi kỳ kinh</h2><div className="grid gap-4 sm:grid-cols-2"><label><span className="label">Ngày bắt đầu</span><input type="date" className="field" max={today()} value={c.start} onChange={(e) => setC({ ...c, start: e.target.value })} /></label><label><span className="label">Ngày kết thúc</span><input type="date" className="field" min={c.start} max={today()} value={c.end} onChange={(e) => setC({ ...c, end: e.target.value })} /></label></div><label className="block"><span className="label">Triệu chứng bất thường</span><input className="field" value={c.symptoms} onChange={(e) => setC({ ...c, symptoms: e.target.value })} placeholder="Đau nhiều, ra máu giữa kỳ, rong kinh…" /></label>{err && <p role="alert" className="text-sm font-medium text-coral-800">{err}</p>}<button className="btn btn-main">Lưu kỳ kinh</button></form>
          <section className="card p-5" aria-live="polite"><h2 className="font-bold text-teal-950">Ước tính chu kỳ tới</h2>
            {st.ovulation ? <><dl className="mt-3 divide-y divide-line">{([['Cửa sổ thụ thai', `${fmt(st.windowStart!)} – ${fmt(st.windowEnd!)}`], ['Rụng trứng khoảng', fmt(st.ovulation)], ['Kỳ kinh tới khoảng', fmt(st.next!)], [st.source === 'data' ? `Trung bình ${st.lengths.length} chu kỳ` : 'Độ dài bạn nhập', `${st.avg ?? s.typicalCycle} ngày`]] as const).map(([a, b]) => <div key={a} className="flex flex-wrap justify-between gap-x-4 py-2.5"><dt className="text-ink-2">{a}</dt><dd className="font-semibold tabular-nums">{b}</dd></div>)}</dl>{st.min !== st.max && <p className="mt-2 text-sm">Chu kỳ dao động {st.min}–{st.max} ngày, khoảng có thể rộng hơn: {fmt(st.wideStart!)} – {fmt(st.wideEnd!)}.</p>}{st.next! < today() && <p className="mt-3 rounded-xl bg-amber-100 p-3 text-sm">Đã qua ngày dự kiến có kinh. Nếu có khả năng mang thai, hãy thử thai; nếu đã có kinh, ghi kỳ mới.</p>}<p className="mt-3 text-sm leading-relaxed text-ink-2">Cách tính: lấy ngày dự kiến có kinh trừ 14 ngày. Ngày rụng trứng thật có thể lệch nhiều ngày; que LH và dịch nhầy cho biết chính xác hơn.</p></> : <p className="mt-2 text-sm leading-relaxed text-ink-2">Ghi từ hai kỳ kinh để ứng dụng tính, hoặc ghi một kỳ và nhập độ dài chu kỳ thường gặp của bạn.</p>}
            <label className="mt-4 flex items-center gap-2 text-sm text-ink-2">Độ dài thường gặp (ngày)<DraftInput className="!w-20 !py-1.5" inputMode="numeric" value={s.typicalCycle ? String(s.typicalCycle) : ''} onSave={(v) => { const n = parseInt(v, 10); if (v && !(n >= 15 && n <= 60)) notify('Nhập số từ 15 đến 60.', { error: true }); update((x) => { x.typicalCycle = n >= 15 && n <= 60 ? n : null; }); }} /></label>
          </section>
        </div>
        {st.flags.length > 0 && <div className="mt-4 space-y-2">{st.flags.map((f) => <Note key={f} kind="warn">{f}</Note>)}</div>}
        {cycles.length > 0 && <><H2>Các kỳ kinh đã ghi</H2><ul className="card divide-y divide-line">{cycles.map((x, i) => <li key={x.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 p-4"><span className="font-semibold tabular-nums">{fmt(x.start)}</span><label className="flex items-center gap-2 text-sm text-ink-2">Hết kinh<input type="date" className="field !w-auto !py-1" min={x.start} max={today()} value={x.end} onChange={(e) => { const v = e.target.value; if (!v || (v >= x.start && v <= today())) edit(x.id, { end: v }); }} /></label>{i > 0 && <span className="text-sm">Chu kỳ dài {diffDays(x.start, cycles[i - 1].start)} ngày</span>}{x.symptoms && <span className="text-sm text-coral-800">{x.symptoms}</span>}<button className="icon-btn ml-auto" aria-label={`Xóa kỳ kinh ${fmt(x.start)}`} onClick={() => { update((y) => { y.cycles = y.cycles.filter((z) => z.id !== x.id); }); notify('Đã xóa kỳ kinh', { undo: () => update((y) => { y.cycles.push(x); }) }); }}><Trash2 size={16} /></button></li>)}</ul></>}
        <H2>Dấu hiệu rụng trứng</H2>
        <form className="card grid grid-cols-2 items-end gap-3 p-5 lg:grid-cols-5" onSubmit={(e) => { e.preventDefault(); addObs(); }}><label><span className="label">Ngày</span><input type="date" className="field" max={today()} value={o.date} onChange={(e) => setO({ ...o, date: e.target.value })} /></label><label><span className="label">Que LH</span><select className="field" value={o.lh} onChange={(e) => setO({ ...o, lh: e.target.value as FertilityObs['lh'] })}>{Object.entries(LH).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label><label><span className="label">Dịch nhầy</span><select className="field" value={o.mucus} onChange={(e) => setO({ ...o, mucus: e.target.value as FertilityObs['mucus'] })}>{Object.entries(MUCUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label><label><span className="label">Thân nhiệt (°C)</span><input className="field" inputMode="decimal" value={o.bbt} onChange={(e) => setO({ ...o, bbt: e.target.value })} placeholder="36,5" /></label><button className="btn btn-main col-span-2 lg:col-span-1">Lưu dấu hiệu</button>{oErr && <p role="alert" className="col-span-full text-sm font-medium text-coral-800">{oErr}</p>}</form>
        {s.observations.length > 0 && <ul className="card mt-3 divide-y divide-line">{[...s.observations].sort((a, b) => b.date.localeCompare(a.date)).map((x) => <li key={x.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-sm"><b className="tabular-nums">{fmt(x.date)}</b>{x.lh && <span className={x.lh === 'pos' ? 'font-semibold text-teal-800' : ''}>LH {LH[x.lh].toLowerCase()}{x.lh === 'pos' && ' – rụng trứng thường trong 24–48 giờ'}</span>}{x.mucus && <span>Dịch nhầy: {MUCUS[x.mucus].toLowerCase()}</span>}{x.bbt && <span>{x.bbt}°C</span>}<button className="icon-btn ml-auto" aria-label={`Xóa dấu hiệu ${fmt(x.date)}`} onClick={() => { update((y) => { y.observations = y.observations.filter((z) => z.id !== x.id); }); notify('Đã xóa dấu hiệu', { undo: () => update((y) => { y.observations.push(x); }) }); }}><Trash2 size={15} /></button></li>)}</ul>}
        <H2>Thử thai dương tính?</H2>
        <div className="card flex flex-wrap items-center justify-between gap-4 p-5"><p className="max-w-xl leading-relaxed">Bật chế độ đã có thai để có danh sách việc cần làm ngay, tuổi thai ước tính và cảnh báo về vaccine.</p><button className="btn btn-main" onClick={() => update((x) => { x.pregnancy = { positiveDate: today(), lmp: cycles[0]?.start ?? '' }; })}>Chúng tôi đã có thai</button></div>
      </>}
      <details className="mt-8"><summary className="font-medium text-teal-700">Nguồn</summary><div className="mt-3"><SourceList ids={['asrmNatural', 'acogFab', 'asrmEval', 'moh1139', 'cdcWarning']} /></div></details>
    </Page>
  );
}
