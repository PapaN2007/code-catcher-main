import React, { useState, useEffect } from 'react';
import { useAccounts } from '../hooks/useAccounts';
import AddAccountButton from './AddAccountButton';
import AddAccountForm from './AddAccountForm';
import EmptyState from './EmptyState';
import AccountList from './AccountList';

const TOTPView = ({ shouldOpenForm, onFormOpened }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  
  const { accounts, newAccount, editAccount, deleteAccount } = useAccounts();

  useEffect(() => {
    if (shouldOpenForm && !isFormOpen) {
      setIsFormOpen(true);
      if (onFormOpened) {
        onFormOpened();
      }
    }
  }, [shouldOpenForm, isFormOpen, onFormOpened]);

  const handleFormSubmit = (accountData) => {
    if (editingAccount) {
      editAccount({ ...editingAccount, ...accountData });
    } else {
      const accountToAdd = {
        id: Date.now().toString(),
        accountName: accountData.accountName,
        username: accountData.username || '',
        secretKey: accountData.secretKey
      };
      newAccount(accountToAdd);
    }
    setEditingAccount(null);
    setIsFormOpen(false);
  };
  
  const handleEditOpen = (account) => {
    setEditingAccount(account);
    setIsFormOpen(true);
  };
  
  const handleDelete = (accountId) => {
    console.log("handleDelete called in TOTPView with ID:", accountId);
    deleteAccount(accountId);
  };
  
  const handleCancel = () => {
    setEditingAccount(null);
    setIsFormOpen(false);
  };

  return (
    <div>
      <AddAccountButton onOpen={() => setIsFormOpen(true)} />

      {isFormOpen && (
        <div 
          className="fixed inset-0 flex justify-center items-center z-50"
          style={{ backgroundColor: 'var(--bg-modal-overlay)' }}
          onClick={handleCancel}
        >
          <div 
            className="p-6 rounded-xl w-[90%] max-w-sm shadow-2xl"
            style={{ backgroundColor: 'var(--bg-card)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <AddAccountForm 
              initialData={editingAccount}
              onSubmit={handleFormSubmit}
              onCancel={handleCancel}
            />
          </div>
        </div>
      )}

      {accounts.length === 0 ? (
        <EmptyState />
      ) : (
        <AccountList 
          accounts={accounts} 
          onEdit={handleEditOpen}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
};

export default TOTPView;