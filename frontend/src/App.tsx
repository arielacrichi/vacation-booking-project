import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { TokenProvider } from './context/TokenContext';

import Login from './components/Login';
import Register from './components/Register';
import UserHomePage from './components/UserHomePage';
import ProtectedRoute from './components/ProtectedRoute';
import AdminHomePage from './components/AdminHomePage';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import FollowersChart from './components/FollowersChart';


const App = () => {

  const FollowersChartWrapper = () => {
    const location = useLocation();
    const { vacations, folowings } = location.state || {};

    if (!vacations || !folowings) {
      return <div>Error: Missing chart data</div>;
    }

    return <FollowersChart vacations={vacations} followings={folowings} />;
  };

  return (
    <TokenProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to='/user/homepage' />} />
          <Route path='/register' element={<Register />} />
          <Route path='/login' element={<Login />} />
          <Route path='/user/homepage'
            element={
              <ProtectedRoute>
                <UserHomePage />
              </ProtectedRoute>
            }
          />
          <Route path='/admin/homepage'
            element={
              <AdminProtectedRoute>
                <AdminHomePage />
              </AdminProtectedRoute>
            }
          />
          <Route path="/followers-chart" element={<FollowersChartWrapper />} />
        </Routes>
      </Router>
    </TokenProvider>
  )
}

export default App;
