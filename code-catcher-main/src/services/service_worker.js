chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
  if (!tab?.id) return;
  const STORAGE_KEY = "decoded-qr";

  chrome.storage.local.remove([STORAGE_KEY]);
});

chrome.runtime.onMessage.addListener((msg, _) => {
  if (msg.action === "capture-tab") {
    chrome.tabs.captureVisibleTab(null, { format: "png" }, (dataUrl) => {
      chrome.tabs.create({ url: "index.html" }, (tab) => {
        setTimeout(() => {
          chrome.tabs.sendMessage(tab.id, {
            action: "decode-qr",
            dataUrl,
            crop: msg.crop,
          });
        }, 300);
      });
    });
  }
});

// Listen for login requests from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "login") {
    chrome.identity.getAuthToken({ interactive: true }, (token) => {
      if (chrome.runtime.lastError) {
        sendResponse({ error: chrome.runtime.lastError.message });
        return;
      }

      // Fetch user email from Google
      fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          chrome.storage.local.set({ email: data.email });
          sendResponse({ email: data.email });
          console.log("data:", data);
        })
        .catch((err) => {
          sendResponse({ error: err.toString() });
        });
    });

    return true; // Keep message channel open
  }

  if (request.action === "gmail-token") {
    chrome.identity.getAuthToken({ interactive: false }, (token) => {
      if (chrome.runtime.lastError || !token) {
        return sendResponse({ error: "no_token" });
      }

      sendResponse({ token });
    });

    return true;
  }
});
