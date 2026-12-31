"use strict";
// Prepare the PNG ahead of the share gesture so mobile browsers can open their share sheet.
window.KindnessCard = (() => {
  const $ = id => document.getElementById(id);
  const dialog=$("share-card-dialog");
  if (!dialog) return {update() {}};
  const preview=$("card-preview"), share=$("share-card-file"), download=$("download-card");
  const status=$("card-status"), opener=$("share-button");
  let key="", generation=0, prepared=null, url=null, labels=null, failedShare=false, lastData, lastT;
  function controls() {
    if (!labels) return;
    $("share-card-title").textContent=labels.shareCard;
    $("close-share-card").textContent=labels.close;
    opener.textContent=labels.shareCard;
    share.textContent=labels.shareImageFile;
    download.textContent=labels.downloadCard;
    preview.alt=labels.cardPreview;
    let supported=false;
    try { supported=Boolean(prepared?.file && navigator.share && navigator.canShare?.({files:[prepared.file]})); }
    catch {}
    preview.hidden=!prepared;
    share.hidden=!prepared || !supported || failedShare;
    download.hidden=!prepared || (supported && !failedShare);
    status.textContent=prepared ? (failedShare ? labels.fileShareFailed : "") :
      key ? (failed ? labels.cardFailed : labels.preparingCard) : "";
  }
  let failed=false;
  function update(data,t) {
    lastData=data; lastT=t;
    labels=Object.fromEntries(["shareCard","close","shareImageFile","downloadCard","cardPreview",
      "preparingCard","cardFailed","fileShareFailed"].map(k => [k,t(k)]));
    const next=JSON.stringify(data);
    if (next === key && !failed) { controls(); return; }
    key=next;
    const id=++generation;
    prepared=null; failed=false; failedShare=false;
    if (url) { URL.revokeObjectURL(url); url=null; }
    preview.removeAttribute("src"); download.removeAttribute("href");
    controls();
    KindnessImages.kindnessCard(data).then(result => {
      if (id !== generation) return;
      prepared=result; url=URL.createObjectURL(result.blob);
      preview.src=url; download.href=url; controls();
    }).catch(() => {
      if (id !== generation) return;
      failed=true; controls();
    });
  }
  opener.addEventListener("click",() => {
    if (failed && lastData) update(lastData,lastT);
    controls(); dialog.showModal();
  });
  $("close-share-card").addEventListener("click",() => dialog.close());
  dialog.addEventListener("click",e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close",() => opener.focus());
  share.addEventListener("click",() => {
    if (!prepared?.file) return;
    // Call share directly inside the click handler, without awaiting image generation.
    try {
      navigator.share({files:[prepared.file],title:"Daily Kindness"}).catch(e => {
        if (e.name !== "AbortError") { failedShare=true; controls(); }
      });
    } catch { failedShare=true; controls(); }
  });
  return {update};
})();
