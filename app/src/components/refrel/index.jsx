import { useState, useRef, useMemo, useEffect } from "react";
import { useUser } from "../../context";
import CopyIcon from "../../assets/newCopyIcon.svg";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';

import Footer from "../common/footer";
import { Link } from "react-router-dom";
import { notify, notifyError } from "../../utils/notify";
import BgGradient from "../../assets/newBgGradient.png";
import Squares from "../../assets/squareIcon.png";

const ReferalSystem = () => {
	const { id, referrals, balance, fetchReferrals } = useUser();
	const [copied, setCopied] = useState(false);

	const [isButtonDisabled, setIsButtonDisabled] = useState(false);
	const errorVisibleRef = useRef(false);

	useEffect(() => {
		if (referrals.length === 0) {
			fetchReferrals();
		}
	}, [])

	const showErrorNotification = (message) => {
		if (errorVisibleRef.current) return;

		errorVisibleRef.current = true;
		setIsButtonDisabled(true);
		notifyError(message);

		setTimeout(() => {
			errorVisibleRef.current = false;
		}, 1000);

		setTimeout(() => {
			setIsButtonDisabled(false);
		}, 5000);
	};

	const successVisibleRef = useRef(false);

	const showSuccessNotification = (message) => {
		if (successVisibleRef.current) return;

		successVisibleRef.current = true;
		setIsButtonDisabled(true);
		notify(message);

		setTimeout(() => {
			successVisibleRef.current = false;
		}, 1000);

		setTimeout(() => {
			setIsButtonDisabled(false);
		}, 5000);
	};

	const copyToClipboard = async () => {

		//const reflink = `https://t.me/Kvantas_Mini_Bot/Kvants?startapp=${id}`;
		//const reflink = `https://t.me/kvants_mini_bot/Kvants?startapp=${id}`;
		const reflink = `http://t.me/kvants_arcade_bot/Kvants/?startapp=${id}`; 

		const textArea = document.createElement("textarea");
		textArea.value = reflink;
		document.body.appendChild(textArea);
		textArea.select();
		try {
			document.execCommand("copy");
			setCopied(true);
			showSuccessNotification(`Copied!`);
			setTimeout(() => setCopied(false), 2000);
		} catch (err) {
			showErrorNotification("Failed to copy");
			console.error("Failed to copy", err);
		}
		document.body.removeChild(textArea);
	};

	const formatBalance = (balance) => {
		// Handle negative balances
		const sign = balance < 0 ? "-" : "";
		balance = Math.abs(balance);

		if (balance >= 1e12) {
			return sign + (balance / 1e12).toFixed(1) + "T"; // Trillions
		} else if (balance >= 1e9) {
			return sign + (balance / 1e9).toFixed(1) + "B"; // Billions
		} else if (balance >= 1e6) {
			return sign + (balance / 1e6).toFixed(1) + "M"; // Millions
		} else if (balance >= 1e3) {
			return sign + (balance / 1e3).toFixed(1) + "K"; // Thousands
		}

		return sign + balance.toString(); // Handle balance >= 0 but less than 1000
	};

	const randomPositions = useMemo(() => {
		return Array.from({ length: 30 }).map(() => ({
			top: Math.random() * 100,
			left: Math.random() * 100,
		}));
	}, []);

	return (
		<>
			<div className="w-full font-Levi text-white flex flex-col items-center gap-6 bg-[url('/src/assets/newMainBackGround.png')] overflow-x-hidden min-h-screen pt-2 bg-cover ">
				<div className='fixed top-0 right-0 w-full'>
					<img
						className='w-full'
						src={BgGradient}
						alt='Bg-Gradient'
					/>
				</div>
				<div className='text-[#FFF] text-4xl p-4 z-10'>
					<p>Kvants Arcade</p>
				</div>
				<div className='z-10'>
					<p className='text-[50px] text-[#FFF] font-bold'>Invite & Earn</p>
				</div>
				<div className='bg-[#131646] overflow-y-auto px-1 -mt-3 h-[1000px] w-full rounded-tr-[30px] rounded-tl-[30px] z-10'>
					<div className='absolute w-[85%] h-[15%]'>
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
						<img
							style={{
								filter:
									"invert(26%) sepia(78%) saturate(6700%) hue-rotate(255deg) brightness(91%) contrast(101%)",
								objectFit: "cover", // Ensures that the image covers the container
								objectPosition: "center top", // Adjust this to show the middle section
								height: "100%", // Set the desired height to show only the middle part
								width: "100%", // Width can be full-screen or as needed
								overflow: "hidden", // Hide the overflowed parts
							}}
							src={Squares}
							alt='squares'
							className='w-screen'
						/>
					</div>

					<div className='w-full flex flex-col gap-4 my-2 overflow-y-auto pb-20'>
						<div className='w-[13%] mx-auto'>
							<hr className='border shadow shadow-[#2fedbf] border-[#2fedbf]' />
						</div>
						<div className='px-4 -mt-1'>
							<div className='flex items-center py-[2px] gap-1'>
								<div className=''>
									<span className='font-bold text-[24px]'>
										{/* Earn 30% of your friends income every day. */}
										Invite a friend for 10,000 points
									</span>
								</div>
							</div>

							<div className='flex items-center pt-3 py-[2px] gap-1'>
								<div className=''>
									<span className='font-bold text-[24px]'>
										Invite a friend with Telegram Premium for 25,000 points
									</span>
								</div>
							</div>
						</div>
						<div className='flex item-center justify-between px-4'>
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
							<div className=''>
								<Link
									to={`https://t.me/share/url?url=t.me/kvants_arcade_bot/Kvants/?startapp=${id}&text=Hey  I just made ${balance} $KVAI Points on Kvants Tap To Earn Game ! The airdrop is definitely going to be huge ! Join via my referral link and we both can get a headstart.`}>
									<div className='px-2 xs:px-7 -skew-x-[5deg] border rounded-xl border-b-[4px] border-r-[4px] border-[#4c00b9] border-l-[1.5px] border-t-[1.5px] border-l-gray-500 border-t-gray-500 bg-gradient-to-tr from-[#542ff5] to-[#6901ff] h-[48px]'>
										<span className='text-[28px] xs:text-[33px] skew-x-[5deg] inline-block mt-[-3px]'>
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
											Invite friends
										</span>
									</div>
								</Link>
							</div>
							<div className='xs:mt-1'>
								<div
									className='cursor-pointer flex items-center gap-2 pl-6'
									onClick={copyToClipboard}>
									<img
										src={CopyIcon}
										alt='Copy-Icon'
									/>
									<button
										disabled={isButtonDisabled}
										className='text-[#2fedbf] text-[24px] font-bold'>
										Copy invite link
									</button>
								</div>
							</div>
						</div>

						<div className='w-full pt-5 px-4 flex items-start justify-start'>
							<p className='font-bold text-[32px]'>Your Friends</p>
						</div>

						<div className='flex flex-col gap-2 w-full px-3 max-h-[250px] overflow-y-auto'>
							{referrals?.length === 0 ? (
								<div className='text-lg text-center'>Your list is empty </div>
							) : null}
							{referrals?.map((user, i) => (
								<div
									key={i}
									className='border-gray-600 border bg-gradient-to-b from-[#1e1f5b] via-[#221c6e] to-[#1e1f5b] px-4 py-2 rounded-xl w-full flex items-center gap-2 drop-shadow-lg'>
									<span className='font-custom px-4 text-2xl'>{i + 1}</span>
									<div className='flex gap-2 w-full'>
										<div className='w-[60.5px] h-[52.5px] text-center flex items-center justify-center text-[18px] bg-black rounded-full pr-1'>
											{/* {user?.username.charAt(0)} */}
											{user?.profilePhotoUrl !== 'not set' ? (
												<>
													<img src={user.profilePhotoUrl} alt="profile_pic" className="rounded-full" />
												</>
											) : (
												<>
													{user.username.charAt(0)}
												</>
											)}
										</div>
										<div className='flex justify-between items-center w-full'>
											<p className='text-[22px] mb-[5px] font-custom'>
												{user?.username}
											</p>
											<div className='flex items-center gap-1 text-[15px]'>
												<img
													width={500}
													height={500}
													src={PixalatedCoin}
													alt=''
													className='w-5 h-5'
												/>
												<span className='font-custom text-2xl'>
													{formatBalance(user?.balance)}
												</span>
											</div>
										</div>
									</div>
								</div>

							))}
						</div>
					</div>

					<div>
						<Footer
							fixed={true}
							currentPage={5}
						/>
					</div>
				</div>
			</div>
		</>
	);
};

export default ReferalSystem;
