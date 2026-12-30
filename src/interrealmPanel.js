import {act,start,validate,defaults,rules,jobs,items,recipes,power,shield,level} from './interrealm.js'
import {formatNumber as num} from './progressionFeedback.js'

export function mountInterrealm(root, game=null){
  const $=q=>root.querySelector(q), key='mk.studio.interrealm.v1'
  const tabs=['Đạo lữ','Đấu giá','Giao dịch','Nghề nghiệp','Pháp bảo','Cấu hình']
  if (game) tabs.pop()
  let s=game ? game.read() : start(), id=0, tab=0, draft={...defaults}, history=[], published, revision, form
  function message(t){$('output').textContent=t}
  try{
    if (!game) revision=localStorage.getItem(key)
    if(revision){
      const data=JSON.parse(revision)
      draft=validate(data.draft)
      history=data.history.map(validate)
      if(data.published)published=validate(data.published)
      s=start(draft)
    }
  }catch{message('Không đọc được cấu hình. Đang thử với mặc định.')}
  const btn=(a,t,v='')=>`<button data-a="${a}" data-v="${v}">${t}</button>`
  const name=i=>s.people[i].name
  const field=(k,t,v)=>`<label>${t}<input type="number" id="${k}" value="${v}"></label>`
  const select=(k,t,arr)=>`<label>${t}<select id="${k}">${arr.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>`
  const card=(t,body)=>`<article><h2>${t}</h2>${body}</article>`
  function render(){
    if (game) s=game.read()
    const {time,people,r,lots,invite,offer}=s,p=people[id],g=p.gear
    const target=()=>select('to','Đạo hữu',people.filter(a=>a!==p).map(a=>[a.id,a.name]))
    $('#profile').innerHTML=`<section>${people.map(a=>btn('role',a.name,a.id)).join('')}
    <p><strong>${p.name} · ${num(p.jade)} Ngọc</strong> · ${game ? '+'+num(power(s,p)-100)+' công · +'+num(shield(p))+' thủ (trước hệ số)' : 'Công '+num(power(s,p))+' · Khiên '+num(shield(p))}</p>
    <p>${Object.entries(p.bag).map(([k,n])=>items[k]+' <b>'+num(n)+'</b>').join(' · ')}</p>
    Phút thử ${num(time)} ${btn('tick','+1 phút',1)}${btn('tick','+10 phút',10)}${game?'':btn('reset','Chơi lại')}
    </section>`
    $('nav').innerHTML=tabs.map((t,i)=>btn('tab',t,i)).join('')
    for(const [a,v] of [['role',id],['tab',tab]])$(`[data-a="${a}"][data-v="${v}"]`).className='on'
    const sale=()=>select('item','Vật phẩm',Object.entries(items))+field('qty','Số lượng',1)+field('price','Tổng Ngọc',20)
    let html=''
    if(tab===0){
      html=card('Kết duyên',p.mate!==null?
        `Đạo lữ · ${name(p.mate)}<p>Thân mật ${p.love} · Cộng hưởng +10 công từ mốc ${r.bond}.</p>
        <p>Hai người cùng chọn song tu trong một phút thử. Mỗi phút tăng tối đa 1 điểm.</p>
        ${p.ready!==null?'Đang chờ đạo lữ':people[p.mate].ready!==null?'Đạo lữ đang chờ bạn':''}
        ${btn('train','Song tu')}${btn('leave','Giải duyên')}`:
        invite?`${name(invite.from)} mời ${name(invite.to)} kết duyên. ${invite.to===id?btn('accept','Đồng ý'):''}
        ${[invite.to,invite.from].includes(id)?btn('reject','Hủy lời mời'):''}`:target()+btn('invite','Mời kết duyên'))
    }
    if(tab===1){
      html=card('Đấu giá liên giới',`<p>Ký gửi ${r.duration} phút thử · Bước giá ${r.step} Ngọc · Phí bán ${r.fee}%. Trả lại Ngọc ngay khi bị vượt giá. Tăng thời gian để chốt.</p>`+sale()+btn('list','Ký gửi'))
      html+=lots.map((l,i)=>card(items[l.item]+' × '+num(l.qty)+' · '+name(l.seller),
        `<p>${num(l.price)} Ngọc · ${l.bidder===null?'Chưa ai trả giá':name(l.bidder)}</p>`+
        (l.closed||`Còn ${l.end-time} phút `+(l.seller===id?(l.bidder===null?btn('withdraw','Rút lô',i):''):l.bidder===id?'Đang dẫn giá':
          field('bid'+i,'Giá mới',l.price+(l.bidder===null?0:r.step))+btn('bid','Đặt giá',i))))).reverse().join('')
    }
    if(tab===2)html=card('Giao dịch trực tiếp',offer?
      `<p>${name(offer.from)} → ${name(offer.to)} · ${items[offer.item]} × ${num(offer.qty)} · Tổng ${num(offer.price)} Ngọc · Còn ${offer.end-time} phút</p>`+
      (offer.to===id?btn('buy','Xác nhận mua'):'')+([offer.from,offer.to].includes(id)?btn('cancel','Hủy giao dịch'):''):
      '<p>Người bán gửi đề nghị và khóa hàng. Đổi vai để người mua xác nhận. Hàng tự trả sau 5 phút thử.</p>'+target()+sale()+btn('offer','Gửi đề nghị'))
    if(tab===3)html='<p>Mỗi '+r.rank+' lượt tăng một bậc, tối đa 5. Chọn một chuyên môn cho hồ sơ này để nhận thêm 1 sản phẩm mỗi lượt.</p><div class="grid">'+Object.entries(jobs).map(([k,t])=>
      card(t+' · Bậc '+level(s,p,k),`<small>${num(p.xp[k])} lượt ${p.focus===k?'· Chuyên môn':''}</small><p>${({iron:'Miễn phí',sand:'1 Huyền Thiết',spiritCore:'1 Huyền Thiết + 1 Minh Văn Sa'})[k]} → ${level(s,p,k)+(p.focus===k?1:0)} ${items[k]}</p>`+btn('work','Thực hiện',k)+(p.focus?'':btn('focus','Chọn chuyên môn',k)))).join('')+'</div>'
    if(tab===4)html=(game?'':card('Thử sức với mộc nhân',`Mộc nhân có 1.000 sinh lực, phản đòn 40 mỗi lượt. Bạn cần ${Math.ceil(1000/power(s,p))} đòn để phá và mất ${Math.max(0,(Math.ceil(1000/power(s,p))-1)*40-shield(p))} sinh lực sau khi trừ khiên.`))+
    '<p>Chỉ liên kết một món cho hồ sơ này. Món đã liên kết không thể bán. Nâng cấp cần bậc Luyện linh tương ứng, tối đa 5.</p><div class="grid">'+Object.entries(recipes).map(([k,m])=>{
      const cost=n=>Object.entries(m).map(([j,x])=>x*n+' '+items[j]).join(' · ')+' · '+n*r.cost+' Ngọc'
      return card(items[k],(k==='blade'?'+20 công':game?'+15 công, +30 thủ':'+15 công, +30 khiên')+' mỗi bậc<p>'+cost(1)+'</p>'+btn('forge','Chế tạo',k)+
        (!g&&p.bag[k]?btn('equip','Liên kết',k):'')+(g?.item===k?'<p>Đang dùng · Bậc '+g.tier+'</p>'+(g.tier<5?cost(g.tier+1)+btn('upgrade','Nâng cấp'):'Đã đạt tối đa'):''))
    }).join('')+'</div>'
    if(tab===5)html=card('Quy tắc phòng thử',`<p>Lưu riêng trong trình duyệt này. Xem trước sẽ bắt đầu phiên mới. Xuất bản chỉ lưu một bản độc lập trên máy.</p>
      <div class="grid">${Object.entries(rules).map(([k,[t,,a,b]])=>field(k,t+' · '+a+'–'+b,draft[k])).join('')}</div>
      ${btn('check','Kiểm tra')}${btn('preview','Xem trước')}${btn('save','Lưu nháp')}${btn('restore','Khôi phục nháp')}
      ${btn('export','Xuất JSON')}<label>Nhập JSON<input type="file" accept=".json" id="file"></label>
      <p>${btn('publish','Xuất bản cục bộ')}${published?btn('released','Thử bản đã xuất'):''}</p>
      ${history.length?select('version','Lịch sử nháp',history.map((v,i)=>[i,'Lùi '+(i+1)+' lần · Phí '+v.fee+'% · '+v.duration+' phút']))+btn('older','Nạp vào biểu mẫu'):''}
      <p>Đang chạy · ${Object.keys(rules).map(k=>rules[k][0]+' '+r[k]).join(' · ')}</p>`)
    $(game?'[data-interrealm-content]':'main').innerHTML=html
    if(tab===5&&form)fill(form)
  }
  const val=k=>$('#'+k)?.value
  const read=()=>validate(Object.fromEntries(Object.keys(rules).map(k=>[k,+val(k)])))
  function fill(v){for(const k in rules)$('#'+k).value=v[k]}
  function save(v,release){
    if(localStorage.getItem(key)!==revision)throw Error('Nháp đã thay đổi ở thẻ khác. Xuất JSON rồi tải lại.')
    const data={draft:v,history:[draft,...history].slice(0,12),published:release?v:published}
    const raw=JSON.stringify(data)
    localStorage.setItem(key,raw)
    revision=raw;draft=v;history=data.history;published=data.published;form=v
    render()
    message(release?'Đã lưu nháp và xuất bản cục bộ.':'Đã lưu nháp.')
  }
  root.onchange=async e=>{
    if(e.target.id!=='file'||!e.target.files.length)return
    try{fill(validate(JSON.parse(await e.target.files[0].text())));message('Đã nhập vào biểu mẫu. Chưa lưu.')}
    catch{message('Tệp cấu hình không hợp lệ.')}
    e.target.value=''
  }
  root.onclick=e=>{
    const {a,v}=e.target.dataset
    if(!a)return
    try{
      message('')
      if(tab===5)form=Object.fromEntries(Object.keys(rules).map(k=>[k,val(k)]))
      if(a==='check'){read();return message('Cấu hình hợp lệ.')}
      if(a==='restore'||a==='older')return fill(a==='restore'?draft:history[+val('version')])
      if(a==='save'||a==='publish'){
        const data=read()
        if(a==='publish'&&!confirm('Lưu nháp và thay bản xuất cục bộ?'))return
        return save(data,a==='publish')
      }
      if(a==='export'){
        const link=document.createElement('a')
        link.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(read(),null,2))
        link.download='lien-gioi.json';link.click();return
      }
      if(a==='tab')tab=+v
      else if(a==='role')id=+v
      else if(['preview','reset','released'].includes(a)){
        const r=a==='preview'?read():a==='released'?published:s.r
        if(!confirm('Bắt đầu lại và xóa nhân vật thử hiện tại?'))return
        s=start(r);tab=id=0;$('#log').textContent=''
      }else{
        if(['leave','equip','focus','buy','offer','list','bid'].includes(a)&&!confirm(e.target.textContent+' với vai '+name(id)+'?'))return
        if(game)s=game.read()
        const before=s
        const next=act(s,id,a,{item:v||val('item'),to:+val('to'),qty:a==='tick'?+v:+val('qty'),price:+val(a==='bid'?'bid'+v:'price'),index:+v})
        if(game)game.commit(next)
        s=next
        const changes=s.people.map((p,i)=>{
          const old=before.people[i],diff=[]
          for(const k of ['jade',...Object.keys(items)]){
            const n=k==='jade'?p.jade-old.jade:p.bag[k]-old.bag[k]
            if(n)diff.push((n>0?'+':'')+num(n)+' '+(items[k]||'Ngọc'))
          }
          return diff.length?p.name+' '+diff.join(', '):''
        }).filter(Boolean)
        const line=document.createElement('div')
        line.textContent=[name(id),e.target.textContent,...changes].join(' · ')
        $('#log').prepend(line);message(line.textContent)
      }
      render()
    }catch(err){message(err.name==='Error'?err.message:'Không thể hoàn thành thao tác. Kiểm tra bộ nhớ trình duyệt.')}
  }
  render()
}
