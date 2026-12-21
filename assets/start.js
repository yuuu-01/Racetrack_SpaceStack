'use strict';
const packed=typeof DecompressionStream==='function'&&typeof ReadableStream==='function';
const files={"compressed":"./tracks/nakayama/scene.bin?v=cb2c1811f4a5","raw":"./tracks/nakayama/scene.glb?v=c48b4fc56c74","size":7050520};
window.sceneResponse=fetch(packed?files.compressed:files.raw,{credentials:'same-origin'}).catch(()=>null);
window.addEventListener('error',function(e){
  if(e.target?.tagName!=='SCRIPT'||!e.target.src.includes('viewer.js'))return;
  const box=document.getElementById('loadmsg');
  if(!box)return;
  document.getElementById('loading').classList.remove('busy');
  box.textContent='表示プログラムを読み込めませんでした。';
  const b=document.createElement('button');b.textContent='再読み込み';b.onclick=()=>location.reload();box.append(b);
},true);
