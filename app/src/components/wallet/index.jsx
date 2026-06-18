import React, { useEffect } from "react";
import { useUser } from "../../context";


import CoinsIcon from '../../assets/coins/coins.png';
import { TonConnectButton, useTonWallet } from "@tonconnect/ui-react";
import BgGradient from "../../assets/newBgGradient.png";
import OpenLink from '../../assets/open-link.svg';


import Footer from "../common/footer";

const Wallet = () => {
	const { balance, updateWalletAddress } = useUser();
	const wallet = useTonWallet();


	const formatBalanceWithCommas = (balance) => {
		return balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	useEffect(() => {
		const updateAddress = async () => {
			if (wallet && wallet.account) {
				const walletAddress = wallet.account.address;
				try {
					await updateWalletAddress(walletAddress);
				} catch (error) {
					console.error("Failed to update wallet address:", error);
				}
			}
		};

		updateAddress();
	}, [wallet, updateWalletAddress]);

	return (
		<div className="relative w-full min-h-screen text-white flex flex-col items-center gap-6 bg-[url('/src/assets/newMainBackGround.png')] overflow-hidden pt-5 px-3 bg-cover font-Levi">
			<div className="absolute h-screen w-screen bg-black opacity-50"></div>
			<div className='flex flex-col gap-4 w-full px-3'>
				<div className='absolute left-0 top-0 opacity-80'>
					<img
						className='w-screen h-screen'
						src={BgGradient}
						alt=''
					/>
				</div>
				<div className='flex justify-start w-full items-center'>
					<button className='bg-[linear-gradient(90deg,#112946_0%,#2823A9_50%,#2100EC_100%)] flex gap-2 items-center px-4 rounded-full'>
						<span className='text-[21px] z-10'>Total Balance</span>
					</button>
				</div>
				<div className='flex items-center gap-2 mx-auto z-10'>
					<img
						width='50'
						src={CoinsIcon}
						alt=''
					/>
					<h1 className='text-[55.856px] mt-1 font-bold z-10'>{formatBalanceWithCommas(balance)}</h1>
				</div>
				<div className='w-full'>
					<hr />
				</div>
				<div className='z-10 -mt-2 flex flex-col'>
					<div>
						<h6 className='font-bold text-[40px]'>Wallet</h6>
					</div>
					<div className='mx-auto'>
						<TonConnectButton />
					</div>
				</div>
				<div
					onClick={() => {
						window.open("https://www.kvants.ai/privacy-policy", "_blank");
					}}
					className='z-10 mt-10 flex flex-col'>
					<div className="w-[90vw] flex justify-start gap-2">
						<h6 className='font-bold text-2xl'>Privacy Policy</h6>
						<img src={OpenLink} alt="open_link" />
					</div>
				</div>
				<div
					onClick={() => {
						window.open("https://www.kvants.ai/terms-and-conditions", "_blank");
					}}
					className='z-10 flex flex-col mt-3'>
					<div className="w-[90vw] flex justify-start gap-2">
						<h6 className='font-bold text-2xl'>Terms's & Condition's</h6>
						<img src={OpenLink} alt="open_link" />
					</div>
				</div>
				<div className='fixed bottom-4'>
					<Footer currentPage={6} />
				</div>
			</div>
		</div>
	);
};

export default Wallet;
