import { defineConfig } from 'vite';
import { resolve } from 'path';

function makerRedirect() {
  const handler = (req, res, next) => {
    if (req.url === '/maker') {
      res.statusCode = 302;
      res.setHeader('Location', '/maker/');
      res.end();
      return;
    }
    next();
  };

  return {
    name: 'maker-redirect',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig({
  root: resolve(__dirname),
  plugins: [makerRedirect()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        maker: resolve(__dirname, 'maker/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});
