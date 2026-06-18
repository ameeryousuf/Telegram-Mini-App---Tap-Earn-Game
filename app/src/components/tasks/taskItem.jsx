import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import {
	insta,
	x,
	world,
	youtube,
	plane,
} from "../../assets"; 

import BSCIMG from '../../assets/bsc.png';

import Discord from '../../assets/discord.svg';
import LinkedIn from '../../assets/linkedin.png';

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';

import { LuLoader2 } from "react-icons/lu";
import CompleteIcon from "../../assets/newCompleteImage.svg";
import InCompleteIcon from "../../assets/newInCompleteImage.svg";
import CardShadow from "../../assets/questCardShadow.svg";
import Telegram from "../../assets/newTelegramIcon.svg";

import Phone from '../../assets/icons/phone.png';
import email from '../../assets/icons/email.png';

const TaskItem = ({
	title,
	reward,
	link,
	image,
	onClick,
	isVerify,
	isButtonType,
	task,
	id,
	setIsTwitter,
	setIsInstagram,
	setIsDiscord,
	setIsYoutube,
	setIsLinkedIn,
	isLinkVerify,
	getData,
	checkDaily,
	setIsEmail,
	getEntered,
	setIsProcessing,
	isProcessing,
	setEmailReward,
	setIsBsc
}) => {

	const formatBalanceWithCommas = (reward) => {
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

	const handleClick = (e) => {
		triggerHapticFeedback();

		if (isProcessing) {
			return;
		}

		setIsProcessing(true);

		if (checkDaily) {
			onClick(reward, id, image, title, link);
		} else {
			if (image === "twitter") {
				getData(reward, id, checkDaily, image, title, link);
				setTimeout(() => {
					setIsTwitter(true);
				}, 1000);
			} else if (image === 'instagram') {
				getData(reward, id, checkDaily, image, title, link);
				setTimeout(() => {
					setIsInstagram(true);
				}, 1000);
			} else if (image === 'discord') {
				getData(reward, id, checkDaily, image, title, link);
				setTimeout(() => {
					setIsDiscord(true);
				}, 1000);
			} else if (image === 'linkedin') {
				getData(reward, id, checkDaily, image, title, link);
				setTimeout(() => {
					setIsLinkedIn(true);
				}, 1000);
			} else if (image === 'youtube') {
				getData(reward, id, checkDaily, image, title, link);
				setTimeout(() => {
					setIsYoutube(true);
				}, 1000);
			} else if (image === "telegram") {
				setTimeout(() => onClick(reward, id, image, title, link), 3000);
			} else if (image === "email") {
				getEntered(reward, id, image, title);
				window.open("https://kvantsplatform.beehiiv.com/subscribe", "_blank");
				setTimeout(() => {
					setIsEmail(true);
					setEmailReward(reward);
				}, 1000)
			} else if (image === "bsc") {
				getEntered(reward, id, image, title);
				setIsBsc(true);
			}

			/*
			else if (image === "phone") {
				getEntered(reward, id, image, title);
				setIsPhone(true);
			} */

			else {
				setTimeout(() => {
					onClick(reward, id, image, title, link, email, Phone);
				}, 1000);
			}
		}
	};

	const renderImage = (imgType) => {
		switch (imgType) {
			case "telegram":
				return Telegram;
			case "twitter":
				return x;
			case "instagram":
				return insta;
			case "moreLink":
				return world;
			case "youtube":
				return youtube;
			case "email":
				return email;

			case "bsc":
				return BSCIMG;
			/*
			case "phone":
				return Phone;  
			*/

			case "discord":
				return Discord;
			case 'linkedin':
				return LinkedIn;
			default:
				return plane;
		}
	};

	return (
		<>
			{(isVerify[id] && isButtonType[id] === id) || task?.includes(id) ? (
				<div className='border bg-[#1b2155] border-gray-500 px-3 py-5 h-[70px] rounded-[20px] w-full flex items-center gap-4 relative'>
					{isVerify[id] && isButtonType[id] === id ? (
						<LuLoader2 className='animate-spin w-[55px] h-[55px]' />
					) : task?.includes(id) ? (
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
							alt='incomplete task'
						/>
					)}
					<div className='flex gap-2 items-center'>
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
						<div className='absolute blur-md right-0'>
							<img
								src={CardShadow}
								alt=''
							/>
						</div>
						<div className='flex flex-col pr-[70px]'>
							<span className='text-[28px] font-bold leading-5 pb-2'>
								{title}
							</span>
							<div className='flex items-center gap-2 -mt-3'>
								<img

									src={PixalatedCoin}
									alt='reward coin'
									width='20'
								/>
								<span className='text-[22px] font-bold'>{formatBalanceWithCommas(reward)}</span>
							</div>
						</div>

						<div className='absolute -top-4 right-1'>
							<img
								src={renderImage(image)}
								alt={image}
								className='w-[80px] h-[84px]'
							/>
						</div>
					</div>
				</div>
			) : image === "email" || image === "bsc" ? (
				<div
					onClick={handleClick}
					className='border bg-[#1b2155] border-gray-500 h-[70px] cursor-pointer px-3 py-5 rounded-[20px] w-full flex items-center gap-4 relative'>
					{isLinkVerify && isButtonType[id] === id ? (
						<LuLoader2 className='animate-spin w-[55px] h-[55px]' />
					) : task?.includes(id) ? (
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
							alt='incomplete task'
						/>
					)}
					<div className='flex gap-2 items-center'>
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
						<div className='absolute blur-md right-0 overflow-hidden'>
							<img
								src={CardShadow}
								alt=''
							/>
						</div>
						<div className='flex flex-col pr-[70px]'>
							<span className='text-[28px] font-bold leading-5 pb-2'>
								{title}
							</span>
							<div className='flex items-center gap-2 -mt-3'>
								<img
									src={PixalatedCoin}
									alt='reward coin'
									width='20'
								/>
								<span className='text-[22px] font-bold'>{formatBalanceWithCommas(reward)}</span>
							</div>
						</div>

						<div className='absolute -top-4 right-1'>
							<img
								src={renderImage(image)}
								alt={image}
								className='w-[80px] h-[84px]'
							/>
						</div>
					</div>
				</div>
			) : (
				<>
					{isProcessing ? (
						<>
							<div
								className='border bg-[#1b2155] border-gray-500 h-[70px] cursor-pointer px-3 py-5 rounded-[20px] w-full flex items-center gap-4 relative'>
								{isLinkVerify && isButtonType[id] === id ? (
									<LuLoader2 className='animate-spin w-[55px] h-[55px]' />
								) : task?.includes(id) ? (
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
										alt='incomplete task'
									/>
								)}
								<div className='flex gap-2 items-center'>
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
									<div className='absolute blur-md right-0 overflow-hidden'>
										<img
											src={CardShadow}
											alt=''
										/>
									</div>
									<div className='flex flex-col pr-[70px]'>
										<span className='text-[28px] font-bold leading-5 pb-2 pt-2'>
											{title}
										</span>
										<div className='flex items-center gap-2 -mt-3'>
											<img
												width='20'
												src={PixalatedCoin}
												alt='reward coin'
											/>
											<span className='text-[22px] font-bold'>{formatBalanceWithCommas(reward)}</span>
										</div>
									</div>

									<div className='absolute -top-4 right-1'>
										<img
											src={renderImage(image)}
											alt={image}
											className='w-[80px] h-[84px]'
										/>
									</div>
								</div>
							</div>
						</>
					) : (
						<>
							<Link
								onClick={handleClick}
								to={`${link}`}
								target={"_blank"}
								rel='noopener noreferrer'
								className='border bg-[#1b2155] border-gray-500 h-[70px] cursor-pointer px-3 py-5 rounded-[20px] w-full flex items-center gap-4 relative'>
								{isLinkVerify && isButtonType[id] === id ? (
									<LuLoader2 className='animate-spin w-[55px] h-[55px]' />
								) : task?.includes(id) ? (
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
										alt='incomplete task'
									/>
								)}
								<div className='flex gap-2 items-center'>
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
									<div className='absolute blur-md right-0 overflow-hidden'>
										<img
											src={CardShadow}
											alt=''
										/>
									</div>
									<div className='flex flex-col pr-[70px]'>
										<span className='text-[28px] font-bold leading-5 pb-2 pt-2'>
											{title}
										</span>
										<div className='flex items-center gap-2 -mt-3'>
											<img
												width='20'
												src={PixalatedCoin}
												alt='reward coin'
											/>
											<span className='text-[22px] font-bold'>{formatBalanceWithCommas(reward)}</span>
										</div>
									</div>

									<div className='absolute -top-4 right-1'>
										<img
											src={renderImage(image)}
											alt={image}
											className='w-[80px] h-[84px]'
										/>
									</div>
								</div>
							</Link>
						</>
					)}
				</>
			)}
		</>
	);
};

export default TaskItem;
