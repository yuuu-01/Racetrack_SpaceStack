'use strict';
const packed=typeof DecompressionStream==='function'&&typeof ReadableStream==='function';
const files={"compressed":"../tracks/kyoto/scene.bin?v=42862fcee88a","raw":"../tracks/kyoto/scene.glb?v=3461e941e355","size":7905580};
window.sceneResponse=fetch(packed?files.compressed:files.raw,{credentials:'same-origin'}).catch(()=>null);
window.addEventListener('error',function(e){
  if(e.target?.tagName!=='SCRIPT'||!e.target.src.includes('viewer.js'))return;
  const box=document.getElementById('loadmsg');
  if(!box)return;
  document.getElementById('loading').classList.remove('busy');
  box.textContent='表示プログラムを読み込めませんでした。';
  const b=document.createElement('button');b.textContent='再読み込み';b.onclick=()=>location.reload();box.append(b);
},true);
