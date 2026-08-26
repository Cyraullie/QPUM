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
        <Route path="/devteam" element={<AboutDevTeam />}></Route>
        <Route path="/*" element={<NotFound />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

export default App;
