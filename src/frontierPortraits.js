// Từng ô là hình riêng của đúng loài. Các hiệu ứng di chuyển và đánh
// tiếp tục do drawMonsterAnimated xử lý.
const banks=[
  {file:'frontier-beasts-a.png', kinds:[
    'moonKoi','reedFrog','shellCrab','pearlTurtle',
    'sandScorpion','sunScarab','duneHawk','sandColossus',
    'sporeImp','crystalBat','violetCrawler','crystalWarden',
    'bronzeSentinel','sealMask','bronzeLion','imperialIdol'
  ]},
  {file:'frontier-beasts-b.png', kinds:[
    'cloudRay','whiteCrane','skyKite','azureDragon',
    'starWisp','thunderStag','astralMantis','stormDragon'
  ]},
  {file:'frontier-beasts-c.png', kinds:[
    'tea:ape','marsh:spider','sakura:ape','echo:spider',
    'valley:spider','valley:bear','valley:bear:boss','heart:spider',
    'lotus:tortoiseBoss','dragon:skeleton','dragon:tortoiseBoss','heavenIsle:jadeFox'
  ]},
  {file:'frontier-beasts-d.png', kinds:[
    'heavenCrane','gateGuardian','lotusFairy','cloudQilin',
    'pearlRay','coralJelly','royalCrab','reefSerpent',
    'seaDragonLord','bladeWisp','ironWolf','spectralKnight'
  ]},
  {file:'frontier-beasts-e.png', kinds:[
    'bladeSwarm','swordSovereign','orbitCore','constellationDeer',
    'starMoth','astralSentinel','celestialMonarch','lightningFox',
    'thunderHawk','skyRyu','thunderAutomaton','phoenixEmpress'
  ]},
  {file:'frontier-beasts-f.png', kinds:[
    'sunGateWarden','pearlBellJelly','bellForgeTitan','archiveSilentKnight',
    'prismRuneObelisk','huyet_sa_hoang:scorpion','huyet_sa_hoang:bandit','huyet_sa_hoang:cultivator',
    'u_minh_ma_uyen:wraith','u_minh_ma_uyen:bat','u_minh_ma_uyen:rogue',null
  ]},
  {file:'frontier-studio-bosses.png', columns:2, kinds:[
    'tea:studio_region_tea_boss_mon:boss','sakura:studio_region_sakura_boss_mon:boss'
  ]}
];

const cellSize=112;
const entries=new Map(banks.flatMap(bank=>bank.kinds.flatMap((kind,index)=>kind?[[kind,{bank,index}]]:[])));

export function frontierPortraitKey(kind,zoneId='',boss=false){
  const regional=zoneId+':'+kind;
  if(boss&&entries.has(regional+':boss'))return regional+':boss';
  if(entries.has(regional))return regional;
  return entries.has(kind)?kind:null;
}

export function getFrontierPortrait(kind,zoneId='',boss=false){
  const entry=entries.get(frontierPortraitKey(kind,zoneId,boss));
  if(!entry || typeof Image!=='function' || typeof document==='undefined')return null;
  if(entry.canvas)return entry.canvas;
  const {bank,index}=entry;
  if(!bank.image){
    const image=new Image();
    const studio=typeof location==='object'&&location.pathname?.includes('/studio/');
    image.src=(studio?'../':'')+'assets/monsters/'+bank.file;
    bank.image=image;
  }
  const image=bank.image;
  const columns=bank.columns??4;
  if(!image.complete||image.naturalWidth!==columns*cellSize||
    image.naturalHeight!==bank.kinds.length/columns*cellSize)return null;
  const cell=document.createElement('canvas');
  cell.width=cell.height=cellSize;
  const g=cell.getContext('2d');
  g.imageSmoothingEnabled=false;
  g.drawImage(image,index%columns*cellSize,Math.floor(index/columns)*cellSize,
    cellSize,cellSize,0,0,cellSize,cellSize);
  entry.canvas=cell;
  return cell;
}
