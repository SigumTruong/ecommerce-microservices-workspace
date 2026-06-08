import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Badge, Dropdown, MenuProps, Avatar } from 'antd';
import { 
  ShoppingCartOutlined, 
  UserOutlined, 
  LogoutOutlined, 
  ShoppingOutlined,
  HomeOutlined
} from '@ant-design/icons';
import { useCartStore } from '@store/cartStore';
import { useAuthStore } from '@store/authStore';

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const getCartCount = useCartStore((state) => state.getCartCount);
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const profileMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      label: <Link to="/profile">My Profile</Link>,
      icon: <UserOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Logout',
      danger: true,
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

  const isActive = (path: string) => {
    return location.pathname === path ? 'text-violet-600 font-semibold' : 'text-slate-600 hover:text-violet-600';
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-effect h-16 shadow-sm flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-full">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-violet-600 text-white p-2 rounded-lg flex items-center justify-center transition-all duration-300 group-hover:bg-violet-700">
            <ShoppingOutlined className="text-xl" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
            E-Shop
          </span>
          <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 uppercase tracking-wider">
            Microservices
          </span>
        </Link>

        {/* Navigation Actions */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Main Links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 ${isActive('/')}`}>
              <HomeOutlined /> Catalog
            </Link>
            <Link to="/cart" className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 ${isActive('/cart')}`}>
              <ShoppingCartOutlined /> Cart
            </Link>
            <Link to="/profile" className={`flex items-center gap-1 text-sm font-medium transition-colors duration-200 ${isActive('/profile')}`}>
              <UserOutlined /> Profile
            </Link>
          </nav>

          <div className="w-px h-6 bg-slate-200 hidden md:block"></div>

          {/* Cart Icon & Badge */}
          <Link to="/cart" className="relative p-2 text-slate-700 hover:text-violet-600 transition-colors duration-200">
            <Badge count={getCartCount()} size="small" offset={[2, -2]} color="#7c3aed">
              <ShoppingCartOutlined className="text-2xl" />
            </Badge>
          </Link>

          {/* Profile Dropdown */}
          <Dropdown menu={{ items: profileMenuItems }} placement="bottomRight" trigger={['click']}>
            <div className="flex items-center gap-2 cursor-pointer group">
              <Avatar 
                icon={<UserOutlined />} 
                className="bg-violet-100 text-violet-600 border border-violet-200 transition-all duration-300 group-hover:scale-105"
              />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-sm font-medium text-slate-800 leading-tight group-hover:text-violet-600 transition-colors duration-200">
                  {user?.fullName || 'My Account'}
                </span>
                <span className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">
                  {user?.role || 'User'}
                </span>
              </div>
            </div>
          </Dropdown>
        </div>
      </div>
    </header>
  );
};

export default Header;
