function editorialPreset(name, f, g) {
  const {w, h, landscape, vertical, px, py, fs, makeText} = g;
  const img = f.image;
  const layers = f.layers;
  switch (name) {
    case "travel-journal": {
      f.background = "#f4ecd7";
      f.accent = "#fff0bf";
      const margin = fs(.030);
      Object.assign(img, {x:margin, y:margin, width:w-2*margin, height:h-2*margin, focusX:53, focusY:51});
      layers.title = makeText(.060, vertical ? .60 : landscape ? .50 : .54, .88,
        landscape ? .145 : .121, "#fff4d2", {family:"book", weight:700, lineHeight:1.02,align:"center"});
      layers.subtitle = makeText(.090, vertical ? .544 : landscape ? .405 : .466,
        .82, landscape ? .041 : .037, "#fff8e8", {weight:700,align:"center"});
      break;
    }
    case "recipe-card": {
      f.background = "#fff0ce";
      f.accent = "#c43c23";
      if (landscape) {
        Object.assign(img, {x:px(.515), y:py(.055), width:px(.447), height:py(.891)});
        layers.subtitle = makeText(.075,.214,.40,.045,"#4f3927",{weight:700});
        layers.title = makeText(.073,.325,.422,.123,"#a52f1b",{family:"display",lineHeight:1.12});
      } else {
        Object.assign(img,{x:px(.091),y:py(vertical ? .342 : .418),width:px(.853),
          height:py(vertical ? .617 : .535)});
        layers.subtitle = makeText(.092,vertical ? .063 : .064,.82,.031,"#4f3927",{weight:700});
        layers.title = makeText(.089,vertical ? .113 : .125,.841,
          vertical ? .121 : .108,"#a52f1b",{family:"display",lineHeight:1.09});
      }
      img.focusX = 51;
      img.focusY = 57;
      break;
    }
    case "record-sleeve": {
      f.background = "#183cc6";
      f.accent = "#ff9a57";
      const radius = landscape ? Math.min(h*.53, w*.288) : vertical ? Math.min(w*.55, h*.31) : Math.min(w*.433,h*.415);
      const cx = landscape ? w*.753 : w*.54;
      const cy = landscape ? h*.475 : vertical ? h*.495 : h*.77;
      const labelSize = Math.round(radius*1.11);
      Object.assign(img, {x:Math.round(cx-labelSize/2),y:Math.round(cy-labelSize/2),
        width:labelSize,height:labelSize,focusX:48,focusY:54});
      if (landscape) {
        layers.title = makeText(.055,.264,.42,.146,"#fff7da",{family:"display",lineHeight:1.07});
        layers.subtitle = makeText(.058,.750,.41,.037,"#fff7da",{weight:600});
      } else if (vertical) {
        layers.title = makeText(.074,.065,.87,.124,"#fff7da",{family:"display",lineHeight:1.03});
        layers.subtitle = makeText(.078,.875,.84,.043,"#fff7da",{weight:600});
      } else {
        layers.title = makeText(.060,.060,.90,.116,"#fff7da",{family:"display",lineHeight:1.03});
        layers.subtitle = makeText(.064,.316,.85,.034,"#fff7da",{weight:600});
      }
      break;
    }
  }
}

