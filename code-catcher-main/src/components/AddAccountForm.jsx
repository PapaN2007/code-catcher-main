import React, { useEffect, useState } from "react";
import { Field } from "./Field.jsx";
import {
  clearFormStorage,
  getUserAccountFormData,
} from "./../services/scan_qr_service";

const INITIAL_STATE = {
  accountName: "",
  username: "",
  secretKey: "",
};

const normalizeInitialData = (data) => {
  if (!data) return INITIAL_STATE;
  return {
    ...data,
    secretKey: data.secretKey || data.secret || "",
  };
};

const AddAccountForm = ({ onSubmit, onCancel, initialData }) => {
  const [formData, setFormData] = useState(normalizeInitialData(initialData));
  const [errors, setErrors] = useState({});

  const isEditing = !!initialData;
  
  useEffect(() => {
    const normalized = normalizeInitialData(initialData);
    setFormData(normalized);
  }, [initialData]);
  
  useEffect(() => {
    if (isEditing) {
      return;
    }

    async function fetchPreviousData() {
      const data = await getUserAccountFormData();

      if (data) {
        const prevFormData = Object.assign({}, data);
        if (prevFormData.secretKey === "error") {
          setErrors((prevErrors) => ({
            ...prevErrors,
            secretKey: "QR code not found in selected image",
          }));
          prevFormData.secretKey = "";
        }
        setFormData(prevFormData);
      }
    }

    fetchPreviousData();

    const handleChange = (changes, label) => {
      if (label === "local" && changes["account-form"]) {
        fetchPreviousData();
      }
    };

    chrome.storage.onChanged.addListener(handleChange);

    return () => {
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, [isEditing]);

  const validate = () => {
    let newErrors = {};
    if (!formData.accountName.trim())
      newErrors.accountName = "Account Name is required.";

    if (!isEditing) {
      if (!formData.secretKey.trim()) {
        newErrors.secretKey = "Secret Key is required.";
      } else if (formData.secretKey.length < 16) {
        newErrors.secretKey =
          "Key seems too short. Must be at least 16 characters.";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    clearFormStorage();

    if (validate()) {
      onSubmit(formData);
      if (!isEditing) {
        setFormData(INITIAL_STATE);
      }
      setErrors({});
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 
        className="text-xl font-medium mb-4"
        style={{ color: 'var(--text-primary)' }}
      >
        {isEditing ? "Edit Account" : "Add New TOTP Account"}
      </h2>

      <Field
        name="accountName"
        label="Account Name"
        example="GitHub"
        formData={formData}
        setFormData={setFormData}
        errors={errors}
      />
      <Field
        name="username"
        label="Username/Email (Optional)"
        example="john@example.com"
        formData={formData}
        setFormData={setFormData}
        errors={errors}
      />
      <Field
        name="secretKey"
        label="Secret Key"
        example="JBSWY3DPEHPK3PXP"
        type="text"
        formData={formData}
        setFormData={setFormData}
        errors={errors}
        readOnly={isEditing}
      />

      <div className="flex justify-end mt-5">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 mr-3 text-white rounded-md transition duration-150"
          style={{ backgroundColor: 'var(--button-secondary)' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--button-secondary-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--button-secondary)'}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-white rounded-md font-semibold transition duration-150"
          style={{ backgroundColor: 'var(--button-success)' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--button-success-hover)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'var(--button-success)'}
        >
          {isEditing ? "Save Changes" : "Add Account"}
        </button>
      </div>
    </form>
  );
};

export default AddAccountForm;