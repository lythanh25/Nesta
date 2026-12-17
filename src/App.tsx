import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { FeedbackProvider } from "./components/feedback/FeedbackProvider";
import { ensureAdminSeedData } from "./utils/adminData";

import ScrollToTop from "./components/ScrollToTop";
import MainLayout from "./components/layout/MainLayout";

import Home from "./pages/Home/Home";
import Products from "./pages/Products/Products";
import ProductDetail from "./pages/ProductDetail/ProductDetail";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import Profile from "./pages/Profile/Profile";
import About from "./pages/About/About";

import RequireAdmin from "./components/auth/RequireAdmin";
import AdminLayout from "./components/layout/AdminLayout";

import Dashboard from "./pages/Admin/Dashboard";
import AdminLogin from "./pages/Admin/Login";
import UserLogin from "./pages/Auth/Login";
import UserRegister from "./pages/Auth/Register";

import AdminProducts from "./pages/Admin/AdminProducts";
import AdminOrders from "./pages/Admin/AdminOrders";
import AdminCustomers from "./pages/Admin/AdminCustomers";
import AdminEmployees from "./pages/Admin/AdminEmployees";
import AdminArticles from "./pages/Admin/AdminArticles";
import AdminProfile from "./pages/Admin/AdminProfile";

function App() {
  useEffect(() => {
    ensureAdminSeedData();
  }, []);

  return (
    <FeedbackProvider>
      <BrowserRouter basename="/Nesta">
        <ScrollToTop />

        <Routes>
          {/* Đăng nhập và đăng ký khách hàng */}
          <Route path="/login" element={<UserLogin />} />
          <Route path="/register" element={<UserRegister />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Khu vực quản trị được bảo vệ */}
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="customers" element={<AdminCustomers />} />
              <Route path="employees" element={<AdminEmployees />} />
              <Route path="articles" element={<AdminArticles />} />
              <Route path="profile" element={<AdminProfile />} />
            </Route>
          </Route>

          {/* Website khách hàng */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/about" element={<About />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FeedbackProvider>
  );
}

export default App;
