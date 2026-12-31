const scenes=[
  'default',
  'han-nguyet-coc',
  'u-truc-tieu-canh',
  'lac-anh-gian',
  'xich-viem-son',
  'thien-khuyet-tien-thanh'
];

const storageKey='mklv:loading-artwork:v1';
const sceneByZone={
  frost:'han-nguyet-coc',
  u_truc_tieu_canh:'u-truc-tieu-canh',
  sakura:'lac-anh-gian',
  ember:'xich-viem-son',
  spiritCity:'thien-khuyet-tien-thanh',
  glassTideBasin:'hai-kinh-nguyet-canh'
};

function readRotation(){
  try{
    const saved=JSON.parse(globalThis.sessionStorage?.getItem(storageKey));
    if(scenes.includes(saved?.last)&&Array.isArray(saved.remaining)){
      const remaining=[...new Set(saved.remaining.filter(scene=>scenes.includes(scene)&&scene!==saved.last))];
      return {remaining,last:saved.last};
    }
  }catch{}
  return {remaining:[],last:null};
}

const rotation=readRotation();

export function showZoneLoadingArtwork(overlay,zoneId){
  setLoadingArtwork(overlay,Object.hasOwn(sceneByZone,zoneId)?sceneByZone[zoneId]:'default');
}

function chooseStartupArtwork(overlay){
  if(!overlay)return;
  if(!rotation.remaining.length)rotation.remaining=[...scenes];
  const choices=rotation.remaining.filter(scene=>scene!==rotation.last);
  const scene=choices[Math.floor(Math.random()*choices.length)];
  rotation.remaining.splice(rotation.remaining.indexOf(scene),1);
  rotation.last=scene;
  try{globalThis.sessionStorage?.setItem(storageKey,JSON.stringify(rotation));}catch{}
  setLoadingArtwork(overlay,scene);
}

function setLoadingArtwork(overlay,scene){
  overlay.dataset.loadingArt=scene;
  if(scene==='default'){
    overlay.style.removeProperty('--loading-selected-art');
  }else{
    const image=new URL(`../assets/ui/loading/${scene}.webp`,import.meta.url);
    overlay.style.setProperty('--loading-selected-art',`url("${image.href}")`);
  }
}

chooseStartupArtwork(globalThis.document?.getElementById('game-loading-overlay'));
