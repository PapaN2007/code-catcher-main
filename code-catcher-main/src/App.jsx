import React, { useState, useEffect, useRef } from "react";
import { ThemeProvider } from "./Context/ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import Tabs from "./components/Tabs";
import TOTPView from "./components/TOTPView";
import EmailView from "./components/EmailView";
import { findTOTPCodesFromGmailInbox } from "./services/email-parser";
import { getUserAccountFormData } from "./services/scan_qr_service";

const AppContent = () => {
  const [activeTab, setActiveTab] = useState("TOTP");
  const [shouldOpenTOTPForm, setShouldOpenTOTPForm] = useState(false);
  const pollingRef = useRef(null);

  useEffect(() => {
    getInboxCodes();

    if (!pollingRef.current) {
      pollingRef.current = setInterval(getInboxCodes, 10000);
    }

    return () => {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    };
  }, []);

  useEffect(() => {
    async function checkRecentQRData() {
      const data = await getUserAccountFormData();
      if (data && data._scannedAt) {
        const timeSinceScan = Date.now() - data._scannedAt;
        const TEN_SECONDS = 10000;

        if (timeSinceScan < TEN_SECONDS) {
          setShouldOpenTOTPForm(true);
        }
      }
    }

    checkRecentQRData();
  }, []);

  const handleTOTPFormOpened = () => {
    setShouldOpenTOTPForm(false);
  };

  const renderView = () => {
    switch (activeTab) {
      case "TOTP":
        return (
          <TOTPView
            shouldOpenForm={shouldOpenTOTPForm}
            onFormOpened={handleTOTPFormOpened}
          />
        );
      case "Email":
        return <EmailView />;
      default:
        return (
          <TOTPView
            shouldOpenForm={shouldOpenTOTPForm}
            onFormOpened={handleTOTPFormOpened}
          />
        );
    }
  };

  const getInboxCodes = async () => {
    const result = await findTOTPCodesFromGmailInbox();

    console.log(result);

    if (result.error) {
      chrome.storage.local.remove(["email"]);
      return;
    }

    if (result.message) {
      console.log(result.message);
    }

    if (result.data) {
      console.log(result.data);
    }
  };

  return (
    <div 
      className="w-[380px] h-[600px] p-4 font-sans mx-auto rounded-lg shadow-xl overflow-y-auto"
      style={{
        backgroundColor: 'var(--bg-primary)',
        borderColor: 'var(--border-primary)',
        border: '1px solid'
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h1 
          className="text-xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          Account Manager
        </h1>
        <ThemeToggle />
      </div>

      <Tabs activeTab={activeTab} onTabChange={setActiveTab} />

      {renderView()}
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
};

export default App;