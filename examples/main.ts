import { Renderer } from '../src/index.js';
import { gallery } from './gallery.js';
import type { Draw, Frame } from './stage.js';
import { Stage } from './stage.js';

function findGalleryElements() {
  const canvas = document.querySelector<HTMLCanvasElement>('canvas');
  const navigation = document.querySelector<HTMLElement>('nav');
  if (!canvas) {
    throw new Error('Element missing');
  }
  if (!navigation) {
    throw new Error('Element missing');
  }

  return { canvas, navigation };
}

const { canvas, navigation } = findGalleryElements();
const renderer = new Renderer(canvas, {
  antialias: 'multisample',
});

const stage = new Stage(renderer);
const frame: Frame = {
  time: 0,
  width: 0,
  height: 0,
  pointer: [0.5, 0.5],
};

let drawExample: Draw | undefined;
let previousTimeMs = 0;

function selectExample() {
  const exampleIndex = Math.max(
    0,
    gallery.findIndex((example) => location.hash === `#${example.id}`),
  );
  const example = gallery[exampleIndex];

  stage.dispose();
  drawExample = example.create(stage);

  for (const link of navigation.children) {
    link.removeAttribute('aria-current');
  }

  const activeLink = navigation.children[exampleIndex];
  activeLink.setAttribute('aria-current', 'page');

  renderFrame();
}

function resizeCanvas() {
  frame.width = canvas.clientWidth;
  frame.height = canvas.clientHeight;

  renderer.resize({
    width: frame.width,
    height: frame.height,
    pixelRatio: Math.min(devicePixelRatio, 2),
  });

  if (drawExample) {
    renderFrame();
  }
}

function renderFrame() {
  renderer.clear();
  drawExample?.(frame);
}

function animateFrame(timestampMs: number) {
  frame.time += Math.min(0.05, (timestampMs - previousTimeMs) / 1000);
  previousTimeMs = timestampMs;
  renderFrame();
  requestAnimationFrame(animateFrame);
}

for (const { id, label } of gallery) {
  const link = document.createElement('a');
  link.href = `#${id}`;
  link.textContent = label;
  navigation.append(link);
}

window.addEventListener('pointermove', (event) => {
  frame.pointer[0] = event.clientX / frame.width;
  frame.pointer[1] = 1 - event.clientY / frame.height;

  renderFrame();
});

window.addEventListener('hashchange', selectExample);
window.addEventListener('resize', resizeCanvas);

resizeCanvas();
selectExample();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  previousTimeMs = performance.now();
  requestAnimationFrame(animateFrame);
}
