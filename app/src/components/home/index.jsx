import { useEffect, useRef, useState } from "react";

import { doc, updateDoc } from "@firebase/firestore";
import { db } from "../../config/firebase";
import { useUser } from "../../context";

// SVG's
import LighteningIcon from "../../assets/newLighteningIcon.svg";
import Diamond from "../../assets/newDiamondIcon.svg";
import Trophy from "../../assets/newTrophyIcon.svg";

// PNG's
import CoinsIcon from '../../assets/coins/coins.png';
import MechBody from "../../assets/home/Mech/body.png";
import MechHands from "../../assets/home/Mech/hands.png";

import Footer from "../common/footer";
import styled, { keyframes } from "styled-components";
import { Link } from "react-router-dom";

const tele = window.Telegram.WebApp;
tele.disableVerticalSwipes();

const slideUp = keyframes`
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-350px);
  }
`;

const SlideUpText = styled.div`
	position: absolute;
	animation: ${slideUp} 3s ease-out;
	font-size: 2.1em;
	color: #ffffffa6;
	font-weight: 600;
	left: ${({ x }) => x}px;
	top: ${({ y }) => y}px;
	pointer-events: none; /* To prevent any interaction */
`;

const Container = styled.div`
	position: relative;
	display: inline-block;
	text-align: center;
	width: 100%;
	height: 100%;
`;

