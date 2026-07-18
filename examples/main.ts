import { Renderer } from '../src/index.js';
import { gallery } from './gallery.js';
import type { Draw, Frame } from './stage.js';
import { Stage } from './stage.js';

const canvas = document.querySelector<HTMLCanvasElement>('canvas');
const navigation = document.querySelector<HTMLElement>('nav');
if (!canvas) {
  throw new Error('Element missing');
}
if (!navigation) {
  throw new Error('Element missing');
}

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

let draw: Draw | undefined;
let last = 0;

function select() {
  const index = Math.max(
    0,
    gallery.findIndex((example) => location.hash === `#${example.id}`),
  );
  const example = gallery[index];

  stage.dispose();
  draw = example.create(stage);

  for (const link of navigation!.children) {
    link.removeAttribute('aria-current');
  }

  const active = navigation!.children[index];
  active.setAttribute('aria-current', 'page');

  paint();
}

function resize() {
  frame.width = canvas!.clientWidth;
  frame.height = canvas!.clientHeight;

  renderer.resize({
    width: frame.width,
    height: frame.height,
    pixelRatio: Math.min(devicePixelRatio, 2),
  });

  if (draw) {
    paint();
  }
}

function paint() {
  renderer.clear();
  draw?.(frame);
}

function animate(now: number) {
  frame.time += Math.min(0.05, (now - last) / 1000);
  last = now;
  paint();
  requestAnimationFrame(animate);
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

  paint();
});

window.addEventListener('hashchange', select);
window.addEventListener('resize', resize);

resize();
select();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  last = performance.now();
  requestAnimationFrame(animate);
}
