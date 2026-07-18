export function landscape(theme: 'dusk' | 'dawn') {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 600;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D unavailable');
  }

  const sky = context.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, theme === 'dusk' ? '#422388' : '#13528d');
  sky.addColorStop(1, theme === 'dusk' ? '#ff8140' : '#baffdc');
  context.fillStyle = sky;
  context.fillRect(0, 0, 900, 600);

  context.fillStyle = '#ffedcd';
  context.beginPath();
  context.arc(theme === 'dusk' ? 550 : 330, 245, 95, 0, Math.PI * 2);
  context.fill();

  for (let layer = 0; layer < 7; layer++) {
    ridge(context, layer, theme);
  }

  return canvas;
}

function ridge(context: CanvasRenderingContext2D, layer: number, theme: string) {
  const offset = theme === 'dusk' ? 0 : 2;
  context.fillStyle = `hsl(${268 + layer * 6 - offset * 32} 48% ${48 - layer * 6}%)`;
  context.beginPath();
  context.moveTo(0, 600);

  for (let x = 0; x <= 900; x++) {
    const t = x / 120 + layer + offset;
    context.lineTo(
      x,
      320 + layer * 37 + 34 * Math.sin(t) + 12 * Math.cos(2.4 * t) + 4 * Math.cos(7 * t),
    );
  }

  context.lineTo(900, 600);
  context.fill();
}
