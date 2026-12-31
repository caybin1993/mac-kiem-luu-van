import {spawn} from 'node:child_process';
import {setTimeout as sleep} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';

const port=Number(process.env.PORT||5280);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Cổng local không hợp lệ.');
const origin=`http://127.0.0.1:${port}`;
const target=process.argv.includes('studio')?'/studio/':'/?admin=1';

async function checkServer(){
  try{
    const response=await fetch(origin+'/api/local-health',{signal:AbortSignal.timeout(900)});
    if(!response.ok)return 'other';
    const body=await response.json().catch(()=>null);
    return body?.app==='mac-kiem-luu-van-5'&&body.ready===true?'ready':'other';
  }catch(error){
    return error.cause?.code==='ECONNREFUSED'?'absent':'unreachable';
  }
}

function openPage(){
  const url=origin+target;
  console.log('Đã sẵn sàng tại '+url);
  if(process.platform!=='win32'||process.argv.includes('--no-browser'))return;
  const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,detached:true,stdio:'ignore'});
  browser.on('error',()=>console.error('Không mở được trình duyệt. Hãy mở liên kết đã in ở trên.'));
  browser.unref();
}

const initial=await checkServer();
if(initial==='ready'){
  openPage();
}else if(initial!=='absent'){
  console.error(`Không xác nhận được máy chủ game trên cổng ${port}. Hãy kiểm tra cửa sổ máy chủ local đang mở.`);
  process.exitCode=1;
}else{
  const child=spawn(process.execPath,[fileURLToPath(new URL('../server.mjs',import.meta.url))],{stdio:'inherit'});
  let failed=false;
  child.on('error',error=>{failed=true;console.error('Không chạy được máy chủ local. '+error.message);});
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>child.kill());
  const deadline=Date.now()+8000;
  let status='absent';
  while(Date.now()<deadline){
    status=await checkServer();
    if(status==='ready'||status==='other'||failed||child.exitCode!==null)break;
    await sleep(100);
  }
  if(status==='ready'){
    openPage();
  }else{
    console.error(`Máy chủ game trên cổng ${port} chưa sẵn sàng. Trình duyệt chưa được mở.`);
    if(child.exitCode===null&&!failed)child.kill();
    process.exitCode=1;
  }
}
