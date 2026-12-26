import { gameAssets } from './assets.js';
import { illustratedFrontierObstacles, drawIllustratedFrontier } from './frontierVisuals.js';
import { drawNewFrontierMap, drawNewFrontierSprite } from './frontierIllustration.js';
import { drawSpiritMap,drawSpiritSprite } from './spiritArt.js';

// One authored, non-repeating map per biome, with matching perimeter collision.
// External illustrations can be enabled through frontierAssetManifest.js later.
export function frontierObstacles(z, illustrated=Boolean(gameAssets.frontierMaps[z.id])){
 return illustratedFrontierObstacles(z);
}
export function buildFrontierBackground(z,obstacles,img=gameAssets.frontierMaps[z.id]){
 return img?drawIllustratedFrontier(z,img):z.spirit?drawSpiritMap(z):drawNewFrontierMap(z);
}
export function frontierPreview(z){
 return gameAssets.frontierMaps[z.id]||(z.spirit?drawSpiritMap(z,true):drawNewFrontierMap(z,true));
}
export function frontierSprite(kind,frame=0){
 return gameAssets.frontierBeasts[kind]||drawSpiritSprite(kind,frame)||drawNewFrontierSprite(kind,frame);
}
