import { Component, type ReactNode } from 'react';
import { exportBackup } from '../lib/store';
import { download } from '../lib/download';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  declare props: { children: ReactNode };
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="mx-auto max-w-lg p-6 pt-20">
        <h1 className="text-2xl font-bold">Trang gặp lỗi</h1>
        <p className="mt-3 text-ink-2">Dữ liệu của bạn vẫn nằm trên thiết bị. Hãy tải bản sao lưu trước, rồi mở lại trang.</p>
        <p className="mt-3 rounded-xl bg-coral-50 p-3 text-sm break-words">{this.state.error.message}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-main" onClick={() => location.reload()}>Mở lại trang</button>
          <button className="btn btn-soft" onClick={() => exportBackup().then((b) => download(b, 'preconception-backup.json'))}>Tải bản sao lưu</button>
        </div>
      </main>
    );
  }
}
