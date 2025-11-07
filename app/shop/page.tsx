"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ProductTable from "../products/components/productTable";

import {
  FiEdit,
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

const ShopPage: React.FC = () => {
  const router = useRouter();
  const [shop, setShop] = useState<ShopDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch shop data
  useEffect(() => {
    const fetchShopData = async (): Promise<void> => {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Authentication token not found");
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
        setError(null);
      } catch (err) {
        console.error("❌ Failed to fetch shop:", err);
        //setError("Failed to load shop data");
      } finally {
        setLoading(false);
      }
    };

    fetchShopData();
  }, []);

  // Handle navigation to add product page
  const handleAddProduct = (): void => {
    router.push("/product-lisiting");
  };

  // Handle navigation to edit shop
  const handleEditShop = (): void => {
    router.push("/shop/EditShopDetails");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5A31F5] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading shop details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <p className="text-red-600 text-lg">{error || "No shop found"}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-[#5A31F5] text-white rounded-lg hover:bg-[#4A28E0] transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-6">
        {/* Shop Rating Section */}
        <ShopRatingSection shop={shop} onEditShop={handleEditShop} />
        
        {/* Shop Banner Section */}
        <div className="mt-8">
          <ShopBannerCarousel shop={shop} />
        </div>

        {/* Products Section */}
        <div className="mt-8">
          <ProductsSection onAddProduct={handleAddProduct} router={router} />
        </div>
      </div>
    </div>
  );
};

// Shop Rating Component
interface ShopRatingSectionProps {
  shop: ShopDTO;
  onEditShop: () => void;
}

const ShopRatingSection: React.FC<ShopRatingSectionProps> = ({ shop, onEditShop }) => (
  <div className="w-full bg-white shadow-lg rounded-lg p-6 flex flex-col lg:flex-row items-center text-center lg:text-left gap-6">
    {/* Shop Logo */}
    <div className="w-full lg:w-1/3 flex justify-center">
      <div className="relative">
        <Image
          src={shop.shopImages?.[0] || "/default-logo.jpg"}
          alt="Shop Logo"
          width={200}
          height={200}
          className="rounded-lg object-cover shadow-md"
          unoptimized
        />
      </div>
    </div>

    {/* Shop Details */}
    <div className="w-full lg:w-2/3 space-y-4">
      {/* Shop Name and Edit Button */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl text-black font-bold">
          {shop.shopName} <span className="text-2xl md:text-4xl">®</span>
        </h1>
        <button
          onClick={onEditShop}
          className="flex items-center text-[#5A31F5] bg-gray-100 px-4 py-2 rounded-md text-sm hover:bg-[#5A31F5] hover:text-white transition-all duration-300 font-medium"
        >
          <FiEdit className="mr-2" size={18} />
          Manage Shop
        </button>
      </div>

      {/* Shop Description */}
      <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
        {shop.description}
      </p>


    </div>
  </div>
);

// Shop Banner Carousel Component
interface ShopBannerCarouselProps {
  shop: ShopDTO;
}

const ShopBannerCarousel: React.FC<ShopBannerCarouselProps> = ({ shop }) => {
  const banners = shop?.shopImages || [];
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [banners.length]);

  const goToPrevious = (): void => {
    setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
  };

  const goToNext = (): void => {
    setCurrentIndex((prev) => (prev === banners.length - 1 ? 0 : prev + 1));
  };

  if (!banners || banners.length === 0) {
    return (
      <div className="w-full h-64 bg-gray-200 flex items-center justify-center text-gray-500 rounded-2xl">
        <div className="text-center">
          <div className="text-4xl mb-2">📷</div>
          <p>No banners available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full flex flex-col items-center">
      {/* Carousel Container */}
      <div className="relative w-full max-w-4xl h-[300px] md:h-[400px] flex justify-center items-center overflow-hidden rounded-2xl bg-gray-100">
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
                  ? "scale-90 z-10 opacity-70"
                  : "scale-75 z-0 opacity-30"
              }`}
              style={{
                transform: `translateX(${position * 40}%)`,
                clipPath: position === 0 ? "none" : "inset(0 10% 0 10%)",
              }}
            >
              <Image
                src={banner}
                alt={`Shop Banner ${index + 1}`}
                width={500}
                height={300}
                className="rounded-2xl shadow-lg object-cover"
                unoptimized
              />
            </div>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      {banners.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="absolute left-4 md:left-6 top-1/2 transform -translate-y-1/2 text-white bg-black/50 rounded-full p-3 hover:bg-black/70 transition-all duration-300 z-30"
            aria-label="Previous banner"
          >
            <FiChevronLeft size={24} />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 md:right-6 top-1/2 transform -translate-y-1/2 text-white bg-black/50 rounded-full p-3 hover:bg-black/70 transition-all duration-300 z-30"
            aria-label="Next banner"
          >
            <FiChevronRight size={24} />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {banners.length > 1 && (
        <div className="flex mt-4 space-x-2">
          {banners.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex ? "bg-[#5A31F5] scale-125" : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to banner ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Products Section Component
interface ProductsSectionProps {
  onAddProduct: () => void;
  router: ReturnType<typeof useRouter>;
}

const ProductsSection: React.FC<ProductsSectionProps> = ({ onAddProduct, router }) => (
  <div className="bg-white rounded-lg shadow-lg p-6">
    {/* Products Header */}
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
      <h2 className="text-2xl font-bold text-gray-800">Products</h2>
      
      {/* Add Product Button */}
      <button
        onClick={() => router.push("/product-lisiting")}
        className="md:ml-auto bg-indigo-600 text-white px-3 py-1 rounded-md text-sm transition-all duration-200 hover:bg-indigo-700 hover:shadow hover:scale-105"
      >
        Add Product
      </button>
    </div>

    {/* Product Table */}
    <ProductTable />
  </div>
);

export default ShopPage;