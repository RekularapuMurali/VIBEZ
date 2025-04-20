import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPlay, 
  faPause, 
  faStepBackward, 
  faStepForward,
  faVolumeUp,
  faVolumeMute,
  faHeart,
  faRandom,
  faSyncAlt,
  faArrowLeft
} from '@fortawesome/free-solid-svg-icons';
import toast, { Toaster } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import '../stylehomepage.css';

const LikedSongs = () => {
  const navigate = useNavigate();
  const [likedSongs, setLikedSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [seekTime, setSeekTime] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [duration, setDuration] = useState(0);

  const audioRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    loadLikedSongs();
  }, []);

  const loadLikedSongs = () => {
    const storedLikedSongs = localStorage.getItem('likeData');
    if (storedLikedSongs) {
      setLikedSongs(JSON.parse(storedLikedSongs));
    }
  };

  const handlePlayPause = (song) => {
    if (!song) return;

    if (currentSong?.id === song.id) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
      if (audioRef.current) {
        audioRef.current.src = song.downloadUrl[4].url;
        audioRef.current.load();
        setTimeout(() => {
          audioRef.current.play();
        }, 100);
      }
    }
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

  const handleUnlike = (song) => {
    const updatedLikedSongs = likedSongs.filter(s => s.id !== song.id);
    setLikedSongs(updatedLikedSongs);
    localStorage.setItem('likeData', JSON.stringify(updatedLikedSongs));
    toast.success('Removed from favorites');
  };

  const handleTimeUpdate = () => {
    if (!isSeeking && audioRef.current) {
      setSeekTime(audioRef.current.currentTime);
    }
  };

  const handleSeek = (e) => {
    const newTime = e.target.value;
    setSeekTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleSeekStart = () => {
    setIsSeeking(true);
  };

  const handleSeekEnd = () => {
    setIsSeeking(false);
  };

  const formatTime = (time) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="home-container">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="liked-songs-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <h1>Liked Songs</h1>
      </div>

      {/* Songs Grid */}
      <div className="content">
        {likedSongs.length === 0 ? (
          <div className="no-liked-songs">
            <p>No liked songs yet</p>
          </div>
        ) : (
          <div className="songs-grid">
            {likedSongs.map((song) => (
              <div key={song.id} className="song-card">
                <img src={song.image[2].url} alt={song.name} />
                <div className="song-info">
                  <h3>{song.name}</h3>
                  <p>{song.artists.primary.map(artist => artist.name).join(", ")}</p>
                </div>
                <button
                  className="unlike-button"
                  onClick={() => handleUnlike(song)}
                >
                  <FontAwesomeIcon icon={faHeart} />
                </button>
                <button
                  className="play-button"
                  onClick={() => handlePlayPause(song)}
                >
                  <FontAwesomeIcon icon={currentSong?.id === song.id && isPlaying ? faPause : faPlay} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Audio Player */}
      {currentSong && (
        <div className="audio-player">
          <div className="player-left">
            <img src={currentSong.image[2].url} alt={currentSong.name} />
            <div className="song-info">
              <h3>{currentSong.name}</h3>
              <p>{currentSong.artists.primary.map(artist => artist.name).join(", ")}</p>
            </div>
          </div>

          <div className="player-center">
            <div className="controls">
              <button onClick={() => {}}>
                <FontAwesomeIcon icon={faRandom} />
              </button>
              <button onClick={() => {}}>
                <FontAwesomeIcon icon={faStepBackward} />
              </button>
              <button onClick={() => handlePlayPause(currentSong)}>
                <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} />
              </button>
              <button onClick={() => {}}>
                <FontAwesomeIcon icon={faStepForward} />
              </button>
              <button onClick={() => {}}>
                <FontAwesomeIcon icon={faSyncAlt} />
              </button>
            </div>

            <div className="progress-bar">
              <span>{formatTime(seekTime)}</span>
              <input
                type="range"
                min="0"
                max={duration}
                value={seekTime}
                onChange={handleSeek}
                onMouseDown={handleSeekStart}
                onMouseUp={handleSeekEnd}
                ref={progressRef}
              />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="player-right">
            <button onClick={toggleMute}>
              <FontAwesomeIcon icon={isMuted ? faVolumeMute : faVolumeUp} />
            </button>
            <input
              type="range"
              min="0"
              max="100"
              value={volume * 100}
              onChange={handleVolumeChange}
            />
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
      />
    </div>
  );
};

export default LikedSongs; 