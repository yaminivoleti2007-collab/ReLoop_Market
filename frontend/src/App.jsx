
import { Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/CategoriesTemp';
import FeaturedMaterials from './components/FeaturedMaterials';
import Footer from './components/Footer';

import Login from './pages/Login';
import SupplierRegister from './pages/SupplierRegister';
import BuyerRegister from './pages/BuyerRegister';
import VerifierLogin from './pages/VerifierLogin';
import Register from './pages/Register';

import './App.css';

function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <Categories />
      <FeaturedMaterials />
      <Footer />
    </>
  );
}

function App() {
  return (
    <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/supplier/register" element={<SupplierRegister />} />
  <Route path="/buyer/register" element={<BuyerRegister />} />
  <Route path="/verifier/login" element={<VerifierLogin />} />
</Routes>
  );
}

export default App;
