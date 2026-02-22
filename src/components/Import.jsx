import React, { useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import toast, { Toaster } from "react-hot-toast";
import Loading from "/loading2.gif";

const Import = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setloading] = useState(false);
  // const handleFileUpload = (event) => {
  //   const file = event.target.files[0];
  //   if (!file) return;

  //   const reader = new FileReader();

  //   reader.onload = (e) => {
  //     try {
  //       const uploadedSongs = JSON.parse(e.target.result);
  //       const existingSongs =
  //         JSON.parse(localStorage.getItem("likeData")) || [];

  //       // Filter out songs that already exist in local storage
  //       const newSongs = uploadedSongs.filter(
  //         (song) =>
  //           !existingSongs.some((existingSong) => existingSong.id === song.id)
  //       );

  //       // Merge new songs with existing data
  //       const mergedData = [...existingSongs, ...newSongs.reverse()]; // Reverse order

  //       // Store merged data in local storage
  //       localStorage.setItem("likeData", JSON.stringify(mergedData));

  //       alert("Songs imported successfully!");
  //       navi();
  //     } catch (error) {
  //       alert("Error parsing file. Please make sure the file is valid JSON.");
  //     }
  //   };

  //   reader.readAsText(file);
  // };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const password = prompt("Please enter your password 👇:");
        if (!password) return; // Cancelled or empty password

        // Decrypt the file using the provided password
        const decryptedData = CryptoJS.AES.decrypt(
          e.target.result,
          password
        ).toString(CryptoJS.enc.Utf8);
        const uploadedSongs = JSON.parse(decryptedData);

        // Validate the uploaded data
        if (!Array.isArray(uploadedSongs)) {
          throw new Error("Invalid data format: expected an array of songs");
        }

        // Validate each song's structure
        const validSongs = uploadedSongs.filter(song => 
          song && 
          typeof song === 'object' && 
          song.id && 
          song.name && 
          song.downloadUrl && 
          Array.isArray(song.downloadUrl) &&
          song.image && 
          Array.isArray(song.image) &&
          song.artists && 
          song.artists.primary
        );

        if (validSongs.length === 0) {
          throw new Error("No valid songs found in the imported file");
        }

        const existingSongs = JSON.parse(localStorage.getItem("likeData")) || [];

        // Filter out songs that already exist in local storage
        const newSongs = validSongs.filter(
          (song) =>
            !existingSongs.some((existingSong) => existingSong.id === song.id)
        );

        if (newSongs.length === 0) {
          toast(
            `No new songs to import - all songs already exist in your library`,
            {
              icon: "ℹ️",
              duration: 2000,
              style: {
                borderRadius: "10px",
                background: "rgb(115 115 115)",
                color: "#fff",
              },
            }
          );
          return;
        }

        // Merge new songs with existing data
        const mergedData = [...existingSongs, ...newSongs.reverse()];

        // Store merged data in local storage
        localStorage.setItem("likeData", JSON.stringify(mergedData));

        setloading(true);
        toast(
          `Successfully imported ${newSongs.length} songs! Redirecting to likes page...`,
          {
            icon: "✅",
            duration: 3000,
            style: {
              borderRadius: "10px",
              background: "rgb(115 115 115)",
              color: "#fff",
            },
          }
        );

        navi();
      } catch (error) {
        toast(
          `Error: ${error.message}`,
          {
            icon: "❌",
            duration: 2000,
            style: {
              borderRadius: "10px",
              background: "rgb(115 115 115)",
              color: "#fff",
            },
          }
        );
      } finally {
        // Reset the file input
        event.target.value = "";
      }
    };

    reader.readAsText(file);
  };

  function navi() {
    setTimeout(() => {
      navigate("/likes");
    }, 3500);
  }
  return (
    <div className=" w-full h-screen  bg-black">
      <Toaster position="top-center" reverseOrder={false} />
      <div className="w-full  flex items-center gap-3  h-[10vh]">
        <i
          onClick={() => navigate(-1)}
          className="text-3xl cursor-pointer ml-5 bg-cyan-300 square-full ri-arrow-left-line"
        ></i>
        <img className="w-[140px] rounded-full" src="/logo3.jpg" alt="Logo" />
      </div>
      <div className="w-full flex flex-col gap-10  items-center h-[90vh] ">
        <h1 className="text-4xl font-black text-cyan-300 ">Import Songs</h1>
        <input
          ref={fileInputRef}
          className="hidden"
          type="file"
          accept=".json"
          onChange={handleFileUpload}
        />
        <div className="flex flex-col items-center overflow-hidden justify-center w-[30%] sm:w-[80%] p-10 rounded-lg bg-gray-900">
          {!loading ? (
            <div className="flex flex-col items-center justify-center">
              <i
                onClick={() => fileInputRef.current.click()}
                className="ri-import-fill text-[10vw] sm:text-[30vw] cursor-pointer hover:scale-90 duration-300 text-sky-400 hover:text-cyan-300 "
              ></i>
              <button
                onClick={() => fileInputRef.current.click()}
                className="w-fit h-fit p-2 sm:px-6 sm:py-3 font-bold text-white hover:scale-90 sm:hover:scale-100 duration-300 bg-blue-300 rounded-md hover:bg-cyan-300 "
              >
                Select File
              </button>
            </div>
          ) : (
              <img className="w-full h-full scale-[300%]" src={Loading} alt="" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Import;
