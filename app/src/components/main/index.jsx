import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import "../../mainPage.css";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "sonner";
import { PiCheckCircleFill } from "react-icons/pi";
import CustomLoader from '../common/customLoader';
import QRCODE from '../../assets/qr_code.png';
import { isMobileOnly } from 'react-device-detect';
import Loader from "../common/loader";
import axios from "axios";

const Main = () => {
	const apiUrl = process.env.REACT_APP_URL;
	const [isTimeValid, setIsTimeValid] = useState(true);

	useEffect(() => {
		const checkTimeIntegrity = async () => {
			try {
				const response = await axios.get(`${apiUrl}/api/utc-time`);
				const serverUtcTime = response.data.utcTime;

				const serverTime = new Date(serverUtcTime).getTime();
				const clientTime = new Date().getTime();

				const timeDifference = Math.abs(serverTime - clientTime);

				console.log('========================================');
				console.log("Server Time (UTC):", new Date(serverTime));
				console.log("Client Time (UTC):", new Date(clientTime));
				console.log("Difference (ms):", timeDifference);
				console.log('========================================');

				if (timeDifference > 5000 || timeDifference < -5000) {
					setIsTimeValid(false);
				} else {
					setIsTimeValid(true);
				}
			} catch (error) {
				console.error("Error fetching server time:", error);
				setIsTimeValid(false);
			}
		};

		checkTimeIntegrity();
	}, [apiUrl]);

	if (!isMobileOnly) {
		return (
			<div div className="h-[100vh] w-[100vw] bg-black text-white flex flex-col gap-2 justify-center items-center" >
				<img
					src={QRCODE}
					alt="qr_code"
					width={250}
				/>
			</div>
		)
	}

	/*
	if (!isTimeValid) {
		return (
			<div
				className="h-[100vh] w-[100vw] bg-black text-white flex flex-col gap-2 justify-center items-center text-center"
			>
				<div className="w-[80%] h-[80%] border-2 rounded-2xl border-white p-10 flex flex-col gap-5 justify-center items-center">
					<h1 className="text-2xl font-bold">⚠️ Time Error Detected</h1>
					<p className="text-lg font-light">Please set your device time to automatic to continue using the app.</p>
				</div>
			</div>
		);
	}
	*/

	return (
		<>
			<AnimatePresence mode='wait'>
				<Loader />
				<CustomLoader />
				<Outlet />
				<Toaster
					position='top'
					icons={{
						success: <PiCheckCircleFill className='text-green w-5 h-5' />,
					}}
				/>
			</AnimatePresence>
		</>
	);
};

export default Main;
