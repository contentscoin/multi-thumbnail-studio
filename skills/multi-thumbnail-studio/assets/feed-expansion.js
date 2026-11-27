function feedExpansionPreset(name, f, {w,h,landscape,vertical,px,py,makeText}) {
  const image=f.image, layers=f.layers;
  switch (name) {
    case "threads-pocket-pass": {
      f.background="#303739";f.accent="#3a7568";
      // A user photo fills the small top medallion, like the avatar on the example pass.
      const d=Math.round(Math.min(w,h)*.10);
      Object.assign(image,{x:Math.round((w-d)/2),y:py(.065),width:d,height:d,focusY:50});
      layers.title=makeText(.19,.269,.62,landscape?.071:.06,"#253932",{align:"center",weight:700});
      layers.subtitle=makeText(.18,.377,.64,.036,"#53645a",{align:"center",weight:400});
      break;
    }
    case "threads-field-bulletin": {
      f.background="#f5f3e9";f.accent="#415b48";
      Object.assign(image,{x:px(.115),y:py(.30),width:px(.77),height:py(.365),focusY:56});
      layers.title=makeText(.10,.09,.80,landscape?.098:.075,"#213b2b",{family:"book",align:"center"});
      layers.subtitle=makeText(.172,.737,.68,.041,"#334438",{lineHeight:1.56,weight:600});
      break;
    }
    case "threads-reaction-sticker": {
      f.background="#504840";
      Object.assign(image,{focusX:50,focusY:60});
      layers.title=makeText(.10,.567,.80,landscape?.26:.285,"#ffdb32",{align:"center",weight:400});
      layers.subtitle=makeText(.07,.88,.86,.041,"#ffffff",{align:"center",visible:false});
      break;
    }
    case "threads-flatlay-kit": {
      f.background="#ece7df";
      Object.assign(image,{focusX:47,focusY:57});
      layers.title=makeText(.07,.08,.78,.068,"#1e2933",{family:"book",visible:false});
      layers.subtitle=makeText(.07,.20,.78,.036,"#1e2933",{visible:false});
      break;
    }
    case "instagram-across-the-board": {
      f.background="#452722";
      Object.assign(image,{focusX:74,focusY:64,zoom:landscape?118:100});
      layers.title=makeText(.08,.075,.84,.068,"#fff4de",{align:"center",visible:false});
      layers.subtitle=makeText(.08,.19,.84,.032,"#fff4de",{align:"center",visible:false});
      break;
    }
    case "instagram-inverted-portrait": {
      f.background="#020202";
      // The image is anchored at the top. Incoming photos retain their supplied orientation.
      Object.assign(image,{x:0,y:0,width:w,height:py(landscape?.9:.715),focusX:50,focusY:0});
      layers.title=makeText(.11,.77,.78,.071,"#f4f1ed",{align:"center",visible:false});
      layers.subtitle=makeText(.11,.887,.78,.033,"#e4e0d9",{align:"center",visible:false});
      break;
    }
    case "instagram-two-row-portrait": {
      f.background="#242728";
      Object.assign(image,{focusX:33,focusY:42,fit:vertical?"contain":"cover"});
      layers.title=makeText(.055,.82,.84,.062,"#f5f0e3",{visible:false});
      layers.subtitle=makeText(.058,.91,.83,.031,"#f5f0e3",{visible:false});
      break;
    }
    case "instagram-airborne-action": {
      f.background="#182333";
      Object.assign(image,{focusX:30,focusY:93,zoom:landscape?104:112});
      layers.title=makeText(.52,.083,.43,.062,"#ffffff",{align:"right",visible:false});
      layers.subtitle=makeText(.52,.202,.43,.032,"#ffffff",{align:"right",visible:false});
      break;
    }
  }
}

function feedExpansionText(ctx,f,layer,key,lines) {
  if(f.template!=="threads-field-bulletin"||key!=="subtitle"||lines.length<2)return;
  ctx.save();ctx.strokeStyle=f.accent+"65";ctx.lineWidth=Math.max(1,Math.min(f.width,f.height)*.0012);
  for(let row=1;row<lines.length;row++){
    const y=layer.y+layer.size*(row*layer.lineHeight-.20);
    ctx.beginPath();ctx.moveTo(layer.x,y);ctx.lineTo(layer.x+layer.width,y);ctx.stroke();
  }
  ctx.restore();
}

function feedExpansionArt(phase,ctx,f) {
  const {width:w,height:h,image:i}=f;
  const short=Math.min(w,h);
  if(f.template==="threads-pocket-pass") {
    if(phase==="clip"){
      ctx.beginPath();ctx.ellipse(i.x+i.width/2,i.y+i.height/2,i.width/2,i.height/2,0,0,2*Math.PI);ctx.clip();
    } else if(phase==="under"){
      ctx.save();
      ctx.fillStyle=f.accent;ctx.fillRect(0,0,w,h*.315);
      const cardW=Math.min(w*.84,h*.84),cardX=(w-cardW)/2,cardY=h*.219,cardBottom=h*.927;
      ctx.fillStyle="#fffef8";ctx.beginPath();ctx.roundRect(cardX,cardY,cardW,cardBottom-cardY,short*.021);ctx.fill();
      const notch=short*.017,tear=h*.467;
      ctx.strokeStyle="#acb4aa";ctx.lineWidth=Math.max(1,short*.0016);ctx.setLineDash([short*.008,short*.008]);
      ctx.beginPath();ctx.moveTo(cardX+notch,tear);ctx.lineTo(cardX+cardW-notch,tear);ctx.stroke();
      ctx.setLineDash([]);ctx.fillStyle=f.background;
      for(const side of [cardX,cardX+cardW]){ctx.beginPath();ctx.arc(side,tear,notch,0,2*Math.PI);ctx.fill();}
      // Decorative line rhythms, drawn without an encoded identifier.
      const widths=[1,2,1,1,3,1,2,3,1,2,1,4,1,2,2,1,3,1,2,1,4,2,1,1,3,2,1,3,1];
      for(const [row,ratio] of [[.56,.69],[.726,.55]]){
        const unit=cardW*ratio/widths.reduce((a,b)=>a+b,0);
        let x=(w-cardW*ratio)/2;ctx.fillStyle="#283632";
        widths.forEach((n,k)=>{if(k%2===0)ctx.fillRect(x,h*row,n*unit,h*.061);x+=n*unit;});
      }
      ctx.restore();
    }
  } else if(f.template==="threads-field-bulletin" && phase==="under"){
    ctx.save();ctx.strokeStyle=f.accent;ctx.lineWidth=Math.max(1,short*.0028);
    ctx.strokeRect(w*.065,h*.045,w*.87,h*.181);
    ctx.strokeRect(w*.105,h*.704,w*.79,h*.23);
    ctx.fillStyle=f.accent;ctx.fillRect(w*.105,h*.704,w*.024,h*.23);
    ctx.fillRect(w*.105,h*.695,w*.79,Math.max(1,short*.003));
    ctx.restore();
  }
}
