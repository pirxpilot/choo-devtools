import nanobus from '@pirxpilot/nanobus';
import getAllRoutes from '@pirxpilot/wayfarer/get-all-routes';
import copy from './lib/copy.js';
import debug from './lib/debug.js';
import help from './lib/help.js';
import log from './lib/log.js';
import logger from './lib/logger.js';
import perf from './lib/perf.js';
import storage from './lib/storage.js';

export default function expose(opts = {}) {
  store.storeName = 'choo-devtools';
  return store;
  function store(state, emitter, app) {
    const localEmitter = nanobus();

    if (typeof window !== 'undefined') {
      logger(state, emitter, opts);
    }

    emitter.on('DOMContentLoaded', () => {
      if (typeof window === 'undefined') return;
      window.choo = {};

      window.choo.state = state;
      window.choo.emit = (...args) => emitter.emit.apply(emitter, args);
      window.choo.on = (eventName, listener) => emitter.on(eventName, listener);

      debug(state, emitter, app, localEmitter);

      log(state, emitter, app, localEmitter);
      perf(state, emitter, app, localEmitter);
      window.choo.copy = copy;
      if (app.router?.router) {
        window.choo.routes = Object.keys(getAllRoutes(app.router.router));
      }

      storage();
      help();
    });
  }
}
