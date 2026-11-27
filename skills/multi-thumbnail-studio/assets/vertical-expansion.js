function verticalExpansionPreset(name, f, {w,h,landscape,vertical,px,py,fs,makeText}) {
  const i=f.image, l=f.layers;
  switch(name) {
    case "shorts-door-scene":
      f.background="#302c26";
      Object.assign(i,{focusX:50,focusY:43,fit:"cover"});
      l.title=makeText(.06,.77,.88,.072,"#ffffff",{visible:false,stroke:fs(.005)});
      l.subtitle=makeText(.06,.89,.88,.034,"#ffffff",{visible:false});
      break;
    case "shorts-subject-labels":
      f.background="#70695f";
      Object.assign(i,{focusX:50,focusY:25,fit:"cover"});
      l.title=makeText(.06,landscape?.06:vertical?.145:.09,.35,landscape?.066:.062,"#fffdf9",
        {align:"center",weight:900,stroke:fs(.010)});
      l.subtitle=makeText(.56,landscape?.06:vertical?.060:.025,.36,landscape?.066:.062,"#ffe271",
        {align:"center",weight:900,stroke:fs(.010)});
      break;
    case "shorts-arrow-note":
      f.background="#f7f5f0";f.accent="#c6ea5a";
      f.arrow={startX:36,startY:35,endX:66,endY:68};
      Object.assign(i,landscape?{x:px(.35),y:py(.15),width:px(.63),height:py(.72)}:
        {x:0,y:py(vertical?.31:.30),width:w,height:py(vertical?.43:.48)});
      Object.assign(i,{focusX:61,focusY:66});
      l.title=makeText(landscape?.035:.065,landscape?.35:vertical?.186:.14,landscape?.27:.87,
        landscape?.060:.078,"#24241e",{align:"center",weight:900,lineHeight:1.08});
      l.subtitle=makeText(landscape?.37:.045,landscape?.90:vertical?.758:.811,landscape?.58:.91,
        landscape?.033:.035,"#39382d",{align:"center",weight:600});
      break;
    case "shorts-mid-meme":
      f.background="#ffffff";f.accent="#a5bc98";
      Object.assign(i,landscape?{x:px(.19),y:py(.38),width:px(.62),height:py(.45)}:
        {x:px(.038),y:py(vertical?.505:.440),width:px(.924),height:py(vertical?.305:.408)});
      Object.assign(i,{focusX:51,focusY:43});
      l.title=makeText(landscape?.16:.047,landscape?.215:vertical?.412:.303,landscape?.68:.906,
        landscape?.093:.097,"#ffffff",{align:"center",family:"display",weight:400,stroke:fs(.018)});
      l.subtitle=makeText(landscape?.225:.109,landscape?.861:vertical?.835:.877,landscape?.55:.80,
        landscape?.027:.027,"#474943",{weight:600});
      break;
    case "reels-diagonal-duo":
      f.background="#211f1d";
      Object.assign(i,{focusX:41,focusY:37,secondaryFocusX:48,secondaryFocusY:landscape?22:36,zoom:landscape?125:100});
      l.title=makeText(.06,.79,.39,.067,"#ffffff",{align:"center",visible:false,stroke:fs(.008)});
      l.subtitle=makeText(.57,.79,.37,.061,"#ffffff",{align:"center",visible:false,stroke:fs(.008)});
      break;
    case "reels-cinema-center": {
      f.background="#151819";f.accent="#16322e";
      const width=Math.min(w,Math.round(h*2.0)),height=Math.round(width/2.0);
      Object.assign(i,{x:Math.round((w-width)/2),y:Math.round((h-height)/2),width,height,focusX:50,focusY:57});
      l.title=makeText(.07,landscape?.482:vertical?.486:.482,.86,landscape?.057:.054,"#fffdf4",
        {align:"center",weight:700,stroke:fs(.003)});
      l.subtitle=makeText(.1,landscape?.638:vertical?.550:.57,.8,.028,"#fffdf4",{align:"center",visible:false});
      break;
    }
    case "reels-diagonal-detail":
      f.background="#32312d";
      Object.assign(i,{focusX:54,focusY:60,zoom:landscape?116:vertical?107:110});
      l.title=makeText(.08,.76,.84,.067,"#ffffff",{align:"left",visible:false,stroke:fs(.007)});
      l.subtitle=makeText(.08,.89,.84,.033,"#ffffff",{visible:false});
      break;
    case "reels-square-whisper": {
      f.background="#191819";
      const side=Math.min(w,h);
      Object.assign(i,{x:Math.round((w-side)/2),y:Math.round((h-side)/2),width:side,height:side,focusX:50,focusY:42});
      const low=(i.y+side*.80)/h,high=(i.y+side*.72)/h;
      l.title=makeText(.11,low,.78,.037,"#ffffff",{weight:700,align:"center",stroke:fs(.003)});
      l.subtitle=makeText(.11,high,.78,.025,"#ffffff",{align:"center",visible:false});
      break;
    }
  }
}

