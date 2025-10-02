import React, { useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../components/Admin/AdminLayout";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  Users,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

const AdminDashboard = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || user?.role !== "admin")) {
      navigate("/", {
        state: {
          message: "Access denied. Admin privileges required.",
        },
      });
    }
  }, [isAuthenticated, isLoading, user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null; // Will redirect in useEffect
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<DashboardHome />} />
        <Route path="/posts" element={<AdminPosts />} />
        <Route path="/comments" element={<AdminComments />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="/analytics" element={<AdminAnalytics />} />
        <Route path="/settings" element={<AdminSettings />} />
      </Routes>
    </AdminLayout>
  );
};

// Dashboard Home Component
const DashboardHome = () => {
  const stats = [
    {
      name: "Total Posts",
      value: "1,234",
      change: "+12%",
      changeType: "increase",
      icon: FileText,
    },
    {
      name: "Total Comments",
      value: "5,678",
      change: "+8%",
      changeType: "increase",
      icon: MessageSquare,
    },
    {
      name: "Active Users",
      value: "890",
      change: "+5%",
      changeType: "increase",
      icon: Users,
    },
    {
      name: "Page Views",
      value: "45,678",
      change: "+15%",
      changeType: "increase",
      icon: TrendingUp,
    },
  ];

  const recentActivity = [
    {
      id: 1,
      type: "post",
      action: "New post published",
      user: "John Doe",
      time: "2 hours ago",
    },
    {
      id: 2,
      type: "comment",
      action: "Comment reported",
      user: "Jane Smith",
      time: "4 hours ago",
    },
    {
      id: 3,
      type: "user",
      action: "New user registered",
      user: "Bob Johnson",
      time: "6 hours ago",
    },
    {
      id: 4,
      type: "post",
      action: "Post updated",
      user: "Alice Brown",
      time: "8 hours ago",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center">
          <LayoutDashboard className="mr-3" size={32} />
          Admin Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's what's happening with your blog platform.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Icon className="h-8 w-8 text-primary-600" />
                </div>
                <div className="ml-4 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      <div
                        className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === "increase"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {stat.change}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivity.map((activity) => (
            <div
              key={activity.id}
              className="px-6 py-4 flex items-center justify-between"
            >
              <div className="flex items-center">
                <div
                  className={`flex-shrink-0 w-2 h-2 rounded-full ${
                    activity.type === "post"
                      ? "bg-blue-500"
                      : activity.type === "comment"
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.action}
                  </p>
                  <p className="text-sm text-gray-500">by {activity.user}</p>
                </div>
              </div>
              <div className="text-sm text-gray-500">{activity.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Placeholder components for other admin pages
const AdminPosts = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Posts</h1>
    <p className="text-gray-600">Post management interface coming soon...</p>
  </div>
);

const AdminComments = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Comments</h1>
    <p className="text-gray-600">Comment management interface coming soon...</p>
  </div>
);

const AdminUsers = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Users</h1>
    <p className="text-gray-600">User management interface coming soon...</p>
  </div>
);

const AdminAnalytics = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Analytics</h1>
    <p className="text-gray-600">Analytics dashboard coming soon...</p>
  </div>
);

const AdminSettings = () => (
  <div>
    <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>
    <p className="text-gray-600">Admin settings coming soon...</p>
  </div>
);

export default AdminDashboard;
