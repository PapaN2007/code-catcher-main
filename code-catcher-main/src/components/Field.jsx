import React from "react";
import { displayOverlay } from "../services/scan_qr_service";
import { QrCode } from "lucide-react";

export const Field = ({
  name,
  label,
  example,
  type = "text",
  formData,
  setFormData,
  errors,
  readOnly = false,
}) => {
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQRScan = () => {
    displayOverlay(formData);
  };

  return (
    <div className="w-full">
      <label 
        htmlFor={name} 
        className="block mb-1 font-semibold"
        style={{ color: 'var(--text-secondary)' }}
      >
        {label}
      </label>

      <div className="flex gap-2">
        <input
          id={name}
          name={name}
          type={type}
          value={formData[name]}
          onChange={handleChange}
          placeholder={`e.g., ${example}`}
          readOnly={readOnly}
          className="w-full p-2 border rounded-md box-border focus:ring-blue-500 focus:border-blue-500"
          style={{
            backgroundColor: readOnly ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            borderColor: errors[name] ? '#ef4444' : 'var(--border-primary)',
            cursor: readOnly ? 'not-allowed' : 'text'
          }}
        />
        <button
          type="button"
          onClick={handleQRScan}
          hidden={name !== "secretKey" || readOnly}
          className="opacity-80 p-2 rounded-md w-fit cursor-pointer flex gap-2 border hover:opacity-90 h-full"
          style={{
            borderColor: 'var(--border-primary)',
            color: 'var(--icon-color)'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <QrCode />
        </button>
      </div>

      {errors[name] && (
        <p className="text-xs mt-1" style={{ color: '#ef4444' }}>
          {errors[name]}
        </p>
      )}
    </div>
  );
};