import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CityProvider } from './context/CityContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CafesList from './pages/CafesList';
import CafeDetail from './pages/CafeDetail';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <CityProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/cafes" element={<CafesList />} />
                <Route path="/cafes/:id" element={<CafeDetail />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </CityProvider>
    </AuthProvider>
  );
}

export default App;

