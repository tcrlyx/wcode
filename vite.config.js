import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// 移除 @crxjs/vite-plugin 相关导入和配置
// import { crx } from '@crxjs/vite-plugin'
// import manifest from './manifest.json'

export default defineConfig({
  plugins: [
    vue(),
    // 移除 crx 插件：crx({ manifest }),
    // 移除 singlefile 插件（扩展用，网页不需要）
    // viteSingleFile()
  ],
  // 配置基础路径（部署到服务器根目录则用 '/'，子目录则填对应路径，比如 '/my-app/'）
  base: '/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src') // 可选，方便路径引用
    }
  },
  build: {
    // 网页打包默认输出到 dist 目录，无需额外配置
    outDir: 'dist',
    emptyOutDir: true // 打包前清空 dist 目录
  },
  server:{
    host: '0.0.0.0',
    port: 8080
  }
})