import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Layout from "./components/Layout/Layout";
import LoadingSpinner from "./components/UI/LoadingSpinner";

// Lazy load pages for better performance
const Home = React.lazy(() => import("./pages/Home"));
const Login = React.lazy(() => import("./pages/Login"));
const Register = React.lazy(() => import("./pages/Register"));
const PostDetail = React.lazy(() => import("./pages/PostDetail"));
const CreatePost = React.lazy(() => import("./pages/CreatePost"));
const EditPost = React.lazy(() => import("./pages/EditPost"));
const Profile = React.lazy(() => import("./pages/Profile"));
const MyPosts = React.lazy(() => import("./pages/MyPosts"));
const Settings = React.lazy(() => import("./pages/Settings"));
const AdminDashboard = React.lazy(() => import("./pages/AdminDashboard"));
const NotFound = React.lazy(() => import("./pages/NotFound"));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <React.Suspense
            fallback={
              <div className="flex justify-center items-center min-h-[400px]">
                <LoadingSpinner size="lg" />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/post/:slug" element={<PostDetail />} />
              <Route path="/create-post" element={<CreatePost />} />
              <Route path="/edit-post/:id" element={<EditPost />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/my-posts" element={<MyPosts />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/admin/*" element={<AdminDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </React.Suspense>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
