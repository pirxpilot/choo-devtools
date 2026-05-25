import assert from '@pirxpilot/nanoassert';
import Nanologger from '@pirxpilot/nanologger';
import onChange from '@pirxpilot/object-change-callsite';

const enabledMessage = 'Debugging enabled. To disable run: `choo.debug = false`';
const disabledMessage = 'Debugging disabled. We hope it was helpful! 🙌';

export default function debug(state, _emitter, app, localEmitter) {
  const log = new Nanologger('choo-devtools');
  let enabled = window.localStorage.logLevel === 'debug';
  if (enabled) log.info(enabledMessage);

  state = onChange(state, (attr, value, callsite) => {
    if (!enabled) return;
    callsite = callsite.split('\n')[1].replace(/^ +/, '');
    log.info(`state.${attr}`, value, `\n${callsite}`);
  });

  app.state = state;

  Object.defineProperty(window.choo, 'debug', {
    get: () => {
      window.localStorage.logLevel = 'debug';
      localEmitter.emit('debug', true);
      enabled = true;
      return enabledMessage;
    },
    set: bool => {
      assert.equal(typeof bool, 'boolean', 'choo-devtools.debug: bool should be type boolean');
      window.localStorage.logLevel = bool ? 'debug' : 'info';
      enabled = bool;
      localEmitter.emit('debug', enabled);
      if (enabled) log.info(enabledMessage);
      else log.info(disabledMessage);
    }
  });
}
