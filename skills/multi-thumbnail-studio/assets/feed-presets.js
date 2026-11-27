function feedPreset(name, f, {w, h, landscape, vertical, px, py, makeText}) {
  const image = f.image;
  const layers = f.layers;
  switch (name) {
    case "threads-one-line": {
      f.background = "#171717";
      f.accent = "#b5e4d4";
      layers.title = makeText(.068, vertical ? .452 : .425, .864, landscape ? .164 : .123, "#fafafa", {
        family:"sans", weight:700, align:"center", lineHeight:1.1
      });
      layers.subtitle = makeText(.10, .70, .80, .036, "#c5c5c5", {
        family:"sans", weight:400, align:"center", visible:false
      });
      image.focusX = 50; image.focusY = 50;
      break;
    }
    case "threads-scene-caption": {
      f.background = "#101315";
      f.accent = "#78e1d0";
      image.focusX = 76; image.focusY = 31;
      const size = landscape ? .097 : .090;
      layers.title = makeText(.058, vertical ? .72 : .695, .884, size, "#fafafa", {
        family:"sans", weight:900, lineHeight:1.06
      });
      layers.subtitle = makeText(.058, vertical ? .807 : .823, .884, size, "#78e1d0", {
        family:"sans", weight:900, lineHeight:1.06
      });
      break;
    }
    case "threads-point-of-view": {
      f.background = "#132c32";
      Object.assign(image, {fit:"cover", focusX:45, focusY:54, zoom:100});
      layers.title = makeText(.067, .086, .84, .068, "#ffffff", {
        family:"sans", weight:700, visible:false
      });
      layers.subtitle = makeText(.069, .208, .82, .035, "#f5f3e9", {
        family:"sans", weight:600, visible:false
      });
      break;
    }
    case "instagram-single-object": {
      f.background = "#ffffff"; f.accent = "#b74b35";
      const frame = Math.round(Math.min(w * .88, h * .86));
      Object.assign(image, {
        x:Math.round((w-frame)/2), y:Math.round((h-frame)/2), width:frame, height:frame,
        fit:"contain", focusX:50, focusY:50, zoom:100
      });
      layers.title = makeText(.08, .80, .84, .068, "#322b25", {
        family:"book", weight:700, align:"center", visible:false
      });
      layers.subtitle = makeText(.08, .902, .84, .029, "#4a4945", {
        family:"sans", weight:400, align:"center", visible:false
      });
      break;
    }
    case "instagram-place-portrait": {
      f.background = "#202820"; f.accent = "#eed18d";
      Object.assign(image, {x:0,y:0,width:px(1),height:py(1),focusX:72,focusY:58,fit:"cover",zoom:100});
      layers.title = makeText(.07, .75, .82, .077, "#fff6df", {
        family:"book", weight:700, visible:false
      });
      layers.subtitle = makeText(.072, .89, .82, .032, "#f2eadb", {
        family:"sans", weight:600, visible:false
      });
      break;
    }
    case "instagram-hands-detail": {
      f.background = "#3d332d";
      Object.assign(image, {fit:"cover", focusX:66, focusY:52, zoom:vertical ? 104 : 116});
      layers.title = makeText(.065, .79, .84, .070, "#fff7ed", {
        family:"book", weight:700, visible:false
      });
      layers.subtitle = makeText(.067, .90, .82, .031, "#faf0df", {
        family:"sans", weight:600, visible:false
      });
      break;
    }
  }
}

function feedArt(phase, ctx, f) {
  if (phase !== "over" || f.template !== "threads-scene-caption") return;
  const shown = Object.values(f.layers).filter(l => l.visible);
  if (!shown.length) return;
  const textTop = Math.min(...shown.map(l => l.y));
  const bandTop = Math.max(0, Math.min(f.height - 1, textTop - f.height * .22));
  const shade = ctx.createLinearGradient(0, bandTop, 0, f.height);
  shade.addColorStop(0, f.background + "00");
  shade.addColorStop(.37, f.background + "76");
  shade.addColorStop(.72, f.background + "eb");
  shade.addColorStop(1, f.background);
  ctx.save();
  ctx.fillStyle = shade;
  ctx.fillRect(0, bandTop, f.width, f.height - bandTop);
  ctx.restore();
}

function feedText(ctx, f, layer, key, lines) {
  if (f.template !== "threads-scene-caption" || !lines.length) return;
  const x = layer.x + (layer.align === "center" ? layer.width / 2 : layer.align === "right" ? layer.width : 0);
  ctx.save();
  ctx.strokeStyle = f.background;
  ctx.lineWidth = Math.max(1, layer.size * .045);
  for (const [index, line] of lines.entries()) {
    ctx.strokeText(line, x, layer.y + index * layer.size * layer.lineHeight);
  }
  ctx.restore();
}
