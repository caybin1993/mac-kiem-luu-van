import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {makeStudioApi} from './studio-api.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 5280);
const studioApi=makeStudioApi(__dirname);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml'
};

const server = http.createServer(async (req, res) => {
  let urlPath; try{urlPath=decodeURIComponent((req.url || '/').split('?')[0]);}catch{res.writeHead(400);res.end('Bad request');return;}
  if (req.method === 'GET' && urlPath === '/api/local-health') {
    res.writeHead(200, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify({app:'mac-kiem-luu-van-5',ready:true}));
    return;
  }
  if(await studioApi(req,res,urlPath))return;
  if(urlPath.includes('\\')||urlPath.split('/').some(p=>p.startsWith('.'))){res.writeHead(403);res.end('Forbidden');return;}
  const relPath = urlPath === '/' ? 'index.html' : urlPath === '/studio/' || urlPath === '/studio' ? 'studio/dashboard.html' : urlPath.replace(/^\/+/, '');
  const fullPath = path.resolve(__dirname, relPath);

  if (fullPath !== __dirname && !fullPath.startsWith(__dirname + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.on('error',error=>{
  console.error(error.code==='EADDRINUSE'
    ? `Cổng ${PORT} đã được sử dụng. Hãy kiểm tra cửa sổ máy chủ local đang mở.`
    : `Không thể mở máy chủ local. ${error.message}`);
  process.exitCode=1;
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mac Kiem Luu Van 5.0 - Local development at http://127.0.0.1:${PORT}`);
});
