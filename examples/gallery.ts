import { rings } from './fullscreen-shader.js';
import { transition } from './image-transition.js';
import { distortion } from './mouse-distortion.js';
import { particles } from './particles.js';
import { cube } from './rotating-box.js';
import { poster } from './textured-plane.js';
import { basic } from './triangle.js';

export const gallery = [
  {
    id: 'mouse-distortion',
    label: 'Distortion',
    create: distortion,
  },

  {
    id: 'triangle',
    label: 'Triangle',
    create: basic,
  },

  {
    id: 'rotating-box',
    label: 'Box',
    create: cube,
  },

  {
    id: 'textured-plane',
    label: 'Texture',
    create: poster,
  },

  {
    id: 'particles',
    label: 'Particles',
    create: particles,
  },

  {
    id: 'fullscreen-shader',
    label: 'Shader',
    create: rings,
  },

  {
    id: 'image-transition',
    label: 'Transition',
    create: transition,
  },
];
