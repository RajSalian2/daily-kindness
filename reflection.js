"use strict";
// A single accessible sheet is reused for both Today and Calendar.
window.KindnessReflection = (() => {
  let dialog, field, current, opener, translate, onSave;
  const draftKey = "daily-kindness-reflection-sheet-draft";
  function clearDraft() {
    try {
      sessionStorage.removeItem(draftKey);
      sessionStorage.removeItem("daily-kindness-reflection-draft");
    } catch {}
  }
  function open(record,button,t,save) {
    current=record; opener=button; translate=t; onSave=save;
    if (!dialog) {
      dialog=document.createElement("dialog");
      dialog.className="reflection-sheet";
      dialog.setAttribute("aria-labelledby","reflection-sheet-title");
      dialog.innerHTML='<form><h2 id="reflection-sheet-title"></h2><label for="reflection-sheet-text"></label><textarea id="reflection-sheet-text" maxlength="160" rows="3"></textarea><div class="sheet-actions"><button type="submit" class="primary" id="reflection-submit"></button><button type="button" id="reflection-cancel"></button><button type="button" id="reflection-delete"></button></div></form>';
      document.body.append(dialog);
      field=dialog.querySelector("textarea");
      dialog.querySelector("form").addEventListener("submit",e => {
        e.preventDefault();
        onSave(current,field.value.replace(/[\r\n]+/g," ").trim().slice(0,160));
        clearDraft();
        dialog.close();
      });
      dialog.querySelector("#reflection-cancel").addEventListener("click",() => { clearDraft(); dialog.close(); });
      dialog.querySelector("#reflection-delete").addEventListener("click",() => {
        onSave(current,""); clearDraft(); dialog.close();
      });
      field.addEventListener("input",() => {
        try { sessionStorage.setItem(draftKey,JSON.stringify({entryId:current.entryId,text:field.value})); } catch {}
      });
      dialog.addEventListener("cancel",clearDraft);
      dialog.addEventListener("click",e => { if (e.target === dialog) { clearDraft(); dialog.close(); } });
      dialog.addEventListener("close",() => {
        if (opener?.isConnected) opener.focus();
        else {
          const replacement=[...document.querySelectorAll("[data-entry-id]")]
            .find(el => el.dataset.entryId === current.entryId);
          if (replacement) replacement.focus();
          else {
            const main=document.getElementById("main");
            if (main) { main.tabIndex=-1; main.focus(); }
          }
        }
      });
    }
    dialog.querySelector("h2").textContent=t("reflectionTitle");
    dialog.querySelector("label").textContent=t("reflectionPrompt");
    dialog.querySelector("#reflection-submit").textContent=t("save");
    dialog.querySelector("#reflection-cancel").textContent=t("cancel");
    const del=dialog.querySelector("#reflection-delete");
    del.textContent=t("deleteReflection"); del.hidden=!record.reflection;
    field.value=record.reflection || "";
    try {
      const draft=JSON.parse(sessionStorage.getItem(draftKey));
      const old=JSON.parse(sessionStorage.getItem("daily-kindness-reflection-draft"));
      if (draft?.entryId === record.entryId) field.value=draft.text.slice(0,160);
      else if (old?.date === record.date && record.type === "daily" && typeof old.text === "string")
        field.value=old.text.slice(0,160);
    } catch {}
    dialog.showModal(); field.focus();
  }
  return {open};
})();
