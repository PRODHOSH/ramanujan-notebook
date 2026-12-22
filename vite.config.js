import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    chunkSizeWarningLimit: 2000,
    target: 'es2022',
    // libraries rarely change, so keep them in their own long-cached file
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'lib', test: /node_modules/ }] } } },
  },
  server: { watch: { ignored: ['**/tools/**'] } },
});
