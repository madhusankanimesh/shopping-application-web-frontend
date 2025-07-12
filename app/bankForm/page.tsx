"use client";

import { useState } from "react";
import axios from "@/lib/axiosClient"; // ✅ your custom axios

export default function BankFormPage() {
  const [formData, setFormData] = useState({
    bankName: "People's Bank",
    bankCode: "7010",
    branchName: "Colombo Main Branch",
    accountHolderName: "Nimal mama",
    accountNumber: "1234567890",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await axios.post("/seller/bank-details", formData);
      console.log("✅ Success:", response.data);
      setMessage("✅ Bank details submitted successfully!");
    } catch (error: any) {
      console.error("❌ Error submitting:", error);
      setMessage("❌ Failed to submit. Check console for error.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md space-y-4">
        <h2 className="text-xl font-bold text-center">Test Bank Detail Form</h2>

        {["accountHolderName", "bankName", "bankCode", "branchName", "accountNumber"].map((field) => (
          <input
            key={field}
            name={field}
            value={formData[field as keyof typeof formData]}
            onChange={handleChange}
            placeholder={field}
            required
            className="w-full px-3 py-2 border rounded"
          />
        ))}

        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700">
          Submit
        </button>

        {message && <p className="text-center mt-2 text-sm">{message}</p>}
      </form>
    </div>
  );
}
