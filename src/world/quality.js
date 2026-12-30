// Set once before the first texture is painted. Rotating a phone must not
// change the size of every texture or trigger a second build of the station.
export function graphicsProfile(touch, quality) {
  const low = quality === 'low';
  const mobile = low || touch || quality === 'mobile';
  return {
    low, mobile,
    pixelBudget: low ? 480000 : mobile ? 950000 : 7500000,
    maxDensity: low ? 1 : mobile ? 1.5 : 2,
    textureScale: low ? 1/6 : mobile ? 1/4 : 1,
    detailPixels: low ? 512 * 512 : 1536 * 1536,
  };
}

export const graphics = graphicsProfile(
  typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0,
  typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('quality')
);

export function density(profile, width, height, deviceRatio) {
  return Math.min(deviceRatio || 1, profile.maxDensity, Math.sqrt(profile.pixelBudget / (width * height)));
}
