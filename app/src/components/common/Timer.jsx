import React, { useEffect } from "react";
import { useUser } from "../../context";

const Timer = () => {
  const { timer, SetTimer } = useUser();

  useEffect(() => {
    if (timer > 0) {
      const intervalId = setInterval(() => {
        SetTimer((prevTime) => prevTime - 1);
      }, 1000);

      return () => clearInterval(intervalId);
    } else {
      // setYoutubeTime()
    }
  }, [timer]);

  const formatTime = (time) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;
    return ` ${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  return <p className="text-xs text-end text-white"> {formatTime(timer)}</p>;
};

export default Timer;