const Home = () => {
	const bodyRef = useRef(null);
	const handsRef = useRef(null);
	const [clicks, setClicks] = useState([]);
	const {
		id,
		refiller,
		balance,
		tapBalance,
		energy,
		battery,
		setIsRefilling,
		isRefilling,
		refillIntervalRef,
		setEnergy,
		tapValue,
		setTapBalance,
		setBalance,
		accumulatedEnergyRef,
		loader,
		doubleBoostStart,
		powerBoostStart,
		claimList,
		claimRewardsOfReferals,
		energyLimit
	} = useUser();

	const debounceTimerRef = useRef(null);

	const isUpdatingRef = useRef(false);

	const accumulatedBalanceRef = useRef(balance);

	const accumulatedTapBalanceRef = useRef(tapBalance);

	const refillTimeoutRef = useRef(null);

	const refillDuration = 800;

	const incrementValue = 1;

	const startRefillInterval = () => {
		if (refillIntervalRef.current) {
			clearInterval(refillIntervalRef.current);
		}
		refillIntervalRef.current = setInterval(() => {
			setEnergy((prevEnergy) => {
				if (isNaN(prevEnergy) || prevEnergy >= refiller) {
					clearInterval(refillIntervalRef.current);
					setIsRefilling(false);
					return refiller;
				}

				const newEnergy = Math.min(prevEnergy + incrementValue, refiller);

				if (!isNaN(newEnergy)) {
					accumulatedEnergyRef.current = newEnergy;
				}
				return newEnergy;
			});
		}, 500);
	};

	const refillEnergy = () => {
		setIsRefilling(true);
		startRefillInterval();
	};

	useEffect(() => {
		if (energy < refiller && !isRefilling) {
			refillEnergy();
		}
	}, [energy, isRefilling]);


	// Auto Claims referals rewards
	useEffect(() => {
		if (claimList.length > 0) {
			handleClickReferal();
		}
	}, [])

	useEffect(() => {
		if (id) {
			if (refillIntervalRef.current) {
				clearInterval(refillIntervalRef.current);
			}

			const storedEnergy = localStorage.getItem("energy");
			const lastRefillTime = localStorage.getItem("lastRefillTime");

			let energyValue = storedEnergy ? Number(storedEnergy) : energyLimit;
			let lastTime = lastRefillTime ? Number(lastRefillTime) : Date.now();

			if (!isNaN(energyValue) && energyValue >= 0 && !isNaN(lastTime) && lastTime > 0) {
				const elapsedTime = Date.now() - lastTime;
				const elapsedSteps = Math.floor(elapsedTime / refillDuration);
				const restoredEnergy = Math.min(energyValue + elapsedSteps * incrementValue, refiller);

				if (restoredEnergy >= 0) {
					setEnergy(restoredEnergy);

					if (restoredEnergy < refiller) {
						setIsRefilling(true);
						refillEnergy();
					}
				}
			} else {
				setEnergy(energyLimit);
			}

			localStorage.setItem("energy", energyValue);
			localStorage.setItem("lastRefillTime", lastTime);
		}
	}, [id, refillDuration, incrementValue, refiller, energyLimit]);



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

	const handleClick = async (e) => {
		triggerHapticFeedback();
		if (energy <= 1) {
			return;
		}

		const { offsetX, offsetY, target } = e.nativeEvent;
		const { clientWidth, clientHeight } = target;

		const horizontalMidpoint = clientWidth / 2;
		const verticalMidpoint = clientHeight / 2;

		const animationClass =
			offsetX < horizontalMidpoint
				? "wobble-left"
				: offsetX > horizontalMidpoint
					? "wobble-right"
					: offsetY < verticalMidpoint
						? "wobble-top"
						: "wobble-bottom";

		// Remove previous animations from body
		bodyRef.current.classList.remove(
			"wobble-top",
			"wobble-bottom",
			"wobble-left",
			"wobble-right"
		);
		// Remove previous animations from hands
		handsRef.current.classList.remove(
			"wobble-top",
			"wobble-bottom",
			"wobble-left",
			"wobble-right"
		);

		// Add the new animation class
		bodyRef.current.classList.add(animationClass);
		handsRef.current.classList.add(animationClass);

		// Remove the animation class after animation ends to allow re-animation on the same side
		setTimeout(() => {
			bodyRef.current.classList.remove(animationClass);
			handsRef.current.classList.remove(animationClass);
		}, 300); // duration should match the animation duration in CSS

		// Increment the count
		const rect = e.target.getBoundingClientRect();
		const newClick = {
			id: Date.now(), // Unique identifier
			x: e.clientX - rect.left,
			y: e.clientY - rect.top,
		};
		let newEnergy;
		setClicks((prevClicks) => [...prevClicks, newClick]);

		setEnergy((prevEnergy) => {
			// Decrease energy by 1, ensure it does not go below zero
			newEnergy = Math.max(prevEnergy - 1, 0);
			accumulatedEnergyRef.current = newEnergy;

			// Check if newEnergy is an invalid value
			if (isNaN(newEnergy) || newEnergy === undefined || newEnergy === null) {
				return energyLimit;
			} else {
				return newEnergy;
			}
		});

		if (newEnergy) {
			localStorage.setItem("energy", newEnergy);
			localStorage.setItem("lastRefillTime", Date.now());
			console.log("Energy saved to local storage:", newEnergy);
		}


		doubleBoostStart
			? setBalance((prevBalance) => {
				const newBalance = prevBalance + tapValue.value * 2;
				accumulatedBalanceRef.current = newBalance;
				return newBalance;
			})
			: powerBoostStart
				? setBalance((prevBalance) => {
					const newBalance = prevBalance + tapValue.value * 5;
					accumulatedBalanceRef.current = newBalance;
					return newBalance;
				})
				: setBalance((prevBalance) => {
					const newBalance = prevBalance + tapValue.value;
					accumulatedBalanceRef.current = newBalance;
					return newBalance;
				});

		setTapBalance((prevTapBalance) => {
			const newTapBalance = prevTapBalance + 1;
			accumulatedTapBalanceRef.current = newTapBalance;
			return newTapBalance;
		});

		// Remove the click after the animation duration
		setTimeout(() => {
			setClicks((prevClicks) =>
				prevClicks.filter((click) => click.id !== newClick.id)
			);
		}, 800); // Match this duration with the animation duration

		// Reset the debounce timer
		clearTimeout(debounceTimerRef.current);
		debounceTimerRef.current = setTimeout(updateFirestore, 200); // Adjust the delay as needed

		clearInterval(refillIntervalRef.current); // Stop refilling while the user is active
		setIsRefilling(false); // Set refilling state to false
		clearTimeout(refillTimeoutRef.current);
		refillTimeoutRef.current = setTimeout(() => {
			if (energy < battery.energy) {
				refillEnergy();
			}
		}, 10); // Set the inactivity period to 3 seconds (adjust as needed)
	};

	useEffect(() => {
		let startY = 0;

		const handleTouchStart = (e) => {
			startY = e.touches[0].clientY;
		};

		const handleTouchMove = (e) => {
			const endY = e.touches[0].clientY;
			const distance = endY - startY;

			if (distance > 30) {
				e.preventDefault();
			}
		};

		document.addEventListener("touchstart", handleTouchStart, {
			passive: false,
		});
		document.addEventListener("touchmove", handleTouchMove, {
			passive: false,
		});

		return () => {
			document.removeEventListener("touchstart", handleTouchStart);
			document.removeEventListener("touchmove", handleTouchMove);
		};
	}, []);

	useEffect(() => {
		return () => {
			clearInterval(refillIntervalRef.current);
			clearTimeout(debounceTimerRef.current);
			clearTimeout(refillTimeoutRef.current);
		};
	}, []);

	const updateFirestore = async () => {
		const telegramUser = window.Telegram.WebApp.initDataUnsafe?.user;
		if (telegramUser) {
			const { id: userId } = telegramUser;
			const userRef = doc(db, "telegramUsers", userId.toString());

			isUpdatingRef.current = true;

			try {
				await updateDoc(userRef, {
					balance: accumulatedBalanceRef.current,
					energy: accumulatedEnergyRef.current,
					tapBalance: accumulatedTapBalanceRef.current,
				});

				accumulatedBalanceRef.current = balance;
				accumulatedEnergyRef.current = energy;
				accumulatedTapBalanceRef.current = tapBalance;
			} catch (error) {
				console.error("Error updating balance and energy:", error);
			} finally {
				isUpdatingRef.current = false;
			}
		}
	};

	const handleClickReferal = async () => {
		await claimRewardsOfReferals(id, claimList);
	};

	const formatBalanceWithCommas = (balance) => {
		return balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	return (
		<>
			<div className='font-Levi'>

				{/* Main Screen */}
				<div
					className={`h-[100vh] w-[100vw] bg-[#070C38] text-white flex flex-col px-3 items-center ${loader ? "hidden" : "block"
						}`}>
					{/* Top Heading */}
					<div className='w-[100vw] h-[10vh] flex justify-center items-center'>
						<div className='flex justify-center gap-4 items-center w-full'>
							<Link to={"https://t.me/kvantsnews"}>
								<span className='text-4xl p-4'>
									Kvants Arcade
								</span>
							</Link>
						</div>
					</div>

					{/* Top Join Kvantas & Leader Board Buttons */}
					<div className='h-[8vh] w-[100vw] flex gap-4 justify-center items-center px-3'>
						<Link
							to={"https://t.me/kvantsnews"}
							className='overflow-hidden w-[50vw] bg-[linear-gradient(100deg,#522DF066_50%,#1B204C_100%)] items-center px-4 py-1 -skew-x-[10deg] rounded-xl border-b-[5px] border-r-[5px] border-[#171e5e] border-l-[1.5px] border-t-[1.5px] border-l-gray-500  border-t-gray-500  '>
							<div className='w-10 mx-auto'>
								<hr className='border-2 rounded-full border-[#2FEDBF] shadow-[0_0_5px_1px_#2FEDBF]' />
							</div>
							<div className='flex items-center justify-center gap-1'>
								<div className='skew-x-[10deg] inline-block'>
									<img
										src={Diamond}
										sizes={40}
										alt='daimond'
									/>
								</div>
								<h4 className='text-[20px] skew-x-[10deg] inline-block'>
									Join kvants
								</h4>
							</div>
						</Link>

						<Link
							to={"/leaderboard"}
							className='overflow-hidden w-[50vw] bg-[linear-gradient(100deg,#522DF066_50%,#1B204C_100%)] items-center px-4 py-1 -skew-x-[10deg] rounded-xl border-b-[5px] border-r-[5px] border-[#171e5e] border-l-[1.5px] border-t-[1.5px] border-l-gray-500  border-t-gray-500  '>
							<div className='relative w-10 mx-auto'>
								<hr className='border-2 rounded-full border-[#FF64E7] shadow-[0_0_5px_1px_#FF64E7]' />
							</div>
							<div className='flex items-center justify-center gap-1'>
								<div className='skew-x-[10deg] inline-block'>
									<img
										src={Trophy}
										sizes={40}
										alt='daimond'
									/>
								</div>
								<h4 className='text-[20px] skew-x-[10deg] inline-block'>
									Leaderboard
								</h4>
							</div>
						</Link>
					</div>

					{/* Content / Body */}
					<div className='relative h-[66vh] w-[100vw] bg-newBackgroundImage bg-cover flex justify-center items-center'>
						{/* Top & Bottom Gradient Effect */}
						<div className='absolute top-0 h-[25vh] w-[100vw] bg-gradient-home'></div>
						<div className='absolute bottom-0 h-[25vh] w-[100vw] bg-gradient-home-reverse'></div>

						<div
							className='h-[62vh] w-[90vw] flex justify-center items-center px-10 py-12 overflow-hidden'
							onPointerDown={handleClick}>
							<Container>
								{/* Mech / Robot  */}
								<div className='relative h-full w-full' >
									{/* Green Oval */}
									<div className='relative h-full w-full rounded-[40vh] border-[6px] border-emerald-300 bg-portalImage bg-cover flex justify-center items-end z-20 overflow-hidden backdrop-blur-sm oval-glow'>
										<div className='bg-gradient-to-t from-purple-600 to-transparent'>
											{/* Mech Body Image */}
											<img
												className='z-10 bottom-0 select-none'
												width={300}
												src={MechBody}
												ref={bodyRef}
												alt='mech_body'
											/>
										</div>
									</div>
									{/* Mech Hands */}
									<img
										className='absolute bottom-1 z-30 select-none hands-image'
										width={300}
										src={MechHands}
										ref={handsRef}
										alt='right_hands'
									/>
								</div>

								{/* Slide up text */}
								{clicks?.map((click) => (
									<SlideUpText
										className='z-50'
										key={click?.id}
										x={click?.x}
										y={click?.y}>
										+
										{doubleBoostStart
											? tapValue?.value * 2
											: powerBoostStart
												? tapValue?.value * 5
												: tapValue?.value}
									</SlideUpText>
								))}
							</Container>
						</div>
					</div>

					{/* Energy & Coins */}
					<div className='absolute bottom-[10vh] h-[10vh] w-[100vw] flex items-center'>
						<div className='w-1/2 h-full flex justify-center items-center'>
							<img
								src={LighteningIcon}
								width={30}
								alt='kviacoin'
							/>
							<span className='text-[26px] mt-2'>
								{energy}/{battery?.energy}
							</span>
						</div>
						<div className='w-1/2 h-full flex justify-center gap-1 items-center'>
							<img
								alt='logo'
								src={CoinsIcon}
								width='30'
							/>
							<span className='text-[26px] '>
								{formatBalanceWithCommas(balance)}
							</span>
						</div>
					</div>

					<div>
						<Footer
							fixed={true}
							currentPage={0}
						/>
					</div>
				</div>
			</div>
		</>
	);
};

export default Home;
