import Header from "../../components/common/Header";
import Footer from "../../components/common/Footer";
import { Outlet } from "react-router-dom";
import "../styles/employeeDashboard.css";

/* Layout wrapper for employee routes */
const EmployeeLayout = () => {
  return (
    <div className="app-layout">
      <Header />

      <main className="app-content">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default EmployeeLayout;
