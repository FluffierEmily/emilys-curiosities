// The room of the cabin: every layer, light, and snow box of the scene.
import { createArt } from '../canvas.ts';
import { CENTRE, SCENE, sameBox, trim } from './kit.ts';
import { fireLayer, steamLayer, tvLayer, twinkleLayer } from './room-anim.ts';
import { BACK_EDGE, drawCouch, drawRug, drawSeatShade, drawTable } from './room-couch.ts';
import { FIREBOX, GARLAND_LIGHTS, TV_BOX, drawHearth } from './room-hearth.ts';
import { HAND_ORDER, HAND_POSES, drawCat, drawCouple, drawHand } from './room-people.ts';
import { BEAM_LIGHTS, TREE_LIGHTS, WINDOW, drawFirewood, drawTree, drawTrusses, drawWindow } from './room-props.ts';
import { drawShell } from './room-shell.ts';
import { SIDE_WINDOW, drawBehind, drawBookshelf, drawRightWall, drawSideTable, drawThrow } from './room-sides.ts';
import type { CutsceneArt, CutsceneLayer } from './types.ts';

/** `count` times the frame `frame`, for the order of a layer. */
function hold(frame: number, count: number): number[] {
  return new Array<number>(count).fill(frame);
}

/**
 * The room: the fireplace wall with the TV, and the four on the couch, seen from behind and
 * above. The layers `couple`, `emilyHand`, `ricky`, and `blue` are the two women and the cats.
 */
export function roomScene(): CutsceneArt {
  const base = createArt(SCENE, SCENE);
  drawShell(base);
  drawBookshelf(base);
  drawRightWall(base);
  drawWindow(base);
  drawFirewood(base);
  drawHearth(base);
  drawTrusses(base);
  drawTree(base);
  drawRug(base);
  drawTable(base);
  const lantern = drawSideTable(base);
  drawCouch(base);
  drawSeatShade(base);
  drawThrow(base);
  drawBehind(base);

  const coupleArt = createArt(SCENE, SCENE);
  drawCouple(coupleArt, BACK_EDGE);
  const couple = trim(coupleArt);

  // Emily's hand pats her wife's head, strokes her hair, and plays with it.
  const hand = sameBox(
    HAND_POSES.map((pose) => {
      const art = createArt(SCENE, SCENE);
      drawHand(art, pose);
      return art;
    }),
  );

  const catY = BACK_EDGE - 17;
  const layers: CutsceneLayer[] = [
    { name: 'room', x: 0, y: 0, frames: [base] },
    fireLayer(),
    tvLayer(),
    twinkleLayer('garlandLights', base, GARLAND_LIGHTS.map(([x, y]) => ({ x, y, color: 0xffe89a })), 3, 700, 0.25),
    twinkleLayer('beamLights', base, BEAM_LIGHTS, 4, 520, 0.2),
    twinkleLayer('treeLights', base, TREE_LIGHTS, 4, 430),
    steamLayer(base),
    { name: 'couple', x: couple.x, y: couple.y, frames: [couple.art] },
    { name: 'emilyHand', ...hand, order: [...HAND_ORDER], beat: 140 },
    // Ricky breathes. Blue breathes too, and now and then flicks her tail or turns an ear.
    { name: 'ricky', x: 158, y: catY, frames: [drawCat({}, true, false), drawCat({ breath: true }, true, false)], order: [...hold(0, 5), ...hold(1, 5)], beat: 330 },
    {
      name: 'blue',
      x: 251,
      y: catY,
      frames: [drawCat({}, false, true), drawCat({ breath: true }, false, true), drawCat({ tail: true }, false, true), drawCat({ ear: true }, false, true)],
      order: [...hold(1, 6), ...hold(0, 6), ...hold(1, 6), 0, 2, 0, 2, 0, 0, ...hold(1, 6), ...hold(0, 6), ...hold(1, 6), 0, 0, 3, 3, 0, 3, 0, 0],
      beat: 280,
    },
  ];

  return {
    width: SCENE,
    height: SCENE,
    centreX: CENTRE,
    centreY: CENTRE,
    layers,
    walkers: [],
    lights: [
      // The fire: a wide glow over the floor and the couch, and a hot heart in the firebox.
      { x: 220, y: FIREBOX.y + 22, halfW: 120, halfH: 86, color: 0xff9440, alpha: 0.2, flicker: 0.3 },
      { x: 220, y: FIREBOX.y + 18, halfW: 30, halfH: 22, color: 0xffc060, alpha: 0.3, flicker: 0.5 },
      // The TV, the tree, and the moon in the window.
      { x: TV_BOX.x + TV_BOX.width / 2, y: TV_BOX.y + TV_BOX.height / 2, halfW: 58, halfH: 36, color: 0x7aa8e8, alpha: 0.16, flicker: 0.12 },
      { x: 285, y: 188, halfW: 36, halfH: 48, color: 0xffd080, alpha: 0.12, flicker: 0.2 },
      { x: WINDOW.x + 15, y: WINDOW.y + 22, halfW: 30, halfH: 36, color: 0x6c86b4, alpha: 0.1, flicker: 0 },
      // The candle in the lantern beside the couch.
      { x: lantern.x, y: lantern.y, halfW: 26, halfH: 22, color: 0xffc060, alpha: 0.22, flicker: 0.25 },
    ],
    snow: [
      { x: WINDOW.x, y: WINDOW.y, width: WINDOW.width, height: WINDOW.height },
      { ...SIDE_WINDOW },
    ],
  };
}
