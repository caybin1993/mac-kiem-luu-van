/** Display preference is persistent; mobile landscape is a temporary viewport override. */
export function resolveDisplayLayout(preference, width, height) {
  const preferred = ['wide','near','landscape'].includes(preference) ? preference : 'wide';
  const mobileLandscape = width > height && width >= 400 && height <= 600;
  const mobilePortrait = height >= width && width <= 600;
  return { preferred, mobileLandscape, effective: mobileLandscape ? 'landscape' : mobilePortrait && preferred === 'landscape' ? 'wide' : preferred };
}
