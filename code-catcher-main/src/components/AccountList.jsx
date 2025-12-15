import React from 'react';
import TOTPCard from './TOTPCard';

const AccountList = ({ accounts, onEdit, onDelete }) => {
  if (accounts.length === 0) return null;

  return (
    <div className="mt-5 space-y-3"> 
      {accounts.map(account => (
        <TOTPCard 
          key={account.id} 
          id={account.id}
          accountName={account.accountName} 
          username={account.username} 
          secret={account.secretKey || account.secret}
          onEdit={onEdit ? () => onEdit(account) : undefined}
          onDelete={onDelete ? () => onDelete(account.id) : undefined}
        />
      ))}
    </div>
  );
};

export default AccountList;