function recipePaperEdge(ctx, i, landscape) {
  const {x, y, width:w, height:h} = i;
  // A ragged print edge separates the photograph from the recipe masthead.
  const edge=landscape?h:w;
  const depth=Math.min(w,h)*.023;
  const steps=Math.max(14,Math.min(125,Math.round(edge/depth*1.25)));
  ctx.beginPath();
  for (let k=0;k<=steps;k++) {
    const along=k/steps*edge;
    const tooth=depth*(.54+.16*Math.sin(k*.43)+.20*Math.sin(k*1.63)+.10*Math.cos(k*2.79));
    const xx=x+(landscape?tooth:along), yy=y+(landscape?along:tooth);
    if(k===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
  }
  if (landscape) {
    ctx.lineTo(x+w,y+h);
    ctx.lineTo(x+w,y);
    ctx.closePath();
    return;
  }
  ctx.lineTo(x+w,y+h);
  ctx.lineTo(x,y+h);
  ctx.closePath();
}

function drawVinyl(ctx, i, accent, over) {
  const cx = i.x+i.width/2, cy = i.y+i.height/2;
  const label = Math.min(i.width,i.height)/2, radius = label/.555;
  function groove(r, width, color) {
    ctx.beginPath();
    ctx.arc(cx,cy,r,0,2*Math.PI);
    ctx.lineWidth=width;
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  if (over) {
    groove(label*1.01,radius*.013,"#14161c");
    groove(label*1.045,radius*.003,"#c9cac2");
    ctx.beginPath();
    ctx.arc(cx,cy,Math.max(.8,radius*.021),0,2*Math.PI);
    ctx.fillStyle=accent;
    ctx.fill();
    groove(radius*.020,radius*.005,"#242323");
    return;
  }
  const polish = ctx.createConicGradient(-.92,cx,cy);
  for (const [stop,color] of [[0,"#12151b"],[.12,"#101116"],[.235,"#43484f"],[.31,"#171b20"],
    [.54,"#0d1015"],[.72,"#444952"],[.79,"#1d2027"],[1,"#12151b"]]) {
    polish.addColorStop(stop,color);
  }
  ctx.beginPath();
  ctx.arc(cx,cy,radius,0,2*Math.PI);
  ctx.fillStyle=polish;
  ctx.fill();
  groove(radius*.993,radius*.010,"#090c10");
  // Spaced tracks and hairline grooves convey an LP, even in the widget swatch.
  for (let n=0;n<35;n++) {
    const r=radius*(.574+n*.0117);
    groove(r,radius*(n%9===0?.0040:.0015),n%9===0?"#90959a":"#656970");
  }
}

function editorialArt(phase,ctx,f) {
  const i=f.image, w=f.width, h=f.height, unit=Math.min(w,h);
  if (f.template==="record-sleeve") {
    if (phase==="clip") {
      ctx.beginPath();
      ctx.arc(i.x+i.width/2,i.y+i.height/2,Math.min(i.width,i.height)/2,0,2*Math.PI);
      ctx.clip();
    } else if (phase==="under" || phase==="over") {
      ctx.save();
      drawVinyl(ctx,i,f.accent,phase==="over");
      ctx.restore();
    }
    return;
  }
  if (f.template==="recipe-card") {
    if (phase==="clip") {recipePaperEdge(ctx,i,w/h>1.32);ctx.clip();return;}
    ctx.save();
    if (phase==="under") {
      // A narrow printed gingham binding runs down the left edge of the recipe.
      const tile = Math.max(2,unit*.027);
      ctx.fillStyle=f.accent;
      ctx.globalAlpha=.22;
      ctx.fillRect(0,0,tile*1.5,h);
      ctx.fillRect(0,0,tile*.75,h);
      for (let y=0;y<h;y+=tile*2) ctx.fillRect(0,y,tile*1.5,tile);
      ctx.globalAlpha=1;
      const l=f.layers.subtitle;
      if (l.visible) {
        ctx.fillStyle=f.accent;
        ctx.fillRect(l.x,l.y-unit*.022,unit*.12,Math.max(1,unit*.0055));
      }
    } else if (phase==="over") {
      recipePaperEdge(ctx,i,w/h>1.32);
      ctx.lineWidth=Math.max(1,unit*.0037);
      ctx.strokeStyle=f.accent;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (f.template!=="travel-journal" || phase!=="over") return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(i.x,i.y,i.width,i.height);
  ctx.clip();
  // The grade starts below the horizon and keeps light sky out of the lettering.
  if (f.layers.title.visible || f.layers.subtitle.visible) {
    const shadow=ctx.createLinearGradient(0,i.y,0,i.y+i.height);
    shadow.addColorStop(0,"rgba(17,30,44,0)");
    shadow.addColorStop(.29,"rgba(14,30,36,.04)");
    shadow.addColorStop(.52,"rgba(14,30,36,.48)");
    shadow.addColorStop(1,"rgba(9,23,31,.90)");
    ctx.fillStyle=shadow;
    ctx.fillRect(i.x,i.y,i.width,i.height);
  }
  // The clipped cancellation mark makes this read as a postcard, without baked-in copy.
  const r=unit*.056, cx=i.x+i.width-r*1.36, cy=i.y+r*1.44;
  ctx.strokeStyle=f.accent;
  ctx.lineWidth=Math.max(1,unit*.0033);
  const margin=unit*.019;
  if (i.width>2*margin && i.height>2*margin) {
    ctx.lineWidth=Math.max(1,unit*.0017);
    ctx.globalAlpha=.58;
    ctx.strokeRect(i.x+margin,i.y+margin,i.width-2*margin,i.height-2*margin);
  }
  ctx.lineWidth=Math.max(1,unit*.0033);
  ctx.globalAlpha=.85;
  for (const scale of [1,.80]) {
    ctx.beginPath();
    ctx.arc(cx,cy,r*scale,0,Math.PI*2);
    ctx.stroke();
  }
  for (const dy of [-.35,0,.35]) {
    const y=cy+dy*r;
    ctx.beginPath();
    ctx.moveTo(cx-r*2.8,y);
    ctx.bezierCurveTo(cx-r*2.1,y-r*.42,cx-r*1.6,y+r*.39,cx-r*.69,y);
    ctx.stroke();
  }
  ctx.restore();
}
