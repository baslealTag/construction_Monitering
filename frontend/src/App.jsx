import { Routes, Route } from "react-router-dom";
import { LoginForm } from "./components/login-form";
import Dashboard from "./pages/Dashboard";
import RegisterUsr from "./pages/RegisterUsr";
import ProtectedRoutes from "./ProtectedRoutes";

function App() {
  const token = sessionStorage.getItem("token");
  return (
    <Routes>
      {/* <Route path="/" element={<Navigate to="/login" replace />} /> */}
      <Route
        path="/login"
        element={
          <div className="flex items-center justify-center min-h-screen">
            <LoginForm />
          </div>
        }
      />
      <Route element={<ProtectedRoutes token={token} />}>
        <Route path="/*" element={<Dashboard />} />
      </Route>
      {/* <Route path="/register_user" element={<RegisterUsr />} /> */}
    </Routes>
  );
}

export default App;
