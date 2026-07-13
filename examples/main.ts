import { Renderer } from '../src/index.js'
import { gallery } from './gallery.js'
import { type Draw, type Frame, Stage } from './stage.js'

function required<T extends Element>(element: T | null): T {
  if (!element) {
    throw new Error('Missing gallery element')
  }

  return element
}

const canvas = required(document.querySelector('canvas'))
const navigation = required(document.querySelector('nav'))
const toggle = required(document.querySelector('button'))
const symbol = required(toggle.querySelector('path'))
const status = required(document.querySelector('#status'))

const frame: Frame = { time: 0, width: 0, height: 0, pointer: [0.5, 0.5] }
const renderer = new Renderer(canvas, { antialias: 'multisample' })
const stage = new Stage(renderer)

let draw: Draw | undefined
let last = 0
let frames = 0
let sample = 0
let request: number | undefined

function select() {
  const index = Math.max(
    0,
    gallery.findIndex((example) => location.hash === `#${example.id}`),
  )
  const example = gallery[index]

  stage.dispose()
  draw = example.create(stage)

  required(document.querySelector('#number')).textContent = `0${index + 1} / 0${gallery.length}`
  required(document.querySelector('h1')).textContent = example.name
  required(document.querySelector('p')).textContent = example.caption

  for (const link of navigation.children) {
    link.removeAttribute('aria-current')
  }

  const active = navigation.children[index]
  active.setAttribute('aria-current', 'page')
  active.scrollIntoView({ inline: 'nearest', block: 'nearest' })

  paint()
}

function resize() {
  frame.width = canvas.clientWidth
  frame.height = canvas.clientHeight

  renderer.resize({
    width: frame.width,
    height: frame.height,
    'pixel-ratio': Math.min(devicePixelRatio, 2),
  })

  if (draw) {
    paint()
  }
}

function paint() {
  renderer.clear()
  draw?.(frame)
}

function animate(now: number) {
  frame.time += Math.min(0.05, (now - last) / 1000)
  last = now
  paint()

  frames++
  if (now - sample >= 750) {
    status.textContent = `${Math.round((1000 * frames) / (now - sample))} FPS`
    frames = 0
    sample = now
  }

  request = requestAnimationFrame(animate)
}

function playback() {
  if (request !== undefined) {
    cancelAnimationFrame(request)
    request = undefined

    status.textContent = 'Paused'
    toggle.title = 'Play animation'
    symbol.setAttribute('d', 'M5 3L17 10 5 17Z')
  } else {
    last = sample = performance.now()
    frames = 0

    status.textContent = 'Live'
    toggle.title = 'Pause animation'
    symbol.setAttribute('d', 'M5 4H8V16H5ZM12 4H15V16H12Z')
    request = requestAnimationFrame(animate)
  }

  toggle.setAttribute('aria-label', toggle.title)
}

for (const { id, label, icon } of gallery) {
  const link = document.createElement('a')
  link.href = `#${id}`
  link.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg>${label}`
  navigation.append(link)
}

window.addEventListener('pointermove', (event) => {
  frame.pointer[0] = event.clientX / frame.width
  frame.pointer[1] = 1 - event.clientY / frame.height

  if (request === undefined) {
    paint()
  }
})

window.addEventListener('hashchange', select)
window.addEventListener('resize', resize)
toggle.addEventListener('click', playback)

resize()
select()
playback()

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  playback()
}
