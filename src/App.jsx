import React from "react";
import { Route, Routes, useLocation, Navigate } from "react-router-dom";
import { AudioPlayerProvider } from "./context/AudioPlayerContext";
import PersistentAudioPlayer from "./components/PersistentAudioPlayer";
import Playlist from "./components/Playlist";
import PlaylistDetails from "./components/PlaylistDetails";
import Artists from "./components/Artists";
import ArtistsDetails from "./components/ArtistsDetails";
import Download from "./components/Download";
import Home from "./components/Home";
import AlbumDetails from "./components/AlbumDetails";
import Album from "./components/Album";
import Songs from "./components/Songs";
import Likes from "./components/Likes";
import SongDetails from "./components/SongDetails";
import Import from "./components/Import";
import Library from "./components/Library";
import Contact from "./components/Contact";
import Vibes2025 from "./components/Vibes2025";
import Login from "./components/Login";
import Signup from "./components/Signup";
import About from "./components/About";

// Add demo user to session storage for testing
if (!sessionStorage.getItem('currentUser')) {
  sessionStorage.setItem('currentUser', JSON.stringify({
    id: '1',
    name: 'Demo User',
    email: 'demo@example.com'
  }));
}

// PrivateRoute component to handle authentication
const PrivateRoute = ({ children }) => {
  const currentUser = sessionStorage.getItem('currentUser');
  return currentUser ? children : <Navigate to="/login" />;
};

const App = () => {
  const location = useLocation();
  
  // List of routes where we don't want to show the audio player
  const hidePlayerRoutes = ['/login', '/signup'];
  
  // Check if current route should hide the player
  const shouldShowPlayer = !hidePlayerRoutes.includes(location.pathname);

  return (
    <AudioPlayerProvider>
      <div className="w-full h-screen">
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Protected routes */}
          <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
          <Route path="/songs" element={<PrivateRoute><Songs /></PrivateRoute>} />
          <Route path="/songs/details/:id" element={<PrivateRoute><SongDetails /></PrivateRoute>} />
          <Route path="/album" element={<PrivateRoute><Album /></PrivateRoute>} />
          <Route path="/albums/details/:id" element={<PrivateRoute><AlbumDetails /></PrivateRoute>} />
          <Route path="/download" element={<PrivateRoute><Download /></PrivateRoute>} />
          <Route path="/playlist" element={<PrivateRoute><Playlist /></PrivateRoute>} />
          <Route path="/playlist/details/:id" element={<PrivateRoute><PlaylistDetails /></PrivateRoute>} />
          <Route path="/artists" element={<PrivateRoute><Artists /></PrivateRoute>} />
          <Route path="/artists/details/:id" element={<PrivateRoute><ArtistsDetails /></PrivateRoute>} />
          <Route path="/likes" element={<PrivateRoute><Likes /></PrivateRoute>} />
          <Route path="/import" element={<PrivateRoute><Import /></PrivateRoute>} />
          <Route path="/library" element={<PrivateRoute><Library /></PrivateRoute>} />
          <Route path="/contact" element={<PrivateRoute><Contact /></PrivateRoute>} />
          <Route path="/2025-vibes" element={<PrivateRoute><Vibes2025 /></PrivateRoute>} />
          <Route path="/about" element={<PrivateRoute><About /></PrivateRoute>} />
        </Routes>
        {shouldShowPlayer && <PersistentAudioPlayer />}
      </div>
    </AudioPlayerProvider>
  );
};

export default App;
