import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter, Route, Routes } from 'react-router';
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


createRoot(document.getElementById('root')).render(
    <>
      <ToastContainer />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<ProtectedRoute><Login /></ProtectedRoute>} />
          <Route path="/register" element={<ProtectedRoute><Register /></ProtectedRoute>} />
          <Route path="/tracker" element={<PrivateRoute><Tracker /></PrivateRoute>} />
          <Route path="/movie/:id" element={<MovieDetails />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="shows" element={<Shows />} />
          <Route path="/show/:id" element={<ShowDetails />} />
          <Route path="/subscriptions" element={<Subscription />} />
          <Route path="/profile" element={<MyProfile />} />
        </Routes>
      </BrowserRouter> 
    </>
)
