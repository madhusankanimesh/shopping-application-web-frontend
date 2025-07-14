"use client";

import React, { useState, useEffect } from "react";
import axios from "@/lib/axiosClient";
import {
  CreditCard,
  Edit3,
  DollarSign,
  TrendingUp,
  Wallet,
  ArrowRight,
  Shield,
  Clock,
  Building,
  User,
  Hash,
  MapPin,
  Check,
  X,
} from "lucide-react";

interface BankDetails {
  bankName: string;
  bankCode: string;
  branchName: string;
  accountNumber: string;
  accountHolderName: string;
}

interface WithdrawalData {
  availableBalance: number;
  totalRevenue: number;
  platformFee: number;
  processingFee: number;
  minimumWithdrawal: number;
}

const WithdrawalForm: React.FC = () => {
  const [bankDetails, setBankDetails] = useState<BankDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawalAmount, setWithdrawalAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedBank, setEditedBank] = useState<BankDetails>({
    bankName: "",
    bankCode: "",
    branchName: "",
    accountNumber: "",
    accountHolderName: "",
  });

  const withdrawalData: WithdrawalData = {
    availableBalance: 2450.75,
    totalRevenue: 3200.0,
    platformFee: 0.035,
    processingFee: 2.5,
    minimumWithdrawal: 25.0,
  };

  const amount = parseFloat(withdrawalAmount) || 0;
  const feeAmount = amount * withdrawalData.platformFee;
  const totalFees = feeAmount + withdrawalData.processingFee;
  const netAmount = amount - totalFees;
  const remainingBalance = withdrawalData.availableBalance - amount;
  const isValidAmount =
    amount >= withdrawalData.minimumWithdrawal &&
    amount <= withdrawalData.availableBalance;

  const handleWithdrawal = async () => {
    if (!isValidAmount) return;
    setIsProcessing(true);
    await new Promise((res) => setTimeout(res, 2000));
    setIsProcessing(false);
    alert("Withdrawal request submitted successfully!");
  };

  const fetchBankDetails = async () => {
    try {
      const res = await axios.get("/seller/bank-details");
      setBankDetails(res.data);
      setEditedBank(res.data);
    } catch (err) {
      setBankDetails(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBankDetails();
  }, []);

  const handleBankInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedBank({ ...editedBank, [e.target.name]: e.target.value });
  };

  const handleAddOrUpdateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (bankDetails) {
        // Update existing bank details
        await axios.put("/seller/bank-details", editedBank);
        alert("✅ Bank details updated successfully!");
      } else {
        // Add new bank details
        await axios.post("/seller/bank-details", editedBank);
        alert("✅ Bank details added successfully!");
      }
      fetchBankDetails();
      setIsEditing(false);
    } catch (error: any) {
      console.error("❌ Failed to save bank details:", error);
      alert("❌ Failed to save bank details.");
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditedBank(bankDetails || {
      bankName: "",
      bankCode: "",
      branchName: "",
      accountNumber: "",
      accountHolderName: "",
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedBank(bankDetails || {
      bankName: "",
      bankCode: "",
      branchName: "",
      accountNumber: "",
      accountHolderName: "",
    });
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-4 sm:py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
            <Wallet className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Withdrawal Request</h1>
          <p className="text-sm sm:text-base text-gray-600">Transfer your earnings to your bank account</p>
        </div>

        {/* Balance Overview Card */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Available Balance</p>
              <p className="text-2xl sm:text-3xl font-bold">{formatAmount(withdrawalData.availableBalance)}</p>
            </div>
            <div className="text-right">
              <p className="text-green-100 text-sm font-medium">Total Revenue</p>
              <p className="text-lg sm:text-xl font-semibold">{formatAmount(withdrawalData.totalRevenue)}</p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
          {/* Bank Details Section */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 sm:p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Bank Details</h2>
              </div>
              {bankDetails && !isEditing && (
                <button
                  onClick={handleEditClick}
                  className="flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <Edit3 className="w-4 h-4" />
                  <span className="hidden sm:inline">Edit</span>
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading bank details...</span>
              </div>
            ) : bankDetails && !isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Building className="w-4 h-4 text-gray-500" />
                      <p className="text-sm text-gray-600 font-medium">Bank Name</p>
                    </div>
                    <p className="font-semibold text-gray-900">{bankDetails.bankName}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Hash className="w-4 h-4 text-gray-500" />
                      <p className="text-sm text-gray-600 font-medium">Account Number</p>
                    </div>
                    <p className="font-semibold text-gray-900">
                      ****{bankDetails.accountNumber.slice(-4)}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-gray-500" />
                      <p className="text-sm text-gray-600 font-medium">Account Holder</p>
                    </div>
                    <p className="font-semibold text-gray-900">{bankDetails.accountHolderName}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-gray-500" />
                      <p className="text-sm text-gray-600 font-medium">Branch</p>
                    </div>
                    <p className="font-semibold text-gray-900">{bankDetails.branchName}</p>
                  </div>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4 text-gray-500" />
                    <p className="text-sm text-gray-600 font-medium">Bank Code</p>
                  </div>
                  <p className="font-semibold text-gray-900">{bankDetails.bankCode}</p>
                </div>
              </div>
            ) : (
              // Add/Edit Bank Form
              <form onSubmit={handleAddOrUpdateBank} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      name="bankName"
                      value={editedBank.bankName}
                      onChange={handleBankInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter bank name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Code
                    </label>
                    <input
                      type="text"
                      name="bankCode"
                      value={editedBank.bankCode}
                      onChange={handleBankInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter bank code"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Branch Name
                    </label>
                    <input
                      type="text"
                      name="branchName"
                      value={editedBank.branchName}
                      onChange={handleBankInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter branch name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      name="accountNumber"
                      value={editedBank.accountNumber}
                      onChange={handleBankInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter account number"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      name="accountHolderName"
                      value={editedBank.accountHolderName}
                      onChange={handleBankInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter account holder name"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    {bankDetails ? "Update Details" : "Add Bank Details"}
                  </button>
                  {bankDetails && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="flex-1 sm:flex-none bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>

          {/* Withdrawal Section */}
          <div className="p-4 sm:p-6">
            {/* Withdrawal Amount */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Withdrawal Amount
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="number"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-3 sm:py-4 border border-gray-300 rounded-xl text-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min={withdrawalData.minimumWithdrawal}
                  max={withdrawalData.availableBalance}
                />
              </div>
              {amount > 0 && !isValidAmount && (
                <p className="text-sm text-red-600 mt-2">
                  Amount must be between {formatAmount(withdrawalData.minimumWithdrawal)} and {formatAmount(withdrawalData.availableBalance)}
                </p>
              )}
            </div>

            {/* Fees Summary */}
            {amount > 0 && (
              <div className="bg-gray-50 rounded-xl p-4 mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Transaction Summary</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Withdrawal Amount</span>
                    <span className="font-medium">{formatAmount(amount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Platform Fee (3.5%)</span>
                    <span className="font-medium text-red-600">-{formatAmount(feeAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Processing Fee</span>
                    <span className="font-medium text-red-600">-{formatAmount(withdrawalData.processingFee)}</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between font-semibold">
                    <span>You'll Receive</span>
                    <span className="text-green-600">{formatAmount(netAmount)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Remaining Balance</span>
                    <span>{formatAmount(remainingBalance)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Processing Info */}
            <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl mb-6">
              <Clock className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-900">Processing Time</p>
                <p className="text-blue-700">Withdrawals typically process within 1–3 business days</p>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleWithdrawal}
              disabled={!isValidAmount || isProcessing || !bankDetails}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 sm:py-4 px-6 rounded-xl font-semibold text-base sm:text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-600 hover:to-purple-700 transition-all duration-200 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Request Withdrawal
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {!bankDetails && (
              <p className="text-center text-sm text-red-600 mt-2">
                Please add your bank details before requesting a withdrawal
              </p>
            )}

            <div className="mt-4 text-center text-xs text-gray-500">
              <p>🔒 All transactions are secured with bank-level encryption</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WithdrawalForm;