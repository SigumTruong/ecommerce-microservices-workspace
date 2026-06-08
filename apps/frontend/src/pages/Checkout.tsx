import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Steps, 
  Form, 
  Input, 
  Button, 
  Radio, 
  notification, 
  Spin, 
  Result 
} from 'antd';
import { 
  HomeOutlined, 
  CreditCardOutlined, 
  CheckCircleOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons';
import { useCartStore } from '@store/cartStore';
import { useAuthStore } from '@store/authStore';
import { orderService } from '@services/orderService';
import { Order, Payment } from '@services/apiClient';

const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { items, getCartTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [currentStep, setCurrentStep] = useState(0);
  const [shippingForm] = Form.useForm();
  const [paymentForm] = Form.useForm();

  // Saved Data
  const [shippingData, setShippingData] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');

  // Checkout API states
  const [processing, setProcessing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [processedPayment, setProcessedPayment] = useState<Payment | null>(null);

  const subtotal = getCartTotal();
  const shippingFee = subtotal >= 150 ? 0 : 15.00;
  const orderTotal = subtotal + shippingFee;

  const handleShippingSubmit = (values: any) => {
    setShippingData(values);
    setCurrentStep(1);
  };

  const handlePaymentSubmit = async (values: any) => {
    if (items.length === 0) return;
    setProcessing(true);
    setCurrentStep(2); // Go to final loading processing view

    try {
      // 1. Submit Order to order-service
      const orderPayload = {
        email: user?.email || 'guest@ecommerce.com',
        items: items.map(item => ({
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.imageUrl
        })),
        totalAmount: orderTotal,
        shippingAddress: `${shippingData.fullName}, ${shippingData.address}, ${shippingData.city}`,
        phoneNumber: shippingData.phoneNumber
      };

      const orderResponse = await orderService.createOrder(orderPayload);
      
      if (orderResponse.success && orderResponse.data) {
        const orderInfo = orderResponse.data;
        setPlacedOrder(orderInfo);

        // 2. Submit Payment transaction
        const paymentPayload = {
          orderNumber: orderInfo.orderNumber,
          amount: orderTotal,
          paymentMethod: paymentMethod,
          cardNumber: values.cardNumber || 'COD-PAY',
          cardHolderName: values.cardHolderName || 'COD'
        };

        const paymentResponse = await orderService.processPayment(paymentPayload);
        
        if (paymentResponse.success && paymentResponse.data) {
          setProcessedPayment(paymentResponse.data);
          clearCart(); // Clear cart items since purchase succeeded!
        } else {
          throw new Error(paymentResponse.message || 'Payment processing failed.');
        }
      } else {
        throw new Error(orderResponse.message || 'Failed to register order.');
      }
    } catch (err: any) {
      notification.error({
        message: 'Checkout Transaction Failed',
        description: err.message || 'Error occurred during checkout pipeline.',
      });
      // Go back to payment step to allow retry
      setCurrentStep(1);
    } finally {
      setProcessing(false);
    }
  };

  // -------------------------------------------------------------
  // RENDER FORMS BY STEPS
  // -------------------------------------------------------------
  
  // Step 1: Shipping Details
  const renderShippingStep = () => (
    <Form
      form={shippingForm}
      layout="vertical"
      requiredMark={false}
      size="large"
      onFinish={handleShippingSubmit}
      initialValues={shippingData}
      className="space-y-4"
    >
      <Form.Item
        name="fullName"
        label="Consignee Full Name"
        rules={[{ required: true, message: 'Please input consignee name!' }]}
      >
        <Input placeholder="e.g. John Doe" className="rounded-lg" />
      </Form.Item>

      <Form.Item
        name="phoneNumber"
        label="Contact Phone Number"
        rules={[
          { required: true, message: 'Please input your phone number!' },
          { pattern: /^[0-9+() -]+$/, message: 'Please enter a valid telephone format!' }
        ]}
      >
        <Input placeholder="e.g. +84 901234567" className="rounded-lg" />
      </Form.Item>

      <Form.Item
        name="address"
        label="Street Address"
        rules={[{ required: true, message: 'Please input shipping address!' }]}
      >
        <Input placeholder="e.g. 123 Nguyen Hue Street, District 1" className="rounded-lg" />
      </Form.Item>

      <Form.Item
        name="city"
        label="City / Province"
        rules={[{ required: true, message: 'Please input your city!' }]}
      >
        <Input placeholder="e.g. Ho Chi Minh City" className="rounded-lg" />
      </Form.Item>

      <Form.Item className="pt-4 mb-0 flex justify-end">
        <Button
          type="primary"
          htmlType="submit"
          className="rounded-xl flex items-center gap-1 font-bold py-2.5 px-6 h-auto"
        >
          Select Payment Method <ArrowRightOutlined />
        </Button>
      </Form.Item>
    </Form>
  );

  // Step 2: Payment Portal
  const renderPaymentStep = () => (
    <Form
      form={paymentForm}
      layout="vertical"
      requiredMark={false}
      size="large"
      onFinish={handlePaymentSubmit}
      className="space-y-4"
    >
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col gap-4">
        <span className="text-sm font-bold text-slate-800 uppercase tracking-wider block">
          Select Payment Option
        </span>
        <Radio.Group 
          onChange={(e) => setPaymentMethod(e.target.value)} 
          value={paymentMethod}
          className="flex flex-col gap-3"
        >
          <Radio value="CREDIT_CARD" className="text-slate-700 font-semibold">
            Credit / Debit Card (Secure Instant Checkout)
          </Radio>
          <Radio value="COD" className="text-slate-700 font-semibold">
            Cash on Delivery (COD)
          </Radio>
        </Radio.Group>
      </div>

      {paymentMethod === 'CREDIT_CARD' && (
        <div className="space-y-4 p-4 border border-violet-100 bg-violet-50/30 rounded-xl mt-4 animate-fade-in">
          <span className="text-xs font-semibold text-violet-700 uppercase tracking-widest block mb-2">
            Secure Card Gateway
          </span>
          
          <Form.Item
            name="cardNumber"
            label="Card Number"
            rules={[
              { required: true, message: 'Please input credit card number!' },
              { pattern: /^\d{16}$/, message: 'Must be exactly 16 digits!' }
            ]}
          >
            <Input placeholder="4111 2222 3333 4444" maxLength={16} className="rounded-lg" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="cardExpiry"
              label="Expiry Date"
              rules={[
                { required: true, message: 'Required!' },
                { pattern: /^(0[1-9]|1[0-2])\/?([0-9]{2})$/, message: 'MM/YY format!' }
              ]}
            >
              <Input placeholder="MM/YY" maxLength={5} className="rounded-lg text-center" />
            </Form.Item>

            <Form.Item
              name="cardCvv"
              label="CVV Code"
              rules={[
                { required: true, message: 'Required!' },
                { pattern: /^\d{3}$/, message: '3 digits!' }
              ]}
            >
              <Input.Password placeholder="123" maxLength={3} className="rounded-lg text-center" />
            </Form.Item>
          </div>

          <Form.Item
            name="cardHolderName"
            label="Cardholder Full Name"
            rules={[{ required: true, message: 'Please input cardholder name!' }]}
          >
            <Input placeholder="e.g. JOHN DOE" className="rounded-lg uppercase" />
          </Form.Item>
        </div>
      )}

      {paymentMethod === 'COD' && (
        <div className="p-4 border border-slate-200 bg-slate-100/50 rounded-xl mt-4 text-slate-500 text-sm leading-relaxed font-normal">
          You will pay the courier in cash upon receiving the order package. Please ensure you prepare the correct change at your shipping address.
        </div>
      )}

      <div className="pt-6 mb-0 border-t border-slate-100 flex justify-between items-center">
        <Button
          onClick={() => setCurrentStep(0)}
          icon={<ArrowLeftOutlined />}
          className="rounded-xl font-bold py-2 px-4"
        >
          Back
        </Button>
        <Button
          type="primary"
          htmlType="submit"
          className="rounded-xl flex items-center gap-1 font-bold py-2.5 px-6 h-auto bg-violet-600 hover:bg-violet-500 shadow-lg shadow-violet-500/20"
        >
          Confirm & Pay ${orderTotal.toFixed(2)}
        </Button>
      </div>
    </Form>
  );

  // Step 3: Final confirmation output
  const renderProcessingStep = () => {
    if (processing) {
      return (
        <div className="py-24 flex flex-col items-center justify-center gap-4">
          <Spin size="large" />
          <h2 className="text-xl font-bold text-slate-800 tracking-tight animate-pulse">
            Processing Order Pipeline...
          </h2>
          <p className="text-slate-400 text-sm max-w-sm text-center">
            Registering order details, allocating inventories, and executing card payment gateway transactions.
          </p>
        </div>
      );
    }

    if (placedOrder && processedPayment) {
      return (
        <Result
          status="success"
          title={<span className="text-slate-800 font-extrabold text-2xl">Purchase Completed Successfully!</span>}
          subTitle={
            <div className="space-y-2 mt-4 text-slate-500 text-sm max-w-md mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 leading-relaxed font-medium">
              <div>Order Number: <span className="font-bold text-violet-600">{placedOrder.orderNumber}</span></div>
              <div>Transaction ID: <span className="font-bold text-slate-700">{processedPayment.transactionId || 'COD-PAY'}</span></div>
              <div>Total Transacted: <span className="font-bold text-slate-800">${placedOrder.totalAmount.toFixed(2)}</span></div>
              <div>Status: <span className="font-bold text-emerald-600">{placedOrder.status}</span></div>
            </div>
          }
          extra={[
            <Button 
              type="primary" 
              key="catalog"
              onClick={() => navigate('/')}
              className="bg-violet-600 font-bold rounded-xl px-6 py-2 h-auto"
            >
              Continue Shopping
            </Button>,
            <Button 
              key="profile"
              onClick={() => navigate('/profile')}
              className="rounded-xl font-bold px-6 py-2 h-auto border-slate-200"
            >
              View Order History
            </Button>
          ]}
          className="py-12"
        />
      );
    }

    return null;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
        Checkout Portal
      </h1>

      {/* Steps indicators */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 max-w-3xl mx-auto">
        <Steps
          current={currentStep}
          items={[
            { title: 'Shipping Info', icon: <HomeOutlined /> },
            { title: 'Payment Method', icon: <CreditCardOutlined /> },
            { title: 'Complete', icon: <CheckCircleOutlined /> }
          ]}
          className="text-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start max-w-5xl mx-auto">
        {/* Active step panels */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          {currentStep === 0 && renderShippingStep()}
          {currentStep === 1 && renderPaymentStep()}
          {currentStep === 2 && renderProcessingStep()}
        </div>

        {/* Summary side list */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
          <h2 className="text-base font-bold text-slate-800 border-b border-slate-100 pb-3">
            Summary ({items.reduce((acc, i) => acc + i.quantity, 0)} items)
          </h2>

          <div className="divide-y divide-slate-100 overflow-y-auto max-h-60 pr-1">
            {items.map(item => (
              <div key={item.productId} className="py-3 flex justify-between gap-3 text-xs">
                <div className="flex gap-2">
                  <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded flex-shrink-0 flex items-center justify-center p-0.5">
                    <img src={item.imageUrl} alt={item.productName} className="object-cover w-full h-full rounded" />
                  </div>
                  <div className="text-left font-medium">
                    <span className="font-bold text-slate-700 line-clamp-1">{item.productName}</span>
                    <span className="text-slate-400 font-semibold">{item.quantity}x @ ${item.price.toFixed(2)}</span>
                  </div>
                </div>
                <span className="font-bold text-slate-700">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs font-semibold text-slate-500">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-slate-700">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shippingFee === 0 ? 'FREE' : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="border-t border-slate-100 pt-3 flex justify-between items-end text-sm">
              <span className="text-slate-800 font-bold">Total Cost</span>
              <span className="text-lg font-black text-violet-600">${orderTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
