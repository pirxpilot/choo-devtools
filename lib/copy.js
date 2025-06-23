import pluck from 'plucker';
import stateCopy from 'state-copy';

export default function copy(...args) {
  let state = args[0];
  const isStateString = state && typeof state === 'string';
  const isChooPath = isStateString && args.length === 1 && state.startsWith('state.');

  if (!state || typeof state === 'function') state = window.choo.state;
  if (isChooPath) args.push({ state: window.choo.state });

  stateCopy(isStateString ? pluck.apply(this, args) : state);
}
