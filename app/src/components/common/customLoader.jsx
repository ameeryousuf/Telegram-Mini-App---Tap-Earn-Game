import React from 'react';
import { LuLoader2 } from "react-icons/lu";
import { useUser } from "../../context/index";

const CustomLoader = () => {

    const {
        customLoader,
    } = useUser();

    if (customLoader) {
        return (
            <div
                style={{ zIndex: 9999 }}
                className='fixed h-screen w-screen bg-black bg-opacity-80 flex items-center justify-center text-white'>
                <LuLoader2 className="animate-spin w-14 h-14" />
            </div>
        )
    } else {
        return;
    }
}

export default CustomLoader;
