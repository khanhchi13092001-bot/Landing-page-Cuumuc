import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ARTICLE, ARTICLES, type Article } from '../content/articles';
import { CHECKED, SOURCES } from '../content/sources';
import { fmt } from '../lib/dates';
import { BASIS_LABEL, EVIDENCE_LABEL, fold, PRIORITY_LABEL } from '../lib/text';
import type { Evidence, Priority } from '../types';
import { EvidenceBadge, H2, Note, Page, PriorityBadge, Segmented, SourceList } from '../components/ui';

function Reader({ a }: { a: Article }) {
  const top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { top.current?.closest('main')?.scrollTo(0, 0); }, [a.id]);
  return (
    <article className="mx-auto max-w-[68ch] px-5 pt-6 pb-16">
      <a href="#/tai-lieu" className="link inline-flex min-h-10 items-center gap-1.5"><ArrowLeft size={16} />Tất cả bài viết</a>
      <h1 ref={top} className="mt-3 text-3xl font-bold text-teal-950">{a.title}</h1><p className="text-ink-2" lang="en">{a.en}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2"><EvidenceBadge e={a.evidence} /><span className="text-sm text-ink-2">Kiểm tra ngày {fmt(a.checked)}</span></div>
      <p className="mt-5 text-lg leading-relaxed">{a.lead}</p>
      {a.sections.map(([h, ps]) => <section key={h}><h2 className="mt-8 mb-2 text-xl font-bold text-teal-950">{h}</h2>{ps.map((p) => <p key={p.slice(0, 40)} className="mb-3 leading-[1.75]">{p}</p>)}</section>)}
      <div className="mt-8"><Note>Bài viết cung cấp thông tin chung, không thay thế tư vấn của bác sĩ cho trường hợp của bạn. <a className="link" href={`#/mindmap/${a.nodeId}`}>Xem trong mindmap</a></Note></div>
      <h2 className="mt-8 mb-3 text-xl font-bold text-teal-950">Nguồn</h2><SourceList ids={a.src} />
    </article>
  );
}

export default function MedicalLibrary({ param }: { param: string }) {
  const [topic, setTopic] = useState<'all' | Article['topic']>('all');
  const [q, setQ] = useState('');
  const a = ARTICLE.get(param);
  if (a) return <Reader a={a} />;
  const list = ARTICLES.filter((x) => (topic === 'all' || x.topic === topic) && (!q.trim() || fold([x.title, x.en, x.lead, ...x.sections.flatMap(([h, p]) => [h, ...p])].join(' ')).includes(fold(q.trim()))));
  const topics = [...new Set(ARTICLES.map((x) => x.topic))];
  const sources = Object.values(SOURCES).sort((x, y) => x.rank - y.rank || x.org.localeCompare(y.org));
  return (
    <Page title="Tài liệu y khoa" en="Health knowledge library" lead="15 bài ngắn bằng tiếng Việt, kèm thuật ngữ tiếng Anh để hai bạn tra cứu thêm.">
      {param && <div className="mb-4"><Note kind="warn">Không tìm thấy bài viết này. Chọn một bài bên dưới.</Note></div>}
      <div className="flex flex-wrap gap-3"><Segmented label="Chủ đề" value={topic} onChange={setTopic} options={[['all', 'Tất cả'], ...topics.map((t): [Article['topic'], string] => [t, t])]} /><input type="search" className="field sm:!w-64" placeholder="Tìm trong bài viết…" aria-label="Tìm trong bài viết" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <ul className="card mt-4 divide-y divide-line">{list.map((x) => <li key={x.id}><a href={`#/tai-lieu/${x.id}`} className="grid gap-x-6 gap-y-1 p-4 transition-colors hover:bg-teal-50 sm:grid-cols-[15rem_minmax(0,1fr)] sm:p-5"><span><b className="font-head text-teal-950">{x.title}</b><span className="block text-sm text-ink-2" lang="en">{x.en}</span></span><span className="leading-relaxed">{x.lead}<span className="mt-1 block text-sm text-ink-2">Bằng chứng: {EVIDENCE_LABEL[x.evidence][0].toLowerCase()} · {x.src.length} nguồn</span></span></a></li>)}{!list.length && <li className="p-6 text-center text-ink-2">Không có bài nào khớp.</li>}</ul>
      <H2>Cách đọc các nhãn</H2>
      <div className="card grid gap-6 p-5 md:grid-cols-3">
        <section><h3 className="mb-2 font-bold">Mức bằng chứng</h3><dl className="space-y-2 text-sm">{(Object.keys(EVIDENCE_LABEL) as Evidence[]).map((e) => <div key={e}><dt className="font-semibold">{EVIDENCE_LABEL[e][0]}</dt><dd className="text-ink-2">{EVIDENCE_LABEL[e][1]}</dd></div>)}</dl></section>
        <section><h3 className="mb-2 font-bold">Mức ưu tiên</h3><dl className="space-y-2 text-sm">{(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => <div key={p}><dt><PriorityBadge p={p} /></dt><dd className="mt-0.5 text-ink-2">{PRIORITY_LABEL[p][1]}</dd></div>)}</dl></section>
        <section><h3 className="mb-2 font-bold">Loại nội dung</h3><dl className="space-y-2 text-sm"><div><dt className="font-semibold">{BASIS_LABEL.official}</dt><dd className="text-ink-2">Có trong khuyến cáo của cơ quan y tế</dd></div><div><dt className="font-semibold">{BASIS_LABEL.case}</dt><dd className="text-ink-2">Phụ thuộc nguy cơ và hoàn cảnh từng người</dd></div><div><dt className="font-semibold">{BASIS_LABEL.confirm}</dt><dd className="text-ink-2">Chưa đủ căn cứ để tự làm theo</dd></div></dl><p className="mt-3 text-xs text-ink-2">Các nhãn do ứng dụng quy ước để dễ đọc, không phải hệ GRADE chính thức.</p></section>
      </div>
      <H2>Toàn bộ nguồn ({sources.length})</H2>
      <div className="mb-3"><Note kind="warn">Kiểm tra ngày {fmt(CHECKED)}. Hai quyết định của Bộ Y tế đã được đọc toàn văn; các nguồn còn lại được đối chiếu qua trích đoạn từ công cụ tìm kiếm, chưa đọc toàn văn. Trước quyết định y tế, hãy mở liên kết gốc hoặc hỏi bác sĩ.</Note></div>
      <ul className="card divide-y divide-line">{sources.map((x) => <li key={x.url} className="grid gap-1 p-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-5"><span className="text-sm font-semibold text-teal-900">{x.org}</span><span className="min-w-0"><a href={x.url} target="_blank" rel="noopener noreferrer" className="link break-words">{x.title} <ExternalLink size={12} className="inline" aria-label="mở trang mới" /></a><span className="block text-sm text-ink-2">{x.date ? `Xuất bản hoặc cập nhật: ${x.date}` : 'Chưa xác định ngày cập nhật'}{x.note && ` · ${x.note}`}</span></span></li>)}</ul>
    </Page>
  );
}
