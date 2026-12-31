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
      bars.forEach((b,i) => {
        const x=start+i*(width+gap);
        ctx.fillStyle="#ffffff33"; ctx.fillRect(x,base-175,width,175);
        if (b.done) { ctx.fillStyle="#bde8ce"; ctx.fillRect(x,base-175,width,175); }
        ctx.fillStyle="#ffffff"; ctx.font="24px system-ui, sans-serif";
        ctx.textAlign="center"; ctx.fillText(b.label,x+width/2,550,width);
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
  return {share};
})();
