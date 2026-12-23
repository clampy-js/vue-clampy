import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: 'src/index.js',
      name: 'VueClampy',
      formats: ['umd'],
      fileName: () => 'vue-clampy.js'
    },
    outDir: '.'
  }
});
