import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import framer from 'vite-plugin-framer'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), framer(), basicSsl()],
  build: {
    target: 'es2015'
  }
})
