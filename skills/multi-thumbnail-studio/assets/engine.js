"use strict";
const bundle = JSON.parse(document.getElementById("bundle").textContent);
const templates = bundle.styles;
const definitions = bundle.formats;
const fonts = {
  sans: '"Inter","Malgun Gothic","Apple SD Gothic Neo",sans-serif',
  serif: '"PT Serif","Batang","AppleMyungjo",Georgia,serif',
  mono: '"Consolas","Malgun Gothic",monospace',
  display: '"Frame Display","Malgun Gothic",sans-serif',
  book: '"Frame Book","Batang",Georgia,serif'
};
const $ = id => document.getElementById(id);
const clone = value => JSON.parse(JSON.stringify(value));
const clamp = (value,min,max) => Math.min(max,Math.max(min,value));
const images = new Map();
let project, layerKey = "title", tab = "text", art = {}, history = [], pendingEdit = null;
function preset(name,w,h) {
  const mode = templates.find(t => t.id === name);
  if (!mode) throw Error("등록되지 않은 템플릿입니다.");
  const vertical = h/w > 1.35, landscape = w/h > 1.32, short = Math.min(w,h);
  const px = n => Math.round(w*n), py = n => Math.round(h*n), fs = n => Math.max(1,Math.round(short*n));
  const makeText = (x,y,width,size,color,extra={}) => ({x:px(x),y:py(y),width:px(width),size:fs(size),color,align:"left",weight:700,family:"sans",lineHeight:1.11,stroke:0,visible:true,text:null,...extra});
  const f={width:w,height:h,template:name,background:"#171d1b",accent:"#ffad72",shade:0,
    image:{x:0,y:0,width:w,height:h,zoom:100,focusX:50,focusY:0,fit:"cover",src:null},
    layers:{title:makeText(.075,.53,.83,.116,"#fffaf0"),subtitle:makeText(.077,.85,.84,.030,"#ffe0bf",{weight:600})}};
  const L=f.layers, I=f.image;
  switch(name) {
    case "split":
      if(landscape){I.x=px(.46);I.width=w-I.x; L.title=makeText(.055,.32,.48,.13,"#fffaf0");L.subtitle=makeText(.058,.76,.39,.03,"#ffbc8e");}
      else {I.height=py(vertical?.61:.56); L.title=makeText(.063,vertical?.647:.61,.88,vertical?.118:.105,"#fffaf0");L.subtitle=makeText(.067,.90,.87,.030,"#ffbc8e");}
      break;
    case "clean":
      L.title.visible=false; L.subtitle.visible=false;break;
    case "caption":
      f.background="#f4eee1";f.accent="#a34f2e";I.height=py(landscape?.59:.64);
      L.title=makeText(.06,landscape?.64:.69,.88,landscape?.088:.079,"#242620",{family:"serif"});
      L.subtitle=makeText(.063,.93,.86,.026,"#735544");break;
    case "upper":
      f.background="#172a30";I.y=py(.33);I.height=h-I.y;
      L.title=makeText(.06,vertical?.115:.053,.88,landscape?.104:.092,"#f5f7ea",{align:"center"});
      L.subtitle=makeText(.08,vertical?.075:.013,.84,.026,"#d9e8bd",{align:"center"});break;
    case "subtitles":
      f.shade=12;L.title=makeText(.085,vertical?.65:.57,.83,.096,"#ffda51",{align:"center",stroke:fs(.014),weight:900});
      L.subtitle=makeText(.12,vertical?.83:.87,.76,.031,"#ffffff",{align:"center",stroke:fs(.006)});break;
    case "inset":
      f.background="#ecf0d8";f.accent="#27644a";
      I.x=px(landscape?.55:.09);I.y=py(landscape?.09:.10);I.width=px(landscape?.39:.82);I.height=py(landscape?.81:.50);
      L.title=makeText(.07,landscape?.29:.65,landscape?.45:.86,landscape?.12:.098,"#174534");
      L.subtitle=makeText(.075,landscape?.78:.90,landscape?.41:.83,.028,"#36564a");break;
    default: {
      const layout={w,h,landscape,vertical,px,py,fs,makeText};
      workshopPreset(name,f,layout);editorialPreset(name,f,layout);
      feedPreset(name,f,layout);verticalPreset(name,f,layout);
      feedExpansionPreset(name,f,layout);verticalExpansionPreset(name,f,layout);
    }
  }
  if(mode.secondaryImage)f.image={...secondaryDefaults,...f.image};
  if(mode.allowHalfTurn)f.image.rotation=0;
  return f;
}
const secondaryDefaults={secondarySrc:null,secondaryFocusX:50,secondaryFocusY:50,usePrimaryOnRight:false};
function fresh(legacy=false) {
  const formats={};
  for(const d of definitions) formats[d.id]={label:d.label,...preset(legacy?d.legacy:d.template,d.width,d.height)};
  return {version:legacy?1:2,title:legacy?"달 위를\n걷다":null,subtitle:legacy?"아폴로 11호  /  1969년 7월":null,brief:legacy?"달 표면의 우주인. 질감이 선명한 다큐멘터리 사진.":null,primaryImage:null,active:"youtube",
    selected:definitions.filter(d=>d.on).map(d=>d.id),fileType:"png",formats};
}
function overlay(base, patch) {
  if (!patch || typeof patch!=="object" || Array.isArray(patch)) return base;
  for(const key of Object.keys(base)) {
    if(!Object.hasOwn(patch,key)) continue;
    const next=patch[key];
    if(base[key] && typeof base[key]==="object" && !Array.isArray(base[key])) overlay(base[key],next);
    else base[key]=next;
  } return base;
}
function validImage(src) {return src===null || (typeof src==="string" && /^data:image\/(png|jpeg|webp);base64,[a-z\d+/=\s]+$/i.test(src));}
function validateFormat(f){
  const numeric=(o,k,lo,hi)=>{if(!Number.isFinite(o[k])||o[k]<lo||o[k]>hi)throw Error(k+" 값은 "+lo+"~"+hi+" 사이여야 합니다.");};
  const color=c=>{if(typeof c!=="string"||!/^#[0-9a-f]{6}$/i.test(c))throw Error("색상은 #RRGGBB 값이어야 합니다.");};
  if(typeof f.label!=="string"||!f.label.trim())throw Error("규격 이름이 필요합니다.");
  numeric(f,"width",128,4096);numeric(f,"height",128,4096);
  if(!Number.isInteger(f.width)||!Number.isInteger(f.height))throw Error("규격은 정수 픽셀을 사용하세요.");
  color(f.background);color(f.accent);numeric(f,"shade",0,95);
  const i=f.image;
  numeric(i,"x",-8192,8192);numeric(i,"y",-8192,8192);numeric(i,"width",1,16384);numeric(i,"height",1,16384);
  numeric(i,"focusX",0,100);numeric(i,"focusY",0,100);numeric(i,"zoom",100,500);
  if(!validImage(i.src)||!["cover","contain"].includes(i.fit))throw Error("이미지 설정을 확인하세요.");
  if("rotation" in i&&![0,180].includes(i.rotation))throw Error("사진 방향은 0도 또는 180도입니다.");
  if("secondarySrc" in i){
    if(!validImage(i.secondarySrc)||typeof i.usePrimaryOnRight!=="boolean")throw Error("오른쪽 사진을 확인하세요.");
    numeric(i,"secondaryFocusX",0,100);numeric(i,"secondaryFocusY",0,100);
  }
  if(f.arrow)for(const k of ["startX","startY","endX","endY"])numeric(f.arrow,k,0,100);
  for(const l of Object.values(f.layers)){
    numeric(l,"x",-8192,8192);numeric(l,"y",-8192,8192);numeric(l,"width",1,16384);numeric(l,"size",1,4096);numeric(l,"lineHeight",.6,3);numeric(l,"stroke",0,96);color(l.color);
    if(![400,600,700,900].includes(l.weight)||!Object.hasOwn(fonts,l.family)||!["left","center","right"].includes(l.align)||typeof l.visible!=="boolean"||!(l.text===null||typeof l.text==="string"))throw Error("텍스트 설정을 확인하세요.");
  }
}
function fromSpec(s={}) {
  if(!s||typeof s!=="object"||Array.isArray(s)||("version" in s&&![1,2].includes(s.version)))throw Error("프로젝트 형식을 확인하세요.");
  const p=fresh(s.version===1);
  if(s.version===undefined && ["primaryImage","title","subtitle","brief"].some(k=>Object.hasOwn(s,k)))p.title=p.subtitle=p.brief="";
  for(const k of ["title","subtitle","brief","active","fileType","primaryImage","selected"])if(Object.hasOwn(s,k))p[k]=s[k];
  if(![p.title,p.subtitle,p.brief].every(v=>typeof v==="string"||(p.version===2&&v===null))||!validImage(p.primaryImage)||!["png","jpeg"].includes(p.fileType))throw Error("공통 설정값을 확인하세요.");
  const requested=s.formats??{};
  for(const [id,patch] of Object.entries(requested)){
    if(!/^[a-z][a-z0-9_-]{0,44}$/.test(id)||["constructor","prototype"].includes(id)||!patch||typeof patch!=="object")throw Error("규격 ID가 올바르지 않습니다.");
    const old=p.formats[id]??{label:id,width:1080,height:1080,template:"split"};
    const w=patch.width??old.width,h=patch.height??old.height;
    const f={label:old.label,...preset(patch.template??old.template,w,h)};
    if(patch.image&&Object.keys(secondaryDefaults).some(k=>Object.hasOwn(patch.image,k)))f.image={...secondaryDefaults,...f.image};
    overlay(f,patch);
    validateFormat(f);p.formats[id]=f;
  }
  if(!Object.hasOwn(p.formats,p.active)||!Array.isArray(p.selected)||new Set(p.selected).size!==p.selected.length||!p.selected.every(id=>Object.hasOwn(p.formats,id)))throw Error("선택한 출력 규격을 확인하세요.");
  return p;
}
async function loadImage(src){
  const key=src || bundle.demo;
  if(!images.has(key)){
    const promise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("이미지를 읽을 수 없습니다."));im.src=key;});
    images.set(key,promise);promise.catch(()=>images.delete(key));
  }return images.get(key);
}
async function preload(p) {
  await Promise.all(Object.values(p.formats).map(f=>loadFormatImages(f,p)));
}
function loadFormatImages(f,p){
  const second=rightPhoto(f,p);
  return Promise.all([loadImage(imageSource(f,p)),second?loadImage(second):null]);
}
function rightPhoto(f,p){
  const t=templateInfo(f);
  if(!t?.secondaryImage)return null;
  return f.image.secondarySrc||(!p.primaryImage&&!f.image.src&&!f.image.usePrimaryOnRight?bundle.demos[t.secondaryPhoto]:null);
}
function templateInfo(f){return templates.find(t=>t.id===f.template);}
function commonText(f,p,key){return p[key]??templateInfo(f)?.sample?.[key]??"";}
function imageSource(f,p){
  const t=templateInfo(f);
  const noPhoto="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=";
  return f.image.src||p.primaryImage||(t?.imageOptional?noPhoto:bundle.demos[t?.photo])||(p.version===1?bundle.demo:bundle.demos.cafe);
}
const segments = typeof Intl.Segmenter==="function" ? new Intl.Segmenter("ko",{granularity:"grapheme"}):null;
function wrap(ctx,text,maxWidth){
  const lines=[];
  for(const paragraph of text.replace(/\r/g,"").split("\n")){
    let line="";
    for(const word of paragraph.split(/(\s+)/)){
      if(!word)continue;
      if(ctx.measureText(line+word).width<=maxWidth){line+=word;continue;}
      if(line.trim()){lines.push(line.trimEnd());line="";}
      if(!word.trim())continue;
      if(ctx.measureText(word).width<=maxWidth){line=word;continue;}
      const chars=segments?Array.from(segments.segment(word),s=>s.segment):Array.from(word);
      for(const char of chars){if(line&&ctx.measureText(line+char).width>maxWidth){lines.push(line);line="";}line+=char;}
    }lines.push(line.trimEnd());
  }return lines;
}
function draw(canvas,f,p,img,opts={}){
  const w=f.width,h=f.height,scale=opts.scale??1;
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext("2d");ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.fillStyle=f.background;ctx.fillRect(0,0,w,h);
  workshopArt("under",ctx,f);editorialArt("under",ctx,f);feedArt("under",ctx,f);verticalArt("under",ctx,f);
  feedExpansionArt("under",ctx,f,img);verticalExpansionArt("under",ctx,f,img,opts.secondary);
  const i=f.image, ratio=(i.fit==="contain"?Math.min:Math.max)(i.width/img.width,i.height/img.height)*i.zoom/100;
  const iw=img.width*ratio,ih=img.height*ratio;ctx.save();workshopArt("clip",ctx,f);editorialArt("clip",ctx,f);feedArt("clip",ctx,f);verticalArt("clip",ctx,f);
  feedExpansionArt("clip",ctx,f,img);verticalExpansionArt("clip",ctx,f,img,opts.secondary);
  ctx.beginPath();ctx.rect(i.x,i.y,i.width,i.height);ctx.clip();
  if(i.rotation===180){
    ctx.translate(2*i.x+i.width,2*i.y+i.height);ctx.scale(-1,-1);
  }
  ctx.drawImage(img,i.x+(i.width-iw)*i.focusX/100,i.y+(i.height-ih)*i.focusY/100,iw,ih);
  if(f.shade){ctx.fillStyle="rgba(0,0,0,"+f.shade/100+")";ctx.fillRect(i.x,i.y,i.width,i.height);}
  ctx.restore();
  workshopArt("over",ctx,f);editorialArt("over",ctx,f);feedArt("over",ctx,f);verticalArt("over",ctx,f);
  feedExpansionArt("over",ctx,f,img);verticalExpansionArt("over",ctx,f,img,opts.secondary);
  if(f.template==="split" && w/h>1.32){const g=ctx.createLinearGradient(i.x,0,i.x+.15*w,0);g.addColorStop(0,f.background);g.addColorStop(1,f.background+"00");ctx.fillStyle=g;ctx.fillRect(i.x,0,.15*w,h);}
  if(f.template==="split"||f.template==="inset"){
    const t=f.layers.title;if(t.visible){ctx.fillStyle=f.accent;ctx.fillRect(t.x,t.y-Math.min(w,h)*.031,Math.min(w,h)*.089,Math.max(2,Math.min(w,h)*.006));}
  }
  const boxes={},warnings=[];
  for(const key of ["title","subtitle"]){
    const l=f.layers[key],text=l.text??commonText(f,p,key);if(!l.visible||!text)continue;
    ctx.font=l.weight+" "+l.size+"px "+fonts[l.family];ctx.textBaseline="top";ctx.textAlign=l.align;ctx.lineJoin="round";ctx.fillStyle=l.color;ctx.strokeStyle="#151816";ctx.lineWidth=l.stroke;
    verticalText(ctx,f,l,key);
    const lines=wrap(ctx,text,l.width),x=l.x+(l.align==="center"?l.width/2:l.align==="right"?l.width:0);
    const top=l.y,height=(lines.length-1)*l.size*l.lineHeight+l.size*1.10;
    let left=Infinity,right=-Infinity;
    feedText(ctx,f,l,key,lines);
    feedExpansionText(ctx,f,l,key,lines);
    verticalExpansionLabel(ctx,f,l,key,lines);
    if(key==="subtitle")workshopLabel(ctx,f,l,lines);
    lines.forEach((line,k)=>{const y=top+k*l.size*l.lineHeight,width=ctx.measureText(line).width;
      const a=x-(l.align==="center"?width/2:l.align==="right"?width:0);
      left=Math.min(left,a);right=Math.max(right,a+width);
      ctx.fillStyle=f.template==="reaction-frame"&&key==="title"&&k===lines.length-1&&lines.length>1?f.accent:l.color;
      if(l.stroke>0)ctx.strokeText(line,x,y);ctx.fillText(line,x,y);});
    const pad=l.stroke/2;
    boxes[key]={x:left-pad,y:top-pad,w:right-left+2*pad,h:height+2*pad};
    if(left-pad<-.5||top-pad<-.5||right+pad>w+.5||top+height+pad>h+.5)warnings.push((key==="title"?"제목":"보조 문구")+"가 캔버스를 벗어납니다.");
  }
  const a=boxes.title,b=boxes.subtitle;
  if(a&&b&&a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h)warnings.push("제목과 보조 문구 영역이 겹칩니다.");
  if(opts.guide){const s=Math.min(w,h),gx=(w-s)/2,gy=(h-s)/2;ctx.strokeStyle="#c6ff82";ctx.lineWidth=Math.max(2,w/450);ctx.setLineDash([w*.015,w*.009]);ctx.strokeRect(gx+2,gy+2,s-4,s-4);ctx.setLineDash([]);}
  return {boxes,warnings};
}
function zip(entries){
  const enc=new TextEncoder(),parts=[],central=[],heads=(n)=>{const b=new Uint8Array(n);return [b,new DataView(b.buffer)];};
  let offset=0,centralSize=0;
  const table=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i&1)?(0xedb88320^(i>>>1)):(i>>>1);return i>>>0;});
  for(const [path,data] of entries){
    const name=enc.encode(path);let crc=0xffffffff;for(const byte of data)crc=table[(crc^byte)&255]^(crc>>>8);crc=(crc^0xffffffff)>>>0;
    const [local,l]=heads(30),[cent,c]=heads(46);
    l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,2048,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);
    c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,2048,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);
    parts.push(local,name,data);central.push(cent,name);offset+=local.length+name.length+data.length;centralSize+=cent.length+name.length;
  }
  const [end,e]=heads(22);e.setUint32(0,0x06054b50,true);e.setUint16(8,entries.length,true);e.setUint16(10,entries.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
  return new Blob([...parts,...central,end],{type:"application/zip"});
}
async function renderFile(id,p=project){
  const f=p.formats[id],[img,secondary]=await loadFormatImages(f,p),c=document.createElement("canvas");
  const qa=draw(c,f,p,img,{secondary}),ext=p.fileType==="jpeg"?"jpg":"png";
  const blob=await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error("이미지 변환 실패")),"image/"+p.fileType,.92));
  c.width=c.height=1;
  return {name:id+"_"+f.width+"x"+f.height+"."+ext,blob,warnings:qa.warnings};
}