function verticalExpansionArt(phase,ctx,f,img,secondaryImg) {
  const i=f.image, id=f.template;
  if(phase==="under"&&id==="reels-square-whisper"){
    // Surround the native square with a subdued continuation of the same still.
    const scale=Math.max(f.width/img.width,f.height/img.height);
    const width=img.width*scale,height=img.height*scale;
    ctx.save();
    ctx.globalAlpha=.26;
    ctx.drawImage(img,(f.width-width)*i.focusX/100,(f.height-height)*i.focusY/100,width,height);
    ctx.restore();
    return;
  }
  if(phase!=="over")return;
  if(id==="reels-diagonal-duo"){
    // The main image is one shot. The opposite side can carry an independent still.
    const donor=secondaryImg||img, cropScale=secondaryImg?1:1.13;
    const ratio=(i.fit==="contain"?Math.min(i.width/donor.width,i.height/donor.height):
      Math.max(i.width*1.14/donor.width,i.height/donor.height))*i.zoom/100*cropScale;
    const width=donor.width*ratio,height=donor.height*ratio;
    const focusX=secondaryImg?(i.secondaryFocusX??50):Math.min(100,i.focusX+16);
    const focusY=secondaryImg?(i.secondaryFocusY??50):Math.min(100,i.focusY+8);
    // The selected point in the photo sits in the right panel, away from the seam.
    let x=i.x+i.width*.78-width*focusX/100;
    if(i.fit==="cover")x=Math.max(i.x+i.width-width,Math.min(i.x+i.width*.19,x));
    ctx.save();ctx.beginPath();
    ctx.moveTo(i.x+i.width*.82,i.y);ctx.lineTo(i.x+i.width,i.y);
    ctx.lineTo(i.x+i.width,i.y+i.height);ctx.lineTo(i.x+i.width*.19,i.y+i.height);ctx.closePath();ctx.clip();
    ctx.fillStyle=f.background;ctx.fillRect(i.x,i.y,i.width,i.height);
    ctx.drawImage(donor,x,i.y+(i.height-height)*focusY/100,width,height);
    if(f.shade){ctx.fillStyle="rgba(0,0,0,"+f.shade/100+")";ctx.fillRect(i.x,i.y,i.width,i.height);}
    ctx.restore();
  } else if(id==="shorts-arrow-note"){
    // Anchor the annotation to the picture when its frame moves.
    const unit=Math.min(i.width,i.height),arrow=f.arrow,x0=i.x+i.width*arrow.startX/100,y0=i.y+i.height*arrow.startY/100,
      x1=i.x+i.width*arrow.endX/100,y1=i.y+i.height*arrow.endY/100,angle=Math.atan2(y1-y0,x1-x0),head=.075*unit;
    ctx.save();ctx.strokeStyle=f.accent;ctx.fillStyle=f.accent;ctx.lineWidth=Math.max(2,.016*unit);
    ctx.shadowColor="#27292088";ctx.shadowBlur=.009*unit;
    ctx.setLineDash([unit*.046,unit*.024]);ctx.beginPath();ctx.moveTo(x0,y0);
    ctx.lineTo(x1-head*.56*Math.cos(angle),y1-head*.56*Math.sin(angle));ctx.stroke();
    ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(x1,y1);
    ctx.lineTo(x1-head*Math.cos(angle-.48),y1-head*Math.sin(angle-.48));
    ctx.lineTo(x1-head*Math.cos(angle+.48),y1-head*Math.sin(angle+.48));ctx.closePath();ctx.fill();ctx.restore();
  } else if(id==="shorts-mid-meme"&&f.layers.subtitle.visible){
    const l=f.layers.subtitle;
    ctx.save();ctx.fillStyle=f.accent;ctx.fillRect(l.x-l.size*.85,l.y+l.size*.12,l.size*.61,l.size*.69);ctx.restore();
  } else if(id==="reels-cinema-center"&&f.layers.title.visible){
    ctx.save();ctx.fillStyle=f.accent+"42";ctx.fillRect(i.x,i.y,i.width,i.height);ctx.restore();
  }
}

function verticalExpansionLabel(ctx,f,l,key,lines) {
  if(f.template!=="shorts-arrow-note"||key!=="title"||!lines.length)return;
  const line=lines[0],width=ctx.measureText(line).width;
  if(!width)return;
  const x=l.x+(l.align==="center"?(l.width-width)/2:l.align==="right"?l.width-width:0),pad=l.size*.11;
  ctx.save();ctx.fillStyle=f.accent;ctx.beginPath();
  ctx.moveTo(x-pad,l.y+l.size*.12);ctx.lineTo(x+width+pad,l.y+l.size*.05);
  ctx.lineTo(x+width+pad*.5,l.y+l.size*.91);ctx.lineTo(x-pad*1.3,l.y+l.size*.96);
  ctx.closePath();ctx.fill();ctx.restore();
}
