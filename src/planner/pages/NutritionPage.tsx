import { useState } from 'react';
import { ChevronDown, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { DAYS, defaultMenu, DISH, DISHES, MEALS, PRIORITY_GROUPS, type Group } from '../content/meals';
import { today } from '../lib/dates';
import { update, useStore } from '../lib/store';
import type { MenuDay, Person } from '../types';
import { Water } from '../components/DayLog';
import { H2, Note, notify, Page, Segmented, SourceList } from '../components/ui';

/** Gộp nguyên liệu của thực đơn; số đếm là số bữa dùng, không phải khối lượng. */
export function shoppingList(menus: MenuDay[][]): [Group, [string, number][]][] {
  const out = new Map<Group, Map<string, number>>();
  menus.flat().forEach((day) => MEALS.forEach(([m]) => DISH.get(day[m])?.items.forEach(([name, group]) => { const g = out.get(group) ?? out.set(group, new Map()).get(group)!; g.set(name, (g.get(name) ?? 0) + 1); })));
  return [...out].map(([g, m]) => [g, [...m].sort((a, b) => b[1] - a[1])]);
}

export default function NutritionPage() {
  const s = useStore();
  const [who, setWho] = useState<Person>('wife');
  const [extra, setExtra] = useState('');
  const person: Person = s.separateMenu ? who : 'wife';
  const menu = s.menu[person];
  const list = shoppingList(s.separateMenu ? [s.menu.wife, s.menu.husband] : [s.menu.wife]);
  const change = (fn: (x: typeof s) => void, text: string) => { const old = { menu: s.menu, separateMenu: s.separateMenu, shopping: s.shopping }; update(fn); notify(text, { undo: () => update((x) => { Object.assign(x, structuredClone(old)); }) }); };
  const copyList = async () => { const text = [...list.map(([g, items]) => `${g}: ${items.map(([n]) => n).join(', ')}`), ...(s.shopping.custom.length ? [`Khác: ${s.shopping.custom.join(', ')}`] : [])].join('\n'); try { await navigator.clipboard.writeText(text); notify('Đã chép danh sách'); } catch { notify('Trình duyệt không cho chép. Hãy chọn và chép thủ công.', { error: true }); } };
  const tick = (k: string, on: boolean) => update((x) => { if (on) x.shopping.checked[k] = true; else delete x.shopping.checked[k]; });
  return (
    <Page title="Dinh dưỡng" en="Nutrition" lead="Thực đơn mẫu 7 ngày, đổi món theo khẩu vị. Đây là gợi ý ăn uống lành mạnh, không phải chế độ ăn điều trị.">
      <H2 aside={<button className="btn btn-soft" onClick={() => change((x) => { x.menu[person] = defaultMenu(); }, 'Đã trả về thực đơn mẫu')}><RotateCcw size={15} />Thực đơn mẫu</button>}>Thực đơn tuần</H2>
      <div className="mb-3 flex flex-wrap items-center gap-4"><label className="flex min-h-10 items-center gap-2.5"><input type="checkbox" className="size-5" checked={s.separateMenu} onChange={(e) => update((x) => { x.separateMenu = e.target.checked; })} />Thực đơn riêng cho từng người</label>{s.separateMenu && <Segmented label="Thực đơn của ai" value={who} onChange={setWho} options={[['wife', s.profile.wifeName], ['husband', s.profile.husbandName]]} />}</div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">{menu.map((day, i) => <section key={DAYS[i]} className="card p-4"><h3 className="mb-2 font-bold text-teal-950">{DAYS[i]}</h3>{MEALS.map(([m, label]) => <label key={m} className="mb-2.5 block last:mb-0"><span className="text-xs font-semibold text-ink-2">{label}</span><span className="relative mt-0.5 flex min-h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm leading-snug focus-within:outline-2 focus-within:outline-teal-700 hover:border-teal-500"><span className="flex-1">{DISH.get(day[m])?.name}</span><ChevronDown size={15} className="shrink-0 text-ink-2" aria-hidden /><select aria-label={`${DAYS[i]}, ${label}`} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" value={day[m]} onChange={(e) => update((x) => { x.menu[person][i][m] = e.target.value; })}>{DISHES.filter((d) => d.meal.includes(m) || d.id === day[m]).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></span><span className="mt-0.5 block text-xs text-ink-2">{DISH.get(day[m])?.tags.join(' · ')}</span></label>)}</section>)}</div>
      <H2>Khác nhau giữa vợ và chồng</H2>
      <div className="grid gap-3 md:grid-cols-3">{([['wife', s.profile.wifeName, 'bg-lav-100'], ['husband', s.profile.husbandName, 'bg-sky-100'], ['couple', 'Cả hai', 'bg-sage-100']] as const).map(([w, name, bg]) => <div key={w} className={`rounded-2xl p-4 ${bg}`}><h3 className="mb-1.5 font-bold">{name}</h3><ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed">{PRIORITY_GROUPS.filter((g) => g.who === w).map((g) => <li key={g.text}>{g.text}</li>)}</ul></div>)}</div>
      <div className="mt-3"><Note kind="warn">Khi có thể đã mang thai: ăn chín, uống sôi; không ăn cá kiếm, cá mập, cá cờ, cá thu vua, cá ngừ mắt to; tránh sữa chưa tiệt trùng và ăn nhiều gan. Có bệnh nền hoặc dị ứng thì hỏi bác sĩ dinh dưỡng.</Note></div>
      <H2 aside={<div className="flex gap-2"><button className="btn btn-soft" onClick={copyList}><Copy size={15} />Chép danh sách</button><button className="btn btn-soft" onClick={() => change((x) => { x.shopping.checked = {}; }, 'Đã bỏ đánh dấu')}>Bỏ đánh dấu</button></div>}>Đi chợ cho tuần này</H2>
      <p className="-mt-1 mb-3 text-sm text-ink-2">Tự lập từ thực đơn. Số bên cạnh là số bữa dùng đến{s.separateMenu ? ', tính cả hai thực đơn' : ''}.</p>
      <div className="card grid gap-x-8 gap-y-5 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">{list.map(([g, items]) => <section key={g}><h3 className="mb-1 font-bold text-teal-950">{g}</h3><ul>{items.map(([name, n]) => <li key={name}><label className="flex min-h-9 items-center gap-2.5"><input type="checkbox" className="size-[18px]" checked={!!s.shopping.checked[name]} onChange={(e) => tick(name, e.target.checked)} /><span className={s.shopping.checked[name] ? 'text-ink-2 line-through' : ''}>{name}</span><span className="ml-auto text-sm text-ink-2 tabular-nums">{n} bữa</span></label></li>)}</ul></section>)}
        <section><h3 className="mb-1 font-bold text-teal-950">Mua thêm</h3><ul>{s.shopping.custom.map((name, i) => <li key={`${name}${i}`} className="flex min-h-9 items-center gap-2.5"><input type="checkbox" className="size-[18px]" aria-label={name} checked={!!s.shopping.checked[name]} onChange={(e) => tick(name, e.target.checked)} /><span className="min-w-0 flex-1 break-words">{name}</span><button className="icon-btn !size-8" aria-label={`Xóa ${name}`} onClick={() => update((x) => { x.shopping.custom.splice(i, 1); })}><Trash2 size={14} /></button></li>)}</ul><form className="mt-1 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!extra.trim()) return; update((x) => { x.shopping.custom.push(extra.trim()); }); setExtra(''); }}><input className="field" aria-label="Món cần mua thêm" placeholder="Ví dụ: muối i-ốt" value={extra} onChange={(e) => setExtra(e.target.value)} /><button className="btn btn-soft !px-3" aria-label="Thêm vào danh sách mua"><Plus size={17} /></button></form></section></div>
      <H2>Nước uống hôm nay</H2>
      <div className="grid gap-3 sm:grid-cols-2">{(['wife', 'husband'] as Person[]).map((p) => <div key={p} className="card p-4"><h3 className="mb-2 font-bold">{s.profile[p === 'wife' ? 'wifeName' : 'husbandName']}</h3><Water person={p} day={today()} /></div>)}</div>
      <p className="mt-2 text-sm text-ink-2">Nhu cầu nước tùy cân nặng, thời tiết và vận động nên ứng dụng không đặt sẵn con số. Nước tiểu vàng nhạt thường cho thấy uống đủ.</p>
      <details className="mt-8"><summary className="font-medium text-teal-700">Nguồn</summary><div className="mt-3"><SourceList ids={['moh1139', 'fdaFish', 'odsPreg', 'acogPre']} /></div></details>
    </Page>
  );
}
