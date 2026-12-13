import { Navigate, Outlet, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./auth/AuthContext.jsx";
import Login from "./pages/Login.jsx";

function RequireLogin() {
  return useAuth().session ? <Outlet /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireLogin />}>
          <Route path="*" element={null} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
