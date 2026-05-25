import Hooks from '@pirxpilot/choo-hooks';
import Nanologger from '@pirxpilot/nanologger';
import makeScheduler from '@pirxpilot/nanoscheduler';

const scheduler = makeScheduler();

export default function logger(_state, emitter, opts) {
  let initialRender = true;
  const hooks = Hooks(emitter);
  const log = new Nanologger('choo');

  hooks.on('log:debug', logger('debug'));
  hooks.on('log:info', logger('info'));
  hooks.on('log:warn', logger('warn'));
  hooks.on('log:error', logger('error'));
  hooks.on('log:fatal', logger('fatal'));

  hooks.on('event', (eventName, data, timing) => {
    if (opts.filter && !opts.filter(eventName, data, timing)) return;

    if (timing) {
      const duration = timing.duration.toFixed();
      const level = duration < 50 ? 'info' : 'warn';
      if (data !== undefined) logger(level)(eventName, data, `${duration}ms`);
      else logger(level)(eventName, `${duration}ms`);
    } else {
      if (data !== undefined) logger('info')(eventName, data);
      else logger('info')(eventName);
    }
  });

  hooks.on('unhandled', eventName => {
    logger('error')(`No listeners for ${eventName}`);
  });

  hooks.on('DOMContentLoaded', timing => {
    if (!timing) return logger('info')('DOMContentLoaded');
    const level = timing.interactive < 1000 ? 'info' : 'warn';
    logger(level)('DOMContentLoaded', `${timing.interactive}ms to interactive`);
  });

  hooks.on('render', timings => {
    if (!timings || !timings.render) return logger('info')('render');
    const duration = timings.render.duration.toFixed();
    let msg = 'render';

    if (initialRender) {
      initialRender = false;
      msg = `initial ${msg}`;
    }

    // each frame has 10ms available for userland stuff
    const fps = Math.min((600 / duration).toFixed(), 60);

    if (fps === 60) {
      logger('info')(msg, `${fps}fps`, `${duration}ms`);
    } else {
      const times = {
        render: `${timings.render.duration.toFixed()}ms`
      };
      if (timings.morph) times.morph = `${timings.morph.duration.toFixed()}ms`;
      logger('warn')(msg, `${fps}fps`, `${duration}ms`, times);
    }
  });

  hooks.on('resource-timing-buffer-full', () => {
    logger('error')("The browser's Resource Resource timing buffer is full. Cannot store any more timing information");
  });

  hooks.start();

  function logger(level) {
    return (...args) => {
      scheduler.push(() => {
        log[level].apply(log, args);
      });
    };
  }
}
