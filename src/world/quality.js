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

// Step down after one slow window. Require three consecutive good windows
// before trying the next step up, even if an earlier room couldn't sustain it.
export class WalkingResolution {
  scale = 1;
  seconds = 0;
  frames = 0;
  good = 0;

  sample(frame) {
    if (frame <= 0 || frame > .25) return false;
    this.seconds += frame;
    this.frames++;
    if (this.seconds < 1.5) return false;
    const fps = this.frames / this.seconds;
    this.seconds = this.frames = 0;
    const previous = this.scale;
    this.good = fps > 56 ? this.good + 1 : 0;
    if (fps < 45) this.scale = Math.max(.6, previous * .85);
    if (this.good >= 3) {
      this.scale = Math.min(1, previous * 1.1);
      this.good = 0;
    }
    return previous !== this.scale;
  }
}
