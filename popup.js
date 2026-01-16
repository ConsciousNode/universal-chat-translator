document.addEventListener('DOMContentLoaded', () => {
    const fields = ['sourceLang', 'targetLang', 'limitPreset', 'autoSend'];
    chrome.storage.sync.get(fields, (data) => {
        if (data.sourceLang) document.getElementById('sourceLang').value = data.sourceLang;
        if (data.targetLang) document.getElementById('targetLang').value = data.targetLang;
        if (data.limitPreset) document.getElementById('limitPreset').value = data.limitPreset;
        if (data.autoSend) document.getElementById('autoSend').checked = data.autoSend;
    });

    document.getElementById('saveBtn').addEventListener('click', () => {
        chrome.storage.sync.set({
            sourceLang: document.getElementById('sourceLang').value,
            targetLang: document.getElementById('targetLang').value,
            charLimit: parseInt(document.getElementById('limitPreset').value),
            limitPreset: document.getElementById('limitPreset').value,
            autoSend: document.getElementById('autoSend').checked
        }, () => {
            document.getElementById('status').textContent = 'Saved!';
            setTimeout(() => { document.getElementById('status').textContent = ''; }, 2000);
        });
    });
});