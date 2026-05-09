import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import {ToastContainer} from "react-toastify";
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Tracker from "./components/Tracker";
import PrivateRoute from './components/PrivateRoute.jsx';
import MovieDetails from './components/MovieDetails.jsx';
import MoviesPage from './components/MoviesPage.jsx';
import Shows from './components/Shows.jsx';
import ShowDetails from './components/ShowDetails.jsx';
import Subscription from './components/Subscription.jsx';
import MyProfile from './components/Myprofile.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import AdminMovies from './components/AdminMovies.jsx';
import AdminShows from './components/AdminShows.jsx';
import AdminUsers from './components/AdminUsers.jsx';
import AdminRoute from './components/AdminRoute.jsx';
import AdminAnalytics from './components/AdminAnalytics.jsx';



createRoot(document.getElementById('root')).render(
    <>
      <ToastContainer />
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<App />} />
          <Route path="/login" element={<ProtectedRoute><Login /></ProtectedRoute>} />
          <Route path="/register" element={<ProtectedRoute><Register /></ProtectedRoute>} />

          {/* User Routes */}
          <Route path="/dashboard" element={<PrivateRoute><Tracker /></PrivateRoute>} />
          <Route path="/tracker" element={<Navigate to="/dashboard" replace />} />
          <Route path="/movie/:id" element={<MovieDetails />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="shows" element={<Shows />} />
          <Route path="/show/:id" element={<ShowDetails />} />
          <Route path="/subscriptions" element={<Subscription />} />
          <Route path="/profile" element={<MyProfile />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/movies" element={<AdminRoute><AdminMovies /></AdminRoute>} />
          <Route path="/admin/shows" element={<AdminRoute><AdminShows /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
          <Route path="/admin/analytics" element={<AdminRoute><AdminAnalytics /></AdminRoute>} />
        </Routes>

      </BrowserRouter> 
    </>
)
