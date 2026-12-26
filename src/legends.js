/* Original late-game techniques. Each school has four exclusive legends with distinct forms. */
export const LEGENDS = {
 sword:[
 ['Thiên Kiếm Khai Môn','line',6.4,285,{width:65,slow:2},'Mở thiên môn, triệu kiếm ảnh xuyên thẳng qua hàng địch.'],
 ['Cửu Lưu Kiếm Vực','orbit',7.0,215,{slow:3},'Chín luồng kiếm quang xoay quanh thân rồi quét tứ phương.'],
 ['Kiếm Thần Lâm Thế','guard',6.4,205,{guard:2.4,healPct:.12},'Kiếm thần giáng trần, bảo hộ thân thể và trấn áp yêu thú.'],
 ['Thái Hư Vạn Kiếm','field',9.5,260,{slow:3.5},'Vạn kiếm hội tụ thành thần kiếm, giáng xuống tâm kiếm giới.']],
 blade:[
 ['Xích Long Trảm Thiên','fan',6.8,220,{slow:1.8},'Đao khí hóa hỏa long cuộn qua kẻ địch phía trước.'],
 ['Cửu Dương Hỏa Luân','orbit',7.5,215,{},'Chín vòng hỏa đao xoáy quanh, bùng nổ thành biển lửa.'],
 ['Viêm Đế Chân Thân','guard',6.5,215,{guard:2.5},'Hóa thân viêm đế, hỏa khí hộ thể và thiêu mọi kẻ áp sát.'],
 ['Phần Giới Thiên Hỏa','field',10.0,265,{slow:3},'Triệu mặt trời đỏ và mưa hỏa thạch phủ kín chiến trường.']],
 staff:[
 ['Băng Long Xuyên Vực','line',6.1,310,{width:72,slow:4},'Băng long lao thẳng, để lại tinh trụ và hàn khí.'],
 ['Vĩnh Đông Phong Giới','field',7.0,245,{slow:5},'Bão tuyết khóa chậm yêu thú trong vùng băng giá.'],
 ['Băng Hoàng Linh Giáp','guard',5.9,220,{healPct:.25,guard:3,slow:3},'Tinh băng kết thành hoàng giáp, hồi sinh lực và hộ thân.'],
 ['Hàn Thiên Cực Vẫn','field',9.1,285,{slow:6},'Tinh băng khổng lồ giáng xuống, bung thành bão băng.']],
 bow:[
 ['Thanh Long Phá Không','line',6.7,355,{width:52},'Linh tiễn hóa thanh long, xuyên phá hàng địch từ xa.'],
 ['Tinh Vũ Truy Hồn','chain',7.2,330,{maxTargets:8,slow:2},'Mưa linh tiễn truy kích tám mục tiêu liên tiếp.'],
 ['Mộc Thần Tiễn Ấn','field',7.8,255,{slow:3},'Triệu pháp trận linh mộc bắn tiễn khí từ nhiều hướng.'],
 ['Thiên Hà Vạn Tiễn','field',9.7,300,{slow:2},'Vòm trời hóa cung, vô số tinh tiễn dội xuống.']],
 spear:[
 ['Thương Long Đạp Vân','line',6.8,300,{width:77},'Thương ảnh hóa rồng xuyên gió, đánh dọc một tuyến.'],
 ['Bát Hoang Trấn Thương','orbit',7.3,235,{slow:2.5},'Tám thương trận xoay tròn quét ngang bát hoang.'],
 ['Phong Thần Hộ Giới','guard',6.4,220,{guard:2.8},'Phong thần dựng thương giới, hộ thân và quét địch gần.'],
 ['Thiên Long Vỡ Khung','field',9.8,260,{slow:3},'Thần thương khổng lồ xé mây, lao xuống tâm chiến trường.']],
 umbrella:[
 ['Thiên Hoa Tán Ảnh','fan',6.1,245,{healPct:.10},'Tán mở thiên hoa, cánh hoa kiêm lưỡi khí quét địch.'],
 ['Liên Vũ Hồi Xuân','orbit',6.8,240,{healPct:.20},'Mưa sen xoay quanh, hồi sinh lực và tạo sát thương.'],
 ['Nguyệt Tán Tiên Y','guard',5.8,225,{guard:3.2,healPct:.30},'Tán nguyệt dựng màn tiên y, hồi phục và ngăn sát thương.'],
 ['Vạn Liên Hóa Cảnh','field',8.9,285,{slow:4,healPct:.12},'Đại liên hoa nở trên chiến trường, hàng ngàn cánh sáng tung bay.']],
 brush:[
 ['Thiên Phù Khai Ấn','line',6.2,310,{width:80,slow:3},'Bút mở thiên phù, phù văn xuyên qua yêu thú.'],
 ['Bát Quái Mặc Trận','field',7.1,245,{slow:5},'Tám phù ấn hội tụ thành trận pháp trấn địch.'],
 ['Mặc Tiên Hóa Quyển','guard',6.0,235,{guard:2.3,slow:3},'Họa quyển dựng hộ giới, phù văn trấn áp quanh người.'],
 ['Nhất Bút Định Càn Khôn','field',9.2,290,{slow:5},'Hóa thiên thư thành đại ấn, giáng uy áp xuống chiến trường.']],
 scythe:[
 ['Huyết Long Liêm Vũ','fan',6.9,220,{leech:.18},'Huyết liêm hóa long ảnh cắt ngang một vùng lớn.'],
 ['Cửu Nguyệt Đoạt Phách','orbit',7.5,230,{leech:.24},'Chín huyết nguyệt xoay quanh, hút sinh lực kẻ địch.'],
 ['Tu La Ma Ảnh','guard',6.6,205,{guard:2.2,leech:.25},'Ma ảnh Tu La hiện thân, hút sinh lực và hộ thân.'],
 ['Huyết Nguyệt Tận Diệt','field',10.1,255,{leech:.28,slow:2},'Huyết nguyệt khổng lồ giáng trần, nổ thành vòng liêm.']],
 fist:[
 ['Sơn Hà Toái Quyền','fan',6.9,205,{slow:2.5},'Quyền kình hóa núi đá, nện tung yêu thú phía trước.'],
 ['Cửu Nhạc Chấn Thiên','orbit',7.4,225,{slow:3.5},'Chín luồng chấn động xé đất quanh người.'],
 ['Kim Cang Cự Linh','guard',6.8,220,{guard:3.5},'Triệu kim cang cự linh, hộ thể và đánh quần địch.'],
 ['Địa Long Vỡ Núi','field',10.0,255,{slow:4},'Địa mạch trỗi dậy, cự thạch và quyền kình chấn sơn hà.']],
 fan:[
 ['Thanh Phong Hóa Long','line',6.4,295,{width:83,slow:2.5},'Quạt hóa phong long quét xuyên một tuyến dài.'],
 ['Thập Nhị Hoa Luân','orbit',7.0,245,{healPct:.12},'Mười hai xoáy hoa bao vây, hồi một phần sinh lực.'],
 ['Phong Tiên Hộ Mệnh','guard',6.0,230,{guard:2.7,healPct:.20},'Phong y xoay quanh, bảo hộ và hồi sinh lực.'],
 ['Vạn Hoa Thiên Tai','field',9.3,290,{slow:4},'Thiên phong tụ thành bão hoa khổng lồ, cuốn cả chiến trường.']],
 zither:[
 ['Thiên Âm Phá Không','line',6.5,320,{width:75},'Sóng âm xuyên trời, cộng hưởng theo tuyến.'],
 ['Cửu Huyền Liên Khúc','chain',7.2,310,{maxTargets:8,slow:2.5},'Chín lớp cộng hưởng dây chuyền qua nhiều mục tiêu.'],
 ['Cầm Thần Hộ Tâm','guard',6.1,235,{guard:2.6,healPct:.16},'Linh cầm hiện thân, sóng âm hộ thể và hồi sinh lực.'],
 ['Tinh Hải Tuyệt Âm','field',9.5,285,{slow:4},'Thiên tinh cộng hưởng, vỡ thành tầng tầng sóng âm.']],
 banner:[
 ['U Minh Vạn Hồn','chain',6.6,310,{maxTargets:7,leech:.12,slow:2},'Triệu linh hồn phân nhánh truy kích yêu thú.'],
 ['Hoàng Tuyền Hồn Vực','field',7.4,255,{slow:4,leech:.14},'Hồn vực mở ra, âm khí vây hãm cả vùng.'],
 ['Dạ Thần U Giáp','guard',6.2,225,{guard:2.7,leech:.22},'Dạ thần hiện ảnh, âm giáp hộ thể và rút sinh lực.'],
 ['Vạn Hồn Quy Uyên','field',9.7,290,{leech:.22,slow:4},'Hố linh uyên hội tụ hồn quang, bùng nổ thành biển linh hồn.']],
 claw:[
 ['Tử Long Xuyên Ảnh','line',6.9,265,{width:63,leech:.12},'Trảo ảnh hóa tử long xé ngang tuyến địch.'],
 ['Cửu Trảo Vô Ảnh','chain',7.6,255,{maxTargets:7,leech:.15},'Trảo khí liên kích từ nhiều hướng, truy kích bảy địch.'],
 ['Huyễn Ma Trảo Giới','guard',6.6,205,{guard:2.3,leech:.20},'Huyễn ma hiện thân, trảo khí hộ thể và rút sinh lực.'],
 ['Hư Không Toái Giới','field',10.2,255,{leech:.20,slow:3},'Xé rách hư không bằng vô số trảo ảnh giao cắt.']]
};
export const LEGEND_RANKS=['Thiên Giai','Thánh Giai','Thần Giai','Vô Thượng'];
export function appendLegends(weapons){
 const icons={line:'sword',fan:'fire',field:'swordstorm',orbit:'swordstorm',chain:'lightning',guard:'potion'};
 for(const [id,entries] of Object.entries(LEGENDS)){
  const w=weapons[id];
  entries.forEach(([name,form,power,radius,utility,desc],i)=>w.skills.push({id:id+'-legend-'+(i+1),name,form,type:'advanced',legend:i+1,rank:LEGEND_RANKS[i],pxIcon:icons[form],color:w.color,power,radius,desc,cd:[30,38,48,65][i],mp:[70,90,115,150][i],minRealm:[8,9,10,10][i],minMastery:[8,9,10,12][i],requireBoth:i===3,...utility}));
 }
}
