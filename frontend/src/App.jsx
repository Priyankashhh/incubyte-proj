import { MotionConfig } from "framer-motion";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth/AuthContext.jsx";
import Backdrop from "./components/Backdrop.jsx";
import Footer from "./components/Footer.jsx";
import Masthead from "./components/Masthead.jsx";
import { CityProvider } from "./lib/CityContext.jsx";
import AdminEvents from "./pages/AdminEvents.jsx";
import Events from "./pages/Events.jsx";
import Login from "./pages/Login.jsx";
import MyBookings from "./pages/MyBookings.jsx";

function RequireLogin() {
  if (!useAuth().session) return <Navigate to="/login" replace />;
  return (
    <>
      <Masthead />
      <main id="content">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

// Cosmetic: the server answers 403 to anyone who is not an admin.
function RequireAdmin() {
  return useAuth().session.role === "admin" ? <Outlet /> : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CityProvider>
          <Backdrop />
      <Routes>
        <Route path="/login" element={<Login key="login" />} />
        <Route path="/register" element={<Login key="register" register />} />
        <Route element={<RequireLogin />}>
          <Route path="/" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminEvents />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
        </CityProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
