chrome.commands.onCommand.addListener((command) => {
  if (command === "translate_input") {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      if (tabs[0]) chrome.tabs.sendMessage(tabs[0].id, {action: "trigger_translation"});
    });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "translate_text") {
    const { text, sourceLang, targetLang } = request;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (data && data[0]) {
          const translatedText = data[0].map(s => s[0]).join("");
          sendResponse({ success: true, translatedText });
        }
      })
      .catch(err => sendResponse({ success: false, error: err.message }));
    return true; 
  }
});