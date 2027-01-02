import { lazy, Suspense, useEffect, useRef, useState, type ComponentType } from 'react';
import { Apple, BookOpen, CalendarRange, CheckSquare, HeartPulse, LayoutDashboard, Menu, Moon, Network, Pill, Settings as Cog, Stethoscope, Syringe } from 'lucide-react';
import { useRoute } from './lib/router';
import { useStore, useStoreError } from './lib/store';
import { Modal, Note, Toaster } from './components/ui';
import Dashboard from './pages/Dashboard';
import Timeline from './pages/Timeline';
import Checklist from './pages/Checklist';
import VaccineTracker from './pages/VaccineTracker';
import SupplementTracker from './pages/SupplementTracker';
import ExamPage from './pages/ExamPage';
import MedicalLibrary from './pages/MedicalLibrary';
import NutritionPage from './pages/NutritionPage';
import LifestylePage from './pages/LifestylePage';
import CyclePage from './pages/CyclePage';
import Settings from './pages/Settings';

const Mindmap = lazy(() => import('./components/Mindmap'));

interface Item { path: string; label: string; short?: string; icon: typeof Menu; page: ComponentType<{ param: string }> }
const MAIN: Item[] = [
  { path: 'tong-quan', label: 'Tổng quan', icon: LayoutDashboard, page: Dashboard },
  { path: 'mindmap', label: 'Mindmap', icon: Network, page: Mindmap },
  { path: 'ke-hoach', label: 'Kế hoạch 6 tháng', short: 'Kế hoạch', icon: CalendarRange, page: Timeline },
  { path: 'tiem-chung', label: 'Tiêm chủng', icon: Syringe, page: VaccineTracker },
  { path: 'vi-chat', label: 'Vi chất', icon: Pill, page: SupplementTracker },
  { path: 'kham', label: 'Khám sức khỏe', icon: Stethoscope, page: ExamPage },
  { path: 'tai-lieu', label: 'Tài liệu y khoa', icon: BookOpen, page: MedicalLibrary },
];
const TOOLS: Item[] = [
  { path: 'checklist', label: 'Checklist', icon: CheckSquare, page: Checklist },
  { path: 'dinh-duong', label: 'Dinh dưỡng', icon: Apple, page: NutritionPage },
  { path: 'loi-song', label: 'Lối sống', icon: Moon, page: LifestylePage },
  { path: 'chu-ky', label: 'Chu kỳ', icon: HeartPulse, page: CyclePage },
  { path: 'cai-dat', label: 'Cài đặt & sao lưu', icon: Cog, page: Settings },
];
const ALL = [...MAIN, ...TOOLS];
const BOTTOM = ['tong-quan', 'mindmap', 'ke-hoach', 'checklist'].map((p) => ALL.find((x) => x.path === p)!);

function NavLink({ item, active, onClick }: { item: Item; active: boolean; onClick?: () => void }) {
  const I = item.icon;
  return <a href={`#/${item.path}`} onClick={onClick} aria-current={active ? 'page' : undefined} className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-[14.5px] transition-colors ${active ? 'bg-teal-800 font-semibold text-white' : 'text-ink-2 hover:bg-teal-50 hover:text-teal-900'}`}><I size={18} aria-hidden />{item.label}</a>;
}

export default function App() {
  const { page, param } = useRoute();
  const { profile, pregnancy } = useStore();
  const error = useStoreError();
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const item = ALL.find((x) => x.path === page);
  const Current = item?.page;
  useEffect(() => { main.current?.scrollTo(0, 0); document.title = `${item?.label ?? 'Không tìm thấy'} · Preconception Planner 2027`; }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = (onClick?: () => void) => <><nav aria-label="Chính" className="space-y-0.5">{MAIN.map((i) => <NavLink key={i.path} item={i} active={i.path === page} onClick={onClick} />)}</nav><p className="mt-5 mb-1.5 px-3 text-xs font-semibold text-ink-2">Công cụ</p><nav aria-label="Công cụ" className="space-y-0.5">{TOOLS.map((i) => <NavLink key={i.path} item={i} active={i.path === page} onClick={onClick} />)}</nav></>;
  return (
    <div className="flex h-dvh overflow-hidden print:block print:h-auto print:overflow-visible">
      <a href="#noi-dung" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:bg-white focus:p-3">Bỏ qua điều hướng</a>
      <aside className="no-print hidden w-60 shrink-0 flex-col overflow-y-auto border-r border-line bg-card p-3 lg:flex">
        <a href="#/tong-quan" className="mb-4 flex items-center gap-2.5 px-2 pt-2"><Logo /><span className="font-head text-[15px] leading-tight font-bold text-teal-950">Preconception<br />Planner 2027</span></a>
        {groups()}
        <p className="mt-auto px-3 pt-6 pb-1 text-xs leading-relaxed text-ink-2">{profile.wifeName} và {profile.husbandName}. Dữ liệu chỉ lưu trên thiết bị này.</p>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {error && <div className="no-print p-3"><Note kind="error">{error} <a className="link" href="#/cai-dat">Mở trang sao lưu</a></Note></div>}
        {pregnancy && page !== 'chu-ky' && <div className="no-print border-b border-line bg-coral-50 px-4 py-2 text-sm"><b>Đang ở chế độ đã có thai.</b> Không tiêm vaccine sống (MMR, thủy đậu), hoãn HPV. <a className="link" href="#/chu-ky">Xem việc cần làm</a></div>}
        <main id="noi-dung" ref={main} tabIndex={-1} className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-none print:overflow-visible">
          {Current ? <Suspense fallback={<p className="p-8 text-ink-2">Đang mở bản đồ…</p>}><Current key={page} param={param} /></Suspense> : <div className="mx-auto max-w-lg p-8 pt-16"><h1 className="text-2xl font-bold">Không có trang này</h1><p className="mt-2 text-ink-2">Liên kết có thể đã cũ hoặc gõ sai.</p><a href="#/tong-quan" className="btn btn-main mt-5">Về Tổng quan</a></div>}
        </main>
        <nav aria-label="Điều hướng nhanh" className="no-print grid shrink-0 grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
          {BOTTOM.map(({ path, label, short, icon: I }) => <a key={path} href={`#/${path}`} aria-current={path === page ? 'page' : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11.5px] ${path === page ? 'font-bold text-teal-800' : 'text-ink-2'}`}><I size={21} aria-hidden />{short ?? label}</a>)}
          <button onClick={() => setMenu(true)} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11.5px] ${BOTTOM.some((b) => b.path === page) ? 'text-ink-2' : 'font-bold text-teal-800'}`}><Menu size={21} aria-hidden />Thêm</button>
        </nav>
      </div>
      {menu && <Modal title="Tất cả mục" variant="sheet" onClose={() => setMenu(false)}>{groups(() => setMenu(false))}</Modal>}
      <Toaster />
    </div>
  );
}
export const Logo = () => <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden><rect width="32" height="32" rx="9" fill="#12555a" /><circle cx="12.5" cy="16" r="5.5" fill="#b9a9d6" /><circle cx="19.5" cy="16" r="5.5" fill="#8fb0cc" fillOpacity=".85" /></svg>;
