// import React from 'react';
// import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// import { AuthProvider, useAuth } from './context/AuthContext';
// import ProtectedRoute from './components/ProtectedRoute';
// import Layout from './components/Layout';




// // Pages
// import Login from './pages/Login';
// import Register from './pages/Register';
// import Dashboard from './pages/Dashboard';
// import Categories from './pages/Categories';
// import Products from './pages/Products';
// import Purchases from './pages/Purchases';
// import Sales from './pages/Sales';
// import Stock from './pages/Stock';
// // import Welcome from './pages/Welcome';

// // Placeholder components for other pages
// const PlaceholderPage = ({ title }) => (
//   <div>
//     <h1 className="text-2xl font-bold text-gray-800 mb-6">{title}</h1>
//     <p className="text-gray-600">This page is under development.</p>
//   </div>
// );

// const AppContent = () => {
//   const { user } = useAuth();

//   return (
//     <Routes>
//       <Route 
//         path="/login" 
//         element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
//       />
//       <Route 
//         path="/register" 
//         element={user ? <Navigate to="/dashboard" replace /> : <Register />} 
//       />
      
//       <Route path="/" element={
//         <ProtectedRoute>
//           <Layout />
//         </ProtectedRoute>
//       }>
//         <Route index element={<Navigate to="/dashboard" replace />} />
//         <Route path="dashboard" element={<Dashboard />} />
//         <Route path="categories" element={<Categories />} />
//         <Route path="products" element={<Products />} />
//         <Route path="purchases" element={<Purchases />} />
//         <Route path="sales" element={<Sales />} />
//         <Route path="stock" element={<Stock />} />
//         {/* <Route path='welcome' element={<Welcome/>} /> */}
//       </Route>
//     </Routes>
//   );
// };

// function App() {
//   return (
//     <Router>
//       <AuthProvider>
//         <AppContent />
//       </AuthProvider>
//     </Router>
//   );
// }

// export default App;





import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Purchases from './pages/Purchases';
import Sales from './pages/Sales';
import Stock from './pages/Stock';

const AppContent = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" replace /> : <Login />} 
      />
      <Route 
        path="/register" 
        element={user ? <Navigate to="/dashboard" replace /> : <Register />} 
      />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="categories" element={<Categories />} />
        <Route path="products" element={<Products />} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="sales" element={<Sales />} />
        <Route path="stock" element={<Stock />} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
