const sourcesById=new Map([...Object.values(bundle.records).flat(),...bundle.designRefs].map(r=>[r.id,r]));
const nativeSurfaces=["threads","instagram","shorts","reels"];
let samplePair,livePair,catalogPick=null,catalogSurface="all",pairEditing=false;
let expandedOnly=false;
const catalogStyles=templates.filter(t=>t.sample).sort((a,b)=>Number(b.edition==="expanded")-Number(a.edition==="expanded"));
const featuredDesign="shorts-hook-stage";

function referenceDate(r){
  const daily=r.source?.match(/\/daily\/(\d{4}-\d{2}-\d{2})/)?.[1];
  return (daily||r.chart_as_of||r.chart_updated||r.observed_at||r.inspected_on||r.capturedAt||"").slice(0,10);
}
function referenceCredit(r){
  const who=r.creator||r.channel||r.url?.match(/threads\.com\/(\@[^/]+)/)?.[1]||r.sourceLabel||"";
  const rank=r.source_rank&&r.source_rank!==r.rank?"원차트 "+r.source_rank+"위 · 사진·캐러셀 중 "+r.rank+"위":r.rank?"순위 "+r.rank+"위":"";
  return [who,rank,r.metric,referenceDate(r)].filter(Boolean).join(" · ");
}
function sourceImage(record,cssClass){
  const img=node("img",null,cssClass);img.alt=record.title;img.referrerPolicy="no-referrer";img.decoding="async";
  if(cssClass==="record-mini")img.loading="lazy";
  const local=bundle.referencePreviews[record.id]?.data;
  const urls=[...new Set([local,record.image_url,record.rank_image_url].filter(Boolean))];
  const notice=node("div",null,"missing-preview");
  if(cssClass!=="record-mini"){
    notice.append(node("strong","원본 미리보기를 열 수 없습니다"),node("span",record.title));
  }
  notice.append(link(record.url,"원본 게시물 보기 ↗"));
  let next=0;
  img.onerror=()=>{
    if(next<urls.length){img.src=urls[next++];return;}
    img.replaceWith(notice);
  };
  if(!urls.length)return notice;
  img.src=urls[next++];
  return img;
}
function groupedOptions(select,title,records){
  if(!records.length)return;
  const group=node("optgroup");group.label=title;
  for(const r of records){
    const o=node("option",r.id+" · "+r.title);o.value=r.id;group.append(o);
  }
  select.append(group);
}
class ComparisonView{
  constructor(host,live){
    this.live=live;this.host=host;this.template=null;this.selected=null;
    this.picker=node("select");this.picker.setAttribute("aria-label","비교할 원본 레퍼런스");
    const prev=node("button","‹"),next=node("button","›");
    prev.setAttribute("aria-label","이전 원본");next.setAttribute("aria-label","다음 원본");
    const nav=node("div",null,"pair-nav");nav.append(prev,this.picker,next);
    const steps=direction=>{const n=this.picker.options.length;if(!n)return;
      this.picker.selectedIndex=(this.picker.selectedIndex+direction+n)%n;this.setSource(this.picker.value);};
    prev.onclick=()=>steps(-1);next.onclick=()=>steps(1);this.picker.onchange=()=>this.setSource(this.picker.value);

    const grid=node("div",null,"pair-grid"),left=node("div",null,"pair-half"),right=node("div",null,"pair-half");
    const leftBar=node("div",null,"pair-label"),rightBar=node("div",null,"pair-label");
    this.sourceId=node("small");this.formatTag=node("small");
    leftBar.append(node("strong","원본 레퍼런스"),this.sourceId);
    rightBar.append(node("strong",live?"편집 중인 썸네일":"제작 템플릿"),this.formatTag);
    this.original=node("div",null,"pair-image");this.renderSlot=node("div",null,"pair-render");
    if(!live){this.result=node("canvas",null,"pair-result-canvas");this.result.setAttribute("aria-label","템플릿 미리보기");this.renderSlot.append(this.result);}
    this.sourceTitle=node("strong");this.sourceObservation=node("p");this.sourceCredit=node("small");this.sourceLinks=node("div",null,"pair-links");
    this.why=node("strong");this.applyNote=node("p");
    left.append(leftBar,this.original);right.append(rightBar,this.renderSlot);grid.append(left,right);
    this.inputLabel=node("div",null,"pair-select-label");const label=node("label","비교할 원본");
    this.picker.id=host.id+"-picker";label.htmlFor=this.picker.id;this.inputLabel.append(label,nav);
    const notes=node("div",null,"pair-notes"),leftNotes=node("div"),rightNotes=node("div");
    leftNotes.append(this.sourceTitle,this.sourceObservation,this.sourceCredit,this.sourceLinks);rightNotes.append(this.why,this.applyNote);
    notes.append(leftNotes,rightNotes);host.append(grid,this.inputLabel,notes);
  }
  set(t,f,preferred){
    const signature=t.id+"|"+f.width+"x"+f.height;
    if(this.signature===signature&&!preferred)return;
    const previous=this.template?.id===t.id?this.selected:null;
    this.signature=signature;this.template=t;
    const ids=[...new Set([t.primaryRef,...(t.refs||[])].filter(Boolean))],references=ids.map(id=>sourcesById.get(id)).filter(Boolean);
    const extra=(bundle.records[t.platform]||[]).filter(r=>!ids.includes(r.id));
    this.picker.replaceChildren();
    groupedOptions(this.picker,"템플릿에 반영한 원본",references);
    groupedOptions(this.picker,"같은 플랫폼의 추가 조사 사례",extra);
    this.formatTag.textContent=(f.label||refLabels[t.format]||"")+" · "+f.width+" × "+f.height;
    this.applyNote.textContent=t.description;this.why.textContent=t.name;
    const available=new Set([...references,...extra].map(r=>r.id));
    this.setSource([preferred,previous,t.primaryRef,references[0]?.id].find(id=>available.has(id)));
  }
  setSource(id){
    const r=sourcesById.get(id);if(!r)return;this.selected=id;this.picker.value=id;
    const primary=(this.template.refs||[]).includes(id);
    this.sourceId.textContent=id;
    this.original.replaceChildren(sourceImage(r,"pair-source-image"));
    this.sourceTitle.textContent=r.title;
    this.sourceObservation.textContent=r.observation;
    this.sourceCredit.textContent=referenceCredit(r);
    this.sourceLinks.replaceChildren(link(r.url,r.sourceLabel?"원본 디자인 ↗":"원 게시물 ↗"),link(r.image_url,"이미지 크게 보기 ↗"),link(r.ranking_page||r.source,r.sourceLabel?"선정 출처 ↗":"순위 출처 ↗"));
    if(r.source_note)this.sourceLinks.append(node("small",r.source_note));
    this.why.textContent=primary?this.template.name+" · 반영한 구성":this.template.name+" · 추가 비교";
    this.applyNote.textContent=primary?this.template.description:"선택한 원본은 같은 플랫폼의 조사 표본입니다. 이 템플릿의 직접 근거는 목록의 ‘템플릿에 반영한 원본’에서 볼 수 있습니다.";
  }
}
async function chooseCatalog(t){
  catalogPick=t;
  for(const b of document.querySelectorAll(".catalog-card"))b.setAttribute("aria-pressed",String(b.dataset.design===t.id));
  const def=definitions.find(d=>d.id===t.format),p={version:2},f=preset(t.id,def.width,def.height);
  $("featureTitle").textContent=t.name;samplePair.set(t,f);
  const [img,secondary]=await loadFormatImages(f,p);if(catalogPick!==t)return;
  draw(samplePair.result,f,p,img,{scale:800/Math.max(f.width,f.height),secondary});
}
function updateCatalogFilter(preferred){
  const list=catalogStyles.filter(t=>catalogSurface==="all"||(catalogSurface==="genres"?!t.platform:t.platform===catalogSurface));
  const added=list.filter(t=>t.edition==="expanded");
  if(preferred&&preferred.edition!=="expanded"&&added.length)expandedOnly=false;
  if(preferred)$("catalogSearch").value="";
  const query=$("catalogSearch").value.trim().normalize("NFKC").toLowerCase();
  const words=query.split(/\s+/).filter(Boolean);
  const filtering=expandedOnly&&added.length>0;
  const visible=(filtering?added:list).filter(t=>{
    const searchable=[t.name,t.tag,t.description,t.sample.title,t.sample.subtitle,t.sample.brief,t.group,t.id,refLabels[t.format],...t.refs].join(" ").normalize("NFKC").toLowerCase();
    return words.every(word=>searchable.includes(word));
  });
  const ids=new Set(visible.map(t=>t.id));
  for(const card of $("catalogGrid").children){
    card.hidden=!ids.has(card.dataset.design);
    card.style.order=catalogSurface==="all"&&card.dataset.design===featuredDesign?"-1":"";
  }
  $("editionFilter").hidden=!added.length;
  $("expandedOnly").textContent="추가된 디자인 "+added.length;
  $("expandedOnly").setAttribute("aria-pressed",String(filtering));$("allEditions").setAttribute("aria-pressed",String(!filtering));
  $("pickCount").textContent=filtering||words.length?visible.length+" / "+list.length+"종":list.length+"종";
  $("catalogEmpty").hidden=Boolean(visible.length);
  $("catalogFeature").hidden=!visible.length;
  if(!visible.length)return;
  const next=preferred||catalogPick;
  return chooseCatalog(next&&ids.has(next.id)?next:visible[0]);
}
function setCatalogSurface(surface,preferred){
  if(catalogSurface!==surface){$("catalogGrid").scrollTop=0;$("catalogGrid").scrollLeft=0;}
  catalogSurface=surface;
  document.querySelectorAll("#groups button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.surface===surface)));
  const name=surface==="all"?"전체 템플릿":surface==="genres"?"장르 템플릿":refLabels[surface];
  $("catalogPlatform").textContent=name;
  const study=bundle.platformStudies[surface];const body=$("studyBody");body.replaceChildren();$("platformStudy").open=false;
  $("platformStudy").querySelector("summary").textContent=study?name+" 상위 게시물 "+study.count+"건 · 선정 기준과 관찰":"장르 템플릿의 디자인 출처";
  if(study){body.append(node("p",study.scope));
    const bullets=node("ul");for(const v of study.observations||[])bullets.append(node("li",v));body.append(bullets);
    const sources=study.sources||[study.source].filter(Boolean);
    sources.forEach((url,i)=>body.append(link(url,sources.length>1?"일간 순위 "+(i+1)+" ↗":"순위 출처 ↗")));
  }else if(surface==="all"){
    $("platformStudy").querySelector("summary").textContent="플랫폼별 레퍼런스 선정 기준";
    for(const key of nativeSurfaces)body.append(node("p",refLabels[key]+" · "+bundle.platformStudies[key].scope));
  }else{body.append(node("p","고구마팜 토크 예능 8건과 Canva의 블로그·유튜브 디자인 각 24건을 조사해 구성했습니다."));}
  return updateCatalogFilter(preferred);
}
function setLiveComparison(enabled,preferred){
  const f=activeFormat(),t=templateInfo(f);
  pairEditing=!!enabled&&!!t.refs?.length;
  document.body.classList.toggle("pair-editing",pairEditing);
  $("compareToggle").setAttribute("aria-pressed",String(pairEditing));$("liveComparison").hidden=!pairEditing;
  $("canvasHome").hidden=pairEditing;
  (pairEditing?livePair.renderSlot:$("canvasHome")).append($("editMat"));
  if(pairEditing)livePair.set(t,f,preferred);
}
function syncLiveComparison(){
  const f=activeFormat(),t=templateInfo(f);
  if(!pairEditing)return;
  if(!t.refs?.length){setLiveComparison(false);return;}
  livePair.set(t,f);
}
function initializeComparison(){
  samplePair=new ComparisonView($("sampleComparison"),false);livePair=new ComparisonView($("liveComparison"),true);
  $("catalogSearch").oninput=guard(()=>updateCatalogFilter());
  button("resetCatalog",async()=>{
    $("catalogSearch").value="";expandedOnly=false;await setCatalogSurface("all");$("catalogSearch").focus();
  });
  button("allEditions",()=>{expandedOnly=false;return updateCatalogFilter();});
  button("expandedOnly",()=>{expandedOnly=true;return updateCatalogFilter();});
  button("compareToggle",async()=>{setLiveComparison(!pairEditing);await stage();});
  button("applyPick",async()=>{
    const t=catalogPick;if(!t)return;const selected=samplePair.selected;
    remember();project.active=t.format;
    if(activeFormat().template!==t.id)changeStyle(project.active,t.id);
    setLiveComparison(true,selected);await viewEditor();
  });
}
