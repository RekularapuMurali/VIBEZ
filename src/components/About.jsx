import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const About = () => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 1,scale: 1}}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
      className="w-full h-screen bg-black"
    >
      <div className="w-full bg-black fixed z-[99] backdrop-solid-xl flex items-center gap-3 sm:h-[7vh] h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-cyan-300 square-full ri-arrow-left-line"
        ></i>
        <img className="w-[140px] rounded-full" src="/logo3.jpg" alt="Logo" />
      </div>

      <div className="pt-[10vh] pb-[30vh] bg-gray-950 overflow-y-auto h-[90vh]">
        <h1 className="text-4xl text-cyan-300 text-center font-black mb-8">About VIBEZ</h1>

        {/* Project Description */}
        <div className="p-5 mb-8">
          <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
            <i className="fas fa-music"></i> About the Project
          </h2>
          <div className="p-6 rounded-lg text-white" style={{ backgroundColor: '#031B28' }}>
            <p className="mb-4">
              The Ultimate Songs is a modern music streaming web application that provides users with a seamless music listening experience. Built with React and powered by the JioSaavn API, it offers a wide range of features including:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>High-quality music streaming</li>
              <li>Recently played songs tracking</li>
              <li>Song suggestions based on listening history</li>
              <li>Responsive design for all devices</li>
              <li>Modern and intuitive user interface</li>
              <li>able to view live lyrics of the song</li>x
              <li>User can import their personal songs</li>
            </ul>
          </div>
        </div>

        {/* Features */}
        <div className="p-5 mb-8">
          <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
            <i className="fas fa-code"></i> Key Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className=" p-4 rounded-lg text-white"style={{ backgroundColor: '#031B28' }}>
              <h3 className="text-xl font-semibold mb-2">Music Player</h3>
              <p>Advanced audio player with play/pause, next/previous, and volume controls</p>
            </div>
            <div className=" p-4 rounded-lg text-white" style={{ backgroundColor: '#031B28' }}>
              <h3 className="text-xl font-semibold mb-2">Library Management</h3>
              <p>Track your recently played songs and discover new music</p>
            </div>
            <div className=" p-4 rounded-lg text-white" style={{ backgroundColor: '#031B28' }}>
              <h3 className="text-xl font-semibold mb-2">Responsive Design</h3>
              <p>Optimized for all devices from mobile to desktop</p>
            </div>
            <div className=" p-4 rounded-lg text-white" style={{ backgroundColor: '#031B28' }}>
              <h3 className="text-xl font-semibold mb-2">Modern UI</h3>
              <p>Beautiful and intuitive user interface with smooth animations</p>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="p-5 mb-8">
          <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
            <i className="fas fa-envelope"></i> Contact Information
          </h2>
          <div className=" p-6 rounded-lg text-white" style={{ backgroundColor: '#031B28' }}>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <i className="fas fa-envelope text-cyan-300"></i>
                <span>Email: your.vibez@gmail.com</span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fas fa-phone text-cyan-300"></i>
                <span>Phone: +91 9876543210</span>
              </div>
              <div className="flex items-center gap-3">
                <i className="fas fa-globe text-cyan-300"></i>
                <span>Website: www.vibez.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className="p-5">
          <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
            <i className="fas fa-globe"></i> Connect With Us
          </h2>
          <div className=" p-6 rounded-lg" style={{ backgroundColor: '#031B28' }}>
            <div className="flex justify-center gap-6">
              <a 
                href="https://github.com/yourusername" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-cyan-300 transition-colors"
              >
                <i className="fab fa-github fa-2x"></i>
              </a>
              <a 
                href="https://twitter.com/yourusername" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-cyan-300 transition-colors"
              >
                <i className="fab fa-twitter fa-2x"></i>
              </a>
              <a 
                href="https://linkedin.com/in/yourusername" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-cyan-300 transition-colors"
              >
                <i className="fab fa-linkedin fa-2x"></i>
              </a>
              <a 
                href="https://instagram.com/yourusername" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-white hover:text-cyan-300 transition-colors"
              >
                <i className="fab fa-instagram fa-2x"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default About; 