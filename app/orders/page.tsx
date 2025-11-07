"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { FiClock, FiCheckCircle, FiTruck, FiPackage, FiX } from "react-icons/fi";
import Footer from "@/app/component/layout/FullFooter";

interface ProductDetail {
  id: string;
  name: string;
  quantity: number;
  details: Record<string, string>;
}

interface OrderType {
  id: string;
  customer: string;
  date: string;
  status: "pending" | "accepted" | "shipped" | "delivered" | "cancelled";
  products: ProductDetail[];
  total: number;
}

function mapStatus(status: string): OrderType["status"] {
  switch (status) {
    case "PENDING": return "pending";
    case "ACCEPTED": return "accepted";
    case "SHIPPED": return "shipped";
    case "DELIVERED": return "delivered";
    case "CANCELLED": return "cancelled";
    default: return "pending";
  }
}

export default function OrdersPage() {
  const [selectedStatus, setSelectedStatus] = useState<"all" | OrderType["status"]>("all");
  const [orders, setOrders] = useState<OrderType[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderType | null>(null);

  const updateOrderStatus = async (orderId: string, newStatus: OrderType["status"]) => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("Token not found");
      return;
    }
  
    try {
      const cleanId = orderId.replace("ORD-", ""); // 🔑 Clean prefix
      await axios.put(
        `http://localhost:8080/api/seller/shop/orders/${cleanId}/status`,
        { status: newStatus.toUpperCase() }, // Backend expects uppercase
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      // ✅ Update UI after successful DB update
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
      setSelectedOrder(null);
    } catch (error) {
      console.error("Failed to update order status:", error);
      alert("Status update failed. Please try again.");
    }
  };
  

  const filteredOrders =
    selectedStatus === "all"
      ? orders
      : orders.filter((order) => order.status === selectedStatus);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Token not found");

        const res = await axios.get("http://localhost:8080/api/seller/shop/orders", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const mapped = res.data.map((order: any) => ({
          id: `ORD-${order.id}`,
          customer: order.buyerName,
          date: new Date(order.createdAt).toISOString().split("T")[0],
          status: mapStatus(order.status),
          total: order.totalPrice,
          products: order.items.map((item: any) => ({
            id: item.productName,
            name: item.productName,
            quantity: item.quantity,
            details: {},
          })),
        }));

        setOrders(mapped);
      } catch (err) {
        console.error("Error fetching orders:", err);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <main className="flex-grow container mx-auto px-4 py-6">
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-4 mb-6">
          {["all", "pending", "accepted", "shipped", "delivered", "cancelled"].map((status) => {
            const config = {
              all: { label: "All", icon: <FiPackage /> },
              pending: { label: "Pending", icon: <FiClock />, style: "bg-yellow-100 text-yellow-800" },
              accepted: { label: "Accepted", icon: <FiCheckCircle />, style: "bg-blue-100 text-blue-800" },
              shipped: { label: "Shipped", icon: <FiTruck />, style: "bg-purple-100 text-purple-800" },
              delivered: { label: "Delivered", icon: <FiPackage />, style: "bg-green-100 text-green-800" },
              cancelled: { label: "Cancelled", icon: <FiX />, style: "bg-red-100 text-red-800" },
            }[status];
            return (
              <button
                key={status}
                onClick={() => setSelectedStatus(status as OrderType["status"] | "all")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                  selectedStatus === status ? (config?.style || "bg-gray-300 text-black") : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                }`}
              >
                {config?.icon ?? null}
                <span>{config?.label ?? "Unknown"}</span>
              </button>
            );
          })}
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-4 text-gray-500">No {selectedStatus} orders found.</td>
                </tr>
              )}
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className="px-6 py-4 text-center text-sm font-medium text-gray-800">{order.id}</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-700">{order.customer}</td>
                  <td className="px-6 py-4 text-center text-sm text-gray-700">{order.date}</td>
                  <td className="px-6 py-4 text-center text-sm text-black">Rs {order.total.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center text-sm">
                    <span className={`inline-block px-3 py-1 text-sm rounded-full capitalize ${
                      order.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : order.status === "accepted"
                        ? "bg-blue-100 text-blue-800"
                        : order.status === "shipped"
                        ? "bg-purple-100 text-purple-800"
                        : order.status === "delivered"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}>{order.status}</span>
                  </td>
                  <td className="px-6 py-4 text-center text-sm">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-[#5A31F5] hover:underline"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Order Details Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setSelectedOrder(null)}
                className="absolute top-3 right-3 text-gray-400 hover:text-black"
                aria-label="Close details"
              >
                <FiX size={20} />
              </button>
              <h3 className="text-xl font-semibold mb-4">Order Details</h3>
              <p className="text-sm text-gray-700">Order ID: {selectedOrder.id}</p>
              <p className="text-sm text-gray-700">Customer: {selectedOrder.customer}</p>
              <p className="text-sm text-gray-700 mb-4">Date: {selectedOrder.date}</p>
              {selectedOrder.products.map((product) => (
                <div key={product.id} className="mb-4 border-b pb-2">
                  <p className="font-semibold">{product.name}</p>
                  <p>Quantity: {product.quantity}</p>
                </div>
              ))}
              <p className="font-bold text-lg border-t pt-4">
                Total Amount: Rs {selectedOrder.total.toLocaleString()}
              </p>
              {selectedOrder.status === "pending" && (
                <div className="flex space-x-4 mt-6">
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "accepted")}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >Accept</button>
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, "cancelled")}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                  >Cancel</button>
                </div>
              )}
              {selectedOrder.status === "accepted" && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, "shipped")}
                  className="mt-6 bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
                >Ship</button>
              )}
              {selectedOrder.status === "shipped" && (
                <button
                  onClick={() => updateOrderStatus(selectedOrder.id, "delivered")}
                  className="mt-6 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                >Deliver</button>
              )}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
