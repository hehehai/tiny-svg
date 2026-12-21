import type { SvgState } from "./types";

export function calculateCompressionRatio(
  original: string,
  compressed: string
): number {
  const originalSize = new Blob([original]).size;
  const compressedSize = new Blob([compressed]).size;

  if (originalSize === 0) {
    return 0;
  }

  return Number(
    (((originalSize - compressedSize) / originalSize) * 100).toFixed(2)
  );
}

export function calculateSize(svg: string): number {
  return new Blob([svg]).size;
}

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];

export function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }

  const k = 1024;
  const i = Math.min(
    SIZE_UNITS.length - 1,
    Math.floor(Math.log(bytes) / Math.log(k))
  );

  return `${Number.parseFloat((bytes / k ** i).toFixed(1))} ${SIZE_UNITS[i]}`;
}

export function formatCompressionRatio(ratio: number | undefined): string {
  if (!ratio || !Number.isFinite(ratio)) {
    return "";
  }
  const percent = Math.round(ratio * 100);
  if (percent === 0) {
    return "";
  }
  // A positive ratio is a smaller file; a negative one grew, and must not read
  // as a double minus.
  return `${percent > 0 ? "-" : "+"}${Math.abs(percent)}%`;
}

export function validateSvg(svg: string): boolean {
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svg, "image/svg+xml");
    const parseError = doc.querySelector("parsererror");
    return !parseError;
  } catch {
    return false;
  }
}

export function createSvgState(
  originalSvg: string,
  fileName = "untitled"
): SvgState {
  const originalSize = calculateSize(originalSvg);

  return {
    originalSvg,
    compressedSvg: "",
    fileName,
    svgoConfig: {
      multipass: true,
      plugins: ["preset-default"],
    },
    originalSize,
    compressedSize: 0,
    compressionRatio: 0,
  };
}

export function updateCompressionResult(
  state: SvgState,
  compressedSvg: string
): SvgState {
  const compressedSize = calculateSize(compressedSvg);
  const compressionRatio = calculateCompressionRatio(
    state.originalSvg,
    compressedSvg
  );

  return {
    ...state,
    compressedSvg,
    compressedSize,
    compressionRatio,
  };
}
