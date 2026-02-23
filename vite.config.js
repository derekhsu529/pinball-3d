import { defineConfig } from 'vite';

export default defineConfig({
  // GitHub Pages 部署时需要设置 base 路径
  // 格式: /<仓库名>/
  base: '/pinball-3d/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
});
