// The sound board: a page of the dev server, one row for each sound with its cause and a
// button that plays it. Not part of the build.
import { audio } from '../../src/audio/audio';
import { SOUND_IDS } from '../../src/audio/sounds';
import type { SoundId } from '../../src/audio/sounds';

const CAUSE: Record<SoundId, string> = {
  throw: 'She throws',
  pop: 'An enemy is defeated',
  hurt: 'Her health drops',
  dash: 'A dash starts',
  curlCharge: 'She starts to charge the curl',
  curlRelease: 'She lets go of the curl',
  curlBlast: 'The curl blast',
  chest: 'A chest appears',
  itemCommon: 'A common item is found',
  itemRare: 'A rare item is found',
  itemLegendary: 'A legendary item is found',
  treat: 'A treat heals her',
  revive: 'The necklace revives her',
  portal: 'The portal opens',
  warp: 'A new stage starts',
  fanfare: 'She completes a lap',
  over: 'The run is over',
  snap: 'A branch breaks',
  creak: 'Thin ice gives way',
  splash: 'She falls through the ice',
  plop: 'A snowman sinks',
  hail: 'A gust of hail starts to fall',
  ring: 'The clock goes off',
  horn: 'A car is coming',
  bell: 'The tram is coming',
  boom: 'The pump blast',
  leapReady: 'A wolf gets ready to leap',
  leap: 'The wolf leaps',
  stab: 'A dagger elf stabs',
  huntSnake: 'A tinsel snake or a light hunter is coming',
  huntCat: 'The Yule Cat or a middle hunter is coming',
  huntKrampus: 'Krampus or a heavy hunter is coming',
  wrap: 'The tinsel snake wraps round her',
  purr: 'The Yule Cat takes her for a cat',
  chain: 'Krampus throws his chain',
  slam: 'The pike, the stamp, or a cannon ball strikes the ground',
  cannon: 'Captain Kidd fires',
  steal: 'The gull steals a dash',
  zap: 'The jumper cables shock her',
  click: 'A menu button is pressed',
};

const PLAY =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>';

const list = document.getElementById('list')!;
for (const id of SOUND_IDS) {
  const row = document.createElement('li');
  const name = document.createElement('code');
  name.textContent = id;
  const cause = document.createElement('span');
  cause.textContent = CAUSE[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `Play ${id}`);
  button.title = `Play ${id}`;
  button.innerHTML = PLAY;
  button.addEventListener('click', () => {
    audio.unlock();
    audio.play(id);
  });
  row.append(name, cause, button);
  list.append(row);
}
