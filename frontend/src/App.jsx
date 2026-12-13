import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth/AuthContext.jsx";
import Masthead from "./components/Masthead.jsx";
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
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login key="login" />} />
        <Route path="/register" element={<Login key="register" register />} />
        <Route element={<RequireLogin />}>
          <Route path="/" element={<Events />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
