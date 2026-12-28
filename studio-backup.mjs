// Small, deterministic ZIP STORE implementation for Studio backups. No external dependency.
// Restrict entries to flat backup metadata and content-addressed imported images.
export const MAX_BACKUP=128*1024*1024;
const MAX_ENTRIES=2048,MAX_ENTRY=8*1024*1024,MAX_MANIFEST=20*1024*1024;
const validName=n=>n==='backup.json'||/^assets\/studio\/[a-f0-9]{64}\.(png|webp)$/.test(n);
const table=Uint32Array.from({length:256},(_,i)=>{let n=i;for(let j=0;j<8;j++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(buf){let c=0xffffffff;for(const x of buf)c=(c>>>8)^table[(c^x)&255];return (c^0xffffffff)>>>0;}
const reject=()=>{throw Error('ZIP không đúng định dạng sao lưu Studio hoặc đã bị hỏng.');};
export function makeBackupZip(entries){
 if(entries.length>MAX_ENTRIES)throw Error('Vượt giới hạn số tệp sao lưu.');
 const local=[],central=[],seen=new Set();let offset=0,centralSize=0;
 for(const [name,buf] of entries){if(!validName(name)||seen.has(name)||!Buffer.isBuffer(buf)||buf.length>(name==='backup.json'?MAX_MANIFEST:MAX_ENTRY))reject();seen.add(name);const n=Buffer.from(name,'utf8'),crc=crc32(buf),h=Buffer.alloc(30),c=Buffer.alloc(46);h.writeUInt32LE(0x04034b50,0);h.writeUInt16LE(20,4);h.writeUInt16LE(0x800,6);h.writeUInt32LE(crc,14);h.writeUInt32LE(buf.length,18);h.writeUInt32LE(buf.length,22);h.writeUInt16LE(n.length,26);
 c.writeUInt32LE(0x02014b50,0);c.writeUInt16LE(20,4);c.writeUInt16LE(20,6);c.writeUInt16LE(0x800,8);c.writeUInt32LE(crc,16);c.writeUInt32LE(buf.length,20);c.writeUInt32LE(buf.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
 local.push(h,n,buf);central.push(c,n);offset+=h.length+n.length+buf.length;centralSize+=c.length+n.length;if(offset+centralSize+22>MAX_BACKUP)throw Error('Gói sao lưu vượt 128 MB.');
 }
 if(!seen.has('backup.json'))reject();const end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(centralSize,12);end.writeUInt32LE(offset,16);return Buffer.concat([...local,...central,end]);
}
export function readBackupZip(buf){if(!Buffer.isBuffer(buf)||buf.length<22||buf.length>MAX_BACKUP)reject();const end=buf.length-22;if(buf.readUInt32LE(end)!==0x06054b50||buf.readUInt16LE(end+4)!==0||buf.readUInt16LE(end+6)!==0||buf.readUInt16LE(end+20)!==0)reject();const count=buf.readUInt16LE(end+10),sz=buf.readUInt32LE(end+12),off=buf.readUInt32LE(end+16);if(count!==buf.readUInt16LE(end+8)||count>MAX_ENTRIES||off+sz!==end)reject();let i=off,expected=0;const result=new Map();
 for(let j=0;j<count;j++){if(i+46>end||buf.readUInt32LE(i)!==0x02014b50)reject();const flags=buf.readUInt16LE(i+8),method=buf.readUInt16LE(i+10),crc=buf.readUInt32LE(i+16),size=buf.readUInt32LE(i+20),unpacked=buf.readUInt32LE(i+24),nl=buf.readUInt16LE(i+28),extra=buf.readUInt16LE(i+30),comment=buf.readUInt16LE(i+32),local=buf.readUInt32LE(i+42);if(flags!==0x800||method!==0||size!==unpacked||!nl||nl>200||extra||comment||local!==expected||i+46+nl>end)reject();const name=buf.toString('utf8',i+46,i+46+nl);if(!validName(name)||result.has(name)||size>(name==='backup.json'?MAX_MANIFEST:MAX_ENTRY)||local+30+nl+size>off||buf.readUInt32LE(local)!==0x04034b50||buf.readUInt16LE(local+6)!==0x800||buf.readUInt16LE(local+8)!==0||buf.readUInt32LE(local+14)!==crc||buf.readUInt32LE(local+18)!==size||buf.readUInt32LE(local+22)!==size||buf.readUInt16LE(local+26)!==nl||buf.readUInt16LE(local+28)!==0||buf.toString('utf8',local+30,local+30+nl)!==name)reject();const contents=buf.subarray(local+30+nl,local+30+nl+size);if(crc32(contents)!==crc)reject();result.set(name,contents);expected=local+30+nl+size;i+=46+nl;}
 if(i!==end||expected!==off||!result.has('backup.json'))reject();return result;
}

