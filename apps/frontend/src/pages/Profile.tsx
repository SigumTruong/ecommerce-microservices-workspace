import React, { useEffect, useState } from 'react';
import { Card, Avatar, Table, Tag, Empty, Button, Descriptions } from 'antd';
import { UserOutlined, HistoryOutlined, PoweroffOutlined } from '@ant-design/icons';
import { useAuthStore } from '@store/authStore';
import { useNavigate } from 'react-router-dom';
import { Order } from '@services/apiClient';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Load orders from client mock database
    const localOrdersStr = localStorage.getItem('db_orders');
    if (localOrdersStr) {
      try {
        const allOrders = JSON.parse(localOrdersStr) as Order[];
        // Filter orders only belonging to current user
        const userOrders = allOrders.filter(o => o.email === user?.email);
        // Sort descending by date
        userOrders.sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime());
        setOrders(userOrders);
      } catch (err) {
        console.error('Failed to load local order history', err);
      }
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusTag = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PAID':
        return <Tag color="success" className="font-bold">PAID</Tag>;
      case 'PENDING':
        return <Tag color="warning" className="font-bold">PENDING</Tag>;
      case 'CANCELLED':
        return <Tag color="error" className="font-bold">CANCELLED</Tag>;
      default:
        return <Tag color="default" className="font-bold">{status}</Tag>;
    }
  };

  const orderColumns = [
    {
      title: 'Order Number',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (text: string) => <span className="font-bold text-violet-600">{text}</span>
    },
    {
      title: 'Date placed',
      dataIndex: 'createdAt',
      key: 'date',
      render: (text: string) => new Date(text).toLocaleDateString()
    },
    {
      title: 'Items',
      dataIndex: 'items',
      key: 'items',
      render: (items: any[]) => (
        <span className="text-slate-500 font-medium">
          {items.reduce((acc, i) => acc + i.quantity, 0)} items ({items.map(i => i.productName).join(', ')})
        </span>
      ),
      ellipsis: true,
    },
    {
      title: 'Total invoice',
      dataIndex: 'totalAmount',
      key: 'total',
      render: (price: number) => <span className="font-black text-slate-800">${price.toFixed(2)}</span>
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => getStatusTag(status)
    }
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight text-left">
        My Account
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Profile Card */}
        <Card className="shadow-sm border border-slate-100 rounded-2xl p-4 flex flex-col items-center text-center">
          <div className="flex flex-col items-center space-y-4">
            <Avatar 
              size={80} 
              icon={<UserOutlined />} 
              className="bg-violet-100 text-violet-600 border-2 border-violet-200"
            />
            <div>
              <h2 className="text-xl font-bold text-slate-800">{user?.fullName}</h2>
              <p className="text-sm text-slate-400 font-medium">{user?.email}</p>
            </div>
            <Tag color="purple" className="px-4 py-0.5 rounded-full font-bold text-xs uppercase tracking-wider border-none bg-violet-100 text-violet-800">
              {user?.role}
            </Tag>
          </div>

          <div className="border-t border-slate-100 pt-6 mt-6 w-full">
            <Descriptions title="Profile Data" column={1} size="small" className="text-left">
              <Descriptions.Item label="UserID">{user?.id}</Descriptions.Item>
              <Descriptions.Item label="Workspace Dev">React + Spring Boot</Descriptions.Item>
              <Descriptions.Item label="Database Cache">Redis Stack</Descriptions.Item>
            </Descriptions>
          </div>

          <div className="pt-6 mt-4 w-full">
            <Button 
              danger 
              type="primary"
              icon={<PoweroffOutlined />}
              onClick={handleLogout}
              className="w-full font-bold py-2 h-auto rounded-xl flex items-center justify-center gap-1.5"
            >
              Sign Out
            </Button>
          </div>
        </Card>

        {/* History Column */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-6">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 text-left">
            <HistoryOutlined className="text-violet-600" />
            <span>Order History Log</span>
          </h2>

          {orders.length === 0 ? (
            <div className="py-12">
              <Empty 
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <div className="space-y-4">
                    <span className="text-slate-400 font-medium block">You have not placed any orders yet.</span>
                    <Button 
                      type="primary" 
                      onClick={() => navigate('/')}
                      className="bg-violet-600 rounded-xl"
                    >
                      Shop Now
                    </Button>
                  </div>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table 
                dataSource={orders} 
                columns={orderColumns} 
                rowKey="id" 
                pagination={{ pageSize: 5 }}
                className="border-none"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
