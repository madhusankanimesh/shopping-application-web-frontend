"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Edit3, Trash2, Save, X, Check, AlertCircle } from "lucide-react";

interface Product {
  id: number;
  productName: string;
  price: number;
  quantity: number;
  brand: string;
  description?: string;
  images?: string[];
  categories?: string[];
  discountPrice?: number;
  ingredients?: string;
  expireDate?: string;
  taxPrice?: number;
  seoTitle?: string;
  seoDescription?: string;
  tags?: string[];
  sizes?: string[];
  weight?: number;
  height?: number;
  volume?: number;
  shippingCountries?: string[];
  estimatedDeliveryTime?: number;
  shippingCost?: number;
}

interface PopupNotification {
  type: 'success' | 'error' | 'warning';
  message: string;
  visible: boolean;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrice, setEditedPrice] = useState("");
  const [editedQuantity, setEditedQuantity] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [notification, setNotification] = useState<PopupNotification>({
    type: 'success',
    message: '',
    visible: false
  });

  const showNotification = (type: 'success' | 'error' | 'warning', message: string) => {
    setNotification({ type, message, visible: true });
    setTimeout(() => {
      setNotification(prev => ({ ...prev, visible: false }));
    }, 3000);
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:8080/api/products/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch product");

        const data = await res.json();
        setProduct(data);
        setEditedPrice(data.price.toString());
        setEditedQuantity(data.quantity.toString());
      } catch (err) {
        console.error("Error fetching product:", err);
        showNotification('error', 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchProduct();
  }, [id]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const updatedData = {
        ...product,
        price: parseFloat(editedPrice),
        quantity: parseInt(editedQuantity)
      };

      const res = await fetch(`http://localhost:8080/api/products/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      if (!res.ok) throw new Error("Failed to update product");

      setProduct(prev => prev ? { ...prev, price: parseFloat(editedPrice), quantity: parseInt(editedQuantity) } : null);
      setIsEditing(false);
      showNotification('success', 'Product updated successfully!');
    } catch (err) {
      console.error("Error updating product:", err);
      showNotification('error', 'Failed to update product');
    }
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:8080/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete product");
      
      showNotification('success', 'Product deleted successfully!');
      
      // Redirect after a brief delay
      setTimeout(() => {
        window.history.back();
      }, 1500);
    } catch (err) {
      console.error("Error deleting product:", err);
      showNotification('error', 'Failed to delete product');
    }
  };

  const handleCancel = () => {
    setEditedPrice(product?.price.toString() || "");
    setEditedQuantity(product?.quantity.toString() || "");
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <p className="text-xl text-gray-600">Product not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification Popup */}
      <div className={`fixed top-4 right-4 z-50 transition-all duration-300 transform ${
        notification.visible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}>
        <div className={`flex items-center p-4 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 
          notification.type === 'error' ? 'bg-red-500' : 'bg-yellow-500'
        } text-white`}>
          <Check className="h-5 w-5 mr-2" />
          {notification.message}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm mb-8 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold text-gray-900 mb-2">{product.productName}</h1>
                <p className="text-lg text-gray-600">by {product.brand}</p>
              </div>
              <div className="flex gap-3">
                {!isEditing ? (
                  <>
                    <button
                      onClick={handleEdit}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {product.images && product.images.length > 0 ? (
              <div>
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={product.images[currentImageIndex]}
                    alt={product.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                {product.images.length > 1 && (
                  <div className="p-4 flex gap-2 overflow-x-auto">
                    {product.images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                          index === currentImageIndex ? 'border-blue-600' : 'border-gray-200'
                        }`}
                      >
                        <img src={img} alt={`${product.productName} ${index + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="aspect-square bg-gray-100 flex items-center justify-center">
                <p className="text-gray-400">No image available</p>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Price & Quantity */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Pricing & Stock</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedPrice}
                      onChange={(e) => setEditedPrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      step="0.01"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-green-600">${product.price}</span>
                      {product.discountPrice && product.discountPrice < product.price && (
                        <span className="text-sm text-gray-500 line-through">${product.discountPrice}</span>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedQuantity}
                      onChange={(e) => setEditedQuantity(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      min="0"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-gray-900">{product.quantity} units</span>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            {product.description && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-xl font-semibold mb-4">Description</h2>
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Categories & Tags */}
            {(product.categories?.length || product.tags?.length) && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="text-xl font-semibold mb-4">Categories & Tags</h2>
                <div className="space-y-3">
                  {product.categories && product.categories.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Categories</p>
                      <div className="flex flex-wrap gap-2">
                        {product.categories.map((category, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            {category}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {product.tags && product.tags.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Tags</p>
                      <div className="flex flex-wrap gap-2">
                        {product.tags.map((tag, index) => (
                          <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
              </div>
            )}

            {/* Additional Details */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4">Additional Information</h2>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {product.ingredients && (
                  <div>
                    <span className="font-medium text-gray-700">Ingredients:</span>
                    <p className="text-gray-600 mt-1">{product.ingredients}</p>
                  </div>
                )}
                {product.expireDate && (
                  <div>
                    <span className="font-medium text-gray-700">Expire Date:</span>
                    <p className="text-gray-600 mt-1">{new Date(product.expireDate).toLocaleDateString()}</p>
                  </div>
                )}
                {product.weight && product.weight > 0 && (
                  <div>
                    <span className="font-medium text-gray-700">Weight:</span>
                    <p className="text-gray-600 mt-1">{product.weight} kg</p>
                  </div>
                )}
                {product.height && product.height > 0 && (
                  <div>
                    <span className="font-medium text-gray-700">Height:</span>
                    <p className="text-gray-600 mt-1">{product.height} cm</p>
                  </div>
                )}
                {product.volume && product.volume > 0 && (
                  <div>
                    <span className="font-medium text-gray-700">Volume:</span>
                    <p className="text-gray-600 mt-1">{product.volume} L</p>
                  </div>
                )}
                {product.shippingCost && product.shippingCost > 0 && (
                  <div>
                    <span className="font-medium text-gray-700">Shipping Cost:</span>
                    <p className="text-gray-600 mt-1">${product.shippingCost}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}