"use strict";
// Share only the supplied public summary. Reflections are never passed here.
window.KindnessImages = (() => {
  function blobOf(canvas) {
    return new Promise((resolve,reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error("Image creation failed")),"image/png"
    ));
  }
  function draw({title,subtitle,bars = [],badge = false}) {
    const canvas=document.createElement("canvas");
    canvas.width=1200; canvas.height=630;
    const ctx=canvas.getContext("2d");
    const rtl=document.documentElement.dir === "rtl";
    ctx.direction=rtl ? "rtl" : "ltr";
    ctx.textAlign=rtl ? "right" : "left";
    const textX=rtl ? 1135 : 65;
    const bg=ctx.createLinearGradient(0,0,1200,630);
    bg.addColorStop(0,"#10543e"); bg.addColorStop(1,"#278663");
    ctx.fillStyle=bg; ctx.fillRect(0,0,1200,630);
    ctx.fillStyle="#ffffff"; ctx.font="bold 54px system-ui, sans-serif";
    ctx.fillText("Daily Kindness",textX,95);
    function fit(text,y,size) {
      ctx.font="bold " + size + "px system-ui, sans-serif";
      while (ctx.measureText(text).width > 1060 && size > 20) {
        size--; ctx.font="bold " + size + "px system-ui, sans-serif";
      }
      ctx.fillText(text,textX,y);
    }
    fit(title,195,46);
    ctx.font="30px system-ui, sans-serif"; ctx.fillStyle="#d4f4e2";
    ctx.fillText(subtitle,textX,250,1060);
    if (bars.length) {
      const width=140, gap=12, start=65, base=515;
      const max=Math.max(1,...bars.map(b => b.count || 0));
      bars.forEach((b,i) => {
        const x=start+i*(width+gap);
        ctx.fillStyle="#ffffff33"; ctx.fillRect(x,base-175,width,175);
        const height=175*(b.count || 0)/max;
        if (b.done) { ctx.fillStyle="#bde8ce"; ctx.fillRect(x,base-height,width,height); }
        ctx.fillStyle="#ffffff"; ctx.font="24px system-ui, sans-serif";
        ctx.textAlign="center"; ctx.fillText(String(b.count || 0),x+width/2,base-8);
        ctx.fillText(b.label,x+width/2,550,width);
      });
    } else if (badge) {
      ctx.beginPath(); ctx.arc(600,420,125,0,Math.PI*2);
      ctx.fillStyle="#bde8ce"; ctx.fill();
      ctx.fillStyle="#10543e"; ctx.font="bold 115px system-ui, sans-serif";
      ctx.textAlign="center"; ctx.fillText("♥",600,455); ctx.textAlign="left";
    }
    return canvas;
  }
  async function share(data,filename) {
    const blob=await blobOf(draw(data));
    const file=typeof File === "function" ? new File([blob],filename,{type:"image/png"}) : null;
    if (file && navigator.canShare?.({files:[file]}) && navigator.share) {
      try { await navigator.share({files:[file],title:"Daily Kindness"}); return "shared"; }
      catch (e) { if (e.name === "AbortError") return "cancelled"; }
    }
    const url=URL.createObjectURL(blob), a=document.createElement("a");
    a.href=url; a.download=filename; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    return "downloaded";
  }
  function wrap(ctx,text,width) {
    const lines=[];
    let line="";
    const segments=typeof Intl.Segmenter === "function"
      ? new Intl.Segmenter(undefined,{granularity:"grapheme"}) : null;
    const graphemes=s => segments ? [...segments.segment(s)].map(x => x.segment) : Array.from(s);
    for (const word of String(text).trim().split(/\s+/)) {
      const trial=line ? line + " " + word : word;
      if (ctx.measureText(trial).width <= width) { line=trial; continue; }
      if (line) { lines.push(line); line=""; }
      for (const part of graphemes(word)) {
        if (line && ctx.measureText(line + part).width > width) { lines.push(line); line=""; }
        line+=part;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  async function kindnessCard({date,category,challenge,streak,streakLabel,site,rtl,language}) {
    if (document.fonts?.ready) await document.fonts.ready;
    const canvas=document.createElement("canvas");
    canvas.width=1080; canvas.height=1350;
    const ctx=canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.direction=rtl ? "rtl" : "ltr";
    const font='"Noto Sans Devanagari", system-ui, "Segoe UI", sans-serif';
    const bg=ctx.createLinearGradient(0,0,1080,1350);
    bg.addColorStop(0,"#103e30"); bg.addColorStop(1,"#176b50");
    ctx.fillStyle=bg; ctx.fillRect(0,0,1080,1350);
    ctx.fillStyle="#ffffff12";
    for (const [x,y,r] of [[960,100,150],[80,1210,190],[1000,1050,90]]) {
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    // Draw the same heart mark as the site without relying on an emoji font.
    ctx.save(); ctx.translate(rtl ? 910 : 80,82);
    ctx.fillStyle="#bde8ce"; ctx.beginPath();
    ctx.moveTo(42,74); ctx.bezierCurveTo(30,62,0,43,0,22);
    ctx.bezierCurveTo(0,-2,28,-8,42,12);
    ctx.bezierCurveTo(56,-8,84,-2,84,22);
    ctx.bezierCurveTo(84,43,54,62,42,74); ctx.fill(); ctx.restore();
    ctx.textAlign=rtl ? "right" : "left";
    ctx.fillStyle="#ffffff"; ctx.font="bold 48px " + font;
    ctx.fillText("Daily Kindness",rtl ? 890 : 190,135,700);
    const x=rtl ? 980 : 100;
    function fitLine(text,y,maxSize,minSize,width,color,weight="500") {
      let size=maxSize;
      do { ctx.font=weight + " " + size + "px " + font; size--; }
      while (ctx.measureText(text).width > width && size >= minSize);
      ctx.fillStyle=color; ctx.fillText(text,x,y,width);
    }
    fitLine(date,245,35,22,880,"#d4f4e2");
    fitLine(category,315,36,22,880,"#bde8ce","700");
    ctx.fillStyle="#ffffff"; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(65,365,950,650,32);
    else ctx.rect(65,365,950,650);
    ctx.fill();
    let size=62, lines;
    do {
      ctx.font="700 " + size + "px " + font;
      lines=wrap(ctx,challenge,850);
      if (lines.length * size * 1.5 <= 550) break;
      size--;
    } while (size >= 26);
    ctx.fillStyle="#173b2c";
    const lineHeight=size * 1.5;
    let y=415 + size + Math.max(0,(550-lines.length*lineHeight)/2);
    for (const line of lines) { ctx.fillText(line,x,y,850); y+=lineHeight; }
    fitLine(streakLabel + " · " + streak,1110,44,24,880,"#ffffff","700");
    ctx.fillStyle="#bde8ce"; ctx.fillRect(100,1175,880,2);
    fitLine(site,1255,30,16,880,"#d4f4e2");
    const blob=await blobOf(canvas);
    const file=typeof File === "function" ? new File([blob],"daily-kindness-card.png",{type:"image/png"}) : null;
    return {blob,file};
  }
  return {share,kindnessCard};
})();
