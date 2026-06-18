import { useEffect, useState } from "react";
import { useUser } from "../../context";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';

import { useNavigate } from "react-router-dom";
import SearchIcon from "../../assets/newSearch.svg";
import MainBackground from "../../assets/newMainBackGround.png";
import BgGradient from "../../assets/newBgGradient.png";
import Pos1 from "../../assets/new3rd.svg";
import Pos2 from "../../assets/new2nd.svg";
import Pos3 from "../../assets/new1st.svg";
import Grad1 from "../../assets/pos1Grad.svg";
import Grad2 from "../../assets/pos2Grad.svg";
import Grad3 from "../../assets/pos3Grad.svg";

const Leaderboard = () => {
	const {
		topThreeUsers,
		topThreeWeekUsers,
		remainingUsers,
		remainingWeekUsers,
		searchQuery,
		searchWeekQuery,
		handleSearchChange,
		handleSearchWeekChange,
		fetchUsersWeek,
		fetchUsersDay,
	} = useUser();

	const navigate = useNavigate();

	useEffect(() => {
		const tg = window.Telegram.WebApp;

		tg.BackButton.show();
		tg.BackButton.onClick(() => {
			navigate("/");
		});

		return () => {
			tg.BackButton.hide();
			tg.BackButton.offClick();
		};
	}, [navigate]);

	// Update search queries
	useEffect(() => {
		console.log("------------------> useeffect 222");
		if (searchQuery) {
			fetchUsersDay(searchQuery);
		} else {
			fetchUsersDay("");
		}

		if (searchWeekQuery) {
			fetchUsersWeek(searchWeekQuery);
		} else {
			fetchUsersWeek("");
		}
	}, [searchQuery, searchWeekQuery]);

	const [tab, setTab] = useState(true);

	const filteredTopUser = remainingUsers?.filter((user) =>
		user.username.toLowerCase().includes(searchQuery.toLowerCase())
	);

	const isCreatedWithinLastWeek = (createdAt) => {
		const now = new Date();
		const oneWeekAgo = new Date();
		oneWeekAgo.setDate(now.getDate() - 7);

		// Convert Firestore Timestamp to Date
		const createdDate = new Date(
			createdAt.seconds * 1000 + createdAt.nanoseconds / 1000000
		);

		return createdDate >= oneWeekAgo && createdDate <= now;
	};

	const filteredTopUserWeek = remainingWeekUsers?.filter(
		(user) =>
			user.username.toLowerCase().includes(searchWeekQuery.toLowerCase()) &&
			isCreatedWithinLastWeek(user.createdAt)
	);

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

	return (
		<>
			<div className='w-full min-h-screen relative  text-white flex flex-col items-center font-Levi bg-[#070138] px-3 bg-cover'>
				<div className='absolute top-0 '>
					<img
						src={MainBackground}
						alt=''
					/>
				</div>
				<div className='absolute -top-16'>
					<img
						src={BgGradient}
						alt=''
						className='w-screen'
					/>
				</div>
				<div className='w-full flex flex-col justify-center items-center bg-transparent relative  xs:mt-10 z-10'>
					<h1 className='text-2xl p-3'>Leaderboard</h1>
				</div>

				<div className='flex flex-col  items-center overflow-y-auto overflow-x-hidden max-h-[720px] xs:mt-10 mt-6 w-screen h-screen  bg-gradient-to-b from-[#131646] to-[#0E1049] rounded-tl-[30px] rounded-tr-[30px] border-t-[1px] border-t-gray-600 z-10 pb-3'>
					<div className='w-full px-6 flex flex-col justify-center items-center'>
						<div className='flex  justify-center items-center w-full space-x-3 mt-5 '>
							<button
								onClick={() => {
									setTab(true);
									searchQuery ? fetchUsersDay(searchQuery) : fetchUsersDay();
								}}
								className={`bg-[linear-gradient(100deg,#522DF066_50%,#1B204C_100%)]  gap-2 items-center w-28 h-14  -skew-x-[10deg] rounded-xl border-b-[6px] border-r-[6px] border-[#171e5e] border-l-[1.5px] border-t-[1.5px] border-l-gray-500  border-t-gray-500 text-[25px] ${tab ? "bg-[#1a226a] " : ""
									}  text-center p-[6px]`}>
								<div className='px-6    -mt-2'>
									<hr
										className={`border-2 rounded-2xl px-4 border-[#2FEDBF]  mt-2 shadow  ${!tab
											? "border-gray-500"
											: "border-[#2FEDBF] shadow-[#2FEDBF] "
											}  `}
									/>
								</div>
								Day
							</button>
							<button
								onClick={() => {
									setTab(false);
									searchWeekQuery
										? fetchUsersWeek(searchWeekQuery)
										: fetchUsersWeek();
								}}
								className={`bg-[linear-gradient(100deg,#522DF066_50%,#1B204C_100%)]  gap-2 items-center w-28 h-14  -skew-x-[10deg] rounded-xl border-b-[6px] border-r-[6px] border-[#171e5e] border-l-[1.5px] border-t-[1.5px] border-l-gray-500  border-t-gray-500 text-[25px] ${!tab ? "bg-[#1a226a] " : ""
									}  text-center`}>
								<div className='px-6   -mt-1'>
									<hr
										className={`border-2 rounded-2xl   mt-2 shadow  ${!tab
											? "border-2 border-[#2FEDBF] shadow-[#2FEDBF]"
											: "border-gray-500"
											}  `}
									/>
								</div>
								Weekly
							</button>
						</div>

						{tab ? (
							<div className='w-screen px-4 mb-[20px] relative flex items-center '>
								<input
									type='text'
									value={searchQuery}
									onChange={(e) => handleSearchChange(e)}
									placeholder='Search by username'
									className='bg-gradient-to-b from-[#2b296a] to-[#161557] text-white py-1 border border-gray-600 rounded-3xl px-4 pr-12 mt-5 text-2xl font-custom w-full'
								/>
								<img
									src={SearchIcon}
									alt='search'
									className='absolute right-[18px] top-[67%] transform -translate-y-1/2 h-[42px] w-[40px]'
								/>
							</div>
						) : (
							<div className='w-screen px-4 mb-[20px] relative flex items-center '>
								<input
									type='text'
									value={searchWeekQuery}
									onChange={(e) => handleSearchWeekChange(e)}
									placeholder='Search by username'
									className='bg-gradient-to-b from-[#2b296a] to-[#161557] text-white py-1 border border-gray-600 rounded-3xl px-4 pr-12 mt-5 text-2xl font-custom w-full'
								/>
								<img
									src={SearchIcon}
									alt='search'
									className='absolute right-[18px] top-[67%] transform -translate-y-1/2 h-[42px] w-[40px]'
								/>
							</div>
						)}
					</div>
					{tab ? (
						<div className='flex flex-col w-full justify-start relative'>
							<div className=' px-5'>
								<h1 className='font-custom text-[32px] font-bold -mt-2 xs:mt-1'>
									Top leaders
								</h1>
							</div>

							<div className='flex justify-center items-center px-4 space-x-3 xs:px-3 xs:space-x-7 xs:mt-1 mt-1'>

								{/* Top First User */}
								{topThreeUsers[1] && (
									<>
										<div className='border border-[#dcb867] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[105px] h-[140px] flex flex-col items-center rounded-xl '>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeUsers[1].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeUsers[1].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeUsers[1].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeUsers[1].firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													width='30'
													src={PixalatedCoin}
													alt=''
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeUsers[1].balance)}
												</h4>
											</div>
											<div className='absolute -bottom-5 z-10'>
												<img
													src={Pos2}
													alt=''
													className='w-[45.448px] h-[48.909px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad2}
													alt=''
												/>
											</div>
										</div>
									</>
								)}

								{/* Top 2nd User */}
								{topThreeUsers[0] && (
									<>
										<div className='border border-[#7931b8] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[106px] h-[140px] flex flex-col items-center rounded-xl '>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeUsers[0].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeUsers[0].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeUsers[0].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeUsers[0].firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													width='30'
													src={PixalatedCoin}
													alt=''
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeUsers[0].balance)}
												</h4>
											</div>
											<div className='absolute -bottom-7  z-10'>
												<img
													src={Pos1}
													alt=''
													className='w-[52.433px] h-[57.636px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad1}
													alt=''
												/>
											</div>
										</div>
									</>
								)}

								{/* Top third user */}
								{topThreeUsers[2] && (
									<>
										<div className='border border-[#dcb867] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[105px] h-[140px] flex flex-col items-center rounded-xl'>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeUsers[2].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeUsers[2].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeUsers[2].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeUsers[2].firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													width='30'
													src={PixalatedCoin}
													alt=''
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeUsers[2].balance)}
												</h4>
											</div>
											<div className='absolute -bottom-5  z-10'>
												<img
													src={Pos3}
													alt=''
													className='w-[50.448px] h-[44.499px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad3}
													alt=''
												/>
											</div>
										</div>
									</>
								)}
							</div>
						</div>
					) : (
						<div className='flex flex-col w-full justify-start relative'>
							<div className=' px-5'>
								<h1 className='font-custom text-[32px] font-bold -mt-2 xs:mt-1'>
									Top leaders
								</h1>
							</div>
							<div className='flex justify-center items-center px-4 space-x-3 xs:px-3 xs:space-x-7 xs:mt-1 mt-1'>
								{/* first weekly user */}
								{topThreeWeekUsers[1] && (
									<>
										<div className='border border-[#dcb867] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[105px] h-[140px] flex flex-col items-center rounded-xl '>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeWeekUsers[1].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeWeekUsers[1].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeWeekUsers[1].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeWeekUsers[1]?.firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													width='30'
													src={PixalatedCoin}
													alt=''
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeWeekUsers[1]?.balance)}
												</h4>
											</div>
											<div className='absolute -bottom-5 z-10'>
												<img
													src={Pos2}
													alt=''
													className='w-[45.448px] h-[48.909px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad2}
													alt=''
												/>
											</div>
										</div>
									</>
								)}
								{/* Second Weekly User */}
								{topThreeWeekUsers[0] && (
									<>
										<div className='border border-[#7931b8] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[106px] h-[140px] flex flex-col items-center rounded-xl '>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeWeekUsers[0].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeWeekUsers[0].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeWeekUsers[0].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeWeekUsers[0]?.firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													src={PixalatedCoin}
													alt=''
													width='30'
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeWeekUsers[0]?.balance)}
												</h4>
											</div>
											<div className='absolute -bottom-7  z-10'>
												<img
													src={Pos1}
													alt=''
													className='w-[52.433px] h-[57.636px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad1}
													alt=''
												/>
											</div>
										</div>
									</>
								)}
								{/* Third Weekly User */}
								{topThreeWeekUsers[2] && (
									<>
										<div className='border border-[#dcb867] px-2 text-center bg-gradient-to-t from-[#2b296a] to-[#2b296a] w-[105px] h-[140px] flex flex-col items-center rounded-xl'>
											<div className='w-[30px] h-[30px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
												{topThreeWeekUsers[2].profilePhotoUrl !== 'not set' ? (
													<>
														<img src={topThreeWeekUsers[2].profilePhotoUrl} alt="profile_pic" className="rounded-full" />
													</>
												) : (
													<>
														{topThreeWeekUsers[2].username.charAt(0)}
													</>
												)}
											</div>
											<p className='font-custom text-[17px] leading-3 pt-3 h-[40px]'>
												{topThreeWeekUsers[2]?.firstName}
											</p>
											<div className='flex justify-center items-center space-x-1'>
												<img
													width='30'
													src={PixalatedCoin}
													alt=''
												/>
												<h4 className='text-[30px] font-custom'>
													{formatBalance(topThreeWeekUsers[2]?.balance)}
												</h4>
											</div>
											<div className='absolute -bottom-5  z-10'>
												<img
													src={Pos3}
													alt=''
													className='w-[50.448px] h-[44.499px]'
												/>
											</div>
											<div className='absolute -bottom-[18px] w-max'>
												<img
													src={Grad3}
													alt=''
												/>
											</div>
										</div>
									</>
								)}
							</div>
						</div>
					)}

					<div className='xs:mt-10 mt-5 flex flex-col w-full justify-start relative'>
						<div className=' px-5'>
							<h1 className='font-custom text-[32px] font-bold'>Top leaders </h1>
						</div>
						<div className='px-5 -mt-3 w-full'>
							{tab ? (
								<div className='relative flex flex-col gap-2 w-full max-h-[53%] mt-5'>
									{/* Check if no users are found */}
									{filteredTopUser?.length === 0 ? (
										<div className='text-sm'>No user found</div>
									) : null}

									{/* Map over users */}
									{filteredTopUser?.map((user, i) => (
										<div
											key={i}
											className='border-gray-600 border bg-gradient-to-b from-[#1e1f5b] via-[#221c6e] to-[#1e1f5b] px-3 py-2 rounded-xl w-full flex items-center gap-2 drop-shadow-lg'>
											<span className='font-custom px-4 text-2xl'>{i + 4}</span>
											<div className='flex gap-2 w-full'>
												<div className='w-[30px] h-[28px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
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
															width='25'
															src={PixalatedCoin}
															alt=''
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
							) : (
								<div className='relative flex flex-col gap-2 w-full max-h-[53%] mt-5'>
									{/* Check if no users are found */}
									{filteredTopUserWeek?.length === 0 ? (
										<div className='text-sm'>No user found</div>
									) : null}

									{/* Map over users */}
									{filteredTopUserWeek?.map((user, i) => (
										<div
											key={i}
											className='border-gray-600 border bg-gradient-to-b from-[#1e1f5b] via-[#221c6e] to-[#1e1f5b] px-3 py-2 rounded-xl w-full flex items-center gap-2 drop-shadow-lg'>
											<span className='font-custom px-4 text-2xl'>{i + 4}</span>
											<div className='flex gap-2 w-full'>
												<div className='w-[30px] h-[28px] mt-1 text-center flex items-center justify-center text-[18px] bg-black rounded-full'>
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
															width='25'
															src={PixalatedCoin}
															alt=''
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
							)}
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default Leaderboard;
