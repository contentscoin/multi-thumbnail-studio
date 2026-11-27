function verticalPreset(name, f, {w, h, landscape, vertical, px, py, fs, makeText}) {
  const image = f.image;
  const layers = f.layers;
  switch (name) {
    case "shorts-hook-stage": {
      f.background = "#111111";
      f.accent = "#66dfc8";
      Object.assign(image, {focusX:46, focusY:69});
      if (landscape) {
        Object.assign(image, {x:px(.46), y:py(.07), width:px(.51), height:py(.86)});
        layers.subtitle = makeText(.045,.30,.40,.063,"#ffffff",{weight:900});
        layers.title = makeText(.045,.415,.39,.105,"#66dfc8",{family:"display",weight:400,lineHeight:1.09});
      } else {
        const top = vertical ? .26 : .30;
        Object.assign(image, {x:0,y:py(top),width:w,height:py(vertical ? .52 : .57)});
        layers.subtitle = makeText(.055,vertical ? .101 : .079,.89,vertical ? .069 : .060,
          "#fffdf7",{align:"center",weight:900});
        layers.title = makeText(.045,vertical ? .158 : .159,.91,vertical ? .101 : .092,
          "#66dfc8",{align:"center",family:"display",weight:400,lineHeight:1.03});
      }
      break;
    }
    case "shorts-caption-card": {
      f.background = "#fffefa";
      f.accent = "#dedbd2";
      Object.assign(image, {focusX:52,focusY:55});
      if (landscape) {
        Object.assign(image, {x:px(.07),y:py(.089),width:px(.52),height:py(.822)});
        layers.title = makeText(.63,.39,.32,.077,"#252323",{family:"book",weight:700,align:"center",lineHeight:1.14});
        layers.subtitle = makeText(.63,.70,.32,.034,"#56504a",{align:"center",visible:false});
      } else {
        Object.assign(image, {x:px(.035),y:py(vertical ? .115 : .075),width:px(.93),height:py(vertical ? .52 : .61)});
        layers.title = makeText(.075,vertical ? .659 : .716,.85,vertical ? .066 : .061,
          "#252323",{family:"book",weight:700,align:"center",lineHeight:1.15});
        layers.subtitle = makeText(.085,vertical ? .805 : .898,.83,.032,"#56504a",{align:"center",visible:false});
      }
      break;
    }
    case "shorts-pov-scene": {
      f.background="#1b1815";
      f.accent="#111318";
      Object.assign(image,{focusX:79,focusY:64});
      layers.title=makeText(.07,vertical ? .12 : .105,.86,landscape ? .053 : .051,
        "#fffdf8",{weight:900,align:"center",stroke:fs(.007)});
      layers.subtitle=makeText(.075,vertical ? .162 : .185,.85,landscape ? .031 : .030,
        "#fffdf8",{weight:600,align:"center",stroke:fs(.004)});
      break;
    }
    case "reels-action-type": {
      f.background = "#171310";
      f.accent = "#6e4b35";
      Object.assign(image, {focusX:73,focusY:33});
      layers.title = makeText(landscape ? .060 : .105,vertical ? .653 : landscape ? .52 : .605,
        landscape ? .53 : .79,landscape ? .117 : .115,"#ffda23",
        {family:"display",weight:400,lineHeight:1.02,align:landscape ? "left":"center",stroke:fs(.005)});
      layers.subtitle = makeText(.075,vertical ? .825 : .843,.85,.033,"#fff8ed",
        {align:landscape ? "left":"center",visible:false});
      break;
    }
    case "reels-ribbon-window": {
      f.background = "#fff1de";
      f.accent = "#ed3451";
      Object.assign(image,{focusX:54,focusY:48});
      layers.title = makeText(.13,vertical ? .701 : .64,.74,landscape ? .086 : .083,
        "#fff9ee",{family:"display",weight:400,lineHeight:1.04,align:"center",visible:false,stroke:fs(.006)});
      layers.subtitle = makeText(.13,vertical ? .825 : .874,.74,.035,"#fff9ee",{align:"center",visible:false,stroke:fs(.004)});
      break;
    }
    case "reels-air-title": {
      f.background="#28372d";
      f.accent="#1c332f";
      Object.assign(image,{focusX:74,focusY:40});
      layers.title=makeText(.09,vertical ? .168 : landscape ? .12 : .143,.82,landscape ? .086 : .091,
        "#ffffff",{family:"display",weight:400,align:"center",lineHeight:1.01});
      layers.subtitle=makeText(.10,vertical ? .105 : .046,.80,.032,"#fffdf2",
        {align:"center",weight:700,visible:false});
      break;
    }
  }
}

function verticalArt(phase, ctx, f) {
  if (phase!=="over") return;
  const w=f.width, h=f.height, unit=Math.min(w,h), i=f.image;
  ctx.save();
  switch(f.template) {
    case "shorts-hook-stage": {
      // A fine break defines where footage begins even if the source is also black.
      ctx.fillStyle=f.accent;
      if (w/h>1.32) ctx.fillRect(i.x,i.y,Math.max(1,unit*.004),i.height);
      else ctx.fillRect(i.x,i.y,i.width,Math.max(1,unit*.003));
      break;
    }
    case "shorts-caption-card":
      ctx.strokeStyle=f.accent;
      ctx.lineWidth=Math.max(1,unit*.002);
      ctx.strokeRect(i.x,i.y,i.width,i.height);
      break;
    case "shorts-pov-scene":
    case "reels-air-title": {
      if (!f.layers.title.visible&&!f.layers.subtitle.visible) break;
      const tint=ctx.createLinearGradient(0,0,0,h*(f.template==="shorts-pov-scene"?.28:.48));
      tint.addColorStop(0,f.accent+(f.template==="shorts-pov-scene"?"69":"8a"));
      tint.addColorStop(1,f.accent+"00");
      ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
      break;
    }
    case "reels-action-type": {
      // The brief low-key treatment keeps the hook legible over light footage.
      if (!f.layers.title.visible && !f.layers.subtitle.visible) break;
      const shade=ctx.createLinearGradient(0,h*.32,0,h);
      shade.addColorStop(0,"#100d1000");
      shade.addColorStop(.55,f.accent+"59");
      shade.addColorStop(1,"#100d10bb");
      ctx.fillStyle=shade;
      ctx.fillRect(0,0,w,h);
      break;
    }
    case "reels-ribbon-window": {
      // Two opposing sweeps occupy the margins while the center remains open.
      ctx.fillStyle=f.accent;
      ctx.beginPath();
      ctx.moveTo(w*.126,0);
      ctx.lineTo(w*.773,0);
      ctx.bezierCurveTo(w*.458,h*.025,w*.203,h*.143,w*.114,h*.293);
      ctx.quadraticCurveTo(w*.087,h*.112,w*.126,0);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w,h*.735);
      ctx.lineTo(w,h);
      ctx.lineTo(w*.167,h);
      ctx.bezierCurveTo(w*.455,h*.944,w*.799,h*.86,w,h*.735);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}

function verticalText(ctx,f,layer,key) {
  if (f.template==="reels-action-type" && key==="title") {
    ctx.font="italic "+ctx.font;
  }
}
