import Nanologger from '@pirxpilot/nanologger';
import makeScheduler from '@pirxpilot/nanoscheduler';
import clone from 'clone';
import removeItems from 'remove-array-items';

const scheduler = makeScheduler();
const _log = new Nanologger('choo');

const MAX_HISTORY_LENGTH = 150; // How many items we should keep around

export default function log(state, emitter, _app, localEmitter) {
  let shouldDebug = window.localStorage.logLevel === 'debug';
  const history = [];
  let i = 0;
  let shouldWarn = true;

  localEmitter.on('debug', bool => (shouldDebug = bool));

  window.choo._history = history;
  window.choo.history = showHistory;

  Object.defineProperty(window.choo, 'log', { get: showHistory, set: noop });
  Object.defineProperty(window.choo, 'history', { get: showHistory, set: noop });

  emitter.on('*', (name, data) => {
    i += 1;
    const entry = new Event(name, data, state);
    history.push(entry);
    scheduler.push(() => {
      const length = history.length;
      if (length > MAX_HISTORY_LENGTH) {
        removeItems(history, 0, length - MAX_HISTORY_LENGTH);
      }
    });
  });

  function showHistory() {
    setTimeout(() => {
      console.table(history);
    }, 0);
    const events = i === 1 ? 'event' : 'events';
    let msg = `${i} ${events} recorded, showing the last ${MAX_HISTORY_LENGTH}.`;
    if (shouldDebug === false) {
      msg += ' Enable state capture by calling `choo.debug`.';
    } else {
      msg += ' Disable state capture by calling `choo.debug = false`.';
    }
    return msg;
  }

  function Event(name, data, state) {
    this.name = name;
    this.data = data === undefined ? '<no data>' : data;
    this.state = shouldDebug ? tryClone(state) : '<disabled>';
  }

  function tryClone(state) {
    try {
      const _state = clone(state);
      if (!shouldWarn) shouldWarn = true;
      return _state;
    } catch {
      if (shouldWarn) {
        _log.warn('Could not clone your app state. Make sure to have a serializable state so it can be cloned');
        shouldWarn = false;
      }
      return '<unserializable>';
    }
  }
}

function noop() {}
