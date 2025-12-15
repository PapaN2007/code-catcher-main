import { useEffect, useState } from "react";
import {
  addAccount,
  loadAccounts,
  updateAccount,
  removeAccount,
} from "../services/accounts_service";
import { generateTOTP, getRemainingTime } from "../services/totp_service";

export function useAccounts() {
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    async function fetchAccounts() {
      const result = await loadAccounts();
      console.log("Loaded accounts:", result);
      setAccounts(result);
    }

    fetchAccounts();
  }, []);

  async function newAccount(account) {
    console.log("Adding new account:", account);
    await addAccount(account);
    const updated = await loadAccounts();
    console.log("Accounts after add:", updated);
    setAccounts([...updated]);
  }

  async function editAccount(updatedAccount) {
    console.log("Editing account:", updatedAccount);
    await updateAccount(updatedAccount);
    const updated = await loadAccounts();
    console.log("Accounts after edit:", updated);
    setAccounts([...updated]);
  }

  async function deleteAccount(accountId) {
    console.log("Deleting account ID:", accountId);
    console.log("Current accounts before delete:", accounts);
    
    await removeAccount(accountId);
    
    const updated = await loadAccounts();
    console.log("Accounts after delete from storage:", updated);
    
    setAccounts([...updated]);
    
    setTimeout(async () => {
      const doubleCheck = await loadAccounts();
      console.log("Double check accounts:", doubleCheck);
      setAccounts([...doubleCheck]);
    }, 100);
  }

  function getTOTPCode(secret) {
    try {
      return generateTOTP(secret);
    } catch (error) {
      console.error("Failed to generate TOTP code:", error);
      return "";
    }
  }

  function remainingTime() {
    return getRemainingTime();
  }

  return {
    accounts,
    newAccount,
    editAccount,
    deleteAccount,
    getTOTPCode,
    remainingTime,
  };
}