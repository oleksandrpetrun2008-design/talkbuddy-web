import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/TULKBUDDY1/', // Tento riadok zabezpečí správne cesty k súborom na GitHube
})