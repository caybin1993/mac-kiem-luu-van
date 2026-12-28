// Đo dải giữa hai cụm HUD ngang từ DOM thật, không đổi kích thước Canvas.
// Các hộp thông báo dùng chung trục ngang, né nhiệm vụ và thanh phím bên dưới.
export function landscapeNoticeBounds(area){
  const frame=area.getBoundingClientRect();
  const width=area.clientWidth||frame.width||0,height=area.clientHeight||frame.height||0;
  const sx=frame.width/Math.max(1,width)||1,sy=frame.height/Math.max(1,height)||1;
  const rect=selector=>{
    const r=area.querySelector?.(selector)?.getBoundingClientRect?.();
    if(!r||!(r.width>0&&r.height>0))return null;
    return {left:(r.left-frame.left)/sx,right:(r.right-frame.left)/sx,
      top:(r.top-frame.top)/sy,bottom:(r.bottom-frame.top)/sy};
  };
  const nav=rect('#field-feature-nav');
  const leftHud=[rect('.char-hud-card'),rect('.left-thumb-utils')].filter(Boolean);
  const rightHud=[rect('.minimap-frame'),rect('.combat-cluster')].filter(Boolean);
  const left=leftHud.length?Math.max(6,...leftHud.map(r=>r.right+6)):nav?Math.max(6,nav.left):6;
  const right=rightHud.length?Math.min(width-6,...rightHud.map(r=>r.left-6)):nav?Math.min(width-6,nav.right):width-6;
  const lane=Math.max(0,right-left),x=lane>0?(left+right)/2:width/2;
  const bottom=nav?Math.min(height-6,nav.top-5):height-10;
  const upper=['#quest-banner-row','#travel-status-pill','#arena-hud','#boss-status','#dungeon-status','#center-alert-banner'];
  let top=8;
  for(const selector of upper){const r=rect(selector);if(r)top=Math.max(top,r.bottom+5);}
  // Với màn quá thấp vẫn giữ vùng thao tác cố định, phần chỉ số cuộn nội bộ.
  top=Math.max(8,Math.min(top,bottom-88));
  return {top:Math.round(top),bottom:Math.floor(bottom),x:Math.round(x),width:Math.floor(lane||Math.max(0,width-12))};
}
