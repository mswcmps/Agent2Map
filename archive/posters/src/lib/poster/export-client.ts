import { domToPng } from 'modern-screenshot';

const SCALE = 2;
const BACKGROUND = '#0e0d0b';

export interface PosterSheet {
  url: string;
  name: string;
  width: number;
  height: number;
}

function downloadBlob(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG 生成失败'));
    }, 'image/png');
  });
}

async function svgPng(svg: SVGSVGElement, width: number, height: number): Promise<Blob> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  clone.removeAttribute('style');
  clone.removeAttribute('class');

  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = svg.ownerDocument.createElement('canvas');
    canvas.width = width * SCALE;
    canvas.height = height * SCALE;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('无法创建画布');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await canvasBlob(canvas);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function pngBlob(node: Element, width: number, height: number): Promise<Blob> {
  await node.ownerDocument.fonts.ready;
  if (node instanceof SVGSVGElement) return svgPng(node, width, height);
  const dataUrl = await domToPng(node, {
    width,
    height,
    scale: SCALE,
    backgroundColor: BACKGROUND,
  });
  const response = await fetch(dataUrl);
  return response.blob();
}

async function captureSheet(sheet: PosterSheet): Promise<Blob> {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = `position:fixed;left:-12000px;top:0;width:${sheet.width}px;height:${sheet.height}px;border:0;`;
  document.body.appendChild(frame);

  try {
    await new Promise<void>((resolve, reject) => {
      frame.onload = () => resolve();
      frame.onerror = () => reject(new Error(`无法打开 ${sheet.url}`));
      frame.src = sheet.url;
    });

    const doc = frame.contentDocument;
    const poster = doc?.querySelector('.poster');
    if (!poster) throw new Error(`没有找到海报 ${sheet.name}`);
    return await pngBlob(poster, sheet.width, sheet.height);
  } finally {
    frame.remove();
  }
}

function setStatus(button: HTMLButtonElement, text: string, busy: boolean) {
  button.disabled = busy;
  button.textContent = text;
}

export function bindPosterExport() {
  const button = document.querySelector<HTMLButtonElement>('[data-export-png]');
  const poster = document.querySelector<HTMLElement | SVGElement>('.poster');
  if (!button || !poster) return;

  const idle = button.textContent ?? '导出 PNG';
  button.addEventListener('click', async () => {
    const width = Number(poster.getAttribute('data-width'));
    const height = Number(poster.getAttribute('data-height'));
    const name = poster.getAttribute('data-export') ?? 'poster';
    setStatus(button, '正在导出…', true);
    try {
      const blob = await pngBlob(poster, width, height);
      downloadBlob(blob, `${name}.png`);
      setStatus(button, idle, false);
    } catch (error) {
      console.error(error);
      setStatus(button, '导出失败，再试一次', false);
    }
  });
}

export function bindSeriesExport(sheets: PosterSheet[]) {
  const button = document.querySelector<HTMLButtonElement>('[data-export-all]');
  if (!button) return;

  const idle = button.textContent ?? '导出全部 PNG';
  button.addEventListener('click', async () => {
    setStatus(button, '正在导出…', true);
    try {
      for (const [index, sheet] of sheets.entries()) {
        setStatus(button, `正在导出 ${index + 1} / ${sheets.length}`, true);
        const blob = await captureSheet(sheet);
        downloadBlob(blob, sheet.name);
      }
      setStatus(button, idle, false);
    } catch (error) {
      console.error(error);
      setStatus(button, '导出失败，再试一次', false);
    }
  });
}
