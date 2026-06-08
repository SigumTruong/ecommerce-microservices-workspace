import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, InputNumber, Tag, notification, Spin, Alert } from 'antd';
import { ArrowLeftOutlined, ShoppingCartOutlined, FireOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { productService } from '@services/productService';
import { Product } from '@services/apiClient';
import { useCartStore } from '@store/cartStore';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const loadProductDetail = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const response = await productService.getProductById(parseInt(id));
        if (response.success && response.data) {
          setProduct(response.data);
        }
      } catch (err) {
        notification.error({
          message: 'Load Product Failed',
          description: 'Failed to retrieve detailed product info from product-service.',
        });
      } finally {
        setLoading(false);
      }
    };

    loadProductDetail();
  }, [id]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (product.stock <= 0) {
      notification.warning({
        message: 'Out of Stock',
        description: 'This item is currently out of stock.',
      });
      return;
    }

    setAdding(true);
    const success = await addItem(product, quantity);
    setAdding(false);

    if (success) {
      notification.success({
        message: 'Added to Cart',
        description: `${quantity}x ${product.name} successfully added.`,
        placement: 'bottomRight',
      });
    }
  };

  const handleFastBuy = async () => {
    if (!product) return;
    const ok = await addItem(product, quantity);
    if (ok) {
      navigate('/cart');
    }
  };

  if (loading) {
    return (
      <div className="py-32 flex flex-col items-center justify-center gap-4">
        <Spin size="large" />
        <span className="text-slate-500 font-medium">Retrieving detailed product specs...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert
          message="Product Not Found"
          description="The product you are looking for does not exist in inventory or was deleted."
          type="error"
          showIcon
          action={
            <Button size="small" type="primary" onClick={() => navigate('/')}>
              Back to Catalog
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        type="link"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        className="text-slate-600 hover:text-violet-600 p-0 flex items-center font-semibold text-sm"
      >
        Back to Catalog
      </Button>

      {/* Detail Showcase layout */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
        {/* Product Image Cover */}
        <div className="rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center p-4 h-96 sm:h-[450px]">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="max-h-full max-w-full object-contain rounded-lg hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Info Column */}
        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category Tag */}
            <div>
              <Tag color="purple" className="px-3 py-1 font-bold text-xs uppercase tracking-widest rounded-full border-none bg-violet-100 text-violet-700">
                {product.category}
              </Tag>
            </div>

            {/* Product Name */}
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Inventory Status */}
            <div className="flex items-center gap-2 text-sm">
              <span className="text-slate-400 font-medium">Availability:</span>
              {product.stock > 0 ? (
                <span className="font-bold text-emerald-600 flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  In Stock ({product.stock} units left)
                </span>
              ) : (
                <span className="font-bold text-red-600">Out of Stock</span>
              )}
            </div>

            {/* Price Tag */}
            <div className="bg-slate-50 p-4 rounded-xl inline-block border border-slate-100">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">Retail Price</span>
              <span className="text-3xl sm:text-4xl font-black text-violet-600">
                ${product.price.toFixed(2)}
              </span>
            </div>

            {/* Description Details */}
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-2">Overview</h3>
              <p className="text-slate-500 leading-relaxed text-sm sm:text-base font-normal">
                {product.description}
              </p>
            </div>
          </div>

          {/* Action Row */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            {product.stock > 0 ? (
              <>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 text-sm font-semibold">Select Quantity:</span>
                  <InputNumber
                    min={1}
                    max={product.stock}
                    value={quantity}
                    onChange={(val) => setQuantity(val || 1)}
                    size="large"
                    className="w-24 rounded-lg"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button
                    type="primary"
                    size="large"
                    icon={<ShoppingCartOutlined />}
                    onClick={handleAddToCart}
                    loading={adding}
                    className="flex-1 py-3 h-auto font-bold rounded-xl flex items-center justify-center"
                  >
                    Add to Cart
                  </Button>
                  <Button
                    type="primary"
                    ghost
                    size="large"
                    icon={<ThunderboltOutlined />}
                    onClick={handleFastBuy}
                    className="flex-1 py-3 h-auto font-bold rounded-xl border-violet-600 text-violet-600 hover:text-violet-500 hover:border-violet-500 flex items-center justify-center"
                  >
                    Fast Checkout
                  </Button>
                </div>
              </>
            ) : (
              <Alert
                message="Sold Out"
                description="Subscribe to notifications to receive email alert when this item is restocked."
                type="warning"
                showIcon
                className="rounded-xl"
              />
            )}

            {/* Free Shipping Badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-semibold uppercase tracking-wider pt-2">
              <FireOutlined className="text-violet-500" />
              <span>Complimentary insured shipping on orders over $150</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
