function workshopPreset(name,f,{landscape,vertical,px,py,fs,makeText}){
  const i=f.image,l=f.layers;
  if(name==="talk-poster"){
    f.background="#191a14";f.accent="#e6ff36";i.focusX=72;i.focusY=30;
    l.title=landscape?makeText(.055,.30,.55,.155,"#e6ff36",{family:"display",weight:400,lineHeight:1.03}):
      makeText(.07,vertical?.62:.59,.87,vertical?.15:.136,"#e6ff36",{family:"display",weight:400,lineHeight:1.01});
    l.subtitle=landscape?makeText(.059,.20,.60,.040,"#ffffff",{weight:700}):makeText(.077,vertical?.56:.50,.80,.041,"#ffffff",{weight:700});
  }else if(name==="reaction-frame"){
    f.background="#6531d7";f.accent="#f8ff58";i.focusX=49;i.focusY=28;
    const rim=fs(.030);i.x=rim;i.y=rim;i.width=f.width-2*rim;i.height=f.height-2*rim;
    l.title=makeText(.065,vertical?.704:.65,.87,landscape?.134:.128,"#ffffff",{family:"display",weight:400,align:"center",stroke:fs(.014),lineHeight:1.0});
    l.subtitle=makeText(.094,vertical?.083:.11,.74,landscape?.047:.045,"#17131d",{weight:900});
  }else if(name==="grid-note"){
    f.background="#f8f1db";f.accent="#335bc6";i.focusX=44;i.focusY=64;
    i.x=px(landscape?.52:.17);i.y=py(landscape?.18:vertical?.43:.49);
    i.width=px(landscape?.402:.67);i.height=py(landscape?.63:vertical?.415:.365);
    l.title=makeText(landscape?.092:.13,landscape?.32:vertical?.16:.175,landscape?.407:.78,landscape?.125:vertical?.127:.104,"#243a68",{family:"book",weight:700,lineHeight:1.13});
    l.subtitle=makeText(landscape?.098:.138,landscape?.212:vertical?.092:.096,landscape?.39:.73,vertical?.047:.043,"#ffffff",{weight:700});
  }else if(name==="table-magazine"){
    f.background="#fff8e9";f.accent="#8f311e";i.focusX=43;i.focusY=60;
    i.x=px(.074);i.width=px(.852);i.y=py(landscape?.293:.277);i.height=py(landscape?.465:vertical?.47:.506);
    l.title=makeText(.058,landscape?.043:vertical?.108:.077,.884,landscape?.171:vertical?.148:.137,"#4c2115",{family:"book",weight:700,align:"center",lineHeight:1.04});
    l.subtitle=makeText(.085,landscape?.801:vertical?.799:.824,.83,landscape?.069:.051,"#612d1e",{family:"book",weight:700,align:"center"});
  }
}
function linePath(ctx,points){
  ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
}
function workshopArt(phase,ctx,f){
  const id=f.template,w=f.width,h=f.height,s=Math.min(w,h),i=f.image,wide=w/h>1.32;
  if(!["talk-poster","reaction-frame","grid-note","table-magazine"].includes(id))return;
  if(id==="grid-note"&&phase==="clip"){
    ctx.translate(i.x+i.width/2,i.y+i.height/2);ctx.rotate(-.042);ctx.translate(-i.x-i.width/2,-i.y-i.height/2);return;
  }
  ctx.save();
  if(id==="grid-note"&&phase==="under"){
    const grid=s*.044;
    ctx.strokeStyle=f.accent+"2e";ctx.lineWidth=Math.max(1,s*.0014);
    for(let x=0;x<w;x+=grid)linePath(ctx,[[x,0],[x,h]]);
    for(let y=0;y<h;y+=grid)linePath(ctx,[[0,y],[w,y]]);
    ctx.fillStyle="#fffdf4";ctx.fillRect(w*.032,h*.035,w*.936,h*.924);
    ctx.strokeStyle=f.accent+"29";ctx.lineWidth=s*.0016;
    for(let y=h*.071;y<h*.94;y+=grid*1.08)linePath(ctx,[[w*.036,y],[w*.965,y]]);
    ctx.strokeStyle="#d5756382";linePath(ctx,[[w*.081,h*.035],[w*.081,h*.959]]);
    ctx.fillStyle=f.background;for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(w*.054,h*(.16+j*.215),s*.010,0,Math.PI*2);ctx.fill();}
    ctx.translate(i.x+i.width/2,i.y+i.height/2);ctx.rotate(-.042);ctx.translate(-i.x-i.width/2,-i.y-i.height/2);
    ctx.fillStyle="#25335938";ctx.fillRect(i.x-s*.013+s*.006,i.y-s*.013+s*.010,i.width+s*.026,i.height+s*.033);
    ctx.fillStyle="#fffdf5";ctx.fillRect(i.x-s*.013,i.y-s*.013,i.width+s*.026,i.height+s*.034);
  }
  if(id==="grid-note"&&phase==="over"){
    ctx.translate(i.x+i.width*.49,i.y);ctx.rotate(-.105);
    const a=s*.142,b=s*.044; ctx.fillStyle=f.accent+"c9";ctx.fillRect(-a/2,-b/2,a,b);
    ctx.strokeStyle="#ffffff8c";ctx.lineWidth=s*.002;
    for(let j=-.36;j<.47;j+=.13)linePath(ctx,[[a*j,-b*.4],[a*(j-.17),b*.4]]);
  }
  if(id==="talk-poster"&&phase==="over"){
    const grad=wide?ctx.createLinearGradient(0,0,w*.82,0):ctx.createLinearGradient(0,h*.35,0,h);
    if(wide){grad.addColorStop(0,f.background+"fb");grad.addColorStop(.48,f.background+"d9");grad.addColorStop(1,f.background+"00");}
    else{grad.addColorStop(0,f.background+"00");grad.addColorStop(.55,f.background+"d6");grad.addColorStop(1,f.background);}
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    const l=f.layers.title;
    if(l.visible){ctx.strokeStyle=f.accent;ctx.lineWidth=s*.009;linePath(ctx,[[l.x,l.y-s*.034],[l.x+s*.10,l.y-s*.034]]);}
  }
  if(id==="reaction-frame"&&phase==="over"){
    const grad=ctx.createLinearGradient(0,h*.38,0,h);grad.addColorStop(0,"#130d2100");grad.addColorStop(.6,"#130d2155");grad.addColorStop(1,"#130d21da");
    ctx.fillStyle=grad;ctx.fillRect(i.x,i.y,i.width,i.height);
    ctx.strokeStyle=f.accent;ctx.lineWidth=s*.009;
    linePath(ctx,[[w*.046,h*.145],[w*.046,h*.054],[w*.046+s*.13,h*.054]]);
    linePath(ctx,[[w*.955,h*.86],[w*.955,h*.945],[w*.955-s*.13,h*.945]]);
  }
  if(id==="table-magazine"&&phase==="over"){
    ctx.lineWidth=s*.0025;ctx.strokeStyle=f.accent;
    linePath(ctx,[[w*.075,h*.052],[w*.925,h*.052]]);
    linePath(ctx,[[w*.075,h*.935],[w*.925,h*.935]]);
    ctx.strokeStyle=f.accent+"70";ctx.lineWidth=s*.0015;linePath(ctx,[[w*.075,h*.945],[w*.925,h*.945]]);
  }
  ctx.restore();
}
function workshopLabel(ctx,f,l,lines){
  if(!["grid-note","reaction-frame"].includes(f.template))return;
  const s=Math.min(f.width,f.height),pad=s*.013,tw=Math.max(...lines.map(v=>ctx.measureText(v).width));
  const x=l.x+(l.align==="center"?(l.width-tw)/2:l.align==="right"?l.width-tw:0),y=l.y;
  const height=(lines.length-1)*l.size*l.lineHeight+l.size*1.13;
  ctx.save();ctx.fillStyle=f.accent;ctx.beginPath();
  if(f.template==="reaction-frame"){
    ctx.moveTo(x-pad*1.1,y-pad*.28);ctx.lineTo(x+tw+pad*1.8,y-pad*.28);ctx.lineTo(x+tw+pad*.8,y+height+pad*.25);ctx.lineTo(x-pad*2.0,y+height+pad*.25);
  }else{ctx.roundRect(x-pad,y-pad*.3,tw+2*pad,height+pad*.5,pad*.51);}
  ctx.closePath();ctx.fill();ctx.restore();
}
