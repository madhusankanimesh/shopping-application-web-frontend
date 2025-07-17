"use client";

import { useEffect, useState } from "react";

interface Customer {
  name: string;
  email: string;
  profilePicture: string | null;
  lastLogin: string | null;
  orderCount: number;
}

export default function SellerCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [days, setDays] = useState(0); // 0 = All time
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:8080/api/seller/shop/customers", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        setCustomers(data);
      } catch (err) {
        console.error("Failed to fetch customers", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase());

    const matchesDate =
      days === 0 ||
      (c.lastLogin && new Date(c.lastLogin) > new Date(Date.now() - days * 24 * 60 * 60 * 1000));

    return matchesSearch && matchesDate;
  });

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Profile Picture", "Last Login", "Order Count"];
    const rows = filtered.map((c) => [
      `"${c.name}"`,
      `"${c.email}"`,
      `"${c.profilePicture || ""}"`,
      `"${c.lastLogin || "Never"}"`,
      `${c.orderCount}`,
    ]);

    const csvContent = [headers, ...rows].map((r) => r.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "customers.csv";
    link.click();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">My Customers</h2>

      {/* 🔍 Filters */}
      <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <input
          type="text"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded w-full sm:w-72"
        />
        <select
          value={days}
          onChange={(e) => setDays(parseInt(e.target.value))}
          className="px-3 py-2 border rounded"
        >
          <option value={0}>All Time</option>
          <option value={7}>Last 7 Days</option>
          <option value={30}>Last 30 Days</option>
          <option value={90}>Last 90 Days</option>
        </select>
        <button
          onClick={exportToCSV}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Export CSV
        </button>
      </div>

      {loading ? (
        <p>Loading customers...</p>
      ) : filtered.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Profile</th>
                <th className="border px-4 py-2 text-left">Name</th>
                <th className="border px-4 py-2 text-left">Email</th>
                <th className="border px-4 py-2 text-left">Last Login</th>
                <th className="border px-4 py-2 text-left">Orders</th>
                <th className="border px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">
                    <img
                      src={c.profilePicture || "/avatar.png"}
                      alt={c.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </td>
                  <td className="border px-4 py-2">{c.name}</td>
                  <td className="border px-4 py-2">{c.email}</td>
                  <td className="border px-4 py-2">
                    {c.lastLogin ? new Date(c.lastLogin).toLocaleString() : "Never"}
                  </td>
                  <td className="border px-4 py-2 text-center">{c.orderCount}</td>
                  <td
                    className="border px-4 py-2 text-blue-600 hover:underline cursor-pointer"
                    onClick={() => setSelectedCustomer(c)}
                  >
                    View Orders
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 📦 Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded p-6 w-[90%] max-w-xl shadow-lg">
            <h3 className="text-xl font-bold mb-2">
              Orders by {selectedCustomer.name}
            </h3>
            <p>Email: {selectedCustomer.email}</p>
            <p>Last Login: {selectedCustomer.lastLogin ? new Date(selectedCustomer.lastLogin).toLocaleString() : "Never"}</p>
            <p>Orders Placed: {selectedCustomer.orderCount}</p>
            <div className="mt-4">
              <img
                src={selectedCustomer.profilePicture || "/avatar.png"}
                alt="profile"
                className="h-16 w-16 rounded-full"
              />
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
