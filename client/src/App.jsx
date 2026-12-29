import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { About } from "./pages/About";
import Admin from "./pages/Admin";
import { Contact } from "./pages/Contact";
import { Donation } from "./pages/Donation";
import { Doner } from "./pages/Doner";
import { Error } from "./pages/Error";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Receiver } from "./pages/Receiver";
import { Register } from "./pages/Register";
import { Service } from "./pages/Service";
import { getStoredUser } from "./auth";

const useRoleRedirect = (role) => {
  const user = getStoredUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to={role === "admin" ? "/login/admin" : "/login"} replace state={{ from: location.pathname }} />;
  }
  if (user.role !== role) {
    const home = user.role === "admin" ? "/admin" : user.role === "donor" ? "/doner" : "/receiver";
    return <Navigate to={home} replace />;
  }
  return null;
};

const DonorPage = () => {
  const redirect = useRoleRedirect("donor");
  return redirect || <Doner />;
};

const DonationPage = () => {
  const redirect = useRoleRedirect("donor");
  return redirect || <Donation />;
};

const ReceiverPage = () => {
  const redirect = useRoleRedirect("receiver");
  return redirect || <Receiver />;
};

const AdminPage = () => {
  const redirect = useRoleRedirect("admin");
  return redirect || <Admin />;
};

const App = () => (
  <BrowserRouter>
    <Navbar />
    <main className="app-content">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/service" element={<Service />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/login/admin" element={<Login />} />
        <Route path="/doner" element={<DonorPage />} />
        <Route path="/donor" element={<DonorPage />} />
        <Route path="/receiver" element={<ReceiverPage />} />
        <Route path="/donation" element={<DonationPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Error />} />
      </Routes>
    </main>
    <Footer />
  </BrowserRouter>
);

export default App;
