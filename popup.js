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

document.getElementById("copyBtn").addEventListener("click", async () => {
  const statusEl = document.getElementById("status");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.url) {
      statusEl.textContent = "No active URL found.";
      return;
    }

    const cleaned = cleanUrl(tab.url);
    await navigator.clipboard.writeText(cleaned);

    statusEl.textContent = `Copied: ${cleaned}`;
    statusEl.className = "ok";
  } catch (err) {
    statusEl.textContent = "Could not copy URL on this page.";
    statusEl.className = "";
  }
});
