import jsQR from "jsqr";
import QRCaptureOverlay from "../components/QRCaptureOverlay";

const STORAGE_KEY = "account-form";

export async function getUserAccountFormData() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result[STORAGE_KEY] || null);
      }
    });
  });
}

export function clearFormStorage() {
  chrome.storage.local.remove([STORAGE_KEY]);
}

export async function displayOverlay(formData) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: QRCaptureOverlay,
  });

  chrome.storage.local.set({ [STORAGE_KEY]: formData }, () => {
    if (chrome.runtime.lastError) {
      console.error("Error while setting local storage key");
    }
  });

  window.close();
}

async function parseTOTPURI(uri) {
  const url = new URL(uri);
  const rawPath = decodeURIComponent(url.pathname.replace(/^\//, ""));
  const emailPath = rawPath.includes(":")
    ? rawPath.split(":").slice(-1)[0]
    : rawPath;

  const params = Object.fromEntries(url.searchParams.entries());
  const secret = params.secret || null;

  const emailRegex = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const email = emailRegex.test(emailPath)
    ? emailPath
    : (emailPath.match(emailRegex) | [null])[0];

  const previousFormData = (await getUserAccountFormData()) || {
    accountName: "",
    username: "",
    secretKey: "",
  };

  previousFormData["username"] = email || previousFormData["username"];
  previousFormData["secretKey"] = secret || previousFormData["secretKey"];
  previousFormData["_scannedAt"] = Date.now(); 

  chrome.storage.local.set({ [STORAGE_KEY]: previousFormData }, () => {
    if (chrome.runtime.lastError) {
      console.error("Error while setting local storage key");
    }
  });
}

chrome.runtime.onMessage.addListener((msg, _) => {
  if (msg.action === "decode-qr") {
    const img = new Image();
    img.src = msg.dataUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (msg.crop) {
        const { x, y, width, height } = msg.crop;

        canvas.width = width;
        canvas.height = height;

        context.drawImage(img, x, y, width, height, 0, 0, width, height);
      } else {
        canvas.width = img.width;
        canvas.height = img.height;
        context.drawImage(img, 0, 0);
      }

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, canvas.width, canvas.height);

      if (code) {
        parseTOTPURI(code.data);
      } else {
        const previousFormData = chrome.storage.local.get([STORAGE_KEY]);
        if (previousFormData) {
          previousFormData.secretKey = "error";
          chrome.storage.local.set({ [STORAGE_KEY]: previousFormData });
        }
      }
    };
  }
});
