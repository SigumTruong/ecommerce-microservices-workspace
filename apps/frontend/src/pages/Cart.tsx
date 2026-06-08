import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, InputNumber, notification, Table, Empty } from 'antd';
import { 
  DeleteOutlined, 
  ArrowLeftOutlined, 
  CreditCardOutlined,
  ShoppingOutlined 
} from '@ant-design/icons';
import { useCartStore } from '@store/cartStore';
import { CartItem } from '@services/apiClient';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { 
    items, 
    updateQuantity, 
    removeItem, 
    clearCart, 
    getCartTotal 
  } = useCartStore();

  const handleQuantityChange = async (productId: number, val: number | null) => {
    if (!val) return;
    if (val <= 0) {
      handleRemoveItem(productId);
      return;
    }
    const ok = await updateQuantity(productId, val);
    if (!ok) {
      notification.error({
        message: 'Update Failed',
        description: 'Failed to update item quantity in cart.',
      });
    }
  };

  const handleRemoveItem = async (productId: number) => {
    const ok = await removeItem(productId);
    if (ok) {
      notification.info({
        message: 'Item Removed',
        description: 'Item was removed from your cart.',
        placement: 'bottomRight',
      });
    }
  };

  const handleClearCart = async () => {
    const ok = await clearCart();
    if (ok) {
      notification.success({
        message: 'Cart Cleared',
        description: 'All items have been removed from your cart.',
      });
    }
  };

  const columns = [
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'product',
      render: (_: string, item: CartItem) => (
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0 flex items-center justify-center p-1">
            <img src={item.imageUrl} alt={item.productName} className="object-cover w-full h-full rounded" />
          </div>
          <div className="flex flex-col text-left">
            <span 
              onClick={() => navigate(`/products/${item.productId}`)}
              className="font-bold text-slate-800 hover:text-violet-600 cursor-pointer transition-colors text-sm sm:text-base line-clamp-1"
            >
              {item.productName}
            </span>
            <span className="text-xs text-slate-400 font-semibold">${item.price.toFixed(2)} each</span>
          </div>
        </div>
      ),
    },
    {
      title: 'Quantity',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 140,
      render: (qty: number, item: CartItem) => (
        <InputNumber
          min={1}
          value={qty}
          onChange={(val) => handleQuantityChange(item.productId, val)}
          className="rounded-lg w-20"
        />
      ),
    },
    {
      title: 'Total',
      key: 'total',
      width: 120,
      render: (_: string, item: CartItem) => (
        <span className="font-bold text-slate-800 text-sm sm:text-base">
          ${(item.price * item.quantity).toFixed(2)}
        </span>
      ),
    },
    {
      title: '',
      key: 'action',
      width: 60,
      render: (_: string, item: CartItem) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveItem(item.productId)}
          className="hover:bg-red-50 rounded-lg flex items-center justify-center"
        />
      ),
    },
  ];

  const subtotal = getCartTotal();
  const shippingFee = subtotal >= 150 ? 0 : (items.length > 0 ? 15.00 : 0);
  const orderTotal = subtotal + shippingFee;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-16 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center p-8 space-y-6">
        <Empty 
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            <span className="text-slate-400 font-medium">Your shopping cart is currently empty.</span>
          }
        />
        <Button 
          type="primary" 
          size="large" 
          icon={<ShoppingOutlined />}
          onClick={() => navigate('/')}
          className="bg-violet-600 rounded-xl font-bold"
        >
          Browse Products
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
        Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Cart items list table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-4 sm:p-6 space-y-4">
          <div className="overflow-x-auto">
            <Table
              dataSource={items}
              columns={columns}
              rowKey="productId"
              pagination={false}
              className="border-none"
            />
          </div>

          <div className="flex justify-between items-center border-t border-slate-100 pt-6">
            <Button
              type="link"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate('/')}
              className="text-slate-500 hover:text-violet-600 font-semibold p-0 flex items-center"
            >
              Continue Shopping
            </Button>
            <Button
              danger
              type="text"
              onClick={handleClearCart}
              className="hover:bg-red-50 rounded-lg font-semibold"
            >
              Clear Cart
            </Button>
          </div>
        </div>

        {/* Cost Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3">
            Order Summary
          </h2>

          <div className="space-y-4 text-sm font-medium">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="text-slate-800">${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-slate-500">
              <span>Shipping Fee</span>
              {shippingFee === 0 ? (
                <span className="text-emerald-600 font-bold uppercase tracking-wider text-xs bg-emerald-50 px-2 py-0.5 rounded">
                  Free
                </span>
              ) : (
                <span className="text-slate-800">${shippingFee.toFixed(2)}</span>
              )}
            </div>

            {shippingFee > 0 && (
              <div className="bg-violet-50 text-violet-700 p-3 rounded-lg text-xs leading-relaxed font-normal">
                Add <span className="font-bold">${(150 - subtotal).toFixed(2)}</span> more to your order to unlock <strong>free delivery</strong>!
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 flex justify-between items-end">
              <span className="text-base text-slate-800 font-bold">Total Amount</span>
              <span className="text-2xl font-black text-violet-600">
                ${orderTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <Button
            type="primary"
            size="large"
            icon={<CreditCardOutlined />}
            onClick={() => navigate('/checkout')}
            className="w-full py-3 h-auto rounded-xl font-bold bg-violet-600 hover:bg-violet-500 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20"
          >
            Proceed to Checkout
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
