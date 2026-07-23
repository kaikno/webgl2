import { createRingsExample } from './fullscreen-shader.js';
import { createTransitionExample } from './image-transition.js';
import { createDistortionExample } from './mouse-distortion.js';
import { createParticlesExample } from './particles.js';
import { createBoxExample } from './rotating-box.js';
import { createTextureExample } from './textured-plane.js';
import { createTriangleExample } from './triangle.js';

export const gallery = [
  {
    id: 'mouse-distortion',
    label: 'Distortion',
    create: createDistortionExample,
  },

  {
    id: 'triangle',
    label: 'Triangle',
    create: createTriangleExample,
  },

  {
    id: 'rotating-box',
    label: 'Box',
    create: createBoxExample,
  },

  {
    id: 'textured-plane',
    label: 'Texture',
    create: createTextureExample,
  },

  {
    id: 'particles',
    label: 'Particles',
    create: createParticlesExample,
  },

  {
    id: 'fullscreen-shader',
    label: 'Shader',
    create: createRingsExample,
  },

  {
    id: 'image-transition',
    label: 'Transition',
    create: createTransitionExample,
  },
];
