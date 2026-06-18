import React from 'react';

const isRunning = () => {
    return (
        <div className='w-[100vw] h-[100vh] bg-blue-950 flex items-center justify-center'>
            <div className='border-2 rounded-lg m-5 h-[96vh] w-[98vw] flex flex-col items-center justify-center text-white'>
                <h1 className='font-bold text-2xl'>App Already Running!</h1>
                <p className='mx-5 text-center mt-2'>You are not allowed to start app when it is already running in background!</p>
            </div>
        </div>
    )
}

export default isRunning;
