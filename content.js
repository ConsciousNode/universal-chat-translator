chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "trigger_translation") {
    processTranslation();
  }
  return true;
});

function showToast(msg, isErr = false) {
  const old = document.getElementById("uct-toast");
  if (old) old.remove();
  const toast = document.createElement("div");
  toast.id = "uct-toast";
  toast.innerText = msg;
  toast.style.cssText = `position:fixed;bottom:20px;left:20px;background:${isErr?'#f44':'#333'};color:#fff;padding:10px 20px;border-radius:5px;z-index:2147483647;font-family:sans-serif;font-weight:bold;`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function insertText(el, text) {
  el.focus();
  if (el.isContentEditable) {
    document.execCommand('selectAll', false, null);
    document.execCommand('insertText', false, text);
  } else {
    el.value = text;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}

function processTranslation() {
  const el = document.activeElement;
  if (!el) return;

  let text = "";
  if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
    text = el.value;
  } else if (el.isContentEditable) {
    text = el.innerText;
  }

  if (!text.trim()) return;

  chrome.storage.sync.get(['sourceLang', 'targetLang', 'charLimit', 'autoSend'], (data) => {
    showToast("Translating...");
    chrome.runtime.sendMessage({
      action: "translate_text",
      text: text,
      sourceLang: data.sourceLang || "en",
      targetLang: data.targetLang || "ja"
    }, (res) => {
      if (res && res.success) {
        let final = res.translatedText;
        if (data.charLimit > 0) final = final.substring(0, data.charLimit);
        
        insertText(el, final);
        showToast("Done! ✅");

        if (data.autoSend) {
          setTimeout(() => {
            el.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true}));
          }, 150);
        }
      } else {
        showToast("Error: " + (res.error || "Failed"), true);
      }
    });
  });
}