export function createLandscape(theme: 'dusk' | 'dawn') {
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

  for (let layerIndex = 0; layerIndex < 7; layerIndex++) {
    drawRidge(context, layerIndex, theme);
  }

  return canvas;
}

function drawRidge(context: CanvasRenderingContext2D, layerIndex: number, theme: string) {
  const offset = theme === 'dusk' ? 0 : 2;
  context.fillStyle = `hsl(${268 + layerIndex * 6 - offset * 32} 48% ${48 - layerIndex * 6}%)`;
  context.beginPath();
  context.moveTo(0, 600);

  for (let x = 0; x <= 900; x++) {
    const phase = x / 120 + layerIndex + offset;
    context.lineTo(
      x,
      320 +
        layerIndex * 37 +
        34 * Math.sin(phase) +
        12 * Math.cos(2.4 * phase) +
        4 * Math.cos(7 * phase),
    );
  }

  context.lineTo(900, 600);
  context.fill();
}
