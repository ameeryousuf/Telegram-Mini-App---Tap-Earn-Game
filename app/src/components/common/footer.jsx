import TapAndEarn from "../../assets/newTapAndEarn.svg";
import Boost from "../../assets/newBoost.svg";
import Quest from "../../assets/newQuest.svg";
import Friends from "../../assets/newFriends.svg";
import Wallet from '../../assets/wallet.svg';
import classNames from "classnames";
import { Link } from "react-router-dom";
import FooterLine from "../../assets/footerLine.svg";

const Footer = ({ currentPage = 0, fixed = true }) => {

	return (
		<div
			className={classNames(
				"w-11/12 py-1 mx-auto bg-gradient-to-r from-[#342f71] via-[#413595] to-[#2b2b63] px-1 rounded-[17px] grid grid-cols-5 font-Levi",
				{ "fixed bottom-2 z-40 left-1/2 -translate-x-1/2": fixed }
			)}>
			<div className='absolute top0 px-28'>
				<img
					src={FooterLine}
					alt=''
				/>
			</div>
			<div className='absolute bottom-0 px-28'>
				<img
					src={FooterLine}
					alt=''
				/>
			</div>
			<Link
				to={"/home"}
				className={classNames("flex items-center justify-center flex-col", {
					"bg-[#463d8b] border border-[#676392] px-1 pt-[3px] rounded-[15px] w-16 mx-auto":
						currentPage === 0,
					"filter grayscale": currentPage !== 0,
				})}>
				<img
					width={500}
					height={500}
					src={TapAndEarn}
					alt=''
					className='h-7 w-7 mx-auto'
				/>
				<span className='text-xs'>Tap & Earn</span>
			</Link>
			<Link
				to={"/boost"}
				className={classNames("flex items-center justify-center flex-col", {
					"bg-[#463d8b] border border-[#676392] px-3 pt-[3px] rounded-[15px] w-[70px] mx-auto":
						currentPage === 1,
					"filter grayscale": currentPage !== 1,
				})}>
				<img
					width={500}
					height={500}
					src={Boost}
					alt=''
					className='h-7 w-7 mx-auto'
				/>
				<span className='text-xs'>Boost</span>
			</Link>
			<Link
				to={"/"}
				className={classNames("flex items-center justify-center flex-col", {
					"bg-[#463d8b] border border-[#676392] px-4 pt-[3px] rounded-[15px] w-[70px] mx-auto":
						currentPage === 4,
					"filter grayscale": currentPage !== 4,
				})}>
				<img
					width={500}
					height={500}
					src={Quest}
					alt=''
					className='h-7 w-7 mx-auto'
				/>
				<span className='text-xs'>Quest</span>
			</Link>
			<Link
				to={"/refer"}
				className={classNames("flex items-center justify-center flex-col", {
					"bg-[#463d8b] border border-[#676392] px-4 pt-[3px] rounded-[15px] w-[70px] mx-auto":
						currentPage === 5,
					"filter grayscale": currentPage !== 5,
				})}>
				<img
					width={500}
					height={500}
					src={Friends}
					alt=''
					className='h-7 w-7 mx-auto'
				/>
				<span className='text-xs'>Friends</span>
			</Link>
			<Link
				to={"/wallet"}
				className={classNames("flex items-center justify-center flex-col", {
					"bg-[#463d8b] border border-[#676392] px-4 pt-[3px] rounded-[15px] w-[70px] mx-auto":
						currentPage === 6,
					"filter grayscale": currentPage !== 6,
				})}>
				<img
					width={400}
					height={400}
					src={Wallet}
					alt=''
					className='h-6 w-6 mt-1 mx-auto'
				/>
				<span className='text-xs'>Wallet</span> 
			</Link>
		</div>
	);
};

export default Footer;
