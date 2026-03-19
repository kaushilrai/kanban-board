import Header from "../components/common/Header";
import Footer from "../components/common/Footer";
import "../styles/authLayout.css";
import landingImg from "../components/common/images/landing-page.png";

const AuthLayout = ({ children }) => {
  return (
    <div className="auth-page">
      <Header />

      <main className="auth-content">
        {/* LEFT - TEXT */}
        <section className="auth-hero auth-text">
          <div className="auth-text-content">
            <h1 className="app-title">Kanban Project</h1>
            <p className="app-tagline">Plan • Track • Deliver</p>

            <div className="app-description">
              <p>A visual workflow management system</p>
              <p>designed for structured teams and</p>
              <p>clear task execution.</p>
            </div>
          </div>
        </section>

        {/* CENTER - IMAGE */}
        <section className="auth-hero auth-image">
          <div className="auth-hero-content">
            <img
              src={landingImg}
              alt="Kanban landing"
              className="auth-hero-image"
            />
          </div>
        </section>

        {/* RIGHT - LOGIN */}
        <section className="auth-form-wrapper">
          {children}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AuthLayout;
