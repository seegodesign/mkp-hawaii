import { isAbsolute, relative, resolve } from 'node:path';

/** Refresh pages whose Tina content is fetched over HTTP instead of imported by Vite. */
export default function contentReload() {
  /** @type {import('vite').Plugin} */
  const plugin = {
    name: 'mkp-content-reload',
    apply: 'serve',
    configureServer(server) {
      const contentDir = resolve(server.config.root, 'content');
      /** @type {ReturnType<typeof setTimeout> | undefined} */
      let timer;

      /** @param {string} file */
      const reload = (file) => {
        const path = relative(contentDir, file);
        if (isAbsolute(path) || path.startsWith('..') || !(/\.(md|json)$/.test(path))) return;

        // Coalesce editor writes and give Tina's local index time to update.
        clearTimeout(timer);
        timer = setTimeout(() => {
          server.ws.send({ type: 'full-reload', path: '*' });
        }, 500);
      };

      server.watcher.add(contentDir);
      server.watcher.on('add', reload);
      server.watcher.on('change', reload);
      server.watcher.on('unlink', reload);
      server.httpServer?.once('close', () => {
        clearTimeout(timer);
        server.watcher.off('add', reload);
        server.watcher.off('change', reload);
        server.watcher.off('unlink', reload);
      });
    },
  };
  return plugin;
}
