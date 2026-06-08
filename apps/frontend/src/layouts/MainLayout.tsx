import React, { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';
import Header from '@components/Header';
import { useCartStore } from '@store/cartStore';
import { useAuthStore } from '@store/authStore';

const { Content, Footer } = Layout;

const MainLayout: React.FC = () => {
  const { loadCart } = useCartStore();
  const { loadProfile, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      loadProfile();
      loadCart();
    }
  }, [isAuthenticated, loadProfile, loadCart]);

  return (
    <Layout className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <Content className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-16">
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </Content>
      <Footer className="text-center py-6 bg-slate-900 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
          <div>
            <span className="font-semibold text-white">Enterprise E-Commerce</span> ©{new Date().getFullYear()} Created for Internship Portfolio.
          </div>
          <div className="flex gap-6">
            <span className="hover:text-white cursor-pointer transition-colors duration-200">User Service</span>
            <span className="hover:text-white cursor-pointer transition-colors duration-200">Product Service</span>
            <span className="hover:text-white cursor-pointer transition-colors duration-200">Order Service</span>
            <span className="hover:text-white cursor-pointer transition-colors duration-200">Payment Service</span>
          </div>
        </div>
      </Footer>
    </Layout>
  );
};

export default MainLayout;
