import React, { useEffect, useState, useRef } from "react";

import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../../config/firebase";

import { useUser } from "../../context";

import BoostDailyCard from "./boosterDailyCard";
import BoosterCard from "./boosterCard";

import Footer from "../common/footer";
import { notify, notifyError } from "../../utils/notify";

// Daily Boosters 
import PowerTap from "../../assets/newPowerTap.svg";
import DoubleBooster from "../../assets/newDoubleBooster.svg";

// Boosters 
import MultiTap from "../../assets/newMultiTap.svg";
import LighteningIcon from "../../assets/newLighteningIcon.svg";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';
import CoinsIcon from '../../assets/coins/coins.png';

import InfoIcon from "../../assets/newInfoIcon.svg";
import CrossIcon from "../../assets/newCrossIcon.svg";
import BgGradient from "../../assets/newBgGradient.png";
import PopupBlur from "../../assets/newPopupBlur.svg"

const tapValues = [
	{
		level: 1,
		value: 2,
	},
	{
		level: 2,
		value: 3,
	},
	{
		level: 3,
		value: 4,
	},
	{
		level: 4,
		value: 5,
	},
	{
		level: 5,
		value: 6,
	},
	{
		level: 6,
		value: 7,
	},
	{
		level: 7,
		value: 8,
	},
	{
		level: 8,
		value: 9,
	},
	{
		level: 9,
		value: 10,
	},
	{
		level: 10,
		value: 11,
	},
	{
		level: 11,
		value: 12,
	},
	{
		level: 12,
		value: 13,
	},
	{
		level: 13,
		value: 14
	}
];

const energyValues = [
	{
		level: 1,
		energy: 500,
	},
	{
		level: 2,
		energy: 1000,
	},
	{
		level: 3,
		energy: 1500,
	},
	{
		level: 4,
		energy: 2000,
	},
	{
		level: 5,
		energy: 2500,
	},
	{
		level: 6,
		energy: 3000,
	},
	{
		level: 7,
		energy: 3500,
	},
	{
		level: 8,
		energy: 4000,
	},
	{
		level: 9,
		energy: 4500,
	},
	{
		level: 10,
		energy: 5000,
	},
	{
		level: 11,
		energy: 5500,
	},
	{
		level: 12,
		energy: 6000,
	},
	{
		level: 13,
		energy: 6500,
	},
	{
		level: 14,
		energy: 7000,
	},
];

const upgradeCosts = [
	500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000, 256000, 512000,
	1024000, 2048000,
];

const energyUpgradeCosts = [
	500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000, 256000, 512000,
	1024000, 2048000, 4096000,
];

