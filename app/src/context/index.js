import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useRef,
	useCallback,
} from "react";
import {
	doc,
	getDoc,
	setDoc,
	updateDoc,
	arrayUnion,
	getDocs,
	collection,
	serverTimestamp,
	query,
	orderBy,
	limit,
	where,
	runTransaction
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../config/firebase";
import { debounce } from "../utils/debounce";
import axios from "axios";

const UserContext = createContext();
export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }) => {

	const apiUrl = process.env.REACT_APP_URL;

	const staticUser = process.env.REACT_APP_STATIC_USER;

	const [customLoader, setCustomLoader] = useState(false);

	const [balance, setBalance] = useState(0);

	const [tapBalance, setTapBalance] = useState(0);

	const [level, setLevel] = useState({
		id: 1,
		name: "Bronze",
		imgUrl: "/bronze.webp",
	}); // Initial level as an object with id and name

	const [tapValue, setTapValue] = useState({ level: 1, value: 1 });

	const [timeRefill, setTimeRefill] = useState({
		level: 1,
		duration: 10,
		step: 600,
	});

	const [id, setId] = useState("");

	const [firstName, setFirstName] = useState("");

	const [lastName, setLastName] = useState("");

	const [loading, setLoading] = useState(true);

	const [energy, setEnergy] = useState(500);

	const [energyLimit, setEnergyLimit] = useState(500);

	const [battery, setBattery] = useState({ level: 1, energy: 500 });

	const [initialized, setInitialized] = useState(false);

	const [refBonus, SetRefBonus] = useState(0);

	const [manualTasks, setManualTasks] = useState([]);

	const [userManualTasks, setUserManualTasks] = useState([]);

	const [tasks, setTasks] = useState([]);

	const [completedTasks, setCompletedTasks] = useState([]);

	const [claimedMilestones, setClaimedMilestones] = useState([]);

	const [claimedReferralRewards, setClaimedReferralRewards] = useState([]);

	const [referrals, setReferrals] = useState([]); // State to hold referrals

	const [refiller, setRefiller] = useState(0);

	const { count, setCount } = useState(0);

	const [tapGuru, setTapGuru] = useState(false);

	const [mainTap, setMainTap] = useState(true);

	const [time, setTime] = useState(22);

	const [isTimerRunning, setIsTimerRunning] = useState(false);

	const [freeGuru, setFreeGuru] = useState(3);

	const [fullTank, setFullTank] = useState(3);

	const [timeSta, setTimeSta] = useState(null);

	const [timeStaTank, setTimeStaTank] = useState(null);

	const [username, setUsername] = useState("");

	const [daily_claimed, setDaily_claimed] = useState("");

	const [idme, setIdme] = useState("");

	const [totalCount, setTotalCount] = useState(0);

	const [dividedCount, setDividedCount] = useState(0);

	const [users, setUsers] = useState(0);

	const [dividedUsers, setDividedUsers] = useState(0);

	const [taskCompleted, setTaskCompleted] = useState(false);

	const [taskCompleted2, setTaskCompleted2] = useState(false);

	const [isUserExist, setIsUserExist] = useState(false);

	const refillIntervalRef = useRef(null);

	const [isRefilling, setIsRefilling] = useState(false);

	// Indexes

	const [rewardIndex, setCurrentReward] = useState(0);

	const [powerIndex, setPowerIndex] = useState(0);

	const accumulatedEnergyRef = useRef(energy);

	const [task, setTask] = useState([]);

	const [dailyTaskList, setDailyTaskList] = useState([]);

	const [loader, setLoader] = useState(true);

	const [socialTask, setSocialTask] = useState([]);

	const [dailyTask, setDailyTask] = useState([]);

	const [doubleBoostStart, setDoubleBosst] = useState(false);

	const [powerBoostStart, setPowerBootStart] = useState(false);

	const [twitterUserName, setTwitterUserName] = useState("");

	const [tonWalletAddress, setTonWalletAddress] = useState("");

	const [claimList, setClaimList] = useState([]);

	const [timer, SetTimer] = useState();

	// Daily Reward
	const [value, setValue] = useState({ day: 0, reward: 500 });

	const [claimed, setClaimed] = useState([]);

	const [button, setButton] = useState(false);

	const [announcement, setAnnouncement] = useState({});

	// Leader Board States
	const [topThreeUsers, setTopThreeUsers] = useState([]);

	const [remainingUsers, setRemainingUsers] = useState([]);

	const [topThreeWeekUsers, setTopThreeWeekUsers] = useState([]);

	const [remainingWeekUsers, setRemainingWeekUsers] = useState([]);

	const [searchQuery, setSearchQuery] = useState("");

	const [searchWeekQuery, setSearchWeekQuery] = useState("");

	// Power Tap Double Boosters
	const [timeLeft, setTimeLeft] = useState(0);

	const [startTime, setStartTime] = useState(false);

	const [powertimeLeft, setPowerTimeLeft] = useState(0);

	const [startTimePower, setStartTimePower] = useState(false);

	const [announcementReward, setAnnouncementReward] = useState({
		link: "",
		status: "notVerified",
		timestamp: null,
	});

	/*
	useEffect(() => {
		fetchAnnouncementReward();
	}, [id]);

	*/

	useEffect(() => {
		const tele = window.Telegram.WebApp;
		tele.disableVerticalSwipes();
		tele.ready();
		tele.BackButton.hide();
		tele.expand();
		tele.ready();
		window.Telegram.WebApp.setHeaderColor("#191b33");
		if (tele.HapticFeedback) {
			tele.HapticFeedback.impactOccurred("medium");
		}
	}, [])

	useEffect(() => {
		let timerId;
		if (isTimerRunning && time > 0) {
			timerId = setInterval(() => {
				setTime((prevTime) => prevTime - 1);
			}, 1000);
		} else if (time === 0) {
			setTapGuru(false);
			setMainTap(true);
		}
		return () => clearInterval(timerId);
	}, [isTimerRunning, time]);

	useEffect(() => {
		sendUserData();
		//selection();
	}, []);

	useEffect(() => {
		if (id) {
			updateUserLevel(id, tapBalance);
		}
	}, [tapBalance, id]);

	// Reset Boosters if 24 hrs passed!
	useEffect(() => {
		if (id) {
			console.log('------------------Resettting ====================');
			resetPowerTap();
			resetDoubleBooster();
		} else {
			console.log("======> Cannot reset booster until id is initilized!");
		}
	}, [powerIndex, rewardIndex, id]);

	/*
	useEffect(() => {
		if (id) {
			fetchStartTimeTap(id);
			fetchStartTimePowerTap(id);
		}
	}, [id, balance]);
	*/

	// Creating Annoucement History
	const createAnnouncementHistory = async (values) => {
		try {
			setLoading(true);
			console.log("=> Before creating History", values);


			const announcementRef = doc(
				db,
				"announcementHistory",
				values.announcementId
			);

			if (values.type === 'desc') {
				console.log(values);
				await setDoc(announcementRef, {
					type: values.type,
					title: values.title,
					description: values.description,
					subtitle: values.subtitle,
					image: values.image,
					reward: values.reward,
					timestamp: new Date(),
				});
			} else {
				if (values.linkType === 'input') {
					console.log(values);
					await setDoc(announcementRef, {
						type: values.type,
						title: values.title,
						linkType: values.linkType,
						link: values.link,
						inputText: values.inputText,
						subtitle: values.subtitle,
						image: values.image,
						reward: values.reward,
						timestamp: new Date(),
					});
				} else {
					console.log(values);
					await setDoc(announcementRef, {
						type: values.type,
						title: values.title,
						linkType: values.linkType,
						link: values.link,
						subtitle: values.subtitle,
						image: values.image,
						reward: values.reward,
						timestamp: new Date(),
					});
				}
			}

			const userRef = doc(collection(announcementRef, "users"), values.userId);

			await setDoc(userRef, {
				first_name: values.firstName,
				last_name: values.lastName,
				username: values.username,
				userInput: values.userInput,
				timestamp: new Date(),
			});

			return { success: true };
		} catch (error) {
			console.error("Error adding announcement to Firestore:", error);
			return { success: false, message: "Internal Server Error!" };
		} finally {
			setLoading(false);
		}
	};

	// Creating Social Task History
	const createSocialTasksHistory = async (values) => {
		try {
			setLoading(true);

			const socialTaskRef = doc(db, "socialTasksHistory", values.socialTaskId);

			await setDoc(socialTaskRef, {
				type: values.type,
				title: values.title,
				link: values.link || "",
				reward: values.reward,
				timestamp: new Date(),
			});

			const userRef = doc(collection(socialTaskRef, "users"), values.userId);

			if (values.email) {
				await setDoc(userRef, {
					first_name: values.firstName,
					last_name: values.lastName,
					username: values.username,
					email: values.email,
					timestamp: new Date(),
				});
			} else if (values.phone) {
				await setDoc(userRef, {
					first_name: values.firstName,
					last_name: values.lastName,
					username: values.username,
					timestamp: new Date(),
					phone: values.phone,
					timestamp: new Date(),
				});
			} else {
				await setDoc(userRef, {
					first_name: values.firstName,
					last_name: values.lastName,
					username: values.username,
					timestamp: new Date(),
				});
			}

			return { success: true };
		} catch (error) {
			console.error("Error adding social task to Firestore:", error);
			return { success: false, message: "Internal Server Error!" };
		} finally {
			setLoading(false);
		}
	};

	// Creating Daily Task History
	const createDailyTasksHistory = async (values) => {
		try {
			setLoading(true);
			const dailyTaskRef = doc(db, "dailyTasksHistory", values.dailyTaskId);

			await setDoc(dailyTaskRef, {
				type: values.type,
				title: values.title,
				link: values.link,
				reward: values.reward,
				timestamp: new Date(),
			});

			const userRef = doc(collection(dailyTaskRef, "users"), values.userId);

			await setDoc(userRef, {
				first_name: values.firstName,
				last_name: values.lastName,
				username: values.username,
				timestamp: new Date(),
			});

			return { success: true };
		} catch (error) {
			console.error("Error adding daily task to Firestore:", error);
			return { success: false, message: "Internal Server Error!" };
		} finally {
			setLoading(false);
		}
	};

	// Fetch All Social Tasks
	const getAll = async () => {
		const querySnapshot = await getDocs(collection(db, "socialTask"));
		const eventsArray = [];

		querySnapshot.forEach((doc) => {
			eventsArray.push({ id: doc.id, ...doc.data() });
		});

		setSocialTask(eventsArray);
	};

	// Fetch All Daily Tasks
	const getAllDaily = async () => {
		const querySnapshot = await getDocs(collection(db, "dailyTask"));
		const eventsArray = [];

		querySnapshot.forEach((doc) => {
			eventsArray.push({ id: doc.id, ...doc.data() });
		});

		setDailyTask(eventsArray);
	};

	// Check if a date is at least 1 week old
	const check1Week = (date) => {
		const currentDate = new Date();
		const givenDate = new Date(date);
		const differenceInMilliseconds = currentDate - givenDate;
		const differenceInDays = differenceInMilliseconds / (1000 * 60 * 60 * 24);
		return differenceInDays >= 7;
	};

	// Firebase timestamp function
	const isWithin24Hours = (firebaseTimestamp) => {
		const now = new Date();
		const dateFromFirebase = firebaseTimestamp.toDate();
		const timeDifference = now - dateFromFirebase;
		const twentyFourHours = 24 * 60 * 60 * 1000;
		return timeDifference < twentyFourHours;
	};

	const checkDailyRewardStreak = (firebaseTimestamp) => {
		const currentDate = new Date();
		const givenDate = firebaseTimestamp.toDate();
		const twentyFourHours = 48 * 60 * 60 * 1000;
		return currentDate - givenDate <= twentyFourHours;
	};

	// fetch daily reward data
	const selection = async () => {
		if (!id) return;

		const userRef = doc(db, "telegramUsers", id.toString());
		const userDoc = await getDoc(userRef);

		if (!userDoc.exists()) return;

		const data = userDoc.data();
		const { day, date, claimed } = data?.daily_claimed || {};

		setButton(true);

		if (!date) {
			console.log("date not found!");
			setValue({ day: 0, reward: 500 });
			setClaimed([]);
			setButton(false);
		} else {
			// if 1 week passed rest daily claims
			const oneWeekPassed = check1Week(date);
			if (oneWeekPassed) {
				console.log(" 1 Week Passed Resetting daily claimed!");
				await updateDoc(userRef, {
					daily_claimed: {
						claimed: [],
						day: "",
						reward: 0,
						date: "",
					},
				});
				setValue({ day: 0, reward: 500 });
				setClaimed([]);
				setButton(false);
			} else {
				const dailyStreak = checkDailyRewardStreak(date);
				if (dailyStreak) {
					console.log("Daily Streak avalaible");

					const check24hours = isWithin24Hours(date);
					if (check24hours) {
						return;
					} else {
						if (day === 0) {
							return setValue({ day: 1, reward: 1000 });
						} else if (day === 1) {
							return setValue({ day: 2, reward: 2000 });
						} else if (day === 2) {
							return setValue({ day: 3, reward: 5000 });
						} else if (day === 3) {
							return setValue({ day: 4, reward: 10000 });
						} else if (day === 4) {
							return setValue({ day: 5, reward: 25000 });
						} else if (day === 5) {
							return setValue({ day: 6, reward: 50000 });
						} else {
							setValue({ day: 0, reward: 500 });
							setClaimed([]);
							await updateDoc(userRef, {
								daily_claimed: {
									claimed: [],
									day: "",
									reward: 0,
									date: "",
								},
							});
						}
					}
					console.log("Claimed ----", claimed);
					setClaimed(claimed);
				} else {
					console.log("Daily Streal break reseting values!");
					await updateDoc(userRef, {
						daily_claimed: {
							claimed: [],
							day: "",
							reward: 0,
							date: "",
						},
					});
					setValue({ day: 0, reward: 500 });
					setClaimed([]);
					setButton(false);
				}
			}
		}
	};

	// Start Timer
	const startTimer = useCallback(() => {
		setTime(22);
		setTapGuru(true);
		setIsTimerRunning(true);
	}, []);

	const resetPowerTap = async () => {
		try {
			const userRef = doc(db, "telegramUsers", id.toString());
			const userDoc = await getDoc(userRef);
			if (userDoc.exists()) {
				const userData = userDoc.data();
				const userDocRef = doc(db, "telegramUsers", id.toString());
				const lastClaimDate = userData.power_tap.startAt || null;

				if (!lastClaimDate) {
					console.log("Already 3 power taps avaliable");
					return;
				} else {
					if (!isWithin24Hours(lastClaimDate)) {
						await updateDoc(userDocRef, {
							power_tap: {
								startAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},
						});
					} else {
						console.log("Day is not passed! All values remains same!");
					}
				}
			}
		} catch (error) {
			console.log("Error Reseting Power Taps!", error);
		} finally {
			sendUserData();
		}
	};

	const resetDoubleBooster = async () => {
		try {
			const userRef = doc(db, "telegramUsers", id.toString());
			const userDoc = await getDoc(userRef);
			if (userDoc.exists()) {
				const userData = userDoc.data();
				const userDocRef = doc(db, "telegramUsers", id.toString());
				const lastClaimDate = userData.double_booster.startAt || null;

				if (!lastClaimDate) {
					console.log("Already 3 double boosters avaliable");
					return;
				} else {
					if (!isWithin24Hours(lastClaimDate)) {
						await updateDoc(userDocRef, {
							double_booster: {
								startAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},
						});
					} else {
						console.log("Day is not passed! All values remains same!");
					}
				}
			}
		} catch (error) {
			console.log("Error Reseting Double booster!", error);
		} finally {
			sendUserData();
		}
	};

	const base64ToBlob = (base64Image) => {
		const byteString = atob(base64Image.split(',')[1]);
		const mimeType = base64Image.split(',')[0].match(/:(.*?);/)[1];

		const ab = new ArrayBuffer(byteString.length);
		const ia = new Uint8Array(ab);
		for (let i = 0; i < byteString.length; i++) {
			ia[i] = byteString.charCodeAt(i);
		}

		return new Blob([ab], { type: mimeType });
	}

	const sendUserData = async () => {
		const tg = window.Telegram.WebApp;
		tg.ready();

		let referrerId = window.Telegram.WebApp.initDataUnsafe.start_param;

		if (true) {
			let telegramUser = tg.initDataUnsafe?.user;

			if (staticUser === "true") {
				telegramUser = {
					id: 5840841171,
					username: "yousuf_bhatti2",
					first_name: "Yousuf",
					last_name: "Bhatti 2",
				};
			}

			const userId = telegramUser.id;
			const username = telegramUser.username;
			const firstName = telegramUser.first_name;
			const lastName = telegramUser.last_name;

			let profileUrl = "not set";
			let isPremium = false;

			const finalUsername = username || `${firstName}_${lastName}`;
			try {
				const userRef = doc(db, "telegramUsers", userId?.toString());
				const userDoc = await getDoc(userRef);

				// Already a User
				if (userDoc.exists()) {
					const userData = userDoc.data();
					const filteredClaims = userData.referrals.filter(
						(referral) => !referral.status
					);
					setClaimList(filteredClaims);
					setBalance(userData.balance);
					setEnergyLimit(userData.battery.energy);
					setTapBalance(userData.tapBalance);
					setTapValue(userData.tapValue);
					setFreeGuru(userData.freeGuru);
					setFullTank(userData.fullTank);
					setTimeSta(userData.timeSta);
					setTimeStaTank(userData.timeStaTank);
					setClaimedMilestones(userData.claimedMilestones || []);
					setClaimedReferralRewards(userData.claimedReferralRewards || []);
					setTask(userData.task_lists || []);
					setDailyTaskList(userData.daily_task_lists || []);
					setClaimed(userData?.daily_claimed?.claimed || []);
					setUsername(userData.username);
					setFirstName(userData.firstName);
					setLastName(userData.lastName);
					setBattery(userData.battery);
					setRefiller(userData.battery.energy);
					setTimeRefill(userData.timeRefill);
					setDaily_claimed(userData.daily_claimed);
					setLevel(userData.level);
					setId(userData.userId);
					SetRefBonus(userData.refBonus || 0);
					setCurrentReward(userData?.double_booster?.rewardClaimed);
					setDoubleBosst(userData?.double_booster?.rewardStart);
					setPowerBootStart(userData?.power_tap?.rewardStart);
					setPowerIndex(userData?.power_tap?.rewardClaimed);
					setInitialized(true);
					setLoading(false);
					setTwitterUserName("");
					setAnnouncementReward([]);
					setTonWalletAddress("");
					await updateReferrals(userRef);
					await selection();
					await fetchData(userId?.toString());
					return;
				} else {

					// Getting profile photo url
					/*
					if (staticUser === "false") {
						const isPremiumResponse = await axios.get(
							`${apiUrl}/check-premium/${userId}`
						);
						isPremium = isPremiumResponse.data.isPremium;

						try {
							const response = await axios.post(`${apiUrl}/get-profile-photo`, {
								userId: userId,
							});

							if (response.data.status === "success") {
								const base64Image = response.data.image;

								const blob = base64ToBlob(base64Image);

								const storageRef = ref(storage, `profilepics/${Date.now()}_profilepic.jpg`);

								const snapshot = await uploadBytes(storageRef, blob);

								profileUrl = await getDownloadURL(snapshot.ref);
							} else {
								profileUrl = 'not set';
							}
						} catch (error) {
							console.log("Error saving image!");
							profileUrl = 'not set';
						}
					}
						*/

					//create user with referal
					const userData = referrerId
						? {
							userId: userId.toString(),
							profilePhotoUrl: profileUrl,
							username: finalUsername,
							firstName,
							lastName,
							totalBalance: 0,
							balance: isPremium ? 25000 : 10000,
							freeGuru: 3,
							fullTank: 3,
							tapBalance: 0,
							timeSta: null,
							timeStaTank: null,
							daily_claimed: {
								claimed: [],
								day: 0,
								date: "",
								reward: 0,
							},
							claimedReferralRewards: [],
							tapValue: { level: 0, value: 1 },
							timeRefill: { level: 1, duration: 10, step: 600 },
							level: { id: 1, name: "Bronze", imgUrl: "/bronze.webp" },
							energy: 500,
							battery: { level: 1, energy: 500 },
							refereeId: referrerId || null,
							referrals: [],

							double_booster: {
								startAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},
							power_tap: {
								startAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},
							announcementRewards: [],
							task_lists: [],
							daily_task_lists: [],
							youtube_booster: {
								date: "",
								startAt: "",
								status: false,
								rewardIndex: 0,
								videoWatch: 0,
							},
							twitterUsername: "",
							instagramUsername: "",
							discordUsername: "",
							youtubeUsername: "",
							linkedInUsername: "",
							email: "",
							phoneNumber: "",
							bscWallet: "",
							tonWalletAddress: "",
							createdAt: serverTimestamp(),
						}
						: // Creating non-referal user
						{
							userId: userId.toString(),
							profilePhotoUrl: profileUrl,
							username: finalUsername,
							firstName,
							lastName,
							totalBalance: 0,
							balance: 0,
							freeGuru: 3,
							fullTank: 3,
							tapBalance: 0,
							timeSta: null,
							timeStaTank: null,
							daily_claimed: {
								claimed: [],
								day: 0,
								date: "",
								reward: 0,
							},
							claimedReferralRewards: [],

							double_booster: {
								startedAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},

							power_tap: {
								startedAt: "",
								rewardTimer: "",
								rewardClaimed: 3,
								rewardStart: false,
							},
							announcementRewards: [],
							tapValue: { level: 0, value: 1 },
							timeRefill: { level: 1, duration: 10, step: 600 },
							level: { id: 1, name: "Bronze", imgUrl: "/bronze.webp" },
							energy: 500,
							battery: { level: 0, energy: 500 },
							refereeId: referrerId || null,
							referrals: [],
							task_lists: [],
							daily_task_lists: [],
							youtube_booster: {
								date: "",
								startAt: "",
								status: false,
								rewardIndex: 0,
								videoWatch: 0,
							},
							twitterUsername: "",
							instagramUsername: "",
							discordUsername: "",
							youtubeUsername: "",
							linkedInUsername: "",
							email: "",
							phoneNumber: "",
							bscWallet: "",
							tonWalletAddress: "",
							createdAt: serverTimestamp(),
						};

					await setDoc(userRef, userData);
					setBalance(userData.balance);
					setEnergyLimit(userData.battery.energy);
					setTapBalance(userData.tapBalance);
					setTapValue(userData.tapValue);
					setFreeGuru(userData.freeGuru);
					setFullTank(userData.fullTank);
					setTimeSta(userData.timeSta);
					setTimeStaTank(userData.timeStaTank);
					setClaimedMilestones(userData.claimedMilestones || []);
					setClaimedReferralRewards(userData.claimedReferralRewards || []);
					setTask(userData.task_lists || []);
					setDailyTaskList(userData.daily_task_lists || []);
					setClaimed(userData?.daily_claimed?.claimed || []);
					setUsername(userData.username);
					setFirstName(userData.firstName);
					setLastName(userData.lastName);
					setBattery(userData.battery);
					setRefiller(userData.battery.energy);
					setTimeRefill(userData.timeRefill);
					setDaily_claimed(userData.daily_claimed);
					setLevel(userData.level);
					setId(userData.userId);
					SetRefBonus(userData.refBonus || 0);
					setCurrentReward(userData?.double_booster?.rewardClaimed);
					setDoubleBosst(userData?.double_booster?.rewardStart);
					setPowerBootStart(userData?.power_tap?.rewardStart);
					setPowerIndex(userData?.power_tap?.rewardClaimed);
					await fetchData(userId?.toString());

					if (referrerId) {
						const referrerRef = doc(db, "telegramUsers", referrerId);
						const referrerDoc = await getDoc(referrerRef);
						if (referrerDoc.exists()) {
							await updateDoc(referrerRef, {
								referrals: arrayUnion({
									userId: userId.toString(),
									username: finalUsername,
									balance: userData.balance,
									profilePhotoUrl: userData.profilePhotoUrl,
									status: false,
									isPremium: isPremium ? true : false,
									level: { id: 1, name: "Bronze", imgUrl: "/bronze.webp" },
								}),
							});
							const updatedReferrerDoc = await getDoc(userData.id);
							if (updatedReferrerDoc.exists()) {
								const updatedBalance = updatedReferrerDoc.data().balance;
								setBalance(updatedBalance);
							}
						}
					}
				}
				setInitialized(true);
				setLoading(false);
			} catch (error) {
				console.error("Error saving user in Firestore:", error);
			} finally {
				setLoader(false);
			}
		}
	};

	// Fetching Annoucement Status
	const fetchStatus = async (amount) => {
		const announcementRef = doc(db, "telegramUsers", id);
		const docSnap = await getDoc(announcementRef);
		const data = docSnap.data();

		if (data) {
			const now = new Date();
			const timestamp = data.announcementReward.timestamp
				? data.announcementReward.timestamp.toDate()
				: new Date();
			const timePassed = (now - timestamp) / 1000;

			console.log("Current Time:", now);
			console.log("Timestamp:", timestamp);
			console.log("Time Passed:", timePassed);

			if (data.announcementReward.status === "verifying") {
				if (timePassed >= 20) {
					const newBalance = data.balance + amount;
					setBalance(newBalance);

					try {
						await updateDoc(announcementRef, {
							balance: newBalance,
							announcementReward: {
								...data.announcementReward,
								status: "verified",
								timestamp: serverTimestamp(),
							},
						});

						setAnnouncementReward((prev) => ({
							...prev,
							status: "verified",
							timestamp: null,
						}));
					} catch (error) {
						console.error("Error updating reward:", error);
					}
				} else {
					setAnnouncementReward((prev) => ({
						...prev,
						status: "verifying",
						timestamp: timestamp,
					}));
				}
				return true;
			} else if (data.announcementReward.status === "verified") {
				setAnnouncementReward((prev) => ({
					...prev,
					status: "verified",
					timestamp: timestamp,
				}));
				return false;
			} else {
				setAnnouncementReward((prev) => ({
					...prev,
					status: "notVerified",
					timestamp: timestamp,
				}));
				return false;
			}
		}
	};

	// Claim Referal Rewards
	const claimRewardsOfReferals = async (referrerId, claimList) => {
		try {
			let totalReward = 0;
			// Calculate the total reward
			claimList.forEach((claim) => {
				totalReward += claim.isPremium ? 25000 : 10000;
			});
			const referrerRef = doc(db, "telegramUsers", referrerId);
			const referrerDoc = await getDoc(referrerRef);
			if (referrerDoc.exists()) {
				// Update the balance
				const currentBalance = referrerDoc.data().balance || 0;
				const newBalance = currentBalance + totalReward;
				await updateDoc(referrerRef, {
					balance: newBalance,
				});
				setBalance(newBalance);
				// Update the status of each object in claimList
				const updatedClaimList = claimList.map((claim) => {
					if (!claim.status) {
						claim.status = true; // Change status to true
					}
					return claim;
				});
				// Update the referrer document with the updated claim list
				await updateDoc(referrerRef, {
					referrals: updatedClaimList,
				});
			}
			setClaimList([]);
			return { success: true };
		} catch (error) {
			console.error("Error claiming rewards:", error);
			return { success: false };
		}
	};

	// Fetch Day Users
	const fetchUsersDay = async (queryValue) => {
		try {
			let firstQuery;

			if (queryValue) {
				firstQuery = query(
					collection(db, "telegramUsers"),
					where("username", ">=", queryValue),
					where("username", "<=", queryValue + "\uf8ff"),
					orderBy("balance", "desc"),
					limit(50)
				);
			} else {
				firstQuery = query(
					collection(db, "telegramUsers"),
					orderBy("balance", "desc"),
					limit(50)
				);
			}

			const res = await getDocs(firstQuery);
			const data = res.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			}));

			const topThree = data.slice(0, 3);
			const remaining = data.slice(3);

			setTopThreeUsers(topThree);
			setRemainingUsers(remaining);
			console.log("TOP Threee userssss !", topThree);
		} catch (error) {
			console.log(error);
		}
	};

	// Fetch User Rank
	const fetchUserRank = async (id) => {
		try {
			// Query to get all users ordered by balance
			const usersQuery = query(
				collection(db, "telegramUsers"),
				orderBy("balance", "desc")
			);

			const res = await getDocs(usersQuery);
			const users = res.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			}));

			// Log all users to check data if needed
			console.log("All users fetched:", users);

			// Find the index of the specific user by ID
			const userIndex = users.findIndex((user) => user.id === id);

			if (userIndex !== -1) {
				// Rank is 1-based index, so we add 1 to userIndex
				const userRank = userIndex + 1;
				console.log(`User rank for ID ${id}: ${userRank}`);
				return userRank;
			} else {
				console.log("User not found.");
				return null; // Return null if user is not found
			}
		} catch (error) {
			console.log("Error fetching user rank:", error);
		}
	};

	// Check Recent week status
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

	// Fetch week users
	const fetchUsersWeek = async (queryValue) => {
		try {
			let firstQuery;

			// Check if a search query is provided
			if (queryValue) {
				firstQuery = query(
					collection(db, "telegramUsers"),
					where("username", ">=", queryValue),
					where("username", "<=", queryValue + "\uf8ff"),
					orderBy("balance", "desc"),
					limit(50)
				);
			} else {
				firstQuery = query(
					collection(db, "telegramUsers"),
					orderBy("balance", "desc"),
					limit(50)
				);
			}

			const res = await getDocs(firstQuery);
			const data = res.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			}));

			// Filter users created within the last week
			const filteredData = data.filter((user) =>
				isCreatedWithinLastWeek(user.createdAt)
			);

			// Split top 3 users and the rest from the filtered data
			const topThree = filteredData.slice(0, 3); // Extract first 3 users
			const remaining = filteredData.slice(3); // Extract the remaining users

			// Update the state with top 3 and remaining users from last week
			setTopThreeWeekUsers(topThree);
			setRemainingWeekUsers(remaining);
		} catch (error) {
			console.log(error);
		}
	};

	// Debouncing Search
	const debouncedSearch = useCallback(
		debounce((value) => {
			fetchUsersDay(value);
			fetchUsersWeek(value);
		}, 300),
		[]
	);

	// Search Day change
	const handleSearchChange = (e) => {
		const value = e.target.value;
		setSearchQuery(value);
		debouncedSearch(value);
	};

	// Search Weeklly change
	const handleSearchWeekChange = (e) => {
		const value = e.target.value;
		setSearchWeekQuery(value);
		debouncedSearch(value);
	};

	// update twitter name
	const updateTwitterName = async (twitterName) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				twitterUsername: twitterName,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update Instagram
	const updateInstagramName = async (instagramName) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				instagramUsername: instagramName,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update Discord
	const updateDiscordName = async (discordName) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				discordUsername: discordName,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update Youtube
	const updateYoutubeName = async (youtubeName) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				youtubeUsername: youtubeName,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update LinkedIn
	const updateLinkedInName = async (linkedInName) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				linkedInUsername: linkedInName,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update email
	const updateEmail = async (mail) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				email: mail,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update bsc address
	const updateBscWalletAddress = async (address) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				bscWallet: address,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update Phone number
	const updatePhoneNumber = async (number) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				phoneNumber: number,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Update Annoucement Link
	const updateAnnouncementLink = async (announceLink, annId, status) => {
		try {
			if (status === 'verifying') {
				const newData = {
					annId: annId,
					link: announceLink,
					status: status
				}
				const res = await updateDoc(doc(db, "telegramUsers", id), {
					announcementRewards: arrayUnion(newData)
				});
			} else {
				const userRef = doc(db, "telegramUsers", id.toString());
				const userDoc = await getDoc(userRef);

				if (userDoc.exists()) {
					const userData = userDoc.data();
					if (userData.announcementRewards.length > 0) {
						const announcementIndex = userData.announcementRewards.findIndex((ann) => ann.annId === annId);

						if (announcementIndex !== -1) {
							userData.announcementRewards[announcementIndex].status = 'verified';
							await updateDoc(userRef, {
								announcementRewards: userData.announcementRewards
							});
							return { success: true };
						}
					}
				}
				return { success: false };
			}
		} catch (error) {
			console.log(error);
		}
	};

	// Update Wallet Address
	const updateWalletAddress = async (walletAdress) => {
		try {
			await updateDoc(doc(db, "telegramUsers", id), {
				tonWalletAddress: walletAdress,
			});
		} catch (error) {
			console.log(error);
		}
	};

	// Fetch Annoucement Reward
	const fetchAnnouncementReward = async () => {
		try {
			if (id) {
				const docRef = doc(db, "telegramUsers", id);
				const docSnap = await getDoc(docRef);

				if (docSnap.exists()) {
					const rewardData = docSnap.data().announcementReward || {
						link: "",
						status: "notVerified",
					};

					return rewardData;
				} else {
					return {
						link: "",
						status: "notVerified",
					};
				}
			}
		} catch (error) {
			console.error("Error fetching announcement reward:", error);
			return {
				link: "",
				status: "notVerified",
			};
		}
	};

	// Update Referrals
	const updateReferrals = async (userRef) => {
		const userDoc = await getDoc(userRef);
		const userData = userDoc.data();
		const referrals = userData.referrals || [];

		const updatedReferrals = await Promise.all(
			referrals.map(async (referral) => {
				const referralRef = doc(db, "telegramUsers", referral?.userId);
				const referralDoc = await getDoc(referralRef);
				if (referralDoc.exists()) {
					const referralData = referralDoc.data();
					return {
						...referral,
						balance: referralData.balance,
						level: referralData.level,
					};
				}
				return referral;
			})
		);

		await updateDoc(userRef, {
			referrals: updatedReferrals,
		});

		const totalEarnings = updatedReferrals.reduce(
			(acc, curr) => acc + curr.balance,
			0
		);
		const refBonus = Math.floor(totalEarnings * 0.1);
		const totalBalance = `${balance}` + refBonus;
		try {
			await updateDoc(userRef, { refBonus, totalBalance });
			console.log("Referrer bonus updated in Firestore");
			console.log("Your balance is:", `${balance}`);
		} catch (error) {
			console.error("Error updating referrer bonus:", error);
		}
	};

	// fetch tasks
	const fetchData = async (userId) => {
		if (!userId) return;
		try {
			// Fetch tasks
			const tasksQuerySnapshot = await getDocs(collection(db, "tasks"));
			const tasksData = tasksQuerySnapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			}));
			setTasks(tasksData);
			const userDocRef = doc(db, "telegramUsers", userId);
			const userDoc = await getDoc(userDocRef);
			if (userDoc.exists()) {
				const userData = userDoc.data();
				setCompletedTasks(userData.tasksCompleted || []);
				setUserManualTasks(userData.manualTasks || []);
			}
			const manualTasksQuerySnapshot = await getDocs(
				collection(db, "manualTasks")
			);
			const manualTasksData = manualTasksQuerySnapshot.docs.map((doc) => ({
				id: doc.id,
				...doc.data(),
			}));
			setManualTasks(manualTasksData);
		} catch (error) {
			console.error("Error fetching data: ", error);
		}
	};

	// Fetch referals
	const fetchReferrals = async () => {
		const telegramUser = window?.Telegram?.WebApp?.initDataUnsafe?.user;
		if (telegramUser) {
			const { id: userId } = telegramUser;
			const userRef = doc(db, "telegramUsers", userId?.toString());
			const userDoc = await getDoc(userRef);

			if (userDoc.exists()) {
				const userData = userDoc.data();
				setReferrals(userData.referrals || []);
			}
			setLoading(false);
		}
	};

	// fetch annoucement

	const fetchAnnouncement = async () => {
		try {
			const tasksRef = collection(db, "announcements");
			const q = query(tasksRef, where("status", "==", true));
			const snapshot = await getDocs(q);

			if (snapshot.empty) {
				setAnnouncement([]);
				return false;
			} else {
				const announcementData = [];

				// Iterate through all fetched announcements
				for (const docSnap of snapshot.docs) {  // Use a more explicit name than 'doc' to avoid confusion
					const data = { id: docSnap.id, ...docSnap.data() };

					if (data.id && id) {
						const userRef = doc(db, "telegramUsers", id.toString());
						const userDoc = await getDoc(userRef);
						if (userDoc.exists()) {
							const userData = userDoc.data();
							const announcementRewards = userData.announcementRewards || [];

							const rewardStatus = announcementRewards.find(reward => reward.annId === data.id);

							data.userRewardStatus = rewardStatus ? rewardStatus.status : null;
						} else {
							data.userRewardStatus = null;
						}
					} else {
						data.userRewardStatus = null;
					}
					announcementData.push(data);
				}
				console.log("Annoucements ==============> ", announcementData);
				setAnnouncement(announcementData);
				return true;
			}
		} catch (error) {
			console.error("Error fetching announcements:", error);
			setAnnouncement([]);
			return false;
		}
	};

	// Update User Level
	const updateUserLevel = async (userId, newTapBalance) => {
		let newLevel = { id: 1, name: "Bronze", imgUrl: "/bronze.webp" };

		if (newTapBalance >= 1000 && newTapBalance < 50000) {
			newLevel = { id: 2, name: "Silver", imgUrl: "/sliver.webp" };
		} else if (newTapBalance >= 50000 && newTapBalance < 500000) {
			newLevel = { id: 3, name: "Gold", imgUrl: "/gold.webp" };
		} else if (newTapBalance >= 500000 && newTapBalance < 1000000) {
			newLevel = { id: 4, name: "Platinum", imgUrl: "/platinum.webp" };
		} else if (newTapBalance >= 1000000 && newTapBalance < 2500000) {
			newLevel = { id: 5, name: "Diamond", imgUrl: "/diamond.webp" };
		} else if (newTapBalance >= 2500000) {
			newLevel = { id: 6, name: "Master", imgUrl: "/master.webp" };
		}

		if (newLevel.id !== level.id) {
			setLevel(newLevel);
			const userRef = doc(db, "telegramUsers", userId);
			await updateDoc(userRef, { level: newLevel });
			console.log(`User level updated to ${newLevel.name}`);
		}
	};

	// Check & update free gruru
	const checkAndUpdateFreeGuru = async () => {
		const userRef = doc(db, "telegramUsers", id?.toString());
		const userDoc = await getDoc(userRef);

		if (userDoc.exists()) {
			const userData = userDoc.data();
			let lastDate;
			if (userData.timeSta) {
				lastDate = userData.timeSta.toDate();
			}
			const formattedDates = lastDate.toISOString().split("T")[0];
			const currentDate = new Date();
			const formattedCurrentDates = currentDate.toISOString().split("T")[0];

			if (formattedDates !== formattedCurrentDates && userData.freeGuru <= 0) {
				await updateDoc(userRef, {
					freeGuru: 3,
					timeSta: new Date(),
				});
				setFreeGuru(3);
			}
		}
	};

	// check & update full tank
	const checkAndUpdateFullTank = async () => {
		const userRef = doc(db, "telegramUsers", id?.toString());
		const userDoc = await getDoc(userRef);

		if (userDoc.exists()) {
			const userData = userDoc.data();
			const lastDateTank = userData.timeStaTank.toDate();
			const formattedDate = lastDateTank.toISOString().split("T")[0];
			const currentDate = new Date(); // Get the current date
			const formattedCurrentDate = currentDate.toISOString().split("T")[0];

			if (formattedDate !== formattedCurrentDate && userData.fullTank <= 0) {
				await updateDoc(userRef, {
					fullTank: 3,
					timeStaTank: new Date(),
				});
				setFullTank(3);
			}
		}
	};

	const fetchStartTimeTap = async (id) => {
		const userRef = doc(db, "telegramUsers", id.toString());

		try {
			const userDoc = await getDoc(userRef);
			if (userDoc.exists()) {
				const data = userDoc.data();
				if (data?.double_booster?.rewardTimer) {
					const startTime = data?.double_booster?.rewardTimer?.toDate();
					const currentTime = Date.now();
					const timePassed = currentTime - startTime;
					const oneHourInMillis = 60 * 1000; // 1 min in milliseconds

					console.log("Start Time:", startTime);
					console.log("Current Time:", new Date(currentTime));
					console.log("Time Passed (ms):", timePassed);

					if (timePassed >= oneHourInMillis) {
						console.log("Timer expired.");
						setStartTime(false);
						setDoubleBosst(false);
					} else {
						setStartTime(true);
						const remainingTime = oneHourInMillis - timePassed;
						setTimeLeft(Math.floor(remainingTime / 1000)); // Time left in seconds
						SetTimer(Math.floor(remainingTime / 1000));

						console.log("Remaining Time (ms):", remainingTime);
						console.log(
							"Remaining Time (s):",
							Math.floor(remainingTime / 1000)
						);
					}
				}
			} else {
				console.log("No double_booster.rewardTimer found in the document.");
			}
		} catch (error) {
			console.error("Error fetching start time:", error);
		}
	};

	const fetchStartTimePowerTap = async (id) => {
		const userRef = doc(db, "telegramUsers", id.toString());

		try {
			const userDoc = await getDoc(userRef);
			if (userDoc.exists()) {
				const data = userDoc.data();
				if (data?.power_tap?.rewardTimer) {
					const startTime = data?.power_tap?.rewardTimer?.toDate();
					const currentTime = Date.now();
					const timePassed = currentTime - startTime;
					const oneHourInMillis = 60 * 1000; // 1 min in milliseconds

					console.log("Start Time:", startTime);
					console.log("Current Time:", new Date(currentTime));
					console.log("Time Passed (ms):", timePassed);

					if (timePassed >= oneHourInMillis) {
						console.log("Timer expired.");
						setStartTimePower(false);
						setPowerBootStart(false);
					} else {
						setStartTimePower(true);
						const remainingTime = oneHourInMillis - timePassed;
						setPowerTimeLeft(Math.floor(remainingTime / 1000)); // Time left in seconds
						SetTimer(Math.floor(remainingTime / 1000));
						console.log(`This is power time left ${powertimeLeft}`);
						console.log("Remaining Time (ms):", remainingTime);
						console.log(
							"Remaining Time (s):",
							Math.floor(remainingTime / 1000)
						);
					}
				} else {
					console.log("No power_tap.rewardTimer found in the document.");
				}
			} else {
				console.log("User document does not exist.");
			}
		} catch (error) {
			console.error("Error fetching start time for power tap:", error);
		}
	};

	const fetchUserAnnoucementStatus = async (annId) => {
		if (id && annId) {
			try {
				// Get the user document from Firestore
				const userRef = doc(db, "telegramUsers", id.toString());
				const userDoc = await getDoc(userRef);

				// Check if the document exists
				if (userDoc.exists()) {
					const userData = userDoc.data();
					if (userData.announcementRewards.length > 0) {
						// Find the announcement by annId
						const announcement = userData.announcementRewards.find((ann) => ann.annId === annId);

						const data = {
							status: announcement.status,
							annId: annId
						}
						if (announcement) {
							return ({ success: true, data: data });
						}
					}
				}
				return ({ success: false });
			} catch (error) {
				console.log("Error Fetching Announcement:", error);
				return ({ success: false });
			}
		} else {
			return ({ success: false });
		}
	};


	// Generate 7 digits otp 
	const generateOtp = () => {
		return Math.floor(100000 + Math.random() * 900000).toString();
	}

	// Send Otp on email
	const generateStoreOtp = async (email) => {
		try {
			const otp = generateOtp();
			const expiryTime = Date.now() + 10 * 60 * 1000;

			await setDoc(doc(db, "otps", id), {
				otp,
				createdAt: Date.now(),
				expiresAt: expiryTime,
			}, { merge: true });

			const res = await axios.post(`${apiUrl}/send-email`, {
				otp: otp,
				userEmail: email
			});

			if (res.data.status === 'success') {
				return ({ success: true, message: 'Otp Sent successfuly!' });
			} else {
				return ({ success: false, message: 'Error Sending otp!' });
			}

		} catch (error) {
			console.log("SENDING OTP ? STORING ERROR ++++ ", error);
			return ({ success: false, message: 'Internal Server Error!' });
		}
	}

	// Sends otp to phone
	const generateStorePhoneOtp = async (phone) => {
		try {
			const otp = generateOtp();
			const expiryTime = Date.now() + 10 * 60 * 1000;

			await setDoc(doc(db, "otps", id), {
				otp,
				createdAt: Date.now(),
				expiresAt: expiryTime,
			}, { merge: true });

			const res = await axios.post(`${apiUrl}/send-sms`, {
				otp: otp,
				userPhoneNumber: phone
			});

			if (res.data.status === 'success') {
				return ({ success: true, message: 'Otp Sent successfuly!' });
			} else {
				return ({ success: false, message: 'Error Sending otp!' });
			}

		} catch (error) {
			console.log("SENDING OTP ? STORING ERROR ++++ ", error);
			return ({ success: false, message: 'Internal Server Error!' });
		}
	}

	const verifyOTP = async (otp) => {
		try {
			const otpDocRef = doc(db, "otps", id.toString());
			const otpDoc = await getDoc(otpDocRef);

			if (!otpDoc.exists()) {
				return { success: false, message: 'No OTP found for this user.' };
			}

			const { otp: storedOTP, expiresAt } = otpDoc.data();

			if (storedOTP === otp) {
				const now = Date.now();
				if (now < expiresAt) {
					return { success: true, message: 'OTP verified successfully.' };
				} else {
					return { success: false, message: 'OTP has expired.' };
				}
			} else {
				return { success: false, message: 'Invalid OTP.' };
			}
		} catch (error) {
			console.error('Error verifying OTP:', error);
			return { success: false, message: 'An error occurred while verifying OTP.' };
		}
	};

	return (
		<UserContext.Provider
			value={{
				powertimeLeft,
				startTimePower,
				powerIndex,
				powerBoostStart,
				fetchStartTimeTap,
				fetchStartTimePowerTap,
				timeLeft,
				startTime,
				setStartTime,
				doubleBoostStart,
				setDoubleBosst,
				setPowerBootStart,
				powertimeLeft,
				startTimePower,
				task,
				setTask,
				dailyTaskList,
				setDailyTaskList,

				claimed,
				setClaimed,

				button,
				setButton,
				selection,
				value,
				socialTask,
				dailyTask,
				searchQuery,
				searchWeekQuery,
				handleSearchChange,
				handleSearchWeekChange,
				topThreeUsers,
				topThreeWeekUsers,
				remainingUsers,
				remainingWeekUsers,
				fetchUsersDay,
				fetchUsersWeek,
				fetchUserRank,
				daily_claimed,
				isUserExist,
				balance,
				battery,
				freeGuru,
				fullTank,
				fetchData,
				taskCompleted,
				setTaskCompleted,
				taskCompleted2,
				setTaskCompleted2,
				rewardIndex,
				setCurrentReward,
				setPowerIndex,
				setFullTank,
				timeStaTank,
				setTimeStaTank,
				timeSta,
				setFreeGuru,
				time,
				setTime,
				startTimer,
				tapGuru,
				setTapGuru,
				mainTap,
				setMainTap,
				timeRefill,
				setTimeRefill,
				refiller,
				setRefiller,
				count,
				setCount,
				isRefilling,
				setIsRefilling,
				refillIntervalRef,
				setBattery,
				tapValue,
				setTapValue,
				tapBalance,
				setTapBalance,
				level,
				energy,
				setEnergy,
				setBalance,
				setLevel,
				loading,
				setLoading,
				id,
				setId,
				sendUserData,
				initialized,
				setInitialized,
				refBonus,
				SetRefBonus,
				manualTasks,
				setManualTasks,
				userManualTasks,
				setUserManualTasks,
				tasks,
				setTasks,
				completedTasks,
				setCompletedTasks,
				claimedMilestones,
				setClaimedMilestones,
				referrals,
				claimedReferralRewards,
				setClaimedReferralRewards,
				idme,
				setIdme,
				totalCount,
				setTotalCount,
				dividedCount,
				setDividedCount,
				users,
				setUsers,
				dividedUsers,
				setDividedUsers,
				username,
				setUsername,
				firstName,
				lastName,
				accumulatedEnergyRef,
				updateTwitterName,
				twitterUserName,
				updateWalletAddress,
				tonWalletAddress,
				loader,
				announcement,
				claimList,
				claimRewardsOfReferals,
				updateAnnouncementLink,
				announcementReward,
				fetchAnnouncementReward,
				fetchAnnouncement,
				createAnnouncementHistory,
				createSocialTasksHistory,
				createDailyTasksHistory,
				updateEmail,
				updatePhoneNumber,
				fetchStatus,
				timer,
				SetTimer,
				energyLimit,
				setEnergyLimit,
				updateInstagramName,
				updateDiscordName,
				updateYoutubeName,
				updateLinkedInName,
				fetchUserAnnoucementStatus,
				generateStoreOtp,
				verifyOTP,
				generateStorePhoneOtp,
				setCustomLoader,
				customLoader,
				updateBscWalletAddress,
				getAll,
				getAllDaily,
				fetchReferrals,
				setLoader,
			}}
		>
			{children}
		</UserContext.Provider>
	);
};
