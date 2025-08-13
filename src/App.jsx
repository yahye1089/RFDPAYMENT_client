import { Routes, Route, Navigate } from "react-router-dom";
import { Dashboard, Auth } from "@/layouts";

const PrivateRoute = ({ children, allowedRoles = ['user', 'admin'] }) => {
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user"));
  
  if (!token) {
    return <Navigate to="/auth/sign-in" replace />;
  }

  if (!allowedRoles.includes(user?.userType)) {
    return <Navigate to="/not-authorized" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      <Route
        path="/dashboard/*"
        element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <PrivateRoute allowedRoles={['admin']}>
            <Dashboard />
          </PrivateRoute>
        }
      />
      <Route path="/auth/*" element={<Auth />} />
      <Route path="/not-authorized" element={<div>Not Authorized</div>} />
      <Route path="*" element={<Navigate to="/auth/sign-in" replace />} />
    </Routes>
  );
}

export default App;