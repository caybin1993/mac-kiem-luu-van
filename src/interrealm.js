export const rules = {
  fee: ['Phí đấu giá (%)', 5, 0, 30],
  step: ['Bước giá (Ngọc)', 5, 1, 100],
  duration: ['Thời gian đấu (phút)', 10, 1, 120],
  rank: ['Lượt làm mỗi bậc nghề', 3, 1, 10],
  bond: ['Thân mật cần để cộng hưởng', 3, 1, 10],
  cost: ['Ngọc mỗi bậc pháp bảo', 20, 1, 100]
}
export const defaults = Object.fromEntries(Object.entries(rules).map(([k,v])=>[k,v[1]]))
export const items = {iron:'Huyền Thiết',sand:'Minh Văn Sa',spiritCore:'Linh Hạch',blade:'Trấn Thiên Ấn',mirror:'Lưu Vân Kính'}
export const jobs = {iron:'Khai khoáng',sand:'Khắc văn',spiritCore:'Luyện linh'}
export const recipes = {blade:{iron:4,sand:2,spiritCore:1},mirror:{iron:2,sand:4,spiritCore:1}}
function check(ok,msg){if(!ok) throw Error(msg)}
function positive(n){check(Number.isSafeInteger(n)&&n>0&&n<=1000000,'Nhập số nguyên từ 1 đến 1.000.000.')}
export function validate(r){
  check(r && Object.keys(r).length===Object.keys(rules).length,'Sai cấu trúc cấu hình.')
  for(const [k,[name,,min,max]] of Object.entries(rules))
    check(Number.isInteger(r[k])&&r[k]>=min&&r[k]<=max,name+' phải là số nguyên từ '+min+' đến '+max+'.')
  return {...r}
}
export function start(r=defaults){
  return {r:validate(r),time:0,lots:[],people:['Vân • Nhân giới','Nguyệt • Tiên giới','Phong • Ma giới'].map((name,id)=>({
    name,id,jade:500,bag:{iron:10,sand:8,spiritCore:2,blade:0,mirror:0},
    xp:{iron:0,sand:0,spiritCore:0},focus:null,mate:null,love:0,ready:null,gear:null
  }))}
}
export const level=(s,p,k)=>Math.min(5,1+Math.floor(p.xp[k]/s.r.rank))
export const power=(s,p)=>100+(p.gear?p.gear.tier*(p.gear.item==='blade'?20:15):0)+(p.love>=s.r.bond?10:0)
export const shield=p=>p.gear?.item==='mirror'?30*p.gear.tier:0
function take(p,k,n){
  positive(n)
  check(Object.hasOwn(items,k)&&p.bag[k]>=n,'Không đủ vật phẩm có thể chuyển.')
  p.bag[k]-=n
}
function pay(p,n){
  positive(n)
  check(p.jade>=n,'Không đủ Ngọc khả dụng.')
  p.jade-=n
}
export function act(state,id,action,{to,item,qty,price,index}={}){
  const s=structuredClone(state), {people,r,lots}=s,p=people[id],q=people[to]
  check(p&&p.id===id,'Sai nhân vật.')
  const offer=s.offer, invite=s.invite
  if(['invite','offer'].includes(action)) check(q&&q.id===to&&q!==p,'Chọn đạo hữu khác.')
  switch(action){
    case 'invite':
      check(!invite&&p.mate===null&&q.mate===null,'Đã có lời mời hoặc đạo lữ.')
      s.invite={from:id,to}
      break
    case 'accept':
      check(invite?.to===id,'Chỉ người nhận được đồng ý.')
      p.mate=invite.from
      people[p.mate].mate=id
      delete s.invite
      break
    case 'reject':
      check(invite&&(invite.from===id||invite.to===id),'Không thuộc lời mời.')
      delete s.invite
      break
    case 'train': case 'leave': {
      const m=people[p.mate]
      check(m&&m.mate===id,'Chưa có đạo lữ.')
      if(action==='leave'){
        for(const a of [p,m]){a.mate=a.ready=null;a.love=0}
      }else if(m.ready!==null){
        check(m.ready===s.time,'Lượt tu luyện đã hết.')
        p.love++;m.love++;m.ready=null
        p.last=m.last=s.time
      }else{
        check(p.ready===null&&p.last!==s.time,'Chờ đạo lữ hoặc tăng thời gian thêm một phút.')
        p.ready=s.time
      }
      break
    }
    case 'offer':
      check(!offer,'Có giao dịch đang chờ.')
      positive(price)
      take(p,item,qty)
      s.offer={from:id,to,item,qty,price,end:s.time+5}
      break
    case 'buy': case 'cancel':
      check(offer&&(offer.to===id||offer.from===id),'Không thuộc giao dịch.')
      if(action==='buy'){
        check(offer.to===id,'Chỉ người mua được xác nhận.')
        pay(p,offer.price)
        people[offer.from].jade+=offer.price
      }
      people[action==='buy'?id:offer.from].bag[offer.item]+=offer.qty
      delete s.offer
      break
    case 'list':
      positive(price)
      take(p,item,qty)
      lots.push({seller:id,item,qty,price,end:s.time+r.duration,bidder:null})
      break
    case 'withdraw': case 'bid': {
      const l=lots[index]
      check(l&&!l.closed,'Phiên không còn mở.')
      if(action==='withdraw'){
        check(l.seller===id&&l.bidder===null,'Chỉ chủ lô chưa có giá mới được rút.')
        p.bag[l.item]+=l.qty
        l.closed='Đã rút'
      }else{
        check(l.seller!==id&&l.bidder!==id,'Không thể tự đấu hoặc đang dẫn giá.')
        check(price>=l.price+(l.bidder===null?0:r.step),'Giá chưa đạt mức tối thiểu.')
        pay(p,price)
        if(l.bidder!==null) people[l.bidder].jade+=l.price
        l.bidder=id;l.price=price
      }
      break
    }
    case 'tick':
      positive(qty)
      s.time+=qty
      for(const a of people)a.ready=null
      if(offer&&offer.end<=s.time){
        people[offer.from].bag[offer.item]+=offer.qty
        delete s.offer
      }
      for(const l of lots)if(!l.closed&&l.end<=s.time){
        people[l.bidder??l.seller].bag[l.item]+=l.qty
        l.closed='Hoàn vật phẩm'
        if(l.bidder!==null){
          const net=l.price-Math.floor(l.price*r.fee/100)
          people[l.seller].jade+=net
          l.closed='Đã bán • thực nhận '+net+' Ngọc'
        }
      }
      break
    case 'focus':
      check(!p.focus&&Object.hasOwn(jobs,item),'Chỉ chọn một chuyên môn mỗi phiên.')
      p.focus=item
      break
    case 'work':
      check(Object.hasOwn(jobs,item),'Sai nghề.')
      if(item==='sand')take(p,'iron',1)
      if(item==='spiritCore'){take(p,'iron',1);take(p,'sand',1)}
      p.bag[item]+=level(s,p,item)+(p.focus===item?1:0)
      p.xp[item]++
      break
    case 'forge': case 'upgrade': {
      const up=action==='upgrade', k=up?p.gear?.item:item
      check(Object.hasOwn(recipes,k),'Chọn pháp bảo.')
      const tier=up?p.gear.tier+1:1
      check(tier<=5&&level(s,p,'spiritCore')>=tier,'Cần bậc Luyện linh tương ứng, tối đa 5.')
      pay(p,tier*r.cost)
      for(const [key,n] of Object.entries(recipes[k]))take(p,key,n*tier)
      if(up)p.gear.tier=tier
      else p.bag[k]++
      break
    }
    case 'equip':
      check(!p.gear&&Object.hasOwn(recipes,item),'Chỉ liên kết một pháp bảo mỗi phiên.')
      take(p,item,1)
      p.gear={item,tier:1}
      break
    default: throw Error('Thao tác không hợp lệ.')
  }
  return s
}
