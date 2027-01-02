import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Đóng gói Planner thành một tệp HTML duy nhất, mở trực tiếp được khi không có mạng. */
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  publicDir: false,
  build: { outDir: 'dist-planner', emptyOutDir: true, rollupOptions: { input: path.resolve(__dirname, 'planner/index.html') } },
});
