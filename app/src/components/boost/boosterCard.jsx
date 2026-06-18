import React, { useMemo } from "react";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';
import ArrowRight from "../../assets/newArrowRight.svg";
import ShadowRight from "../../assets/newShadowRight.svg";
import Shadowleft from "../../assets/newShadowLeft.svg";

const BoosterCard = ({ img, title, amount, onClick }) => {
	const randomPositions = useMemo(() => {
		return Array.from({ length: 30 }).map(() => ({
			top: Math.random() * 100,
			left: Math.random() * 100,
		}));
	}, []);

	const formatBalanceWithCommas = (amount) => {
		// Convert balance to a string and use a regular expression to add commas
		return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	return (
		<div
			onClick={onClick}
			className='w-full flex justify-center font-Levi'>
			<div className='border bg-[#1b2155] border-gray-500 rounded-xl overflow-hidden h-[70px] w-full flex justify-between px-3 items-center relative'>
				{/* SVG Dots */}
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

				<div className='flex space-x-3 items-center'>
					<div className="w-10 h-10 flex justify-center">
						<img
							src={img}
							alt=''
						/>
					</div>

					<div className='absolute -left-5 h-full'>
						<img
							src={Shadowleft}
							alt=''
							className='h-full blur-md'
						/>
					</div>

					<div className='z-10'>
						<p className='text-[28px] font-bold'>{title}</p>
						<p className='text-[#bbbad2] text-lg -mt-3 flex items-center gap-2'>
							{amount ? (
								<>
								<img
									width='20'
									src={PixalatedCoin}
									alt=''
								/>
									{formatBalanceWithCommas(amount)}
								</>
							):(
								<>
									Max Level
								</>
							)}
							
						</p>
					</div>
				</div>

				<div className='absolute right-0'>
					<img
						src={ShadowRight}
						alt=''
						className='w-full'
					/>
				</div>

				<div className='flex flex-col items-center'>
					<img
						src={ArrowRight}
						alt=''
					/>
				</div>
			</div>
		</div>
	);
};

export default BoosterCard;