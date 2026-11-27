import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/global/Navbar";
import Home from "./pages/Home";
import Info from "./pages/Info";
import Partners from "./pages/Partners";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Quiz from "./pages/Quiz";
import Footer from "./components/global/Footer";
import AboutDevTeam from "./pages/AboutDevTeam";
import Team from "./pages/Team";
import SessionMgmt from "./components/Admin/SessionMgmt";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";
import QuestionsDatabase from "./components/Admin/QuestionsDatabase";
import AccountMgmt from "./components/Admin/AccountMgmt";
import InGameMgmt from "./components/Admin/InGameMgmt";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import AboutUs from "./pages/AboutUs";
import TeamMgmt from "./components/Admin/TeamMgmt";
import { AuthProvider } from "./api/context/AuthContext";
import ProtectedRoute from "./components/global/ProtectedRoute";
import TermsOfUse from "./pages/TermsOfUse";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import ScrollToTop from "./components/global/ScrollToTop";
import Regie from "./pages/Regie";

function App() {
  return (
    <main className=" bg-(--bg-color) text-(--font-color) ContentFooterContainer flex flex-col justify-between min-h-dvh ">
      <BrowserRouter>
        <AuthProvider>
          <Navbar />
          <ScrollToTop />
          <Routes>
            {/* publiques */}
            <Route path="/" element={<Home />} />
            <Route path="/info" element={<Info />} />
            <Route path="/partners" element={<Partners />} />
            <Route path="/login" element={<Login />} />
            <Route path="/devteam" element={<AboutDevTeam />} />
            <Route path="/aboutus" element={<AboutUs />} />
            <Route path="/verify_email" element={<VerifyEmail />} />
            <Route path="/forgot_password" element={<ForgotPassword />} />
            <Route
              path="/reset_password/:uid/:token"
              element={<ResetPassword />}
            />
            <Route path="/terms" element={<TermsOfUse />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/cookies" element={<CookiePolicy />} />

            {/* connectés, tous rôles */}
            <Route
              element={
                <ProtectedRoute allow={["superuser", "regie", "player"]} />
              }
            >
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* connectés */}
            <Route element={<ProtectedRoute allow={["player"]} />}>
              <Route path="/team" element={<Team />} />
            </Route>

            {/* admin */}
            <Route element={<ProtectedRoute allow={["superuser"]} />}>
              <Route path="/admin" element={<Admin />} />
              <Route path="/ingame-mgmt" element={<InGameMgmt />} />
            </Route>

            {/* arégie */}
            <Route element={<ProtectedRoute allow={["regie"]} />}>
              <Route path="/admin" element={<Regie />} />
            </Route>

            {/* admin uniquement */}
            <Route element={<ProtectedRoute allow={["superuser"]} />}>
              <Route path="/database" element={<QuestionsDatabase />} />
              <Route path="/account-mgmt" element={<AccountMgmt />} />
              <Route path="/session-mgmt" element={<SessionMgmt />} />
              <Route path="/team-mgmt" element={<TeamMgmt />} />
            </Route>

            <Route path="/*" element={<NotFound />} />
          </Routes>
          <Footer />
        </AuthProvider>
      </BrowserRouter>
    </main>
  );
}

export default App;
