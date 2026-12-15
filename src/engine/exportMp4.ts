import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  canEncodeVideo,
} from 'mediabunny';
import { BRAND } from '../config/brand';
import type { ExportProgress, RenderOptions, StudioState } from '../types/studio';
import { drawFrame } from './drawFrame';

export interface ExportConfig {
  isPro: boolean;
  onProgress?: (progress: ExportProgress) => void;
  signal?: AbortSignal;
}

export interface ExportDimensions {
  width: number;
  height: number;
  fps: number;
}

export function getExportDimensions(state: StudioState, isPro: boolean): ExportDimensions {
  const isPortrait = state.aspectRatio === '9:16';
  if (isPro) {
    return {
      width: isPortrait ? 1080 : 1920,
      height: isPortrait ? 1920 : 1080,
      fps: 60,
    };
  }
  return {
    width: isPortrait ? 720 : 1280,
    height: isPortrait ? 1280 : 720,
    fps: 30,
  };
}

export async function checkMp4ExportSupport(): Promise<{
  supported: boolean;
  reason?: string;
}> {
  if (typeof window === 'undefined') {
    return { supported: false, reason: 'Browser environment required.' };
  }
  if (typeof VideoEncoder === 'undefined') {
    return {
      supported: false,
      reason: 'WebCodecs VideoEncoder is not available in this browser. Use Chrome, Edge, or desktop Safari/Firefox.',
    };
  }
  try {
    const canAvc = await canEncodeVideo('avc');
    if (!canAvc) {
      return {
        supported: false,
        reason: 'H.264 (AVC) hardware/software encoding is unavailable in this browser.',
      };
    }
    return { supported: true };
  } catch {
    return { supported: true };
  }
}

export function makeExportFilename(state: StudioState, ext: 'mp4' | 'webm' = 'mp4'): string {
  const rawTitle =
    state.template === 'bar-showdown'
      ? state.barShowdown.title
      : state.template === 'head-to-head'
        ? state.headToHead.title
        : state.stepExplainer.title;

  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 38);

  return `${BRAND.name.toLowerCase()}-${slug || state.template}-${state.aspectRatio.replace(':', 'x')}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Deterministic browser-native H.264 MP4 export via Mediabunny + WebCodecs.
 * Zero server compute, zero FFmpeg WASM download.
 */
export async function exportClipToMp4(
  state: StudioState,
  config: ExportConfig
): Promise<{ blob: Blob; filename: string; mimeType: string; sizeBytes: number }> {
  const { isPro, onProgress, signal } = config;
  const { width, height, fps } = getExportDimensions(state, isPro);
  const totalFrames = Math.max(1, Math.round(state.durationSec * fps));
  const frameDuration = 1 / fps;

  onProgress?.({
    phase: 'preparing',
    currentFrame: 0,
    totalFrames,
    percent: 0,
    message: `Preparing ${width}×${height} @ ${fps}fps H.264 encoder…`,
  });

  // Ensure web fonts are loaded before rendering frames
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for export.');
  }

  const renderOptions: RenderOptions = {
    width,
    height,
    showWatermark: !isPro,
    watermarkText: `${BRAND.watermarkPrefix}${BRAND.domain}`,
  };

  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat(),
    target,
  });

  const videoSource = new CanvasSource(canvas, {
    codec: 'avc',
    quality: QUALITY_HIGH,
  });

  output.addVideoTrack(videoSource, { frameRate: fps });
  await output.start();

  try {
    for (let frame = 0; frame < totalFrames; frame++) {
      if (signal?.aborted) {
        await output.cancel();
        throw new DOMException('Export canceled by user.', 'AbortError');
      }

      const timestampSec = frame * frameDuration;
      drawFrame(ctx, state, timestampSec, renderOptions);
      await videoSource.add(timestampSec, frameDuration);

      // Update UI progress smoothly and yield to browser event loop periodically
      if (frame % 3 === 0 || frame === totalFrames - 1) {
        const percent = Math.round(((frame + 1) / totalFrames) * 95);
        onProgress?.({
          phase: 'rendering',
          currentFrame: frame + 1,
          totalFrames,
          percent,
          message: `Encoding frame ${frame + 1} / ${totalFrames} (${width}×${height} · ${fps}fps)`,
        });
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    onProgress?.({
      phase: 'finalizing',
      currentFrame: totalFrames,
      totalFrames,
      percent: 98,
      message: 'Muxing MP4 container…',
    });

    videoSource.close();
    await output.finalize();

    const buffer = target.buffer;
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('MP4 muxer produced an empty file.');
    }

    const blob = new Blob([buffer], { type: 'video/mp4' });
    const filename = makeExportFilename(state, 'mp4');

    onProgress?.({
      phase: 'done',
      currentFrame: totalFrames,
      totalFrames,
      percent: 100,
      message: `Ready! Exported ${(blob.size / (1024 * 1024)).toFixed(2)} MB MP4.`,
    });

    return {
      blob,
      filename,
      mimeType: 'video/mp4',
      sizeBytes: blob.size,
    };
  } catch (err) {
    if (output.state === 'started') {
      await output.cancel().catch(() => undefined);
    }
    throw err;
  }
}
