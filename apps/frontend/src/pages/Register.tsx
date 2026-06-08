import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Alert, Card, Select, notification } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useAuthStore } from '@store/authStore';

const { Option } = Select;

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { register, loading, error, clearError, isAuthenticated } = useAuthStore();
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate, clearError]);

  const onFinish = async (values: any) => {
    const ok = await register({
      email: values.email,
      fullName: values.fullName,
      password: values.password,
      role: values.role,
    });
    
    if (ok) {
      setSuccess(true);
      notification.success({
        message: 'Account Created',
        description: 'Your registration was completed successfully! You can now log in.',
        placement: 'topRight',
      });
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-500 via-indigo-600 to-purple-800 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background shapes */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-violet-400 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse delay-75"></div>

      <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-6 sm:p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-violet-600 text-white p-3 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/30">
            <ShoppingOutlined className="text-3xl" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-800 tracking-tight">Create Account</h2>
          <p className="mt-2 text-sm text-slate-500">Sign up for an enterprise account</p>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            closable
            onClose={clearError}
            className="mb-6 rounded-lg"
          />
        )}

        {success && (
          <Alert
            message="Success! Redirecting to login..."
            type="success"
            showIcon
            className="mb-6 rounded-lg"
          />
        )}

        <Form
          form={form}
          name="register_form"
          onFinish={onFinish}
          layout="vertical"
          requiredMark={false}
          size="large"
        >
          <Form.Item
            name="fullName"
            rules={[{ required: true, message: 'Please input your full name!' }]}
          >
            <Input 
              prefix={<UserOutlined className="text-slate-400 mr-2" />} 
              placeholder="Full name" 
              className="rounded-lg py-2.5"
            />
          </Form.Item>

          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Please input your email address!' },
              { type: 'email', message: 'Please enter a valid email!' },
            ]}
          >
            <Input 
              prefix={<MailOutlined className="text-slate-400 mr-2" />} 
              placeholder="Email address" 
              className="rounded-lg py-2.5"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Please input your password!' },
              { min: 6, message: 'Password must be at least 6 characters!' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-slate-400 mr-2" />}
              placeholder="Password"
              className="rounded-lg py-2.5"
            />
          </Form.Item>

          <Form.Item
            name="role"
            initialValue="USER"
            rules={[{ required: true }]}
          >
            <Select placeholder="Select a role" className="rounded-lg">
              <Option value="USER">Customer Account</Option>
              <Option value="ADMIN">System Administrator</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="w-full py-2.5 rounded-lg font-semibold tracking-wide"
            >
              Sign Up
            </Button>
          </Form.Item>
        </Form>

        <div className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-500">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default Register;
