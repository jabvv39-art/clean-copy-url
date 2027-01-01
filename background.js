const TRACKING_PARAMS = [
  "fbclid",
  "gclid",
  "gclsrc",
  "dclid",
  "igshid",
  "igsh",
  "msclkid",
  "yclid",
  "mc_cid",
  "mc_eid",
  "ref",
  "ref_src",
  "ref_url",
  "si"
];

function cleanUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return rawUrl;
    }

    const keysToDelete = [];
    for (const key of url.searchParams.keys()) {
      const lowerKey = key.toLowerCase();
      if (lowerKey.startsWith("utm_") || TRACKING_PARAMS.includes(lowerKey)) {
        keysToDelete.push(key);
      }
    }

    for (const key of keysToDelete) {
      url.searchParams.delete(key);
    }

    return url.toString();
  } catch (err) {
    return rawUrl;
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "copy-clean-url",
    title: "Copy clean URL",
    contexts: ["link", "page"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "copy-clean-url" || !tab || !tab.id) {
    return;
  }

  const targetUrl = info.linkUrl || info.pageUrl || tab.url;
  if (!targetUrl) {
    return;
  }

  const cleaned = cleanUrl(targetUrl);

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (text) => {
        try {
          await navigator.clipboard.writeText(text);
        } catch (e) {
          const input = document.createElement("textarea");
          input.value = text;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        }
      },
      args: [cleaned]
    });

    chrome.action.setBadgeText({ text: "OK", tabId: tab.id });
    chrome.action.setBadgeBackgroundColor({ color: "#16a34a", tabId: tab.id });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: "", tabId: tab.id });
    }, 1500);
  } catch (err) {
    console.error("Failed to copy clean URL:", err);
  }
});