const Boost = () => {

	const {
		balance,
		id,
		setRefiller,
		tapValue,
		setTapValue,
		battery,
		setEnergy,
		setBattery,
		setBalance,
		refBonus,
		sendUserData,
		SetTimer,
		rewardIndex,
		setCurrentReward,
		setPowerIndex,
		fetchStartTimeTap,
		fetchStartTimePowerTap,
		timeLeft,
		startTimePower,
		powertimeLeft,
		powerIndex,
		startTime,
		setPowerBootStart,
		setDoubleBosst,
		doubleBoostStart,
		powerBoostStart,
		timer,
		selection
	} = useUser();

	useEffect(() => {
		if (id) {
			fetchStartTimeTap(id);
			fetchStartTimePowerTap(id);
		}
	}, [id, timer]);

	const [isDisabled, setIsDisabled] = useState(false);

	const [openInfo, setOpenInfo] = useState(false);

	const [openInfoTwo, setOpenInfoTwo] = useState(false);

	const [energyLimit, setEnergyLimit] = useState(false);

	const [isTaping, setTaping] = useState(false);

	// Opens Power Tap Pop up
	const [powerTap, setPowerTap] = useState(false);
	const [isLoadingPower, setLoadingPower] = useState(false);

	// Opens Double Booster Pop up 

	const [doubleBooster, setDoubleBooster] = useState(false);
	const [isLoading, setLoading] = useState(false);

	const infoRef = useRef(null);

	const infoRefTwo = useRef(null);


	// How to Score Link Opening Logic 
	const handleClickOutside = (event) => {
		if (infoRef.current && !infoRef.current.contains(event.target)) {
			setOpenInfo(false);
		}
		if (infoRefTwo.current && !infoRefTwo.current.contains(event.target)) {
			setOpenInfoTwo(false);
		}
	};

	useEffect(() => {
		if (openInfo || openInfoTwo) {
			document.addEventListener("mousedown", handleClickOutside);
		} else {
			document.removeEventListener("mousedown", handleClickOutside);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [openInfo, openInfoTwo]);


	// Multi Tap Upgrade
	const handleUpgrade = async () => {
		setLoading(true);

		const nextLevel = tapValue.level;  // Max level = 13  index = 12

		if ( // Tap value length = 13 
			nextLevel < (tapValues.length) && id
		) {
			const upgradeCost = upgradeCosts[nextLevel]; // 2048000

			if (balance + refBonus >= upgradeCost) {
				const newTapValue = tapValues[nextLevel];
				const userRef = doc(db, "telegramUsers", id.toString());

				try {
					await updateDoc(userRef, {
						tapValue: newTapValue,
						balance: balance - upgradeCost,
					});
					setTapValue(newTapValue);
					setBalance((prevBalance) => prevBalance - upgradeCost);

					sendUserData();

					setTimeout(() => {
						setTaping(false);
						setLoading(false);
						notify(` Upgrade is yours! Multitap Level ${newTapValue?.level}`);
					}, 1500);
				} catch (error) {
					console.error("Error updating tap value:", error);
				}
			}
		} else {
			notify('Max Level Reached!');
			return;
		}
	};

	// Energy Upgrade
	const handleEnergyUpgrade = async () => {

		setLoading(true);

		const nextEnergyLevel = battery.level;
		const energyUpgradeCost = energyUpgradeCosts[nextEnergyLevel];
		if (
			nextEnergyLevel < energyValues.length &&
			balance + refBonus >= energyUpgradeCost &&
			id
		) {
			const newEnergyValue = energyValues[nextEnergyLevel];
			const userRef = doc(db, "telegramUsers", id.toString());

			try {
				await updateDoc(userRef, {
					battery: {
						level: newEnergyValue.level,
						energy: newEnergyValue.energy + 500,
					},
					balance: balance - energyUpgradeCost,
					energy: newEnergyValue.energy + 500,
				});
				setBattery(newEnergyValue);
				localStorage.setItem("energy", newEnergyValue.energy + 500);
				setEnergy(newEnergyValue.energy + 500);
				setRefiller(newEnergyValue.energy + 500);

				setBalance((prevBalance) => prevBalance - energyUpgradeCost);
				sendUserData();
				setTimeout(() => {
					setEnergyLimit(false);
					setLoading(false);
					notify(
						`Upgrade is yours! Energy limit Level ${newEnergyValue?.level}`
					);
				}, 1500);
			} catch (error) {
				notifyError(<p>{`Error updating energy value : ${error}`}</p>);
				console.error("Error updating energy value:", error);
			}
		}
	};

	const nextUpgradeCost = upgradeCosts[tapValue.level];
	const hasSufficientBalance = balance + refBonus >= nextUpgradeCost;

	const nextEnergyUpgradeCost = energyUpgradeCosts[battery.level];
	const hasSufficientBalanceEn = balance + refBonus >= nextEnergyUpgradeCost;


	// Double Booster Start time
	const fetchStartTime = async () => {
		const userRef = doc(db, "telegramUsers", id.toString());
		const userDoc = await getDoc(userRef);

		if (userDoc.exists()) {
			const data = userDoc.data();
			const startTime = data?.double_booster?.startAt
				? data.double_booster.startAt.toDate()
				: "";

			if (startTime) {
				const currentTime = Date.now();
				const timePassed = currentTime - startTime;
				const oneHourInMillis = 24 * 60 * 60 * 1000;

				if (timePassed >= oneHourInMillis) {
					await updateDoc(userRef, {
						double_booster: {
							startAt: "",
							rewardTimer: "",
							rewardStart: false,
							rewardClaimed: 0,
						},
					});
					setCurrentReward(0);
				}
			}
		}
	};


	// Power Tap Start Time
	const fetchStartTimePower = async () => {
		const userRef = doc(db, "telegramUsers", id.toString());
		const userDoc = await getDoc(userRef);

		if (userDoc.exists()) {
			const data = userDoc.data();
			const startTime = data?.power_tap?.startAt
				? data.power_tap.startAt.toDate()
				: "";

			if (startTime) {
				const currentTime = Date.now();
				const timePassed = currentTime - startTime;
				const oneHourInMillis = 24 * 60 * 60 * 1000;

				if (timePassed >= oneHourInMillis) {
					await updateDoc(userRef, {
						power_tap: {
							startAt: "",
							rewardTimer: "",
							rewardStart: false,
							rewardClaimed: 3,
						},
					});
					setPowerIndex(0);
				}
			}
		}
	};

	useEffect(() => {
		fetchStartTime();
		fetchStartTimePower();
		console.log("Fetching Power Tap Time!");
	}, []);

	const check1min = (date) => {
		if (!date?.toDate()) return false;
		const now = new Date();
		const lastClaimedDate = date.toDate();
		return now - lastClaimedDate >= 1 * 60 * 1000;
	};


	// Handling Power Tap
	const handlePowerTap = async () => {
		setIsDisabled(true);
		if (!doubleBoostStart) {
			setLoadingPower(true);
			try {
				const userRef = doc(db, "telegramUsers", id.toString());
				const userDoc = await getDoc(userRef);
				const { power_tap } = userDoc.data();

				if (power_tap.rewardClaimed <= 0) {
					notifyError(`Come after 24 hours`);
					setLoadingPower(false);
					return;
				}

				const rewardTimerExpired =
					power_tap.rewardTimer && check1min(power_tap.rewardTimer);
				const startAt = power_tap.startAt || serverTimestamp();
				const rewardClaimed = power_tap.rewardClaimed - 1;

				if (rewardTimerExpired || !power_tap.rewardTimer) {
					await updateDoc(userRef, {
						power_tap: {
							rewardStart: true,
							startAt: startAt,
							rewardTimer: serverTimestamp(),
							rewardClaimed: rewardClaimed,
						},
					});

					setPowerBootStart(true);
					setPowerIndex(rewardClaimed);
					fetchStartTimePowerTap(id);
					notify(`You can tap unlimited time for 1 minute`);
					SetTimer(powertimeLeft);
					setTimeout(() => {
						setPowerTap(false);
					}, 1000);
				} else {
					notifyError(`PowerTap already enable`);
				}
			} catch (error) {
				console.error("Error updating document: ", error);
			} finally {
				selection();
				setTimeout(() => {
					setLoadingPower(false);
				}, 1000);
			}
		} else {
			notifyError(`One booster already enable`);
		}
		setTimeout(() => setIsDisabled(false), 10000);
	};

	const handleSetIndexClick = async () => {
		setIsDisabled(true);
		if (!powerBoostStart) {
			setLoading(true);
			try {
				const userRef = doc(db, "telegramUsers", id.toString());
				const userDoc = await getDoc(userRef);
				const { double_booster } = userDoc.data();

				if (double_booster.rewardClaimed <= 0) {
					notifyError(`Come after 24 hours`);
					setLoading(false);
					return;
				}

				const rewardTimerExpired =
					double_booster.rewardTimer && check1min(double_booster.rewardTimer);
				const startAt = double_booster.startAt || serverTimestamp();
				const rewardClaimed = double_booster.rewardClaimed - 1;

				if (rewardTimerExpired || !double_booster.rewardTimer) {
					let data = await updateDoc(userRef, {
						double_booster: {
							rewardStart: true,
							startAt: startAt,
							rewardTimer: serverTimestamp(),
							rewardClaimed: rewardClaimed,
						},
					});

					setDoubleBosst(true);
					setCurrentReward(rewardClaimed);
					fetchStartTimeTap(id);
					notify(`You can tap unlimited time for 1 minute`);
					SetTimer(timeLeft);
					setTimeout(() => {
						setDoubleBooster(false);
					}, 1000);
				} else {
					notifyError(`Booster already enable`);
				}
			} catch (error) {
				console.error("Error updating document: ", error);
			} finally {
				selection();
				setTimeout(() => {
					setLoading(false);
				}, 1000);
			}
		} else {
			notifyError(`One booster already enable`);
		}
		setTimeout(() => setIsDisabled(false), 10000);
	};

	const formatBalanceWithCommas = (balance) => {
		return balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	const handleNavigate = () => {
		window.open('https://medium.com/@kvants.ai/how-to-score-big-on-the-kvants-mini-app-airdrop-game-5f4723d4ff8b', '_blank');
	};

	return (
		<>
			<div className="w-full  text-white flex flex-col items-center gap-6 font-Levi bg-[url('/src/assets/newMainBackGround.png')] overflow-x-hidden min-h-screen pt-2 bg-cover ">
				{/* Header */}
				<div className='fixed top-0 right-0 w-full'>
					<img
						className='w-full'
						src={BgGradient}
						alt='Bg-Gradient'
					/>
				</div>
				{/* Kvants Arcade Title */}
				<div className='text-[#FFF] text-4xl p-2 z-10'>
					<p>Kvants Arcade</p>
				</div>
				{/* How to Score */}
				<div className='flex w-full justify-between items-center px-4 z-10'>
					<button
						onClick={() => handleNavigate()}
						className='bg-[#151740] border border-t-[#424563] border-b-[#424563] border-r-0 border-l-0 flex gap-2 items-center px-2 rounded-full'>
						<img
							src={InfoIcon}
							alt='Info-Icon'
						/>
						<span className='text-[21px] font-bold text-[#FFF] pt-1 pr-1'>
							Tutorial: How to score?
						</span>
					</button>
				</div>

				{/* Total Balance */}
				<div className='flex items-center gap-2 z-10'>
					<img
						width='50'
						src={CoinsIcon}
						alt=''
					/>
					<p className='text-[55.856px] font-bold pt-2'>
						{formatBalanceWithCommas(balance)}
					</p>
				</div>

				{/* Content Slider */}
				<div className='bg-[#131646] border border-gray-500 border-l-0 border-r-0 border-b-0 overflow-y-auto w-full max-h-[800px] rounded-tr-[30px] rounded-tl-[30px] pb-4 z-10'>
					<div className='px-3 w-full flex flex-col gap-4 my-2 pb-20'>
						<div className='w-[13%] mx-auto'>
							<hr className='border shadow shadow-[#2fedbf] border-[#2fedbf]' />
						</div>

						{/* Boost Daily 1 */}
						<h6 className='font-bold text-[32px]'>Boost Daily</h6>

						{/* Power Tap Card A */}
						<BoostDailyCard
							img={PowerTap}
							title='Power Tap'
							no={`${powerIndex}/3`}
							time={powertimeLeft}
							startTime={startTimePower}
							onClick={() => {
								setPowerTap(true);
							}}
						/>

						{/* Double Booster Card B */}
						<BoostDailyCard
							id={1}
							img={DoubleBooster}
							title='Double Boosters'
							no={`${rewardIndex}/3`}
							time={timeLeft}
							startTime={startTime}
							onClick={() => {
								setDoubleBooster(true);
							}}
						/>

						{/* Boosters 2 */}
						<div className='max-h-[270px] flex flex-col gap-4 '>
							<h6 className='font-bold text-[32px]'>Boosters</h6>

							{/* Multi Tap A */}
							<BoosterCard
								img={MultiTap}
								title='Multi Taps'
								amount={nextUpgradeCost}
								onClick={() => setTaping(!isTaping)}
							/>

							{/* 10x Level Up Taps B */}
							<BoosterCard
								onClick={() => setEnergyLimit(!energyLimit)}
								img={LighteningIcon}
								title='10X Level Up Taps'
								amount={nextEnergyUpgradeCost}
							/>

						</div>
					</div>

					<div className='fixed bottom-0 bg-[#131646] z-50 h-[100px] w-full'>
						<Footer currentPage={1} />
					</div>
				</div>
			</div>

			{/* Power Tap Pop Up */}
			<div
				className={`font-Levi ${powerTap ? "visible" : "invisible"
					} h-[100vh] absolute bottom-0 left-0 right-0 blur-bg z-10`}>
				<div className='fixed top-[40%] w-full'>
					<img
						className='w-full'
						src={PopupBlur}
						alt=''
					/>
				</div>
				<div
					className={` fixed flex-col bottom-0 left-0 right-0 h-fit modal_background  z-50 backdrop-blur-sm  rounded-tl-[30px] rounded-tr-[30px] flex justify-center container-1 pb-[12px] text-white bg-[#111443] pt-[50px]`}>
					<div className='w-[13%] -mt-[40px] mb-[25px] mx-auto'>
						<hr className='border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
					</div>
					<div className='w-full flex flex-col justify-between'>
						<button
							onClick={() => setPowerTap(false)}
							className='flex items-center justify-center absolute right-8 top-4 text-center rounded-[12px] font-medium text-[16px]'>
							<img
								className='cross-icon'
								src={CrossIcon}
								alt='Cross-Icon'
							/>
						</button>

						<div className='w-full  text-center flex flex-col justify-center items-center'>
							<img
								alt='claim'
								src={PowerTap}
								width='70'
							/>
							<div className='flex flex-col gap-y-[7px]'>
								<h3 className=' text-[30px] text-white font-bold'>Power Tap</h3>

								<p className='text-[20px] text-[#b6b8c5] font-bold mx-8'>
									Each tap gives you 5 times more point to your existing capability for 60 seconds
									<br />
									{powerIndex}/3
								</p>
							</div>
						</div>
						<div className='flex justify-center items-center gap-x-[4px] mt-[23px]'></div>
						<button
							onClick={handlePowerTap}
							disabled={isLoading || isDisabled}
							className=' invite-friend-button py-3 px-10 w-fit mx-auto rounded-lg mt-[14px] text-2xl font-bold text-white bg-[#6901ff] mb-8 -skew-x-[10deg]'>
							{isLoadingPower
								?
								"Boosting..."
								:
								"Boost now"
							}
						</button>
					</div>
				</div>
			</div>

			{/* Double Booster Popup */}
			<div
				className={`font-Levi ${doubleBooster ? "visible" : "invisible"
					} h-[100vh] absolute bottom-0 left-0 right-0 blur-bg z-10`}>
				<div className='fixed top-[40%] w-full'>
					<img
						className='w-full'
						src={PopupBlur}
						alt=''
					/>
				</div>
				s
				<div
					className={` fixed flex-col bottom-0 left-0 right-0 h-fit modal_background  z-50 backdrop-blur-sm rounded-tl-[30px] rounded-tr-[30px] flex justify-center container-1 pb-[12px] pt-[50px] text-white bg-[#111443]`}>
					<div className='w-[13%] -mt-[40px] mb-[25px] mx-auto'>
						<hr className='border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
					</div>
					<div className='w-full flex flex-col justify-between'>
						<button
							onClick={() => setDoubleBooster(false)}
							className='flex items-center justify-center absolute right-8 top-4 text-center rounded-[12px] font-medium text-[16px]'>
							<img
								className='cross-icon'
								src={CrossIcon}
								alt='Cross-Icon'
							/>
						</button>

						<div className='w-full text-center flex flex-col justify-center items-center'>
							<img
								alt='claim'
								src={DoubleBooster}
								width='70'
							/>
							<div className='flex flex-col gap-y-[7px]'>
								<h3 className=' text-[30px] text-white font-bold'>
									Double Booster
								</h3>

								<p className='text-[20px] text-[#b6b8c5] font-bold mx-8'>
									Each tap gives you 2 times more point to your existing capability for 60 seconds
									<br /> (x2 per tap)
								</p>
							</div>
						</div>
						<div className='flex justify-center items-center gap-x-[4px] mt-[23px]'></div>
						<button
							onClick={handleSetIndexClick}
							disabled={isLoading || isDisabled}
							className=' invite-friend-button py-3 px-10 w-fit mx-auto rounded-lg mt-[14px] text-2xl font-bold text-white bg-[#6901ff] mb-8 -skew-x-[10deg]'>
							{isLoading
								?
								"Boosting..."
								:
								"Boost now!"
							}
						</button>
					</div>
				</div>
			</div>

			{/* Multi Taps Pop Up */}
			<div
				className={`font-Levi ${isTaping ? "visible" : "invisible"
					} h-[100vh] absolute bottom-0 left-0 right-0 blur-bg z-10`}>
				<div className='fixed top-[38%] w-full'>
					<img
						className='w-full'
						src={PopupBlur}
						alt=''
					/>
				</div>
				<div
					className={` fixed flex-col bottom-0 left-0 right-0 h-fit modal_background  z-50 backdrop-blur-sm  rounded-tl-[30px] rounded-tr-[30px] flex justify-center container-1 pb-[12px] pt-[50px] bg-[#111443]`}>
					<div className='w-[13%] -mt-[40px] mb-[25px] mx-auto'>
						<hr className='border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
					</div>
					<div className='w-full flex flex-col justify-between'>
						<div
							className='flex w-[100vw] items-center justify-end absolute top-4 text-center rounded-[12px] font-medium text-[16px] '
						>
							<div className="text-[#b6b8c5]  w-1/2 flex gap-2 items-start ml-6 italic">
								Current Level{" "}
								<span className="font-bold text-white">
									{tapValues[tapValue.level]?.level
										? tapValues[tapValue.level]?.level
										: "Max"}
								</span>
							</div>
							<button
								className="w-1/2 flex justify-end"
								onClick={() => setTaping(false)}
							>
								<img
									className='cross-icon mr-5'
									src={CrossIcon}
									alt='Cross-Icon'
								/>
							</button>
						</div>

						<div className='w-full  text-center flex flex-col items-center justify-center'>
							<img
								alt='claim'
								src={MultiTap}
								width='70'
							/>
							<div className='flex flex-col gap-y-[7px]'>
								<h3 className=' text-[30px] font-bold text-white '>Multitap</h3>

								<p className='text-[20px] text-[#b6b8c5] font-bold  mx-auto px-4 '>
									Increase your earnings per tap by +1 every time you level up.
								</p>
								<div className='flex justify-center items-center gap-4'>
									<p className='text-[20px] text-[#b6b8c5]'>
										Cost of level up
									</p>
									<img
										src={PixalatedCoin}
										className='w-[25px] -mr-3'></img>
									<p className='text-white   text-[20px]'>
										{!nextUpgradeCost ? "Max Level Reached" : nextUpgradeCost}
									</p>
								</div>
							</div>
						</div>

						<button
							onClick={handleUpgrade}
							disabled={!hasSufficientBalance || isLoading}
							className=' invite-friend-button py-3 px-10 w-fit mx-auto rounded-lg mt-[14px] text-2xl font-bold text-white bg-[#6901ff] mb-8 -skew-x-[10deg]'>
							{!nextUpgradeCost
								? "Max Level Reached"
								: isLoading
									? "Boosting..."
									: hasSufficientBalance
										? "Get it!"
										: "Insufficient Balance"}
						</button>
					</div>
				</div>
			</div>

			{/* 10X Level up Taps Popup */}
			<div
				className={`font-Levi ${energyLimit ? "visible" : "invisible"
					} h-[100vh] absolute bottom-0 left-0 right-0 blur-bg z-10`}>
				<div className='fixed top-[38%] w-full'>
					<img
						className='w-full'
						src={PopupBlur}
						alt=''
					/>
				</div>
				<div
					className={` fixed flex-col bottom-0 left-0 right-0 h-fit modal_background  z-50 backdrop-blur-sm  rounded-tl-[30px] rounded-tr-[30px] flex justify-center container-1 pb-[12px] pt-[50px] bg-[#111443]`}>
					<div className='w-[13%] -mt-[40px] mb-[25px] mx-auto'>
						<hr className='border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
					</div>
					<div className='w-full flex flex-col justify-between'>
						<div
							className='flex w-[100vw] items-center justify-end absolute top-4 text-center rounded-[12px] font-medium text-[16px] '
						>
							<div className="text-[#b6b8c5]  w-1/2 flex gap-2 items-start ml-6 italic">
								Current Level{" "}
								<span className="font-bold text-white">
									{energyValues[battery.level]?.level
										? energyValues[battery.level]?.level
										: "Max"}
								</span>
							</div>
							<button
								className="w-1/2 flex justify-end"
								onClick={() => setEnergyLimit(false)}
							>
								<img
									className='cross-icon mr-5'
									src={CrossIcon}
									alt='Cross-Icon'
								/>
							</button>
						</div>
						<div className='w-full  text-center flex flex-col justify-center items-center'>
							<img
								alt='claim'
								src={LighteningIcon}
								width='60'
							/>
							<div className='flex flex-col gap-y-[7px]'>
								<h3 className=' text-[30px] font-bold text-white '>
									Energy Limit
								</h3>

								<p className='text-[20px] text-[#b6b8c5] font-bold mx-auto '>
									Increase maximum energy limit by +500
									<br /> (+500 per level)
								</p>
								<div className='flex justify-center items-center gap-4'>
									<p className='text-[16px] text-[#b6b8c5]'>
										Cost of level up
									</p>
									<img
										src={PixalatedCoin}
										className='w-[25px] -mr-3'></img>
									<p className='text-white   text-[20px]'>
										{!nextEnergyUpgradeCost
											? "Max Level Reached"
											: nextEnergyUpgradeCost}
									</p>
								</div>
							</div>
						</div>

						<button
							onClick={handleEnergyUpgrade}
							disabled={!hasSufficientBalanceEn || isLoading}
							className=' invite-friend-button py-3 px-10 w-fit mx-auto rounded-lg mt-[14px] text-2xl font-bold text-white bg-[#6901ff] mb-8 -skew-x-[10deg]'>
							{!nextEnergyUpgradeCost
								? "Max Level Reached"
								: isLoading
									? "Boosting..."
									: hasSufficientBalanceEn
										? "Get it!"
										: "Insufficient Balance"}
						</button>
					</div>
				</div>
			</div>
		</>
	);
};

export default Boost;
