import React, { useEffect, useMemo, useState } from "react";
import { speaker } from "../../assets";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';

import CompleteIcon from "../../assets/newCompleteImage.svg";
import InCompleteIcon from "../../assets/newInCompleteImage.svg";
import CardShadow from "../../assets/questCardShadow.svg";

const AnnouncementHandle = ({ reward, onClick, title, icon, status, isProcessing, setIsProcessing }) => {

	const formatBalanceWithCommas = (reward) => {
		if (!reward) {
			return;
		}
		return reward.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	function triggerHapticFeedback() {
		const isAndroid = /Android/i.test(navigator.userAgent);
		const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

		if (
			isIOS &&
			window.Telegram &&
			window.Telegram.WebApp &&
			window.Telegram.WebApp.HapticFeedback
		) {
			window.Telegram.WebApp.HapticFeedback.impactOccurred("medium");
		} else if (isAndroid && "vibrate" in navigator) {
			navigator.vibrate(50);
		} else {
			console.warn("Haptic feedback not supported on this device.");
		}
	}

	const randomPositions = useMemo(() => {
		return Array.from({ length: 30 }).map(() => ({
			top: Math.random() * 100,
			left: Math.random() * 100,
		}));
	}, []);

	return (
		<>
			<button
				disabled={status || isProcessing}
				onClick={(e) => {
					setIsProcessing(true);
					triggerHapticFeedback();
					onClick();
				}}
				className='border bg-[#1b2155] border-gray-500 cursor-pointer px-3 py-2 rounded-[20px] w-full flex items-center gap-4 relative   '
			>
				<div className="image w-[10vw]">
					{/* if status is verified */}
					{status === "verified" ? (
						<div className='relative'>
							<img
								style={{
									filter: "drop-shadow(0px 5px 14px rgba(0, 0, 0, 0.13))",
								}}
								src={CompleteIcon}
								alt=''
							/>
							<div className='absolute inset-0 rounded-full opacity-75 bg-gradient-to-br from-white to-transparent blur-md'></div>

							<div className='absolute inset-0 rounded-full opacity-30 bg-green-400 blur-xl'></div>

							<div className='absolute inset-0 rounded-full box-shadow-[0_0_20px_10px_rgba(0,255,0,0.5)]'></div>
						</div>
					) : (
						<img
							src={InCompleteIcon}
							alt=''
						/>
					)}
				</div>

				{/* Title, Reward Icon verifying status etc */}
				<div className='w-[80vw] flex gap-2 items-center overflow-hidden'>
					{/* bg stars */}
					{randomPositions.map((pos, index) => (
						<svg
							key={index}
							className='absolute'
							xmlns='http://www.w3.org/2000/svg'
							width='2'
							height='2'
							viewBox='0 0 2 2'
							fill='none'
							style={{
								top: `${pos.top}%`,
								left: `${pos.left}%`,
								position: "absolute",
							}}>
							<path
								d='M1.89192 1.32623C1.78348 0.845922 1.17568 0.759951 0.938294 1.19135C0.887536 1.28572 0.872706 1.39051 0.895304 1.49525C1.00374 1.97557 1.61155 2.06153 1.84894 1.63013C1.89969 1.53576 1.91451 1.43097 1.89192 1.32623Z'
								fill='#A1AEE5'
								fillOpacity='0.8'
							/>
						</svg>
					))}

					{/* shadow */}
					<div className='absolute blur-md right-0'>
						<img
							src={CardShadow}
							alt=''
						/>
					</div>

					{/* Title & Reward */}
					<div className='flex w-[70vw] overflow-hidden'>
						<div className="mr-2 flex flex-col gap-2">
							<span className='text-2xl text-start font-bold'>
								{title}
							</span>
							<div className='flex items-center gap-2 -mt-3 '>
								<img
									width='20'
									src={PixalatedCoin}
									alt=''
								/>
								<span className='text-[22px] font-bold'>{formatBalanceWithCommas(reward)}</span>
							</div>
						</div>
						<div className="w-[15vw] flex items-end justify-end relative">
							{status === "verifying" && (
								<span className='text-green-600 text-sm font-bold absolute -bottom-1'>
									Verifying...
								</span>
							)}
						</div>
					</div>

					{/* icon */}
					<div className='absolute -top-4 right-1  '>
						{icon ? (
							<>
								<img
									src={icon}
									alt='icon'
									className='w-[80px] h-[84px]'
								/>
							</>
						) : (
							<>
								<img
									src={speaker}
									alt='speaker'
									className='w-[80px] h-[84px]'
								/>
							</>
						)}

					</div>
				</div>
			</button>
		</>
	);
};

export default AnnouncementHandle;
