import React, { useState, useEffect } from "react";
import LoaderAnimation from '../../assets/loader/loader.gif';
import LoaderText from '../../assets/loader/loader_text.png';
import { useUser } from "../../context";

function Loader() {
  const { loader } = useUser();

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loaderImg = new Image();
    const loaderTextImg = new Image();

    // Preload images
    loaderImg.src = LoaderAnimation;
    loaderTextImg.src = LoaderText;

    // Once both images are loaded, set the state to show the loader
    Promise.all([
      new Promise((resolve) => loaderImg.onload = resolve),
      new Promise((resolve) => loaderTextImg.onload = resolve),
    ]).then(() => setIsLoaded(true));
  }, []);

  if (!isLoaded) {
    // Show a black screen while images are loading
    return (
      <div className="z-50 min-h-screen w-full bg-black"></div>
    );
  }

  if (loader) {
    return (
      <>
        <div
          style={{ zIndex: 1000 }}
          className="relative min-h-screen z-50 flex justify-center items-center bg-newBackgroundImage overflow-hidden text-xl text-slate-100 bg-cover">
          <div className="absolute w-[100vw] h-[100vh] flex justify-center items-center bg-black bg-opacity-40 backdrop-blur-[4px]">
            <div className="relative flex flex-col justify-center items-center h-[50vh] w-[100vw]">
              <img
                src={LoaderAnimation}
                alt="loader-gif"
                loading="eager"
                className="absolute bottom-12"
              />
              <img
                className="w-[170px] absolute bottom-12"
                src={LoaderText}
                alt="Mini App Loading!"
              />
              <p
                className="text-cyan-500 absolute bottom-7 font-bold text-sm"
              >
                Mini App Loading...
              </p>
            </div>
          </div>
        </div>
      </>
    )
  }
}

export default Loader;
