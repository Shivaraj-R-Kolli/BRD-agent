import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AllProjectsPage from "./Pages/AllProjectsPage";
import NewProjectPage from "./Pages/NewProjectPage";
import Sidebar from "./Pages/Sidebar";

function App() {
  return (
    <Router>
      <div className="project-management">
        <Sidebar />
        <Routes>
          <Route path="/" element={<AllProjectsPage />} />
          <Route path="/new-project" element={<NewProjectPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
