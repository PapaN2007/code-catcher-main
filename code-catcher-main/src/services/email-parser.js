async function getRecentEmails(token, max = 5) {
  const res = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${max}&q=newer_than:1d`,
    {
      headers: {
        Authorization: "Bearer " + token,
      },
    },
  );

  return res.json();
}

async function fetchMessageData(token, id) {
  const res = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
    {
      headers: {
        Authorization: "Bearer " + token,
      },
    },
  );

  return res.json();
}

function getEmailData(email) {
  const headers = email.payload.headers;

  const get = (key) =>
    headers.find((h) => h.name.toLowerCase() === key.toLowerCase())?.value;

  return {
    subject: get("Subject") || "",
    sender: get("From") || "",
    timestamp: email.internalDate
      ? new Date(parseInt(email.internalDate))
      : null,
  };
}

function findTOTPCode(html) {
  if (!html) return null;

  const lowered = html.toLowerCase();

  const keywords = [
    "verification code",
    "your verification code",
    "security code",
    "two-factor",
    "2-step",
    "2fa",
    "otp",
    "passcode",
  ];

  let index = -1;
  for (const keyword of keywords) {
    const position = lowered.indexOf(keyword);

    if (position !== -1) {
      index = position;
      break;
    }
  }

  if (index === -1) {
    return findTOTPCodeStrict(html);
  }

  // Get html only 400 characters after the keyword
  const slice = html.substring(index, index + 400);

  const cleaned = slice
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ");

  const match = cleaned.match(/\b\d{6,8}\b/);

  return match ? match[0] : null;
}

function findTOTPCodeStrict(html) {
  // removes hex colors which can be interpreted as TOTP codes
  const sanitized = html.replace(/#[0-9a-fA-F]{3,6}/g, "");

  const match = sanitized.match(/\b\d{6,8}\b/);

  return match ? match[0] : null;
}

export function findTOTPCodesFromGmailInbox() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: "gmail-token" }, async (response) => {
      if (!response?.token) {
        return resolve({
          data: [],
          error: "Could not retrieve Gmail token. Try logging in again.",
        });
      }

      const token = response.token;

      const list = await getRecentEmails(token, 5);

      if (!list.messages) {
        return resolve({
          data: [],
          message: "No emails found",
        });
      }

      const codes = [];

      for (const msg of list.messages) {
        const fullEmail = await fetchMessageData(token, msg.id);

        const emailData = getEmailData(fullEmail);

        if (!/code|verify|security|login/i.test(emailData.subject)) {
          continue;
        }

        const bodyPart =
          fullEmail.payload.parts?.[0]?.body?.data ||
          fullEmail.payload.body?.data ||
          null;

        if (!bodyPart) {
          continue;
        }

        const decoded = atob(bodyPart.replace(/-/g, "+").replace(/_/g, "/"));

        const totp = findTOTPCode(decoded);

        if (totp) {
          codes.push({
            id: msg.id,
            code: totp,
            subject: emailData.subject,
            sender: emailData.sender,
            timestamp: emailData.timestamp,
          });
        }
      }

      resolve({
        data: codes,
      });
    });
  });
}
