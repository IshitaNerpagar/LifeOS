import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[/\\](?:react|react-dom|scheduler)[/\\]/,
              priority: 40,
            },
            {
              name: 'vendor-supabase',
              test: /node_modules[/\\]@supabase[/\\]/,
              priority: 30,
            },
            {
              name: 'vendor-charts',
              test: /node_modules[/\\](?:recharts|d3-|victory-vendor)[/\\]/,
              priority: 25,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[/\\]lucide-react[/\\]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
})
