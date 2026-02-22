import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AudioPlayerContext = createContext();

export const AudioPlayerProvider = ({ children }) => {
  const navigate = useNavigate();
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [seekTime, setSeekTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const audioRef = useRef(null);

  // Load saved state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('audioPlayerState');
    if (savedState) {
      const { currentSong, volume, isMuted } = JSON.parse(savedState);
      setCurrentSong(currentSong);
      setVolume(volume);
      setIsMuted(isMuted);
    }
  }, []);

  // Save state to localStorage when it changes
  useEffect(() => {
    if (currentSong) {
      localStorage.setItem('audioPlayerState', JSON.stringify({
        currentSong,
        volume,
        isMuted
      }));
    }
  }, [currentSong, volume, isMuted]);

  const updateRecentlyPlayed = (song) => {
    let recentSongs = JSON.parse(localStorage.getItem('recentlyPlayed') || '[]');
    
    // Remove the song if it already exists
    recentSongs = recentSongs.filter(s => s.id !== song.id);
    
    // Add the song to the beginning of the array
    recentSongs.unshift(song);
    
    // Keep only the last 50 songs
    if (recentSongs.length > 50) {
      recentSongs = recentSongs.slice(0, 50);
    }
    
    localStorage.setItem('recentlyPlayed', JSON.stringify(recentSongs));
  };

  const playSong = (song, songList = [], index = 0) => {
    setCurrentSong(song);
    setPlaylist(songList);
    setCurrentIndex(index);
    setIsPlaying(true);
    
    if (audioRef.current) {
      audioRef.current.src = song.downloadUrl[4].url;
      audioRef.current.load();
      audioRef.current.play().catch(error => {
        console.error('Playback failed:', error);
        toast.error('Failed to play song');
      });
    }

    // Update recently played songs
    updateRecentlyPlayed(song);
  };

  const togglePlayPause = () => {
    if (!currentSong) return;

    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value) / 100;
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      if (audioRef.current) {
        audioRef.current.volume = volume;
      }
      setIsMuted(false);
    } else {
      if (audioRef.current) {
        audioRef.current.volume = 0;
      }
      setIsMuted(true);
    }
  };

  const handleSeek = (e) => {
    const newTime = e.target.value;
    setSeekTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setSeekTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    if (isRepeat) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } else {
      handleNext();
    }
  };

  const handleNext = () => {
    if (!playlist.length) return;
    
    let nextIndex;
    if (isShuffle) {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = (currentIndex + 1) % playlist.length;
    }
    
    const nextSong = playlist[nextIndex];
    playSong(nextSong, playlist, nextIndex);
  };

  const handlePrevious = () => {
    if (!playlist.length) return;
    
    let prevIndex;
    if (isShuffle) {
      prevIndex = Math.floor(Math.random() * playlist.length);
    } else {
      prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    }
    
    const prevSong = playlist[prevIndex];
    playSong(prevSong, playlist, prevIndex);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <AudioPlayerContext.Provider value={{
      currentSong,
      isPlaying,
      volume,
      isMuted,
      seekTime,
      duration,
      isShuffle,
      isRepeat,
      playlist,
      currentIndex,
      audioRef,
      playSong,
      togglePlayPause,
      handleVolumeChange,
      toggleMute,
      handleSeek,
      handleTimeUpdate,
      handleLoadedMetadata,
      handleEnded,
      handleNext,
      handlePrevious,
      formatTime,
      setIsShuffle,
      setIsRepeat
    }}>
      {children}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />
    </AudioPlayerContext.Provider>
  );
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
}; 