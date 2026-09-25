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
import QuestionsDatabase from "./components/Quiz/superUser/QuestionsDatabase";
import AccountMgmt from "./components/Quiz/superUser/AccountMgmt";
import SessionMgmt from "./components/Quiz/superUser/SessionMgmt";
import InGameMgmt from "./components/Quiz/superUser/InGameMgmt";
import Admin from "./pages/Admin";
import Profile from "./pages/Profile";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/info" element={<Info />} />
        <Route path="/partners" element={<Partners />} />
        <Route path="/login" element={<Login />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/team" element={<Team />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/devteam" element={<AboutDevTeam />}></Route>
        <Route path="/database" element={<QuestionsDatabase />} />
        <Route path="/account-mgmt" element={<AccountMgmt />} />
        <Route path="/session-mgmt" element={<SessionMgmt />} />
        <Route path="/ingame-mgmt" element={<InGameMgmt />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
