// Shared runtime applicator for Studio Game Screen & Title Screen customizations.
import { defaultPresentation, HUD_BLOCKS } from './studioContentModel.js';

export function mergePresentation(raw) {
  const base = defaultPresentation();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    layout: raw.layout && typeof raw.layout === 'object' && !Array.isArray(raw.layout) ? raw.layout : {}
  };
}

export function applyScreenPresentation(rawPres, { root = document, world = null, includeTitle = true } = {}) {
  const p = mergePresentation(rawPres);
  if (!root?.querySelector) return p;

  const gameScreen = root.querySelector('#game-screen');
  if (gameScreen) {
    gameScreen.style.setProperty('--studio-hud-scale', String((p.hudScale || 100) / 100));
    gameScreen.style.setProperty('--studio-hud-opacity', String((p.hudOpacity ?? 100) / 100));
    if (/^#[0-9a-f]{6}$/i.test(p.accentColor || '')) {
      gameScreen.style.setProperty('--studio-accent', p.accentColor);
    }
    const hudTop = root.querySelector('#hud-top');
    const hudBottom = root.querySelector('#hud-bottom');
    const opacity = String((p.hudOpacity ?? 100) / 100);
    if (hudTop) hudTop.style.opacity = opacity;
    if (hudBottom) {
      hudBottom.style.opacity = opacity;
      if (p.controls === false) hudBottom.style.display = 'none';
      else hudBottom.style.display = '';
    }
  }

  for (const [id, meta] of Object.entries(HUD_BLOCKS)) {
    const el = root.querySelector(meta.selector);
    if (!el) continue;
    const visKey = id === 'leftUtils' ? 'controls' : id;
    const visible = p[visKey] !== false;
    el.style.visibility = visible ? '' : 'hidden';
    el.style.pointerEvents = visible ? '' : 'none';
    const pos = p.layout?.[id];
    if (pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) && (pos.x !== 0 || pos.y !== 0)) {
      el.style.transform = `translate(${Math.round(pos.x)}px, ${Math.round(pos.y)}px)`;
    } else {
      el.style.transform = '';
    }
    if (/^#[0-9a-f]{6}$/i.test(p.accentColor || '') && p.accentColor.toLowerCase() !== '#d8be85') {
      el.style.setProperty('--gold-border', p.accentColor);
    }
  }

  const miniChat = root.querySelector('#mini-world-chat');
  if (miniChat) miniChat.style.display = p.miniChat === false ? 'none' : '';

  if (world && Number.isFinite(p.cameraZoom) && p.cameraZoom >= 0.7 && p.cameraZoom <= 1.6) {
    world._studioCameraZoom = p.cameraZoom;
    if (typeof world.resize === 'function') world.resize();
  }

  if (includeTitle) {
    const bg = root.querySelector('.title-art-backdrop');
    if (bg && p.titleBgAsset) {
      bg.style.backgroundImage = `url("/${p.titleBgAsset}")`;
      bg.style.backgroundSize = 'cover';
      bg.style.backgroundPosition = 'center';
    }
    const logoWrap = root.querySelector('.mklv-title-img-wrap');
    if (logoWrap) {
      const img = logoWrap.querySelector('img.mklv-logo-img');
      if (p.titleLogoAsset && img) img.src = '/' + p.titleLogoAsset;
      if (p.titleText) logoWrap.setAttribute('aria-label', p.titleText);
    }
    const sub = root.querySelector('.mklv-subtitle');
    if (sub && p.titleSubtitle !== undefined) sub.textContent = p.titleSubtitle;
    const tag = root.querySelector('.mklv-realm');
    if (tag && p.titleTagline !== undefined) tag.textContent = p.titleTagline;
    const seal = root.querySelector('.mklv-seal');
    if (seal && p.titleSeal !== undefined) seal.textContent = p.titleSeal;
    const ver = root.querySelector('.version-pill');
    if (ver && p.titleVersion !== undefined) ver.textContent = p.titleVersion;
    const petals = root.querySelector('#peach-petal-layer');
    if (petals) petals.style.display = p.titlePetals === false ? 'none' : '';
  }

  return p;
}
