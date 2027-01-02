import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import fs from 'fs';

try {
  const publicDir = path.resolve(process.cwd(), 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const srcImagesDir = path.resolve(process.cwd(), 'src/assets/images');
  if (fs.existsSync(srcImagesDir)) {
    const files = fs.readdirSync(srcImagesDir);
    files.forEach((file) => {
      // Find files starting with pain_point_
      if (file.startsWith('pain_point_') && file.endsWith('.png')) {
        const srcPath = path.join(srcImagesDir, file);
        // Extract clean name, e.g., pain_point_odor from pain_point_odor_1781072121296.png
        const match = file.match(/^(pain_point_[a-z]+)/);
        if (match) {
          const cleanName = match[1] + '.png';
          const destPath = path.join(publicDir, cleanName);
          fs.copyFileSync(srcPath, destPath);
          console.log(`Successfully mapped and copied: ${file} -> public/${cleanName}`);
        }
      }
    });
  }
} catch (err: any) {
  console.error('Error during auto-copying generated artifacts:', err);
}





export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          // Trang giới thiệu Cửu Mục (/) và Preconception Planner (/planner/)
          main: path.resolve(__dirname, 'index.html'),
          planner: path.resolve(__dirname, 'planner/index.html'),
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
