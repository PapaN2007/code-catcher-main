import React, { useState } from 'react';
import { Copy, Mail } from 'lucide-react';

const EmailCodeCard = ({ code, subject, sender, timestamp }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown time';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  const extractSenderName = (sender) => {
    const match = sender.match(/^(.+?)\s*</);
    return match ? match[1].trim() : sender.split('@')[0];
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-xl p-4 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Mail size={16} className="text-blue-600 dark:text-blue-400 flex-shrink-0" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
              {extractSenderName(sender)}
            </h3>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
            {subject}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex flex-col">
          <span className="text-2xl font-mono font-extrabold text-gray-900 dark:text-gray-100 tracking-wider">
            {code}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatTimestamp(timestamp)}
          </span>
        </div>

        <button
          onClick={handleCopy}
          className={`cursor-pointer px-3 py-1.5 rounded-lg font-semibold transition-colors duration-200 ${
            isCopied 
              ? 'bg-green-500 text-white' 
              : 'bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600'
          }`}
        >
          {isCopied ? 'Copied!' : <Copy size={16} />}
        </button>
      </div>
    </div>
  );
};

export default EmailCodeCard;