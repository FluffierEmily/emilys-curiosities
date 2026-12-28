// @vitest-environment node
import { groundArt } from '../../art/ground/index';
import { drawGround, type GroundTexels } from '../../art/ground/texels';
import { createGroundSource } from '../../engine/ground';
import { levelOf } from '../../game';

// The real picture is not needed here: a call of it means that the main thread drew.
vi.mock('../../art/ground/index', () => ({ groundArt: vi.fn(() => ({ width: 1, height: 1, pixels: new Int32Array(1), sheer: new Uint8Array(1) })) }));

const workers: FakeWorker[] = [];
class FakeWorker {
  onmessage: ((event: { data: GroundTexels }) => void) | null = null;
  onerror: (() => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();
  constructor() {
    workers.push(this);
  }
}

beforeEach(() => {
  workers.length = 0;
  vi.mocked(groundArt).mockClear();
  vi.stubGlobal('Worker', FakeWorker);
});
afterEach(() => vi.unstubAllGlobals());

test('the ground of the next stage comes from the worker, and the last stage leads to the first', () => {
  const source = createGroundSource();
  source.take('sandyHook');
  expect(workers[0]!.postMessage).toHaveBeenCalledWith('suburb');
  const drawn = { texels: new Uint8Array(4), waves: [], boulders: {}, night: null };
  workers[0]!.onmessage!({ data: drawn });
  expect(source.take('suburb')).toBe(drawn);
  expect(groundArt).toHaveBeenCalledTimes(1);
  expect(workers[1]!.postMessage).toHaveBeenCalledWith('forest');
});

test('with a worker that fails or is late, the ground is drawn at once', () => {
  const source = createGroundSource();
  source.take('forest');
  workers[0]!.onerror!();
  expect(source.take('lake')).toEqual(drawGround(levelOf({ biome: 'lake' })));
  source.take('dresden');
  expect(workers[1]!.terminate).toHaveBeenCalled();
  source.destroy();
  expect(workers[2]!.terminate).toHaveBeenCalled();
});
