/** Display preference is persistent; mobile landscape is a temporary viewport override. */
export function resolveDisplayLayout(preference, width, height) {
  const preferred = ['wide','near','landscape'].includes(preference) ? preference : 'wide';
  const mobileLandscape = width > height && width >= 400 && height <= 600;
  const mobilePortrait = height >= width && width <= 600;
  return { preferred, mobileLandscape, effective: mobileLandscape ? 'landscape' : mobilePortrait && preferred === 'landscape' ? 'wide' : preferred };
}

// Thanh hệ thống có thể thu vùng nhìn thấy trước khi 100dvh cập nhật.
export function mobileVisibleSize(width, height, viewport) {
  const usable = viewport && Math.abs((viewport.scale ?? 1) - 1) < .02;
  const fit = (layout, visible) => Math.floor(
    usable && Number.isFinite(visible) && visible > 0 ? Math.min(layout, visible) : layout
  );
  return {width:fit(width,viewport?.width),height:fit(height,viewport?.height)};
}
