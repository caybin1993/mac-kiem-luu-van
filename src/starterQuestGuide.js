const steps={
  q1:{number:1,target:'Sương Lang',tip:'Chạm vào Sương Lang để chọn mục tiêu. Đến gần rồi bấm Công hoặc dùng kỹ năng. Mỗi con hạ được tính một lượt.'},
  q2:{number:2,target:'Linh Thảo',tip:'Chạm cụm Linh Thảo phát sáng hoặc đi lại gần. Nhân vật sẽ tự hái khi đến sát cụm cây.'},
  q3:{number:3,target:'Bạch Lang Vương',tip:'Hồi Sinh Lực trước khi đánh. Khi thấy vùng báo đòn xuất hiện, rời khỏi vùng đó hoặc bấm Đạp Vân để né.'}
};

export function starterQuestStep(quest,zoneId){
  if(!quest||!Object.hasOwn(steps,quest.id))return null;
  const step=steps[quest.id],travel=zoneId!==quest.targetZone;
  return {...step,travel,action:travel?'Dẫn đường đến Thính Tùng Nguyên':'Đến gần '+step.target};
}

export function guideStarterQuest(world,quest){
  const step=starterQuestStep(quest,world.zone.id);
  if(!step||world.trial||world.tribulation||world.arenaMatch||world.questFlight||world.player.defeatTimer>0){
    return 'Hãy kết thúc hoạt động đang diễn ra hoặc hồi phục trước khi dẫn đường.';
  }
  if(step.travel){
    return world.startAutoTravel(quest.targetZone)?null:'Chưa tìm được đường đến khu vực nhiệm vụ.';
  }
  const gathering=quest.targetKind==='herb';
  const candidates=gathering?world.herbs:world.enemies;
  let nearest=null,distance=Infinity;
  for(const candidate of candidates){
    if(gathering?candidate.respawn>0:candidate.dead||candidate.kind!==quest.targetKind)continue;
    const d=Math.hypot(candidate.x-world.player.x,candidate.y-world.player.y);
    if(d<distance){nearest=candidate;distance=d;}
  }
  if(!nearest)return gathering?'Linh Thảo đã được hái. Hãy chờ cây mọc lại.':'Mục tiêu chưa xuất hiện. Hãy chờ quái hồi sinh.';
  world.stopAutoTravel();
  world.toggleAutoHunt(false);
  world.player.meditating=false;
  world.targetEnemyId=gathering?null:nearest.id;
  world.moveTarget=gathering?{x:nearest.x,y:nearest.y,herbId:nearest.id}:{x:nearest.x,y:nearest.y};
  return null;
}
