const STORAGE_KEY = "accounts";

export async function saveAccount(accounts) {
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [STORAGE_KEY]: accounts }, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

export async function loadAccounts() {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve(result[STORAGE_KEY] || []);
      }
    });
  });
}

export async function addAccount(account) {
  try {
    const accounts = await loadAccounts();
    accounts.push(account);
    await saveAccount(accounts);
  } catch (error) {
    console.error("Failed to add account:", error);
  }
}

export async function updateAccount(updatedAccount) {
  try {
    let accounts = await loadAccounts();
    accounts = accounts.map(account => 
      account.id === updatedAccount.id ? updatedAccount : account
    );
    await saveAccount(accounts);
  } catch (error) {
    console.error("Failed to update account:", error);
  }
}

export async function removeAccount(accountId) {
  try {
    let accounts = await loadAccounts();
    accounts = accounts.filter((account) => account.id !== accountId);
    await saveAccount(accounts);
  } catch (error) {
    console.error("Failed to remove account:", error);
  }
}