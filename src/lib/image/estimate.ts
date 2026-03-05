export interface SizeEstimate {
  originalSize: number;
  outputSize: number;
  savedBytes: number;
  savedPercent: number;
}

export function estimateSavings(
  originalSize: number,
  outputSize: number
): SizeEstimate {
  const savedBytes = originalSize - outputSize;
  const savedPercent =
    originalSize > 0 ? Math.round((1 - outputSize / originalSize) * 100) : 0;

  return {
    originalSize,
    outputSize,
    savedBytes,
    savedPercent,
  };
}

export function aggregateSavings(estimates: SizeEstimate[]): SizeEstimate {
  const originalSize = estimates.reduce((s, e) => s + e.originalSize, 0);
  const outputSize = estimates.reduce((s, e) => s + e.outputSize, 0);
  return estimateSavings(originalSize, outputSize);
}
