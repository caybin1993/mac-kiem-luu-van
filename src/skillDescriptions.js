// Mô tả chi tiết chính xác 100% theo logic chiến đấu thực tế cho toàn bộ kỹ năng 13 binh khí.
import { WEAPONS } from './data.js';
import { ELEMENTS, weaponElement, skillElement, rulesFor } from './elementSystem.js';
import { studyDamageFactor, studyLevel, studyVfxSlot, progressionFor } from './skillProgression.js';
import { branchDetail } from './inheritance.js';

const BASE_MECHANISM_DESC = Object.freeze({
  // Kiếm
  s1: 'Chém một luồng kiếm khí sắc bén quét hình nón phía trước mục tiêu.',
  s2: 'Triệu gọi mưa sao kiếm phủ xuống vùng xung quanh bản thân, gây sát thương diện rộng.',
  s3: 'Dẫn Tử Điện từ trời giáng xuống đánh mục tiêu và làm tê liệt tốc độ di chuyển.',
  s4: 'Ngưng tụ Vạn Kiếm Quy Tông trên đầu mục tiêu, đồng loạt giáng xuống nổ bùng vùng lớn.',
  // Đao
  b1: 'Vung đao hỏa diễm chém xé hình nón phía trước với uy lực bùng nổ.',
  b2: 'Phóng luồng đao ba rực lửa lao thẳng tới mục tiêu trong tầm.',
  b3: 'Xoay cuồng đao càn quét một vùng quanh thân, gây sát thương nặng.',
  b4: 'Triệu hồi Viêm Long cày nát trận địa tại vị trí mục tiêu, thiêu đốt toàn bộ địch trong vòng.',
  // Trượng
  st1: 'Phóng hàn sương cầu băng truy kích mục tiêu và làm chậm bước tiến.',
  st2: 'Tạo pháp trận hàn băng đóng băng vùng đất quanh thân, làm chậm toàn bộ kẻ địch.',
  st3: 'Kết thủy linh hộ thể giúp bản thân hồi phục lượng lớn Sinh Lực.',
  st4: 'Triệu gọi thiên thạch hàn băng giáng xuống điểm chỉ định, gây sát thương lớn và làm chậm lâu.',
  // Cung
  bo1: 'Kéo dây cung bắn một mũi linh tiễn lõi trắng–ngọc xuyên gió găm thẳng mục tiêu.',
  bo2: 'Tạo vòng ấn mục tiêu và trút cơn mưa 10–14 mũi tên độc xanh ngọc xuống vùng.',
  bo3: 'Khai hỏa liên tiếp 3 mũi linh tiễn dồn dập vào cùng 1 mục tiêu với uy lực chồng sáng.',
  bo4: 'Bật vòm xung kích ngọc bích trên không trung, dội 22–28 mũi tinh tiễn phủ kín chiến trường.',
  // Thương
  sp1: 'Lao mũi thương đâm xuyên liên hoàn theo hình nón phía trước.',
  sp2: 'Quét ngang trường thương tạo vòng xoáy phong kình quanh thân.',
  sp3: 'Tụ lực dồn vào một mũi thương phá giáp cực mạnh về phía trước.',
  sp4: 'Dẫn thương khí chạm mây gọi sấm gió giáng xuống vùng mục tiêu.',
  // Tán
  um1: 'Vẩy nhẹ Yên Vũ Tán phóng cánh hoa linh khí đuổi theo mục tiêu.',
  um2: 'Mở Bích Ba Tán Thuẫn bao bọc bản thân và hồi phục ngay một phần Sinh Lực.',
  um3: 'Xoay tròn tán hoa tạo lốc mưa vũ khí quét sạch kẻ địch xung quanh.',
  um4: 'Tung đại trận Mưa Hoa Rơi Lệ xuống vùng mục tiêu, gây sát thương lớn diện rộng.',
  // Bút
  br1: 'Vung Lưu Vân Bút phóng Hắc Kim Long mực–vàng truy kích mục tiêu từ xa.',
  br2: 'Vẽ lồng chuông Phù Văn Vàng quấn mực đen úp xuống vùng mục tiêu, làm chậm kẻ địch.',
  br3: 'Quét nét bút thư pháp kéo theo Song Long Vàng–Đen cuộn xoáy hình nón phía trước.',
  br4: 'Trải Giang Sơn Họa Quyển gọi xoáy Song Long mực–vàng nổ bùng và làm chậm diện rộng.',
  // Liêm
  sc1: 'Vung lưỡi hái trăng khuyết chém quét phía trước, hấp thụ một phần sinh khí hồi máu.',
  sc2: 'Quay liêm đoạt hồn xung quanh bản thân, vừa sát thương vừa hút Sinh Lực.',
  sc3: 'Kích nổ triều huyết hải quanh thân gây sát thương lớn cho quần địch.',
  sc4: 'Triệu hồi Tu La Đoạt Hồn giáng xuống điểm mục tiêu, tàn sát và hồi Sinh Lực mạnh.',
  // Quyền
  fi1: 'Tung liên hoàn 3 bóng Hỗn Nguyên Quyền vàng đồng đấm nón phía trước.',
  fi2: 'Nện Cự Quyền Hoàng Kim xuống vùng mục tiêu làm nứt đất và làm chậm kẻ địch.',
  fi3: 'Dựng Thổ Linh Kim Chung che chắn quanh thân và hồi phục Sinh Lực.',
  fi4: 'Triệu 4 nắm đấm linh khí xoay quanh rồi Cự Quyền giáng xuống nổ tung Vạn Nhạc.',
  // Phiến
  fa1: 'Phất Đào Hoa Phiến phóng luồng gió cánh hoa bay thẳng tới mục tiêu.',
  fa2: 'Tạo cơn lốc đào hoa quét vòng quanh bản thân đánh văng địch lân cận.',
  fa3: 'Thanh phong phất qua bản thân giúp hồi phục lượng Sinh Lực đáng kể.',
  fa4: 'Ngưng tụ Vạn Hoa Tụ Phong trút lốc cánh hoa dày đặc xuống vùng mục tiêu.',
  // Cầm
  zi1: 'Gảy dây Xích Hà Cầm phóng sóng âm hỏa diễm đuổi đánh mục tiêu.',
  zi2: 'Khuếch đại âm ba lửa đốt cháy vòng tròn xung quanh bản thân.',
  zi3: 'Triệu gọi Phượng Minh Cửu Thiên kèm sấm lửa giáng xuống đầu mục tiêu.',
  zi4: 'Tấu Phần Thiên Tuyệt Khúc đốt bùng vùng đại trận hỏa diễm tại điểm chỉ định.',
  // Phiên
  ba1: 'Phất Dạ Độ Hồn Phiên phóng âm hồn quấn lấy mục tiêu và làm chậm bước chạy.',
  ba2: 'Triệu hồi sương U Minh quanh thân gây sát thương và làm chậm kẻ địch.',
  ba3: 'Thả Vạn Quỷ Phệ Tâm xung quanh để tấn công và hút lại một phần Sinh Lực.',
  ba4: 'Mở Hoàng Tuyền Đạo Trận tại điểm mục tiêu gây sát thương nặng và làm chậm sâu.',
  // Trảo
  cl1: 'Vung Tử Điệp Trảo cào xé liên hoàn hình nón với tốc độ cực nhanh.',
  cl2: 'Bùng phát sát khí lôi ảnh quét sạch một vòng quanh thân.',
  cl3: 'Chém ảo ảnh liên hoàn phía trước kèm khả năng hồi một phần Sinh Lực.',
  cl4: 'Kích nổ Huyết Điệp Tuyệt Sát tại điểm chỉ định, gây sát thương lớn và hồi máu.'
});

