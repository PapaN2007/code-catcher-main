import React, { useState, useEffect } from "react";
import { useAccounts } from "../hooks/useAccounts";
import { Copy, Trash2, Edit, Eye, EyeOff } from "lucide-react";

const TOTPCard = ({ id, accountName, username, secret, onEdit, onDelete }) => {
  const { getTOTPCode, remainingTime, deleteAccount } = useAccounts();
  const [code, setCode] = useState(getTOTPCode(secret));
  const [time, setTime] = useState(remainingTime());
  const [isCopied, setIsCopied] = useState(false);
  const [revealCode, setRevealCode] = useState(false);

  useEffect(() => {
    const updateCodeAndTime = () => {
      setCode(getTOTPCode(secret));
      setTime(remainingTime());
    };

    updateCodeAndTime();
    const timer = setInterval(updateCodeAndTime, 1000);

    return () => clearInterval(timer);
  }, [secret, getTOTPCode, remainingTime]);

  const handleDelete = () => {
    if (
      window.confirm(
        `Are you sure you want to delete the account: ${accountName}?`,
      )
    ) {
      if (onDelete) {
        onDelete(id);
      } else {
        deleteAccount(id);
      }
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code.replace(/\s/g, ""));
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const formattedCode = `${code.slice(0, 3)} ${code.slice(3, 6)}`;
  const progressPercent = (time / 30) * 100;
  const isDangerTime = time <= 10;

  return (
    <div 
      className="shadow-md rounded-xl p-4 text-center hover:shadow-lg transition-shadow duration-300 relative overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-primary)'
      }}
    >
      {/* Timer Progress Bar */}
      <div
        className="absolute bottom-0 left-0 h-1 transition-all duration-1000"
        style={{ 
          width: `${progressPercent}%`,
          backgroundColor: isDangerTime ? 'var(--progress-bar-danger)' : 'var(--progress-bar)'
        }}
      />

      <div className="flex justify-between items-start mb-2">
        <div>
          <h2 
            className="text-lg font-semibold text-left"
            style={{ color: 'var(--text-primary)' }}
          >
            {accountName}
          </h2>
          <p 
            className="text-xs text-left"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {username}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-1">
          {onEdit && (
            <button
              onClick={onEdit}
              className="p-1 transition-colors duration-200"
              style={{ color: 'var(--icon-muted)' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#3b82f6'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--icon-muted)'}
              title="Edit account"
            >
              <Edit size={16} />
            </button>
          )}
          <button
            onClick={handleDelete}
            className="p-1 transition-colors duration-200"
            style={{ color: 'var(--icon-muted)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--icon-muted)'}
            title="Delete account"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center mt-3">
        {/* TOTP Code Display */}
        <div 
          className="text-3xl font-mono font-extrabold tracking-wider"
          style={{ color: 'var(--text-primary)' }}
        >
          {revealCode ? formattedCode : "*** ***"}
        </div>

        <div className="flex items-center gap-3">
          {/* Timer */}
          <div
            className="text-md font-bold"
            style={{ color: isDangerTime ? '#ef4444' : 'var(--text-secondary)' }}
          >
            {time}s
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors duration-200"
            style={{
              backgroundColor: isCopied ? '#22c55e' : 'var(--button-primary)',
              color: '#ffffff'
            }}
            onMouseEnter={(e) => !isCopied && (e.currentTarget.style.backgroundColor = 'var(--button-primary-hover)')}
            onMouseLeave={(e) => !isCopied && (e.currentTarget.style.backgroundColor = 'var(--button-primary)')}
          >
            {isCopied ? "Copied!" : <Copy size={16} />}
          </button>

          <button
            onClick={() => setRevealCode(!revealCode)}
            className="cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors duration-200"
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-primary)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = '0.7'}
            onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
          >
            {revealCode ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TOTPCard;