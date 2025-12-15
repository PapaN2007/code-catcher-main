import React from 'react';
import { Shield } from 'lucide-react';

const EmptyState = () => {
  return (
    <div className="p-4 text-center mt-10">
      <Shield size={48} className="mx-auto mb-4" style={{ color: 'var(--icon-muted)' }} />
      <h3 className="text-lg font-semibold" style={{ color: 'var(--text-secondary)' }}>
        No TOTP Accounts Yet
      </h3>
      <p className="text-sm mt-2" style={{ color: 'var(--text-tertiary)' }}>
        Click "Add New Account" to get started with two-factor authentication.
      </p>
    </div>
  );
};

export default EmptyState;