const fmtPct = (v) => {
  const n = Math.round(v * 10) / 10;
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
};

const fmtSec = (v) => {
  const n = Math.round(v * 10) / 10;
  return `${Number.isInteger(n) ? n : n.toFixed(1)}s`;
};

function resolveElementLabel(weaponId, skill, profile) {
  const rules = rulesFor(profile);
  const elKey = skillElement(weaponId, skill.id, rules) || weaponElement(weaponId, rules);
  const elObj = ELEMENTS[elKey];
  if (elObj?.name) return `hệ ${elObj.name}`;
  const raw = WEAPONS[weaponId]?.elem;
  return raw ? `hệ ${raw}` : 'vô hệ';
}

function buildTargetAndArea(skill, slotIdx) {
  const r = Math.round(skill.radius || 0);
  const w = Math.round((skill.width || 44) * 2);
  const hasCap = Boolean(skill.weaponId && Number.isInteger(skill.maxTargets));
  const capText = hasCap ? `Tối đa ${skill.maxTargets} kẻ địch` : 'Toàn bộ kẻ địch';

  if (skill.type === 'heal') {
    return {
      targetLabel: 'Bản thân',
      areaLabel: 'Tự thân (chiêu hồi phục)',
      shortTarget: 'Bản thân'
    };
  }
  if (skill.type === 'proj') {
    const bolts = slotIdx === 2 ? 3 : 1;
    return {
      targetLabel: bolts > 1 ? `1 mục tiêu (${bolts} phát dồn)` : '1 mục tiêu',
      areaLabel: `Đạn truy kích · tầm ${r} px`,
      shortTarget: `1 mục tiêu · ${r}px`
    };
  }
  if (skill.type === 'cone') {
    return {
      targetLabel: 'Toàn bộ kẻ địch trong vùng',
      areaLabel: `Hình nón phía trước · tầm ${r} px`,
      shortTarget: `Quần công · ${r}px`
    };
  }
  if (skill.type === 'lightning') {
    return {
      targetLabel: 'Toàn bộ kẻ địch trong vùng',
      areaLabel: `Vùng sét giáng · bán kính ${r} px`,
      shortTarget: `Vùng ${r}px`
    };
  }
  if (skill.type === 'aoe') {
    const atTarget = slotIdx === 3;
    return {
      targetLabel: 'Toàn bộ kẻ địch trong vùng',
      areaLabel: `${atTarget ? 'Vùng tròn tại mục tiêu' : 'Vùng tròn quanh thân'} · bán kính ${r} px`,
      shortTarget: `Vùng ${r}px`
    };
  }

  // Nhóm advanced / legend / study
  const form = skill.form || 'field';
  if (form === 'line') {
    return {
      targetLabel: `${capText} trên đường thẳng`,
      areaLabel: `Xuyên tuyến · dài ${r} px × rộng ${w} px`,
      shortTarget: `${hasCap ? `≤${skill.maxTargets} mục tiêu` : 'Xuyên tuyến'} · ${r}×${w}px`
    };
  }
  if (form === 'fan') {
    return {
      targetLabel: `${capText} trong hình quạt`,
      areaLabel: `Quét quạt phía trước · tầm ${r} px`,
      shortTarget: `${hasCap ? `≤${skill.maxTargets} mục tiêu` : 'Quét quạt'} · ${r}px`
    };
  }
  if (form === 'chain') {
    const maxT = skill.maxTargets || 4;
    return {
      targetLabel: `Tối đa ${maxT} mục tiêu liên kích`,
      areaLabel: `Truy kích nối tiếp trong ${r} px (mỗi lần nảy giảm 10% ST, tối thiểu 58%)`,
      shortTarget: `≤${maxT} mục tiêu · ${r}px`
    };
  }
  if (form === 'guard') {
    return {
      targetLabel: `${capText} quanh thân + Bản thân`,
      areaLabel: `Hộ thể quanh bản thân · bán kính ${r} px`,
      shortTarget: `Hộ thể · ${r}px`
    };
  }
  if (form === 'orbit') {
    return {
      targetLabel: `${capText} quanh thân`,
      areaLabel: `Xoay quanh bản thân · bán kính ${r} px`,
      shortTarget: `Quanh thân · ${r}px`
    };
  }
  return {
    targetLabel: `${capText} trong pháp trận`,
    areaLabel: `Vùng tròn tại điểm mục tiêu · bán kính ${r} px`,
    shortTarget: `${hasCap ? `≤${skill.maxTargets} mục tiêu` : 'Toàn vùng'} · ${r}px`
  };
}

