"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ProductTable from "../products/components/productTable";

import {
  FiDownload,
  FiPlus,
  FiEdit,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
} from "react-icons/fi";
import axios from "axios";
import { FaStar } from "react-icons/fa";

interface ShopDTO {
  shopName: string;
  address: string;
  category: string;
  district: string;
  area: string;
  shopType: string;
  deliveryAvailable: boolean;
  description: string;
  shopImages: string[];
  registrationNumber: string;
  taxNumber: string;
  vatRegistered: boolean;
  registrationType: string;
  registrationDocuments: string[];
  cashOnDelivery: boolean;
  onlinePayment: boolean;
  mobilePayment: boolean;
  rating?: number;
  reviews?: number;
  ratingBreakdown?: Record<number, number>;
  banners?: string[];
}

const Page = () => {
  const router = useRouter();
  const [shop, setShop] = useState<ShopDTO | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShop = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        console.warn("No token found");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"}/api/seller/shop`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setShop(response.data);
      } catch (error) {
        console.error("❌ Failed to fetch shop:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchShop();
  }, []);

  if (loading) return <div className="text-center mt-10">Loading shop details...</div>;
  if (!shop) return <div className="text-center mt-10 text-red-500">No shop found</div>;

  const SellerRating = () => (
    <div className="w-full bg-white shadow-lg rounded-lg p-6 flex flex-col lg:flex-row items-center text-center lg:text-left gap-6">
      <div className="w-full lg:w-1/3 flex justify-center">
        <Image
          src={shop.shopImages?.[0] || "/default-logo.jpg"}
          alt="Shop Logo"
          width={200}
          height={200}
          className="rounded-lg object-cover"
          unoptimized
        />
      </div>

      <div className="w-full lg:w-2/3 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-3xl sm:text-4xl md:text-5xl text-black font-bold">
            {shop.shopName} <span className="text-2xl md:text-4xl">®</span>
          </h2>
          <button
            onClick={() => router.push("/shop/EditShopDetails")}
            className="flex items-center text-[#5A31F5] bg-gray-100 px-3 py-2 rounded-md text-sm hover:bg-[#5A31F5] hover:text-white transition"
          >
            <FiEdit className="mr-1" size={18} />
            Manage
          </button>
        </div>

        <p className="text-gray-800 text-sm sm:text-base">{shop.description}</p>

        <div className="flex flex-col sm:flex-row justify-center sm:justify-between items-center gap-6">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2">
              <span className="text-4xl sm:text-5xl font-bold text-black">
                {shop.rating || 0}
              </span>
              <FaStar className="text-[#5A31F5]" size={28} />
            </div>
            <span className="mt-2 bg-black text-white text-xs sm:text-sm px-3 py-1 rounded-md">
              {shop.reviews || 0} reviews
            </span>
          </div>

          <div className="space-y-1 ml-4 w-full">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="flex items-center space-x-2">
                <span className="text-sm">{star}</span>
                <FaStar className="text-[#5A31F5]" size={12} />
                <div className="w-40 h-1.5 bg-gray-200 rounded overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                    style={{ width: `${shop.ratingBreakdown?.[star] || 0}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const SellerBanner = () => {
    const banners = shop?.shopImages || [];
    const [currentIndex, setCurrentIndex] = useState<number>(0);

    useEffect(() => {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
      }, 5000);
      return () => clearInterval(interval);
    }, [banners]);

    if (!banners || banners.length === 0) {
      return (
        <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500 rounded-2xl">
          No banners available
        </div>
      );
    }

    return (
      <div className="relative w-full flex flex-col items-center mt-6">
        <div className="relative w-full max-w-4xl h-[300px] md:h-[400px] flex justify-center items-center overflow-hidden rounded-2xl">
          {banners.map((banner, index) => {
            let position = index - currentIndex;
            if (position < -2) position += banners.length;
            if (position > 2) position -= banners.length;

            return (
              <div
                key={index}
                className={`absolute transition-all duration-700 ease-in-out ${
                  position === 0
                    ? "scale-110 z-20 opacity-100"
                    : position === -1 || position === 1
                    ? "scale-90 z-10 opacity-100"
                    : "scale-75 z-0 opacity-0"
                }`}
                style={{
                  transform: `translateX(${position * 40}%)`,
                  clipPath: position === 0 ? "none" : "inset(0 10% 0 10%)",
                }}
              >
                <Image
                  src={banner}
                  alt={`Banner ${index + 1}`}
                  width={500}
                  height={250}
                  className="rounded-2xl shadow-md object-cover"
                  unoptimized
                />
              </div>
            );
          })}
        </div>

        <button
          onClick={() =>
            setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))
          }
          className="absolute left-4 md:left-6 top-1/2 transform -translate-y-1/2 text-white bg-black/50 rounded-full p-2 hover:bg-black transition"
        >
          <FiChevronLeft size={24} />
        </button>
        <button
          onClick={() =>
            setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1))
          }
          className="absolute right-4 md:right-6 top-1/2 transform -translate-y-1/2 text-white bg-black/50 rounded-full p-2 hover:bg-black transition"
        >
          <FiChevronRight size={24} />
        </button>

        <div className="flex mt-4 space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition ${
                index === currentIndex ? "bg-[#5A31F5]" : "bg-gray-300"
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto p-6">
        <SellerRating />
        <div className="mt-8">
          <SellerBanner />
        </div>
        {/* ProductHeader & ProductList can follow */}
        <ProductTable/>
      </div>
    </div>
  );
};

export default Page;
