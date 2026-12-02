const activeFormat=()=>project.formats[project.active];
const activeLayer=()=>activeFormat().layers[layerKey];
const nameOf=id=>(templates.find(t=>t.id===id)||{}).name||id;
let generation=0,notification,drag,thumbGen=0;
function tell(message){$("status").textContent=message;clearTimeout(notification);notification=setTimeout(()=>$("status").textContent="",5100);}
function guard(action){return async e=>{try{await action(e);}catch(error){tell(error.message||String(error));}};}
function button(id,action){$(id).addEventListener("click",guard(action));}
function remember(group){
  if(!group||pendingEdit!==group){history.push(JSON.stringify(project));if(history.length>15)history.shift();}
  pendingEdit=group||null;$("undo").disabled=!history.length;
}
document.addEventListener("focusout",()=>pendingEdit=null);
function sharedPrompt(){
  const f=activeFormat(),words=f.layers.title,i=f.image;
  const side=words.x/f.width<.32&&words.width/f.width<.62?"왼쪽":words.y/f.height<.38?"상단":words.y/f.height>.55?"하단":"중앙";
  const note=words.visible?"합성할 제목은 "+side+"에 배치한다. 이 구역과 얼굴·제품의 핵심 디테일이 겹치지 않도록 조용한 여백을 둔다.":"문구가 없는 사진이다. 피사체 윤곽과 주변 맥락이 한눈에 읽히게 한다.";
  return [commonText(f,project,"brief").trim(),f.label+"용 "+i.width+"×"+i.height+" 이미지 프레임. "+nameOf(f.template)+".",note,"생성 단계에서는 타이포그래피, 워터마크, 그래픽 라벨을 넣지 않는다."].filter(Boolean).join("\n");
}
function sync(){
  const f=activeFormat(),l=activeLayer(),i=f.image;
  $("canvasLabel").textContent=f.label;$("dimensions").textContent=f.width+" × "+f.height+" px  ·  "+nameOf(f.template);
  $("projectTitle").value=commonText(f,project,"title");$("projectSub").value=commonText(f,project,"subtitle");
  $("localCopy").checked=l.text!==null;$("overrideText").hidden=l.text===null;$("overrideText").value=l.text??"";
  $("layerVisible").checked=l.visible;$("brief").value=commonText(f,project,"brief");$("prompt").value=sharedPrompt();
  for(const [id,value] of Object.entries({tx:l.x,ty:l.y,tw:l.width,size:l.size,lh:l.lineHeight,stroke:l.stroke,tc:l.color,font:l.family,weight:l.weight,align:l.align,ix:i.x,iy:i.y,iw:i.width,ih:i.height,fx:i.focusX,fy:i.focusY,zoom:i.zoom,fit:i.fit,bg:f.background,accent:f.accent,shade:f.shade,fileType:project.fileType}))$(id).value=value;
  document.querySelectorAll("[data-layer]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.layer===layerKey)));
  document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tab===tab)));
  for(const t of ["text","image","style"])$(t+"Pane").hidden=t!==tab;
  $("styleName").textContent=nameOf(f.template);$("styleDesc").textContent=templates.find(m=>m.id===f.template).description;
  $("undo").disabled=!history.length;
  $("batch").textContent="ZIP 내보내기 ("+project.selected.length+")";$("batch").disabled=!project.selected.length;
  $("proof").disabled=!project.selected.length;
  const recipients=checkedStyleTargets();
  $("styleSelected").disabled=!recipients.length;
  $("styleSelected").textContent=recipients.length?"체크한 "+recipients.length+"개 규격에 적용":"체크한 규격에 적용";
  $("styleRecipients").textContent=recipients.length?recipients.map(id=>project.formats[id].label).join(" · "):"출력 규격에서 스타일을 받을 다른 규격을 체크하세요.";
  $("accent").disabled=!templateInfo(f).sample&&!["split","inset"].includes(f.template);
  $("weight").disabled=["display","book"].includes(l.family);
  $("secondaryPane").hidden=!templateInfo(f).secondaryImage;
  if(!$("secondaryPane").hidden){
    const separate=Boolean(rightPhoto(f,project));
    $("clearSecondary").disabled=!separate;
    $("secondFx").value=i.secondaryFocusX;$("secondFy").value=i.secondaryFocusY;
    $("secondFx").disabled=$("secondFy").disabled=!separate;
  }
  $("arrowPane").hidden=!f.arrow;
  if(f.arrow)for(const key of Object.keys(f.arrow))$("arrow-"+key).value=f.arrow[key];
  $("rotationRow").hidden=!templateInfo(f).allowHalfTurn;
  $("halfTurn").checked=i.rotation===180;
  if(livePair)syncLiveComparison();
}
async function stage(){
  const rev=++generation,f=activeFormat(),p=project,[img,secondary]=await loadFormatImages(f,p);
  if(rev!==generation)return;
  const wrap=$("stage").parentElement,scale=Math.min(wrap.clientWidth/f.width,wrap.clientHeight/f.height);
  if(!scale)return;
  const cssW=Math.floor(f.width*scale), cssH=Math.floor(f.height*scale);
  const canvas=$("stage");canvas.style.width=cssW+"px";canvas.style.height=cssH+"px";
  art=draw(canvas,f,p,img,{scale:Math.min(scale*(window.devicePixelRatio||1),1.5),guide:$("guide").checked,secondary});
  $("warning").textContent=art.warnings.join(" ");
}
function restyledFormat(old,key){
  const f=preset(key,old.width,old.height);
  f.label=old.label;f.image.src=old.image.src;
  if(old.image.secondarySrc||old.image.usePrimaryOnRight)for(const k of Object.keys(secondaryDefaults))f.image[k]=old.image[k];
  for(const k of ["title","subtitle"])f.layers[k].text=old.layers[k].text;
  return f;
}
function changeStyle(id,key){
  project.formats[id]=restyledFormat(project.formats[id],key);
}
function node(tag,content,cls){const el=document.createElement(tag);if(content!=null)el.textContent=content;if(cls)el.className=cls;return el;}
function library(){
  const box=$("templates"),classic=$("classicTemplates");box.replaceChildren();classic.replaceChildren();
  for(const t of templates){
    const b=node("button",null,"tpl"),c=node("canvas"),frame=node("span",null,"mini"),label=node("span");c.setAttribute("aria-hidden","true");frame.append(c);
    label.append(node("strong",t.name),node("small",t.tag));b.dataset.template=t.id;b.append(frame,label);(t.sample?box:classic).append(b);
    b.onclick=guard(async()=>{if(activeFormat().template!==t.id){remember();changeStyle(project.active,t.id);await refresh();}});
  }
}
function arrangeLibrary(){
  const current=project.active,canonical=({"ig-square":"instagram","reel-cover":"reels","yt-hd":"youtube"})[current]||current;
  const prefer=templates.filter(t=>t.sample&&(nativeSurfaces.includes(canonical)?t.platform===canonical:t.format===canonical));
  const key=new Set(prefer.map(t=>t.id));key.add(activeFormat().template);
  const all=[...document.querySelectorAll(".tpl")];
  for(const t of templates){const b=all.find(b=>b.dataset.template===t.id);if(!b)continue;
    const parent=key.has(t.id)?$("templates"):$("classicTemplates");parent.append(b);}
  $("styleCount").textContent=key.size+"종";$("legacyPick").querySelector("summary").textContent="다른 템플릿";
}
async function tiles(){
  const rev=++thumbGen,active=activeFormat(),p=project;
  const buttons=$("legacyPick").open?document.querySelectorAll(".tpl"):$("templates").querySelectorAll(".tpl");
  for(const b of buttons){
    const id=b.dataset.template; b.setAttribute("aria-pressed",String(id===active.template));
    const f=preset(id,active.width,active.height);
    f.image.src=active.image.src;
    if(templateInfo(f).secondaryImage&&"secondarySrc" in active.image){
      for(const k of Object.keys(secondaryDefaults))f.image[k]=active.image[k];
    }
    const [img,secondary]=await loadFormatImages(f,p);if(rev!==thumbGen)return;
    draw(b.querySelector("canvas"),f,p,img,{scale:240/Math.max(f.width,f.height),secondary});
  }
}
function targets(){
  const box=$("targets");box.replaceChildren();
  for(const [id,f] of Object.entries(project.formats)){
    const curr=id===project.active,wrap=node("div",null,"target"+(curr?" on":"")),check=node("input"),b=node("button"),shape=node("i",null,"shape"),txt=node("span");
    check.type="checkbox";check.checked=project.selected.includes(id);check.setAttribute("aria-label",f.label+" ZIP에 포함");check.setAttribute("aria-description","체크한 규격에 스타일을 복사할 때도 사용합니다.");
    check.onchange=()=>{remember();project.selected=check.checked?[...project.selected,id]:project.selected.filter(k=>k!==id);sync();};
    b.setAttribute("aria-pressed",String(curr));b.title=f.label+" 편집";b.dataset.target=id;
    const ratio=f.width/f.height;shape.style.width=Math.round(16*Math.min(1,ratio))+"px";shape.style.height=Math.round(16*Math.min(1,1/ratio))+"px";
    txt.append(node("strong",f.label),node("small",f.width+" × "+f.height));b.append(shape,txt);
    b.onclick=guard(async()=>{project.active=id;pendingEdit=null;await refresh();});
    wrap.append(check,b);box.append(wrap);
  }
}
async function refresh(){sync();targets();arrangeLibrary();await Promise.all([stage(),tiles()]);}
function bind(id,scope,key,{type="string",event,lo,hi}={}){
  const el=$(id);
  el.addEventListener(event||(type==="number"||el.tagName==="SELECT"?"change":"input"),guard(async()=>{
    const obj=scope();let val=el.value;
    if(type==="number"){
      const valNum=Number(val);
      if(!val.trim()||!Number.isFinite(valNum)||valNum<lo||valNum>hi){el.value=obj[key];throw Error("허용 범위 "+lo+" ~ "+hi+" 값을 입력하세요.");}
      val=valNum;
    }
    remember(id);obj[key]=val;$("prompt").value=sharedPrompt();if(id==="font")sync();
    await stage();if(scope===getProject&&(key==="title"||key==="subtitle"))await tiles();
  }));
}
const getProject=()=>project,getImage=()=>activeFormat().image;
for(const [id,key] of [["projectTitle","title"],["projectSub","subtitle"],["brief","brief"],["fileType","fileType"]])bind(id,getProject,key);
for(const [id,key,lo,hi] of [["tx","x",-8192,8192],["ty","y",-8192,8192],["tw","width",1,16384],["size","size",1,4096],["lh","lineHeight",.6,3],["stroke","stroke",0,96],["weight","weight",400,900]])bind(id,activeLayer,key,{type:"number",lo,hi});
for(const [id,key] of [["tc","color"],["font","family"],["align","align"],["overrideText","text"]])bind(id,activeLayer,key);
for(const [id,key,lo,hi] of [["ix","x",-8192,8192],["iy","y",-8192,8192],["iw","width",1,16384],["ih","height",1,16384],["fx","focusX",0,100],["fy","focusY",0,100],["zoom","zoom",100,500]])bind(id,getImage,key,{type:"number",lo,hi});
bind("fit",getImage,"fit");bind("bg",activeFormat,"background");bind("accent",activeFormat,"accent");bind("shade",activeFormat,"shade",{type:"number",lo:0,hi:95});
bind("secondFx",getImage,"secondaryFocusX",{type:"number",lo:0,hi:100});
bind("secondFy",getImage,"secondaryFocusY",{type:"number",lo:0,hi:100});
$("halfTurn").onchange=guard(async()=>{remember();getImage().rotation=$("halfTurn").checked?180:0;await stage();});
for(const key of ["startX","startY","endX","endY"])bind("arrow-"+key,()=>activeFormat().arrow,key,{type:"number",lo:0,hi:100});
$("localCopy").onchange=guard(async()=>{remember();const l=activeLayer();l.text=$("localCopy").checked?commonText(activeFormat(),project,layerKey):null;sync();await stage();});
$("layerVisible").onchange=guard(async()=>{remember();activeLayer().visible=$("layerVisible").checked;sync();await stage();});
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;sync();});
document.querySelectorAll("[data-layer]").forEach(b=>b.onclick=()=>{layerKey=b.dataset.layer;sync();});
$("guide").onchange=guard(stage);
button("undo",async()=>{if(history.length){project=JSON.parse(history.pop());pendingEdit=null;await refresh();}});
function checkedStyleTargets(){
  return project.selected.filter(id=>id!==project.active);
}
function spreadStyle(ids,copyDefaultRightPhoto){
  const source=activeFormat(),base=preset(source.template,source.width,source.height);
  const updates={};
  for(const id of ids){
    const target=restyledFormat(project.formats[id],source.template);
    for(const k of ["background","accent","shade"])target[k]=source[k];
    if(source.arrow)target.arrow={...source.arrow};
    const sx=target.width/source.width,sy=target.height/source.height,ss=Math.min(target.width,target.height)/Math.min(source.width,source.height);
    function offset(dest,now,defaultLayer,key,scale,low,high){
      const delta=now[key]-defaultLayer[key];
      if(delta)dest[key]=clamp(Math.round(dest[key]+delta*scale),low,high);
    }
    for(const [k,scale,lo,hi] of [["x",sx,-8192,8192],["y",sy,-8192,8192],["width",sx,1,16384],["height",sy,1,16384]])offset(target.image,source.image,base.image,k,scale,lo,hi);
    for(const k of ["focusX","focusY","fit","zoom"])target.image[k]=source.image[k];
    if("rotation" in source.image)target.image.rotation=source.image.rotation;
    if(templateInfo(source).secondaryImage){
      if(copyDefaultRightPhoto&&!target.image.secondarySrc&&!target.image.usePrimaryOnRight){
        target.image.secondarySrc=source.image.secondarySrc;target.image.usePrimaryOnRight=source.image.usePrimaryOnRight;
      }
      target.image.secondaryFocusX=source.image.secondaryFocusX;target.image.secondaryFocusY=source.image.secondaryFocusY;
    }
    for(const layer of ["title","subtitle"]){
      const d=target.layers[layer],s=source.layers[layer],b=base.layers[layer];
      for(const k of ["color","align","weight","family","lineHeight","visible"])d[k]=s[k];
      for(const [k,scale,lo,hi] of [["x",sx,-8192,8192],["y",sy,-8192,8192],["width",sx,1,16384],["size",ss,1,4096],["stroke",ss,0,96]])offset(d,s,b,k,scale,lo,hi);
    }
    validateFormat(target);
    updates[id]=target;
  }
  remember();
  Object.assign(project.formats,updates);
}
async function applyStyleTo(ids,copyDefaultRightPhoto=false){
  if(!ids.length)return;
  spreadStyle(ids,copyDefaultRightPhoto);
  await refresh();
  tell(ids.length+"개 규격에 "+nameOf(activeFormat().template)+" 스타일을 적용했습니다.");
}
button("styleSelected",()=>applyStyleTo(checkedStyleTargets()));
button("styleAll",()=>applyStyleTo(Object.keys(project.formats).filter(id=>id!==project.active),true));
button("addFormat",async()=>{
  const w=Number($("customW").value),h=Number($("customH").value),label=$("customName").value.trim();
  const f={label,...preset(activeFormat().template,w,h)};validateFormat(f);
  let n=1;while(Object.hasOwn(project.formats,"custom"+n))n++;const id="custom"+n;remember();project.formats[id]=f;project.active=id;project.selected.push(id);await refresh();
});
function saveAs(blob,file){
  const url=URL.createObjectURL(blob),a=node("a");a.href=url;a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function jsonBlob(value){return new Blob([JSON.stringify(value,null,2)],{type:"application/json"});}
button("save",()=>{saveAs(jsonBlob(project),"framepress-project.json");tell("편집 설정을 프로젝트 파일에 저장했습니다.");});
button("load",()=>$("projectFile").click());button("upload",()=>$("imageFile").click());
$("projectFile").onchange=guard(async e=>{
  const file=e.target.files[0];e.target.value="";if(!file)return;
  const next=fromSpec(JSON.parse(await file.text()));await preload(next);remember();project=next;await viewEditor();tell("프로젝트를 열었습니다.");
});
async function replacePhoto(e,secondary){
  const file=e.target.files[0];e.target.value="";if(!file)return;
  const p=project,target=activeFormat(),all=!secondary&&$("imageScope").value==="all";
  const src=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error("파일 읽기 실패"));r.readAsDataURL(file);});
  if(!validImage(src))throw Error("PNG, JPEG 또는 WebP 이미지를 선택하세요.");await loadImage(src);
  if(project!==p||!Object.values(p.formats).includes(target))return;
  remember();
  if(secondary){target.image.secondarySrc=src;target.image.usePrimaryOnRight=false;}
  else if(all){p.primaryImage=src;for(const f of Object.values(p.formats))f.image.src=null;}
  else target.image.src=src;
  await refresh();tell(secondary?"오른쪽 사진을 교체했습니다.":"이미지를 교체했습니다.");
}
$("imageFile").onchange=guard(e=>replacePhoto(e,false));
$("secondFile").onchange=guard(e=>replacePhoto(e,true));
button("uploadSecondary",()=>$("secondFile").click());
button("clearSecondary",async()=>{remember();const i=activeFormat().image;i.secondarySrc=null;i.usePrimaryOnRight=true;await refresh();});
button("useShared",async()=>{remember();activeFormat().image.src=null;await refresh();});
button("copyPrompt",async()=>{
  try{await navigator.clipboard.writeText(sharedPrompt());}
  catch{$("prompt").focus();$("prompt").select();if(!document.execCommand("copy"))throw Error("선택한 지시문을 Ctrl+C로 복사하세요.");}
  tell("생성 지시문을 복사했습니다.");
});
async function batch(){
  if(!project.selected.length)throw Error("내보낼 규격을 선택하세요.");
  const entries=[],notes=[],snapshot=clone(project);$("batch").disabled=true;
  try{
    for(const id of snapshot.selected){
      const file=await renderFile(id,snapshot);entries.push([file.name,new Uint8Array(await file.blob.arrayBuffer())]);
      if(file.warnings.length)notes.push(snapshot.formats[id].label+" · "+file.warnings.join(" "));
    }
    saveAs(zip(entries),"framepress-thumbnails.zip");tell(entries.length+"개 저장"+(notes.length?" · 배치 확인: "+notes.join(" / "):""));
    return {files:entries.map(e=>e[0]),warnings:notes};
  }finally{sync();}
}
button("batch",batch);button("single",async()=>{const file=await renderFile(project.active);saveAs(file.blob,file.name);tell(file.warnings.join(" ")||"현재 규격을 저장했습니다.");});
function point(e){const r=$("stage").getBoundingClientRect(),f=activeFormat();return {x:(e.clientX-r.left)*f.width/r.width,y:(e.clientY-r.top)*f.height/r.height};}
$("stage").onpointerdown=e=>{
  const pt=point(e),f=activeFormat();
  if(tab==="image"){drag={key:"image",p:pt,x:f.image.x,y:f.image.y};}
  else{
    const hit=["subtitle","title"].find(k=>{const b=art.boxes?.[k];return b&&pt.x>=b.x&&pt.x<=b.x+b.w&&pt.y>=b.y&&pt.y<=b.y+b.h;});
    if(!hit)return;layerKey=hit;tab="text";const l=activeLayer();drag={key:hit,p:pt,x:l.x,y:l.y};sync();
  }
  $("stage").setPointerCapture(e.pointerId);remember();
};
$("stage").onpointermove=e=>{if(!drag)return;const pt=point(e),o=drag.key==="image"?getImage():activeLayer();
  o.x=clamp(Math.round(drag.x+pt.x-drag.p.x),-8192,8192);o.y=clamp(Math.round(drag.y+pt.y-drag.p.y),-8192,8192);sync();stage();};
