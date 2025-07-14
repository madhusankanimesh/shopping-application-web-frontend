"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProductTable from "./components/productTable";

interface Product {
  id: number;
  productName: string;
  price: number;
  quantity: number;
  brand: string;
  // add more fields if needed
}

export default function ProductListPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.error("No auth token found.");
          setLoading(false);
          return;
        }

        const res = await fetch("http://localhost:8080/api/products/my", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch products");

        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const handleRowClick = (productId: string | number) => {
    router.push(`/products/${productId}`);
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">My Products</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          onClick={() => router.push("/products/addProducts")}
        >
          Add Product
        </button>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <ProductTable />
      )}
    </div>
  );
}
