'use strict';
const packed=typeof DecompressionStream==='function'&&typeof ReadableStream==='function';
const files={"compressed":"../tracks/hanshin/scene.bin?v=9282c8fce097","raw":"../tracks/hanshin/scene.glb?v=6ab2da1f417a","size":6694004};
window.sceneResponse=fetch(packed?files.compressed:files.raw,{credentials:'same-origin'}).catch(()=>null);
window.addEventListener('error',function(e){
  if(e.target?.tagName!=='SCRIPT'||!e.target.src.includes('viewer.js'))return;
  const box=document.getElementById('loadmsg');
  if(!box)return;
  document.getElementById('loading').classList.remove('busy');
  box.textContent='表示プログラムを読み込めませんでした。';
  const b=document.createElement('button');b.textContent='再読み込み';b.onclick=()=>location.reload();box.append(b);
},true);