export function describeSkillDetail(skill, weaponId, profile = null, explicitSlot = null) {
  if (!skill) return null;
  const wid = weaponId || skill.weaponId || profile?.weaponId || 'sword';
  const slotIdx = Number.isInteger(explicitSlot)
    ? explicitSlot
    : (profile ? studyVfxSlot(profile, skill, wid) : Math.max(0, WEAPONS[wid]?.skills?.findIndex((x) => x.id === skill.id) ?? 0));

  const elemLabel = resolveElementLabel(wid, skill, profile);
  const { targetLabel, areaLabel, shortTarget } = buildTargetAndArea(skill, slotIdx);

  const studyFactor = profile ? studyDamageFactor(profile, skill.id) : 1;
  const totalPct = (skill.power || 0) * 100 * studyFactor;

  let damageLine;
  let shortDmg;
  if (skill.type === 'heal') {
    damageLine = `Không gây sát thương (hồi phục ${elemLabel})`;
    shortDmg = `Hồi ${Math.round((skill.healPct || 0) * 100)}% HP`;
  } else {
    const trainNote = studyFactor > 1 && profile && progressionFor(profile)
      ? ` (đã gồm +${Math.round((studyFactor - 1) * 100)}% từ Tu luyện Tầng ${studyLevel(profile, skill.id)})`
      : '';
    let beatNote = '';
    if (skill.legend === 4) {
      beatNote = ' · Chia 3 nhịp nổ: 52% tức thì, 26% sau 0,85s, 22% sau 1,55s';
    } else if (skill.legend === 2) {
      beatNote = ' · Chia 2 nhịp nổ: 67% tức thì, 33% sau 0,70s';
    } else if (skill.type === 'proj' && slotIdx === 2) {
      beatNote = ` · Gồm 3 phát, mỗi phát ${fmtPct(totalPct / 3)} Công`;
    }
    const primaryNote = skill.primaryBonus
      ? ` (+${Math.round(skill.primaryBonus * 100)}% lên mục tiêu chính)`
      : '';
    damageLine = `${fmtPct(totalPct)} Công (${elemLabel})${trainNote}${primaryNote}${beatNote}`;
    shortDmg = `${fmtPct(totalPct)} Công`;
  }

  const effects = [];
  if (skill.guard) effects.push(`Hộ thể miễn nhiễm sát thương ${fmtSec(skill.guard)}`);
  if (skill.healPct) effects.push(`Hồi ${Math.round(skill.healPct * 100)}% Sinh Lực tối đa`);
  if (skill.slow) {
    const slowNote = (skill.legend === 2 || skill.legend === 4)
      ? `Làm chậm ${fmtSec(skill.slow)} (các nhịp nổ sau làm mới ${fmtSec(skill.slow * 0.65)})`
      : `Làm chậm ${fmtSec(skill.slow)}`;
    effects.push(slowNote);
  }
  if (skill.leech) effects.push(`Hút ${Math.round(skill.leech * 100)}% sát thương gây ra thành Sinh Lực (tối đa 28% HP)`);
  if (slotIdx >= 3 && skill.type !== 'heal') effects.push('Khi đủ 6 Liên Kích: Bạo Phát +35% sát thương');
  if (skill.manualName && skill.manualBranch) {
    effects.push(`${skill.manualName} Tầng ${skill.manualLevel || 1}: ${branchDetail(skill.manualBranch, skill.manualLevel || 1)}`);
  }
  const effectLine = effects.length ? effects.join(' · ') : 'Gây sát thương trực tiếp (không kèm khống chế)';

  const rawDesc = BASE_MECHANISM_DESC[skill.id] || skill.desc || `${skill.name} (${WEAPONS[wid]?.name || wid}).`;
  const summary = skill.type === 'heal'
    ? rawDesc
    : `${rawDesc}${skill.legend === 4 ? ' Tích tụ 3 nhịp bùng nổ liên hoàn trên vùng chỉ định.' : skill.legend === 2 ? ' Kích hoạt 2 nhịp sát thương liên tiếp.' : ''}`;

  return {
    summary,
    damageLine,
    targetLabel,
    areaLabel,
    effectLine,
    shortDmg,
    shortTarget,
    costLine: `${skill.mp || 0} MP · Hồi ${fmtSec(skill.cd || 0)}`,
    compactSpec: `${shortDmg} · ${shortTarget} · ${skill.mp || 0} MP · ${fmtSec(skill.cd || 0)}`
  };
}
