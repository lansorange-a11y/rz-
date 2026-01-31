
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 使用相对路径，确保在各种部署环境下资源都能找到
  base: './',
  build: {
    outDir: 'dist',
    // 确保生成 sourcemap 方便调试（可选）
    sourcemap: false,
    // 压缩混淆代码
    minify: 'esbuild',
  },
  server: {
    port: 3000
  }
});
