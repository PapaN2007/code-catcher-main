import React, { useState, useEffect } from "react";
import { Mail, Loader, RefreshCw } from "lucide-react";
import { findTOTPCodesFromGmailInbox } from "../services/email-parser";
import EmailCodeCard from "./EmailCodeCard";

const EmailView = () => {
  const [email, setEmail] = useState("");
  const [loadingCodes, setLoadingCodes] = useState(false);
  const [message, setMessage] = useState("");
  const [emailCodes, setEmailCodes] = useState([]);

  useEffect(() => {
    chrome.storage.local.get(["email"], (result) => {
      if (result.email) {
        setEmail(result.email);
      }
    });
  }, []);

  const handleLogin = () => {
    chrome.runtime.sendMessage({ action: "login" }, (response) => {
      if (response?.email) {
        setEmail(response.email);
      } else {
        setMessage("Error: " + response?.error);
      }
    });
  };

  const getInboxCodes = async () => {
    setLoadingCodes(true);
    setMessage("");
    const result = await findTOTPCodesFromGmailInbox();

    console.log(result);

    if (result.error) {
      chrome.storage.local.remove(["email"]);
      setEmail("");
      setLoadingCodes(false);
      setMessage(result.error);
      return;
    }

    if (result.message) {
      setMessage(result.message);
    }

    if (result.data && result.data.length > 0) {
      setEmailCodes(result.data);
      setMessage("");
    } else if (!result.message) {
      setMessage("No verification codes found in recent emails");
    }

    setLoadingCodes(false);
  };

  return (
    <div className="space-y-4">
      {!email ? (
        <div className="p-4 text-center mt-10">
          <Mail 
            size={48} 
            className="mx-auto mb-4" 
            style={{ color: 'var(--icon-muted)' }} 
          />
          <h3 
            className="text-lg font-semibold mb-4" 
            style={{ color: 'var(--text-secondary)' }}
          >
            Email Code Manager
          </h3>
          <button
            onClick={handleLogin}
            className="p-2.5 w-full cursor-pointer border rounded-md transition"
            style={{
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-primary)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-card)'}
          >
            Sign in with Google
          </button>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1 min-w-0">
              <p 
                className="text-xs" 
                style={{ color: 'var(--text-tertiary)' }}
              >
                Logged in as
              </p>
              <p 
                className="text-sm font-semibold truncate" 
                style={{ color: 'var(--text-primary)' }}
              >
                {email}
              </p>
            </div>
            <button
              onClick={getInboxCodes}
              disabled={loadingCodes}
              className="flex items-center gap-2 px-3 py-2 rounded-lg font-semibold transition"
              style={{
                backgroundColor: loadingCodes ? 'var(--button-secondary)' : 'var(--button-primary)',
                color: '#ffffff',
                cursor: loadingCodes ? 'not-allowed' : 'pointer',
                opacity: loadingCodes ? 0.6 : 1
              }}
              onMouseEnter={(e) => {
                if (!loadingCodes) {
                  e.currentTarget.style.backgroundColor = 'var(--button-primary-hover)';
                }
              }}
              onMouseLeave={(e) => {
                if (!loadingCodes) {
                  e.currentTarget.style.backgroundColor = 'var(--button-primary)';
                }
              }}
              title="Refresh codes"
            >
              {loadingCodes ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  <span className="hidden sm:inline">Loading...</span>
                </>
              ) : (
                <RefreshCw size={16} />
              )}
            </button>
          </div>

          {message && (
            <div 
              className="p-3 mb-4 text-sm rounded-lg border"
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-secondary)'
              }}
            >
              {message}
            </div>
          )}

          {emailCodes.length > 0 ? (
            <div className="space-y-3">
              {emailCodes.map((codeData) => (
                <EmailCodeCard
                  key={codeData.id}
                  code={codeData.code}
                  subject={codeData.subject}
                  sender={codeData.sender}
                  timestamp={codeData.timestamp}
                />
              ))}
            </div>
          ) : !loadingCodes && !message && (
            <div className="text-center p-8">
              <Mail 
                size={48} 
                className="mx-auto mb-3" 
                style={{ color: 'var(--icon-muted)' }} 
              />
              <p 
                className="text-sm" 
                style={{ color: 'var(--text-tertiary)' }}
              >
                No verification codes found
              </p>
              <p 
                className="text-xs mt-1" 
                style={{ color: 'var(--text-muted)' }}
              >
                Click refresh to check for new codes
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EmailView;