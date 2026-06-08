import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Alert, Card } from 'antd';
import { MailOutlined, LockOutlined, ShoppingOutlined } from '@ant-design/icons';
import { useAuthStore } from '@store/authStore';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const { login, loading, error, clearError, isAuthenticated } = useAuthStore();

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate, clearError]);

  const onFinish = async (values: any) => {
    const success = await login({
      email: values.email,
      password: values.password,
    });
    if (success) {
      navigate('/');
    }
  };

  const handleQuickFill = (email: string) => {
    form.setFieldsValue({
      email,
      password: 'password',
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-500 via-indigo-600 to-purple-800 py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative blurred circles for background */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-violet-400 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-2xl opacity-40 animate-pulse delay-75"></div>

      <Card className="w-full max-w-md bg-white/90 backdrop-blur-xl border border-white/20 shadow-2xl rounded-2xl p-6 sm:p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-violet-600 text-white p-3 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/30">
            <ShoppingOutlined className="text-3xl" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-800 tracking-tight">Welcome Back</h2>
          <p className="mt-2 text-sm text-slate-500">Sign in to your e-commerce account</p>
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

        <Form
          form={form}
          name="login_form"
          onFinish={onFinish}
          layout="vertical"
          requiredMark={false}
          size="large"
        >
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
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-slate-400 mr-2" />}
              placeholder="Password"
              className="rounded-lg py-2.5"
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="w-full py-2.5 rounded-lg font-semibold tracking-wide"
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>

        {/* Demo Accounts Presets */}
        <div className="mt-6 border-t border-slate-200 pt-6 text-center">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">
            Quick Fill Demo Accounts
          </span>
          <div className="flex justify-center gap-3">
            <Button 
              size="small" 
              className="text-xs bg-slate-100 border border-slate-200 text-slate-700 hover:text-violet-600"
              onClick={() => handleQuickFill('user@ecommerce.com')}
            >
              Customer Account
            </Button>
            <Button 
              size="small" 
              className="text-xs bg-slate-100 border border-slate-200 text-slate-700 hover:text-violet-600"
              onClick={() => handleQuickFill('admin@ecommerce.com')}
            >
              Admin Account
            </Button>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-slate-500">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-violet-600 hover:text-violet-500">
            Sign up now
          </Link>
        </div>
      </Card>
    </div>
  );
};

export default Login;
