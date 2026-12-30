import assert from 'node:assert/strict'
import {start,act,power,shield,defaults} from '../src/interrealm.js'
import {prepareInterrealmProfile,readInterrealm,commitInterrealm,observeInterrealmSave,saveInterrealmProfile} from '../src/interrealmLocalSave.js'
let s=start()
const run=(i,a,o)=>s=act(s,i,a,o)
const deny=(i,a,o)=>{
  const before=structuredClone(s)
  assert.throws(()=>run(i,a,o))
  assert.deepEqual(s,before)
}
const sale={item:'iron',qty:3,price:100,to:1}
assert.throws(()=>start({...defaults,fee:-1}))
deny(0,'offer',{...sale,qty:-1})
run(0,'offer',sale)
deny(2,'buy')
deny(0,'buy')
deny(0,'list',{...sale,qty:8})
run(1,'buy')
deny(1,'buy')
assert.deepEqual(s.people.map(p=>[p.jade,p.bag.iron]),[[600,7],[400,13],[500,10]])
run(0,'offer',sale)
run(1,'tick',{qty:5})
assert.equal(s.people[0].bag.iron,7)
run(0,'list',sale)
const bid=price=>({price,index:0})
deny(0,'bid',bid(100))
run(1,'bid',bid(100))
deny(0,'withdraw',bid(100))
deny(2,'bid',bid(101))
deny(2,'bid',bid(501))
run(2,'bid',bid(120))
assert.equal(s.people[1].jade,400)
run(0,'tick',{qty:10})
run(0,'tick',{qty:10})
deny(1,'bid',bid(130))
assert.deepEqual(s.people.map(p=>[p.jade,p.bag.iron]),[[714,4],[400,13],[380,13]])
run(0,'invite',{to:1})
deny(2,'accept')
run(1,'accept')
for(let i=0;i<3;i++){
  run(0,'tick',{qty:1})
  run(0,'train')
  deny(0,'train')
  run(1,'train')
  deny(1,'train')
}
assert.equal(power(s,s.people[1]),110)
run(0,'leave')
assert.equal(power(s,s.people[1]),100)
const mirror={item:'mirror'}
run(1,'forge',mirror)
run(1,'equip',mirror)
deny(1,'list',{...sale,...mirror,qty:1})
deny(1,'upgrade')
run(1,'focus',{item:'sand'})
deny(1,'focus',{item:'iron'})
for(const item of ['sand','sand','sand','spiritCore','spiritCore','spiritCore','sand','sand','iron','iron','iron','iron'])
  run(1,'work',{item})
run(1,'upgrade')
assert.equal(shield(s.people[1]),60)
assert.equal(power(s,s.people[1]),130)

const legacy = new Map([
  ['vbvd_portrait_save_v1', 'save cũ'],
  ['vbvd_portrait_admin_test_v1', 'save kiểm thử cũ']
])
const store = new Map(legacy)
globalThis.localStorage = {
  getItem: key => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value)
}
const profile = { items: {}, mastery: {} }
prepareInterrealmProfile(profile)
const statuses = []
observeInterrealmSave(profile, status => statuses.push(status))
profile.items.iron++
commitInterrealm(profile, act(readInterrealm(profile), 0, 'offer', sale))
const reloaded = { items: {}, mastery: {} }
prepareInterrealmProfile(reloaded)
assert.equal(reloaded.items.iron, 8)
assert.equal(readInterrealm(reloaded).offer.qty, 3)
commitInterrealm(reloaded, act(readInterrealm(reloaded), 1, 'buy'))
const winningSave = store.get('mk.game.interrealm.v1')
assert.equal(saveInterrealmProfile(profile), false)
assert.deepEqual(statuses, ['pending', 'saved', 'conflict'])
assert.equal(store.get('mk.game.interrealm.v1'), winningSave)
assert.throws(() => commitInterrealm(profile, act(readInterrealm(profile), 0, 'cancel')))
assert.equal(profile.items.iron, 8)
assert.equal(reloaded.jade, 600)
const originalSet = localStorage.setItem
const recoveredStatuses = []
observeInterrealmSave(reloaded, status => recoveredStatuses.push(status))
localStorage.setItem = () => { throw Error('quota') }
assert.equal(saveInterrealmProfile(reloaded), false)
localStorage.setItem = originalSet
assert.equal(saveInterrealmProfile(reloaded), true)
assert.deepEqual(recoveredStatuses, ['saved', 'unavailable', 'saved'])
for (const [key, value] of legacy) assert.equal(store.get(key), value)
console.log('Đạt kiểm thử Liên giới')
