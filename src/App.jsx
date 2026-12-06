import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CareerCopilot from './components/CareerCopilot';
import Home from './pages/Home';
import AtsResume from './pages/AtsResume';
import ResumeBuilder from './pages/ResumeBuilder';
import MockInterview from './pages/MockInterview';
import PortfolioInterface from './pages/PortfolioInterface';
import CareerRoadmap from './pages/CareerRoadmap';
import AiOutreach from './pages/AiOutreach';
import SelfIntro from './pages/SelfIntro';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/ats-resume" element={<AtsResume />} />
            <Route path="/resume-builder" element={<ResumeBuilder />} />
            <Route path="/mock-interview" element={<MockInterview />} />
            <Route path="/portfolio" element={<PortfolioInterface />} />
            <Route path="/portfolio/:username" element={<PortfolioInterface />} />
            <Route path="/career-roadmap" element={<CareerRoadmap />} />
            <Route path="/ai-outreach" element={<AiOutreach />} />
            <Route path="/self-intro" element={<SelfIntro />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </main>
        <Footer />
        <CareerCopilot />
      </div>
    </Router>
  );
}

export default App;