$("stage").onpointerup=$("stage").onpointercancel=()=>{drag=null;};
const refLabels={naver:"네이버 블로그",youtube:"유튜브",threads:"Threads",instagram:"인스타그램 피드",shorts:"유튜브 쇼츠",reels:"인스타그램 릴스"};
function link(href,label){const a=node("a",label);if(/^https?:\/\//i.test(href)){a.href=href;a.target="_blank";a.rel="noopener noreferrer";}return a;}
function showRefs(){
  const key=$("refFilter").value,t=$("catalog").hidden?templateInfo(activeFormat()):catalogPick;
  const designGroups={design:"전체 디자인 원본",goguma:"고구마팜",canvaBlog:"Canva 네이버 블로그",canvaYT:"Canva 유튜브"};
  const primary=bundle.designRefs;
  const rows=key==="style"?[...primary,...Object.values(bundle.records).flat()].filter(r=>t.refs.includes(r.id)):
    key==="design"?primary:Object.hasOwn(designGroups,key)?primary.filter(r=>r.sourceLabel===designGroups[key]):bundle.records[key]||[],list=$("refList");
  list.replaceChildren();$("researchScope").textContent=(key==="style"?t.name+"  ·  "+t.description:designGroups[key]||bundle.scopes[key]||"")+" · "+rows.length+"건";
  for(const r of rows){
    const article=node("article",null,"record");
    const names=templates.filter(t=>(t.refs||[]).includes(r.id)).map(t=>t.name);
    article.append(node("small",r.id+"  /  "+referenceCredit(r)),node("h3",r.title),node("p",r.observation));
    if(r.source_note)article.append(node("small",r.source_note));
    if(names.length)article.append(node("small","연결 템플릿 · "+names.join(", ")));
    const links=node("div",null,"record-links");
    links.append(link(r.url,r.sourceLabel?"원본 디자인 ↗":"원 게시물 ↗"),link(r.image_url,"확인 이미지 ↗"),link(r.ranking_page||r.source,"선정 출처 ↗"));
    const frame=node("div",null,"record-thumb");frame.append(sourceImage(r,"record-mini"));article.prepend(frame);article.classList.add("visual-record");
    const surface=nativeSurfaces.find(k=>bundle.records[k].some(row=>row.id===r.id));
    const tied=catalogStyles.find(s=>s.primaryRef===r.id)||catalogStyles.find(s=>s.refs.includes(r.id));
    if(surface||tied||t.refs.includes(r.id)){
      const compare=node("button","이 원본으로 비교");compare.className="show-image";links.append(compare);
      compare.onclick=guard(async()=>{
        $("research").close();
        $("catalogSearch").value="";
        if(t.refs.includes(r.id)||(!tied&&surface&&t.platform===surface)){
          if($("catalog").hidden){setLiveComparison(true,r.id);await stage();}else{await updateCatalogFilter(t);samplePair.setSource(r.id);}
          return;
        }
        viewCatalog();await setCatalogSurface(tied?(tied.platform||"genres"):surface,tied);
        samplePair.setSource(r.id);
      });
    }
    article.append(links);list.append(article);
  }
}
function openRefs(styleOnly,surface){
  const filter=$("refFilter");filter.replaceChildren();for(const [id,label] of Object.entries({design:"디자인 원본 전체",goguma:"고구마팜 · 토크 예능",canvaBlog:"Canva · 네이버 블로그",canvaYT:"Canva · 유튜브",style:"현재 템플릿의 근거 사례",...Object.fromEntries(Object.entries(refLabels).map(([k,v])=>[k,"인기 게시물 · "+v]))})){const o=node("option",label);o.value=id;filter.append(o);}
  filter.value=styleOnly?"style":nativeSurfaces.includes(surface)?surface:"design";showRefs();$("research").showModal();
}
button("refs",()=>openRefs(false,project.active));button("styleRefs",()=>openRefs(true));
$("refFilter").onchange=showRefs;button("closeRefs",()=>$("research").close());
button("proof",async()=>{
  const grid=$("proofGrid");grid.replaceChildren();
  for(const id of project.selected){
    const f=project.formats[id],card=node("button"),frame=node("span",null,"proof-frame"),c=node("canvas");
    const [im,secondary]=await loadFormatImages(f,project);const result=draw(c,f,project,im,{scale:420/Math.max(f.width,f.height),secondary});
    frame.append(c);card.append(frame,node("strong",f.label),node("small",f.width+" × "+f.height+" · "+nameOf(f.template)));
    if(result.warnings.length)card.append(node("small",result.warnings.join(" "),"warning"));
    card.onclick=guard(async()=>{$("proofDialog").close();project.active=id;await refresh();});grid.append(card);
  }$("proofDialog").showModal();
});button("closeProof",()=>$("proofDialog").close());
$("legacyPick").addEventListener("toggle",guard(async()=>{if($("legacyPick").open)await tiles();}));
new ResizeObserver(()=>{if(project&&$("catalog").hidden)stage().catch(e=>tell(e.message));}).observe($("stage").parentElement);
async function viewCatalog(){
  $("catalog").hidden=false;document.body.classList.add("browsing");window.scrollTo(0,0);
  if(!catalogPick){
    const requested=new URLSearchParams(location.search).get("template");
    const selected=catalogStyles.find(t=>t.id===requested);
    const initial=selected||catalogStyles.find(t=>t.id===featuredDesign)||catalogStyles[0];
    await setCatalogSurface(selected?(selected.platform||"genres"):"all",initial);
  }
}
async function viewEditor(){
  $("catalog").hidden=true;document.body.classList.remove("browsing");
  await refresh();window.scrollTo(0,0);
}
function catalog(){
  const styles=catalogStyles,grid=$("catalogGrid"),filters=$("groups");
  for(const surface of ["all",...nativeSurfaces,"genres"]){
    const b=node("button",surface==="all"?"전체":surface==="genres"?"블로그·유튜브 장르":refLabels[surface]);b.dataset.surface=surface;
    b.onclick=guard(()=>setCatalogSurface(surface));filters.append(b);
  }
  const showcase=["travel-journal","threads-pocket-pass","reels-action-type"];
  const stylesById=new Map(styles.map(t=>[t.id,t]));
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      const t=stylesById.get(target.dataset.design),c=target.querySelector("canvas");
      const def=definitions.find(d=>d.id===t.format),f=preset(t.id,def.width,def.height),p={version:2};
      loadFormatImages(f,p).then(([img,secondary])=>draw(c,f,p,img,{scale:400/Math.max(f.width,f.height),secondary})).catch(e=>tell(e.message));
    }
  },{rootMargin:"120px"});
  for(const t of styles){
    const card=node("button",null,"catalog-card"),well=node("span",null,"catalog-art"),c=node("canvas"),caption=node("span",null,"catalog-label");
    caption.append(node("strong",t.name),node("small",t.tag));well.append(c);
    card.append(well,caption);card.dataset.group=t.group;card.dataset.design=t.id;grid.append(card);
    observer.observe(card);
    card.onclick=guard(()=>chooseCatalog(t));
  }
  for(const id of showcase){
    const t=stylesById.get(id);if(!t)continue;
    const pick=node("button",null,"cover-pick"),c=node("canvas"),caption=node("span",t.name);
    pick.dataset.design=id;c.setAttribute("aria-hidden","true");pick.append(c,caption);
    pick.onclick=guard(async()=>{
      await setCatalogSurface(t.platform||"genres",t);
      $("catalogFeature").scrollIntoView({block:"start"});
    });
    $("catalogPicks").append(pick);observer.observe(pick);
  }
}
function photoCredits(){
  const target=$("credits");
  target.append(node("p","예제 사진은 규격에 맞게 자르고 크기를 조정했습니다. 일부 템플릿에는 문구와 그래픽을 합성했습니다."));
  for(const photo of bundle.photos){const row=node("div");row.append(link(photo.source,photo.credit),link(photo.licenseUrl,photo.license));target.append(row);}
  const row=node("div");row.append(link("https://fonts.google.com/specimen/Black+Han+Sans","검은고딕"),link("https://fonts.google.com/specimen/Gowun+Batang","고운바탕"),link("https://openfontlicense.org/","SIL Open Font License"));target.append(row);
  target.append(link("https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5903&mission=AS11&roll=40","이전 버전 기본 사진 · NASA"));
}
button("browse",viewCatalog);button("resume",viewEditor);button("catalogRefs",()=>openRefs(false,catalogSurface));
async function start(){
  project=fromSpec(bundle.project??{});
  const galleryStart=!Object.keys(bundle.project||{}).some(k=>k!=="fileType");
  await Promise.all([galleryStart?null:preload(project),document.fonts.load('400 24px "Frame Display"',"한글"),document.fonts.load('700 24px "Frame Book"',"한글")]);
  initializeComparison();library();catalog();photoCredits();
  if(galleryStart){await viewCatalog();sync();}else{await refresh();}
  return true;
}
window.framepress={ready:start(),batch,getProject:()=>clone(project),setProject:async s=>{const p=fromSpec(s);await preload(p);remember();project=p;await viewEditor();},renderFile};
window.framepress.ready.catch(e=>{tell(e.message);$("warning").textContent=e.message;});
