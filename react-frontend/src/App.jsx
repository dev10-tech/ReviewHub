import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AIChat from './components/AIChat';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Categories from './pages/Categories';
import CategoryPage from './pages/CategoryPage';
import WriteReview from './pages/WriteReview';
import Business from './pages/Business';
import About from './pages/About';
import Company from './pages/Company';
import Search from './pages/Search';
import Analytics from './pages/Analytics';

// Helper component to protect authenticated routes
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem('reviewhub_user');
  if (!user) {
    return <Navigate to="/signup" replace />;
  }
  return children;
};

// Helper component to redirect logged-in users away from auth pages
const PublicRoute = ({ children }) => {
  const user = localStorage.getItem('reviewhub_user');
  if (user) {
    return <Navigate to="/" replace />;
  }
  return children;
};

const DummyPage = ({ title }) => (
  <div style={{ padding: '100px 20px', textAlign: 'center', minHeight: '60vh' }}>
    <h2>{title}</h2>
    <p>Coming soon!</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"            element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/login"       element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup"      element={<PublicRoute><Signup /></PublicRoute>} />
        <Route path="/categories"  element={<ProtectedRoute><Categories /></ProtectedRoute>} />
        <Route path="/category"    element={<ProtectedRoute><CategoryPage /></ProtectedRoute>} />
        <Route path="/write-review" element={<ProtectedRoute><WriteReview /></ProtectedRoute>} />
        <Route path="/company"     element={<ProtectedRoute><Company /></ProtectedRoute>} />
        <Route path="/business"    element={<ProtectedRoute><Business /></ProtectedRoute>} />
        <Route path="/about"       element={<About />} />
        <Route path="/search"      element={<ProtectedRoute><Search /></ProtectedRoute>} />
        <Route path="/blog"        element={<DummyPage title="Blog — Coming Soon" />} />
        <Route path="/analytics"   element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
      </Routes>
      <Footer />
      <AIChat />
    </BrowserRouter>
  );
}

export default App;
