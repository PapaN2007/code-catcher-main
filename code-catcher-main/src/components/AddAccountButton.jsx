import React from 'react';
import { Plus } from 'lucide-react'; 

const AddAccountButton = ({ onOpen }) => {
  return (
    <button 
      onClick={onOpen} 
      className="p-2 px-4 border-none rounded-md cursor-pointer mb-5 flex items-center justify-center transition duration-150 shadow-md"
      style={{
        backgroundColor: 'var(--button-primary)',
        color: '#ffffff'
      }}
      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--button-primary-hover)'}
      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--button-primary)'}
    >
      <Plus size={18} className="mr-2" /> 
      Add New Account
    </button>
  );
};

export default AddAccountButton;