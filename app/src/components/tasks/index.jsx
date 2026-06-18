import { useEffect, useState, useRef, useMemo } from "react";
import { useUser } from "../../context";
import { LuLoader2 } from "react-icons/lu";

import GiftBox from "../../assets/newGiftBox.svg";
import InfoIcon from "../../assets/newInfoIcon.svg";
import CompleteIcon from "../../assets/newCompleteImage.svg";
import InCompleteIcon from "../../assets/newInCompleteImage.svg";
import GiftBoxBg from "../../assets/newGiftBoxBg.svg";
import CrossIcon from "../../assets/newCrossIcon.svg";
import ButtonShadow from "../../assets/dailyButtonShadow.svg";
import BackGrad from "../../assets/dailyRewardGradient.svg";
import AnnouncementGrad from "../../assets/announementGradient.svg";
import PopupBlur from "../../assets/newPopupBlur.svg";
import CopyIcon from "../../assets/newCopyKvantsIcon.svg";
import CopyBackGround from "../../assets/copyBackGround.svg";
import DefaultImage from "../../assets/defaultAnnouncement.svg";

import PixalatedCoin from '../../assets/coins/pixalated_coin.svg';
import Squares from "../../assets/squareIcon.png";
import BgGradient from "../../assets/newBgGradient.png";

import CoinsIcon from '../../assets/coins/coins.png';

import { notify, notifyError } from "../../utils/notify";
import { Toaster } from "sonner";
import { PiCheckCircleFill } from "react-icons/pi";
import TaskItem from "./taskItem";
import Footer from "../common/footer";
import TaskPageDialog from "./dilog";
import AnnouncementHandle from "./announcementHandle";
import { useLoader } from "../LoaderContext";
import {
	doc,
	getDoc,
	serverTimestamp,
	updateDoc,
} from "@firebase/firestore";
import { db } from "../../config/firebase";

const Task = () => {
	const {
		id,
		firstName,
		lastName,
		username,
		balance,
		sendUserData,
		setBalance,
		task,
		setTask,
		dailyTaskList,
		setDailyTaskList,
		selection,
		claimed,
		setClaimed,
		value,
		setButton,
		socialTask,
		dailyTask,
		updateTwitterName,
		updateInstagramName,
		updateDiscordName,
		updateYoutubeName,
		updateLinkedInName,
		announcement,
		updateAnnouncementLink,
		createAnnouncementHistory,
		fetchAnnouncement,
		createSocialTasksHistory,
		createDailyTasksHistory,
		updateEmail,
		updateBscWalletAddress,
		setCustomLoader,
		getAll,
		getAllDaily
	} = useUser();

	const [isProcessing, setIsProcessing] = useState(false);

	const [isDisabled, setIsDisabled] = useState(false);

	const [isDailyDisabled, setIsDailyDisabled] = useState(false);

	const [emailReward, setEmailReward] = useState(0);

	const { isVerify, setLoaderState, isButtonType, setButtonTypeState } = useLoader();

	const [isReward, setReward] = useState(false);

	const days = [0, 1, 2, 3, 4, 5, 6]; // 7 Days a week
	const days_reward = [500, 1000, 2000, 5000, 10000, 25000, 50000]; // 7 Days a week

	const [isTwitter, setIsTwitter] = useState(false);
	const [isInstagram, setIsInstagram] = useState(false);
	const [isDiscord, setIsDiscord] = useState(false);
	const [isYoutube, setIsYoutube] = useState(false);
	const [isLinkedIn, setIsLinkedIn] = useState(false);

	const [isInputFocused, setIsInputFocused] = useState(false);

	// Annoucement
	const [isOpen, setIsOpen] = useState(false);
	const [selectedAnn, setSelectedAnn] = useState(null);

	const [isTasksLoading, setIsTaskLoading] = useState(false);

	const fetchAllData = async () => {
		if (id) {
			try {
				if (Object.keys(announcement).length === 0) {
					await fetchAnnouncement();
					setIsTaskLoading(true);
				}
				if (socialTask.length === 0) {
					setIsTaskLoading(true);
					await getAll();
				}
				if (dailyTask.length === 0) {
					setIsTaskLoading(true);
					await getAllDaily();
				}
			} catch (error) {
				console.log("Error Fetching Data!");
			} finally {
				setIsTaskLoading(false);
			}
		}
	}

	useEffect(() => {
		fetchAllData();
	}, [id])

	// Checks for 24 hours / 1 day (temp 10 sec)
	const check24hour = (date) => {
		const now = new Date();
		const lastClaimedDate = date.toDate();
		if (!lastClaimedDate) {
			return true;
		}
		const oneDay = 24 * 60 * 60 * 1000;

		return now - lastClaimedDate >= oneDay;
	};

	const formatBalanceWithCommas = (balance) => {
		if (!balance) {
			return;
		}
		return balance.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	};

	const handleDailyRewardClaim = async (value) => {
		try {
			const userRef = doc(db, "telegramUsers", id.toString());
			const userDoc = await getDoc(userRef);

			if (userDoc.exists()) {
				let data = userDoc.data();
				let { date, claimed = [] } = data?.daily_claimed;
				setButton(true);

				if (claimed.includes(6) && value.day === 6) {
					notify("7 Days reward claimed already!");
					return;
				}

				if (!date) {
					console.log("Date not found 1st Day Claim!");
					const newBalance = data?.balance + days_reward[value.day];
					await updateDoc(userRef, {
						balance: newBalance,
						daily_claimed: {
							claimed: [value?.day],
							day: Number(value.day),
							reward: days_reward[value.day],
							date: serverTimestamp(),
						},
					});
					setClaimed([...claimed, value.day]);
					notify("You have successfully claimed today's reward.");
					setButton(false);
					setReward(false);
				} else {
					if (!check24hour(date)) {
						showErrorNotification("You have already claimed today's reward.");
						return;
					} else {
						const newBalance = data?.balance + days_reward[value.day];
						await updateDoc(userRef, {
							balance: newBalance,
							daily_claimed: {
								claimed: [...claimed, (value?.day)],
								day: Number(value.day),
								reward: days_reward[value.day],
								date: serverTimestamp(),
							},
						});
						setClaimed([...claimed, value.day]);
						notify("You have successfully claimed today's reward.");
						setButton(false);
						setReward(false);
					}
				}

			}
		} catch (error) {
			console.error("Error claiming referral reward:", error);
		} finally {
			selection();
			sendUserData();
		}
	};

	const botToken = process.env.BOT_TOKEN;

	// Verfying Telegram Membership
	const verifyTelegramMembership = async (url, userId) => {
		try {
			const response = await fetch(
				`${url}${Number(
					userId.toString()
				)}`
			);

			const data = await response.json();

			if (
				data.ok &&
				(data.result.status === "member" ||
					data.result.status === "administrator" ||
					data.result.status === "creator")
			) {
				return true;
			} else {
				showErrorNotification("Not a member of the Telegram channel.");
			}
		} catch (error) {
			console.error("Error verifying Telegram status:", error);
			throw error;
		}
	};

	// Handle all task clicks
	const onClickLink = async (
		amount,
		task_id,
		image,
		title,
		link,
		email,
		phone,
		url) => {

		setButtonTypeState(task_id, task_id);
		setLoaderState(task_id, true);
		try {
			if (image === "telegram") {
				const isMember = await verifyTelegramMembership(url, id);

				if (!isMember) {
					setTimeout(() => {
						showErrorNotification(
							"Please join the Telegram channel first before you can claim this task bonus."
						);
						setButtonTypeState(task_id, "");
						setLoaderState(task_id, false);
						setIsProcessing(false);
					}, 7000);
					return;
				}
			}

			const taskData = {
				socialTaskId: task_id,
				type: image,
				title: title,
				link: link,
				reward: amount,
				userId: id.toString(),
				firstName: firstName,
				lastName: lastName,
				username: username,
				email: email,
				phone: phone,
			};

			await createSocialTasksHistory(taskData);

			const userRef = doc(db, "telegramUsers", id.toString());
			const userDoc = await getDoc(userRef);

			if (userDoc.exists()) {
				const { balance, task_lists = [] } = userDoc.data();
				const newBalance = balance + Number(amount);

				if (!task_lists.includes(task_id)) {
					await updateDoc(userRef, {
						balance: newBalance,
						task_lists: [...task_lists, task_id],
					});
					setTask([...task_lists, task_id]);
					if (image === 'email' || image === 'phone') {
						setButtonTypeState(task_id, "");
						setLoaderState(task_id, false);
						setBalance(newBalance);
						notify(`Reward has been claimed`);
						setIsProcessing(false);
					} else if (selectedAnn?.type === 'desc') {
						setTimeout(() => {
							setButtonTypeState(task_id, "");
							setLoaderState(task_id, false);
							setBalance(newBalance);
							notify(`Reward has been claimed`);
							setIsProcessing(false);
						}, 3000);
					}
					else {
						console.log("I am other taks claiming. ");
						setTimeout(() => {
							setButtonTypeState(task_id, "");
							setLoaderState(task_id, false);
							setBalance(newBalance);
							notify(`Reward has been claimed`);
							setIsProcessing(false);
						}, 7000);
					}
				} else {
					showErrorNotification("This task has already been claimed.");
					setButtonTypeState(task_id, "");
					setLoaderState(task_id, false);
					setIsProcessing(false);
				}
			}
		} catch (error) {
			setTimeout(() => {
				console.log("Error", error);
				showErrorNotification(
					"An error occurred during the verification process."
				);
				setButtonTypeState(task_id, "");
				setLoaderState(task_id, false);
				setIsProcessing(false);
			}, 2000);
		}
	};

	const [currentTwitterUserName, setCurrentTwitterUserName] = useState("");
	const [currentInstagramUserName, setCurrentInstagramUserName] = useState("");
	const [currentDiscordUserName, setCurrentDiscordUserName] = useState("");
	const [currentYoutubeUserName, setCurrentYoutubeUserName] = useState("");
	const [currentLinkedInUserName, setCurrentLinkedInUserName] = useState("");
	const [fetchedData, setFetchedData] = useState([]);

	const getData = (reward, id, checkDaily, image, title, link) => {
		if (checkDaily) {
			setFetchedData({
				reward: reward,
				id: id,
				checkDaily: checkDaily,
				image: image,
				title: title,
				link: link,
			});
		} else {
			setFetchedData({
				reward: reward,
				id: id,
				image: image,
				title: title,
				link: link,
			});
		}
	};

	const [isButtonDisabled, setIsButtonDisabled] = useState(false);
	const errorVisibleRef = useRef(false);

	const showErrorNotification = (message) => {
		if (errorVisibleRef.current) return;

		errorVisibleRef.current = true;
		setIsButtonDisabled(true);
		notifyError(message);

		setTimeout(() => {
			errorVisibleRef.current = false;
		}, 2000);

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
		}, 2000);

		setTimeout(() => {
			setIsButtonDisabled(false);
		}, 5000);
	};

	const onDailyClickLink = async (amount, task_id, image, title, link) => {
		if (isButtonDisabled) return;
		setButtonTypeState(task_id, task_id);
		setLoaderState(task_id, true);

		const taskData = {
			dailyTaskId: task_id,
			type: image,
			title: title,
			link: link,
			reward: amount,
			userId: id.toString(),
			firstName: firstName,
			lastName: lastName,
			username: username,
		};

		await createDailyTasksHistory(taskData);

		setTimeout(async () => {
			const userRef = doc(db, "telegramUsers", id.toString());
			const userDoc = await getDoc(userRef);

			if (userDoc.exists()) {
				const { balance, daily_task_lists = [] } = userDoc.data();
				const newBalance = balance + Number(amount);

				if (!daily_task_lists.includes(task_id)) {
					await updateDoc(userRef, {
						balance: newBalance,
						daily_task_lists: [...daily_task_lists, task_id],
					});
					setDailyTaskList([...daily_task_lists, task_id]);

					setTimeout(() => {
						setButtonTypeState(task_id, "");
						setLoaderState(task_id, false);
						setIsProcessing(false);
						setBalance(newBalance);
						notify(`Reward has been claimed`);
					}, 7000);
				} else {
					showErrorNotification("This task has already been claimed.");
					setButtonTypeState(task_id, "");
					setLoaderState(task_id, false);
					setIsProcessing(false);
				}
			}
		}, 1000);
	};

	// Twitter Submit
	const handleTwitterSubmit = async () => {
		// setIsLinkVerify(true);
		try {
			if (currentTwitterUserName === "") {
				showErrorNotification("Please enter valid Twitter username");
			} else {
				await updateTwitterName(currentTwitterUserName);

				setTimeout(() => {
					if (fetchedData.checkDaily) {
						onDailyClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					} else {
						onClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					}
				}, 700);

				setIsTwitter(false);
			}
		} catch (e) {
			console.error("Error adding document: ", e);
		} finally {
			setCurrentTwitterUserName("");
			setIsProcessing(false);
		}
	};

	// Instagram Submit
	const handleInstagramSubmit = async () => {
		// setIsLinkVerify(true);
		try {
			if (currentInstagramUserName === "") {
				showErrorNotification("Please enter valid Instagram username");
			} else {
				await updateInstagramName(currentInstagramUserName);

				setTimeout(() => {
					if (fetchedData.checkDaily) {
						onDailyClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					} else {
						onClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					}
				}, 700);

				setIsInstagram(false);
			}
		} catch (e) {
			console.error("Error adding document: ", e);
		} finally {
			setCurrentInstagramUserName("");
			setIsProcessing(false);
		}
	};

	// Discord Submit
	const handleDiscordSubmit = async () => {
		// setIsLinkVerify(true);
		try {
			if (currentDiscordUserName === "") {
				showErrorNotification("Please enter valid discord username");
			} else {
				await updateDiscordName(currentDiscordUserName);

				setTimeout(() => {
					if (fetchedData.checkDaily) {
						onDailyClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					} else {
						onClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					}
				}, 700);

				setIsDiscord(false);
			}
		} catch (e) {
			console.error("Error adding document: ", e);
		} finally {
			setCurrentDiscordUserName("");
			setIsProcessing(false);
		}
	};

	// Youtube Submit
	const handleYoutubeSubmit = async () => {
		// setIsLinkVerify(true);
		try {
			if (currentYoutubeUserName === "") {
				showErrorNotification("Please enter valid Youtube username");
			} else {
				await updateYoutubeName(currentYoutubeUserName);

				setTimeout(() => {
					if (fetchedData.checkDaily) {
						onDailyClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					} else {
						onClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					}
				}, 700);

				setIsYoutube(false);
			}
		} catch (e) {
			console.error("Error adding document: ", e);
		} finally {
			setCurrentYoutubeUserName("");
			setIsProcessing(false);
		}
	};

	// Linked In Submit
	const handleLinkedInSubmit = async () => {
		// setIsLinkVerify(true);
		try {
			if (currentLinkedInUserName === "") {
				showErrorNotification("Please enter valid LinkedIn username");
			} else {
				await updateLinkedInName(currentLinkedInUserName);

				setTimeout(() => {
					if (fetchedData.checkDaily) {
						onDailyClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					} else {
						onClickLink(
							fetchedData.reward,
							fetchedData.id,
							fetchedData.image,
							fetchedData.title,
							fetchedData.link
						);
					}
				}, 700);

				setIsLinkedIn(false);
			}
		} catch (e) {
			console.error("Error adding document: ", e);
		} finally {
			setCurrentLinkedInUserName("");
			setIsProcessing(false);
		}
	};

	const [currentAnnouncementLink, setCurrentAnnouncementLink] = useState("");
	const [isValidURL, setIsValidURL] = useState(true);

	const urlPattern = new RegExp(
		/^(https?:\/\/|HTTPS?:\/\/|(h|H)(t|T)(t|T)(p|P)(s|S)?:\/\/)?((w|W)(w|W)(w|W)\.)?([a-zA-Z0-9.-]+)\.[a-zA-Z]{2,}(:[0-9]{1,5})?(\/.*)?$/
	);

	// const stringPattren = /^(?=.*[a-zA-Z])(?=.*\d)[a-zA-Z\d]+$/;

	const handleInputChange = (e) => {
		const value = e.target.value;
		setCurrentAnnouncementLink(value);
		if (selectedAnn.type === 'desc') {
			setIsValidURL(urlPattern.test(value));
		} else {
			if (selectedAnn.linkType === 'input') {
				setIsValidURL(true);
			} else {
				setIsValidURL(true);
			}
		}
	};

	const handleAnnouncementLink = async (amount) => {
		// sendUserData();
		try {
			if (selectedAnn.type === 'desc' || selectedAnn.linkType === 'input') {
				if (currentAnnouncementLink === '') {
					notifyError("Invalid / Empty input!");
					return;
				}
			}
			if (!isValidURL) {
				if (selectedAnn.type === 'desc') {
					showErrorNotification("Please enter valid a URL");
				} else {
					if (selectedAnn.linkType === 'input') {
						showErrorNotification('Please enter a valid username');
					}
				}
				return;
			}
			await updateAnnouncementLink(currentAnnouncementLink, selectedAnn.id, "verifying");
			fetchAnnouncement();
			notify("URL saved successfully");


			let createResponse;
			if (selectedAnn.type === 'desc') {
				createResponse = await createAnnouncementHistory({
					announcementId: selectedAnn.id,
					type: selectedAnn.type,
					title: selectedAnn.title,
					subtitle: selectedAnn.subtitle,
					description: selectedAnn.description,
					image: selectedAnn.image,
					reward: amount,
					userInput: currentAnnouncementLink,
					userId: id.toString(),
					firstName: firstName,
					lastName: lastName,
					username: username,
				});
			} else {
				if (selectedAnn.linkType === 'input') {
					createResponse = await createAnnouncementHistory({
						announcementId: selectedAnn.id,
						type: selectedAnn.type,
						title: selectedAnn.title,
						subtitle: selectedAnn.subtitle,
						link: selectedAnn.link,
						linkType: selectedAnn.linkType,
						inputText: selectedAnn.inputText,
						image: selectedAnn.image,
						reward: amount,
						userInput: currentAnnouncementLink,
						userId: id.toString(),
						firstName: firstName,
						lastName: lastName,
						username: username,
					});
				} else {
					createResponse = await createAnnouncementHistory({
						announcementId: selectedAnn.id,
						type: selectedAnn.type,
						title: selectedAnn.title,
						subtitle: selectedAnn.subtitle,
						linkType: selectedAnn.linkType,
						link: selectedAnn.link,
						image: selectedAnn.image,
						reward: amount,
						userInput: currentAnnouncementLink,
						userId: id.toString(),
						firstName: firstName,
						lastName: lastName,
						username: username,
					});
				}
			}

			if (!createResponse.success) {
				showErrorNotification(createResponse.message);
				return;
			} else {
				setTimeout(async () => {
					try {
						await updateAnnouncementLink(currentAnnouncementLink, selectedAnn.id, "verified");
						fetchAnnouncement();
						const userRef = doc(db, "telegramUsers", id.toString());
						const userDoc = await getDoc(userRef);

						if (userDoc.exists()) {
							const { balance } = userDoc.data();
							const newBalance = Number(balance) + Number(amount);

							await updateDoc(userRef, {
								balance: Number(newBalance),
							});

							setBalance(newBalance);
							notify(`Reward has been claimed successfully!`);
							setIsProcessing(false);
						} else {
							showErrorNotification("User document does not exist.");
						}
					} catch (rewardError) {
						console.error("Error during reward claiming: ", rewardError);
						showErrorNotification(
							"An error occurred while claiming the reward."
						);
					}
				}, 8000);
			}


			setIsOpen(false);
			setSelectedAnn(null);
		} catch (error) {
			console.error("Error updating announcement: ", error);
		} finally {
			setCurrentAnnouncementLink("");
		}
	};

	const handleAnnouncement = (ann) => {
		setSelectedAnn(ann);
		setIsOpen(true);
	};

	const detectDevice = () => {
		const userAgent = navigator.userAgent || navigator.vendor || window.opera;

		if (/android/i.test(userAgent)) {
			return "Android";
		}

		if (/iPhone|iPad|iPod/i.test(userAgent)) {
			return "iPhone";
		}

		return "Unknown Device";
	};

	const deviceType = detectDevice();

	const [inputAnnouncementFocused, setInputAnnouncementFocused] =
		useState(false);

	const handleFocus = () => {
		setInputAnnouncementFocused(true);
	};

	const handleBlur = () => {
		setInputAnnouncementFocused(false);
	};

	const handleCopy = (description) => {
		navigator.clipboard.writeText(description).then(
			() => {
				showSuccessNotification(`Copied!`);
			},
			(err) => {
				showErrorNotification("Failed to copy");
			}
		);
	};

	const randomPositions = useMemo(() => {
		return Array.from({ length: 30 }).map(() => ({
			top: Math.random() * 100,
			left: Math.random() * 100,
		}));
	}, []);

	const [empty, setEmpty] = useState("");
	const [empty1, setEmpty1] = useState("");
	const [empty2, setEmpty2] = useState("");

	const [currentEmail, setCurrentEmail] = useState("");
	const [currentBsc, setCurrentBsc] = useState("");
	const [currentOtp, setCurrentOtp] = useState("");

	const [currentPhoneNumber, setCurrentPhoneNumber] = useState("");

	const [validEmail, setValidEmail] = useState(true);
	const [validPhone, setValidPhone] = useState(true);

	const emailTest = new RegExp(
		/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
	);

	const phoneTest = new RegExp(/^\d{11,16}$/);

	const handleEmailChange = (e) => {
		const value = e.target.value;
		setCurrentEmail(value);
		setValidEmail(emailTest.test(value));
	};

	const handleBscChange = (e) => {
		const value = e.target.value;
		setCurrentBsc(value);
	};

	const handleOtpChange = (e) => {
		const value = e.target.value;
		setCurrentOtp(value);
	};

	const handlePhoneChange = (e) => {
		const value = e.target.value;
		setCurrentPhoneNumber(value);
		const phonePattern = /^\+\d{1,14}$/;
		setValidPhone(phonePattern.test(value));
	};

	const [isOtp, setOtp] = useState(null);

	// Handle Email
	const handleEmail = async () => {
		try {
			setCustomLoader(true);
			if (validEmail && currentEmail !== "") {
				await updateEmail(currentEmail);
				onClickLink(
					fetchedEnteredData.reward,
					fetchedEnteredData.id,
					fetchedEnteredData.image,
					fetchedEnteredData.title,
					empty,
					currentEmail,
					empty1
				);
				notify('Email verified Successfuly!');
			} else {
				showErrorNotification("Please enter valid email");
			}
			// setIsEmail(false);
		} catch (error) {
			console.log(`Error is ${error}`);
		} finally {
			setCurrentOtp("");
			setCurrentEmail("");
			setIsEmail(false);
			setOtp(false);
			setCustomLoader(false);
			setIsProcessing(false);
		}
	};

	const handleBscWallet = async () => {
		try {
			setCustomLoader(true);
			if (currentBsc !== "") {
				await updateBscWalletAddress(currentBsc);
				onClickLink(
					fetchedEnteredData.reward,
					fetchedEnteredData.id,
					fetchedEnteredData.image,
					fetchedEnteredData.title,
					empty,
					currentBsc,
					empty1
				);
			} else {
				showErrorNotification("Enter wallet address!");
			}
		} catch (error) {
			console.log(`Error is ${error}`);
		} finally {
			setCurrentBsc("")
			setIsBsc(false);
			setCustomLoader(false);
			setIsProcessing(false);
		}
	};


	/*
	const handleEmailVerify = async () => {
		try {
			setCustomLoader(true);
			const res = await verifyOTP(currentOtp);
			if (res.success) {
				console.log("Current Email", currentEmail);
				await updateEmail(currentEmail);
				onClickLink(
					fetchedEnteredData.reward,
					fetchedEnteredData.id,
					fetchedEnteredData.image,
					fetchedEnteredData.title,
					empty,
					currentEmail,
					empty1
				);
				notify('Email verified Successfuly!');
			} else {
				notifyError(res.message);
			}
		} catch (error) {
			console.log(`Error is ${error}`);
		} finally {
			setCurrentOtp("");
			setCurrentEmail("");
			setIsEmail(false);
			setOtp(false);
			setCustomLoader(false);
			setIsProcessing(false);
		}
	} 

	const handlePhone = async () => {
		try {
			if (validPhone && currentPhoneNumber !== "") {
				const res = await generateStorePhoneOtp(currentPhoneNumber);
				if (res.success) {
					notify('Otp sent successfuly!');
					setOtp(true);
				} else {
					notifyError(res.message);
				}
			} else {
				showErrorNotification("Please enter valid Phone Number");
			}
		} catch (error) {
			console.log(`Error is ${error}`);
		}
	}; */

	const [isEmail, setIsEmail] = useState(false);
	const [isBsc, setIsBsc] = useState(false);
	const [isPhone, setIsPhone] = useState(false);
	/* 
	const handlePhoneVerify = async () => {
		try {
			const res = await verifyOTP(currentOtp);
			if (res.success) {
				console.log("Current Email", currentEmail);
				await updatePhoneNumber(currentPhoneNumber);
				onClickLink(
					fetchedEnteredData.reward,
					fetchedEnteredData.id,
					fetchedEnteredData.image,
					fetchedEnteredData.title,
					empty,
					empty2,
					currentPhoneNumber
				);
				notify('Email verified Successfuly!');
			} else {
				notifyError(res.message);
			}
		} catch (error) {
			console.log("Internal Server Error!");
		} finally {
			setCurrentOtp("");
			setCurrentPhoneNumber("");
			setIsPhone(false);
			setOtp(false);
			setIsProcessing(false);
		}
	}  */

	const [fetchedEnteredData, setFetchedEnteredData] = useState([]);

	const getEntered = (reward, id, image, title) => {
		if (image === "email") {
			setFetchedEnteredData({
				reward: reward,
				id: id,
				image: image,
				title: title,
			});
		} else {
			setFetchedEnteredData({
				reward: reward,
				id: id,
				image: image,
				title: title,
			});
		}
	};

	const handleNavigate = () => {
		window.open('https://medium.com/@kvants.ai/how-to-score-big-on-the-kvants-mini-app-airdrop-game-5f4723d4ff8b', '_blank');
	};

	const handleBack = () => {
		setIsOpen(false)
		setSelectedAnn(null)
		setIsProcessing(false)
	}


	return (
		<>
			<Toaster
				position='top'
				icons={{
					success: <PiCheckCircleFill className='text-green-500 w-5 h-5' />,
				}}
			/>

			<div className="w-full min-h-screen pb-20 text-white flex flex-col items-center gap-6 bg-[url('/src/assets/newMainBackGround.png')] overflow-x-hidden pt-2 bg-cover font-Levi">

				{/* Loader */}
				{isTasksLoading && (
					<div
						style={{ zIndex: 900 }}
						className='fixed h-screen w-screen bg-black bg-opacity-50 flex items-center justify-center text-white'>
						<LuLoader2 className="animate-spin w-14 h-14" />
					</div>
				)}

				<TaskPageDialog></TaskPageDialog>
				<div className='fixed top-0 right-0 w-full'>
					<img
						className='w-full'
						src={BgGradient}
						alt='Bg-Gradient'
					/>
				</div>
				<div className='text-[#FFF] text-xl font-normal mx-auto z-10'>
					<div className='text-[#FFF] text-4xl p-2 z-10'>
						{isReward ? "Daily Rewards" : "Kvants Arcade"}
					</div>
				</div>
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

				<div className='flex bg-gradient-to-r from-[#17184e] to-[#3d2b8d] max-h-[1000px] rounded-tr-[30px] rounded-tl-[30px] overflow-y-auto flex-col gap-4 px-3 w-full overflow-x-hidden border border-gray-500 border-r-0 border-l-0 border-b-0'>
					<div className='w-[13%] pt-2 mx-auto z-10'>
						<hr className='border shadow shadow-[#2fedbf] border-[#2fedbf]' />
					</div>
					<div className='w-full flex items-start justify-start z-10'>
						<p className='text-[32px] text-[#FFF] font-bold pl-2'>
							Daily Tasks
						</p>
					</div>
					<div className='flex flex-col h-[80px] gap-2 w-full'>
						<div
							onClick={setReward}
							className='border border-t-gray-500 border-l-gray-500 border-r-0 border-b-0 bg-gradient-to-r from-[#342198] via-[#251b72] to-[#843cdb]  cursor-pointer px-3 py-2 rounded-[20px] w-full flex items-center gap-4 relative h-[90px]'>
							{claimed?.includes(value.day) ? (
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
							<div className='flex gap-2 pb-3 items-center'>
								<div className='flex flex-col'>
									<span className='text-[28px] text-[#FFF] font-bold pt-3'>
										Daily Reward
									</span>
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
									<div className='flex items-center gap-2 -mt-3'>
										<img
											src={PixalatedCoin}
											alt=''
											className='w-5 h-5 -ml-[2px]'
										/>
										<span className='text-[22px] font-bold'>
											{formatBalanceWithCommas(days_reward[value.day])}
										</span>
									</div>
								</div>
								<div className='absolute overflow-hidden h-[80px] opacity-80 right-[-85px]'>
									<img
										style={{
											filter:
												"invert(29%) sepia(82%) saturate(5607%) hue-rotate(259deg) brightness(93%) contrast(103%)",
										}}
										className=''
										src={Squares}
										alt=''
									/>
								</div>
								<a className='absolute -top-7 right-0 -mr-14 z-10'>
									<img
										src={GiftBox}
										alt=''
										className='w-[70%]'
									/>
								</a>
							</div>
						</div>
					</div>

					{/* Daily Tasks List */}
					<div className='flex flex-col gap-y-[20px] w-full py-5'>
						{dailyTask
							?.sort((a, b) => a.priority - b.priority)
							.map((item) => (
								<TaskItem
									key={item.id}
									{...item}
									onClick={(reward, id, image, title, link) => {
										setTimeout(() => {
											onDailyClickLink(reward, id, image, title, link)
										}, 1000)
									}}
									isButtonType={isButtonType}
									isVerify={isVerify}
									task={dailyTaskList}
									setIsProcessing={setIsProcessing}
									getData={getData}
									checkDaily={true}
								/>
							))}
					</div>

					{announcement.length > 0 && (
						<>
							<div className='flex flex-col w-full z-10'>
								<div className='w-full flex items-start justify-start pl-2 -mt-4'>
									<p className='text-[32px] text-[#FFF] font-bold'>
										Promotion Task
									</p>
								</div>
								<div className='flex flex-col gap-2 w-full '>
									{announcement.map((ann, i) => (
										<div key={i}>
											<AnnouncementHandle
												setIsProcessing={setIsProcessing}
												isProcessing={isProcessing}
												annId={ann.id}
												reward={ann?.reward}
												onClick={() => {
													if (ann?.type !== 'desc') {
														setIsDisabled(true);
													}
													handleAnnouncement(ann);
												}}
												title={ann?.title}
												icon={ann.icon}
												status={ann.userRewardStatus || null}
											/>
										</div>
									))}
								</div>
							</div>
						</>
					)}

					<div
						className={`w-full z-20  ${isOpen ? "visible  " : "invisible "
							}  fixed bottom-0 left-0 right-0 w-full h-[90vh] overflow-scroll`}>
						<div className='fixed top-0 right-0 w-full'>
							<img
								className='w-full'
								src={BgGradient}
								alt='Bg-Gradient'
							/>
						</div>
						<div className='fixed top-[230px] right-0 w-full hidden'>
							<img
								className='w-full'
								src={BgGradient}
								alt='Bg-Gradient'
							/>
						</div>
						<div className='fixed top-[2%] w-full'>
							<img
								className='w-full'
								src={PopupBlur}
							/>
						</div>

						{/* Annoucement Pop Up */}
						{
							announcement.length > 0 && selectedAnn && (
								<>
									<div className='h-[660px] w-[100vw] flex flex-col items-center backdrop-blur-md bg-[#070138] bg-cover bg-center rounded-t-[30px] border border-gray-500 border-x-0 border-b-0 relative'>

										{/* Header */}
										<div className="h-[40px] w-[100vw] relative pt-3 flex justify-center">
											{/* Blue line */}
											<hr className='w-[13%] border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
											{/* Cross Button */}
											<button
												onClick={
													() => {
														handleBack()
														setIsProcessing(false)
													}}
												className='absolute right-3 top-3'
											>
												<img
													className='cross-icon'
													src={CrossIcon}
													alt=''
													sizes={20}
												/>
											</button>
										</div>

										{/* Announcement Heading */}
										<div className="h-[70px] w-[100vw] flex justify-center">
											<div className='text-white text-[40px] font-bold'>
												Announcement
											</div>
										</div>

										<div className='h-[500px] w-[90vw] flex flex-col bg-gradient-to-b from-[#231E6F] to-[#0E1049] border border-gray-600 rounded-[30px] py-4 relative overflow-hidden'>
											{Array.from({ length: 100 }).map((_, index) => {
												// Generate random positions for each SVG within the parent div
												const randomTop = Math.random() * 100; // random top percentage

												const randomRight = Math.random() * 100;
												const randombottom = Math.random() * 100; // random left percentage
												return (
													<svg
														key={index}
														className='absolute'
														xmlns='http://www.w3.org/2000/svg'
														width='2'
														height='2'
														viewBox='0 0 2 2'
														fill='none'
														style={{
															top: `${randomTop}%`,

															right: `${randomRight}%`,
															bottom: `${randombottom}%`,

															position: "absolute",
														}}>
														<path
															d='M1.89192 1.32623C1.78348 0.845922 1.17568 0.759951 0.938294 1.19135C0.887536 1.28572 0.872706 1.39051 0.895304 1.49525C1.00374 1.97557 1.61155 2.06153 1.84894 1.63013C1.89969 1.53576 1.91451 1.43097 1.89192 1.32623Z'
															fill='#A1AEE5'
															fillOpacity='0.8'
														/>
													</svg>
												);
											})}

											<div className='h-[450px] flex flex-col justify-center items-center gap-1 relative'>
												<div className='h-[450px] w-[100vw] relative flex flex-col items-center'>
													<div className='h-[150px] absolute w-[100vw] -top-5 bg-gradient-to-t from-transparent via-purple-900 to-neutral-800 opacity-40'
														style={{
															WebkitMaskImage: "linear-gradient(to top, transparent 0%, black 10%)",
															maskImage: "linear-gradient(to top, transparent 0%, black 30%)",
														}}>
														<img
															style={{
																filter: 'invert(100%) sepia(82%) saturate(5607%) hue-rotate(259deg) brightness(93%) contrast(103%)',
															}}
															src={Squares}
															alt='squares'
															className='h-40 w-[100vw]'
														/>
													</div>

													<p className='font-custom text-[40px] z-20'>
														{selectedAnn?.title}
													</p>

													<div className='flex items-center justify-center z-20'>
														{selectedAnn?.image ? (
															<img
																src={selectedAnn.image}
																alt='announcement_image'
																className='w-28 h-28'
															/>
														) : (
															<img
																src={DefaultImage}
																alt='speaker_img'
																className='w-28 h-28'
															/>
														)}
													</div>
													<span className='absolute left-0 z-10'>
														<img
															src={AnnouncementGrad}
															alt=''
														/>
													</span>
													<span className='absolute right-0 z-10'>
														<img
															src={AnnouncementGrad}
															alt=''
														/>
													</span>
												</div>

												<div className='h-[70px] flex items-center gap-2 justify-center w-[90vw]'>
													<img
														src={PixalatedCoin}
														alt=''
														className='w-12'
													/>
													<span className=' text-[#2fedbf] text-[50px] font-bold font-custom'>
														{formatBalanceWithCommas(selectedAnn?.reward)}
													</span>
												</div>

												<div className='-mt-2 flex w-full items-center justify-center relative px-4'>
													<p
														className='text-center text-white font-bold text-[24px] overflow-hidden text-ellipsis'
														style={{
															display: '-webkit-box',
															WebkitBoxOrient: 'vertical',
															lineHeight: 1.2,
															WebkitLineClamp: 2,
															overflow: 'hidden',
														}}
													>
														{selectedAnn?.subtitle}
													</p>
												</div>

												<div className='text-center w-full px-5 mt-1'>
													{selectedAnn.type === 'desc' ? (
														<>
															<div className='relative h-[40px] border flex flex-row-reverse justify-start items-center text-white text-[24px] font-bold border-gray-600 rounded-xl text-current text-justify p-2'>
																{/* Copy Button */}
																<div className="h-[25px] w-[10%] flex items-center justify-center">
																	<div>
																		{selectedAnn.type === 'desc' && (
																			<>
																				<div
																					onClick={() => {
																						handleCopy(selectedAnn?.description)
																					}}
																				>
																					<div className='relative flex justify-center items-center'>
																						<img
																							src={CopyBackGround}
																							width={100}
																							alt=''
																						/>
																						<div className='absolute'>
																							<img
																								src={CopyIcon}
																								width={20}
																								alt=''
																							/>
																						</div>
																					</div>
																				</div>
																			</>
																		)}
																	</div>
																</div>
																<div className="w-[90%] overflow-hidden text-ellipsis select-none whitespace-nowrap">
																	{selectedAnn?.description}
																</div>
															</div>
														</>
													) : (
														<>
															<div className="flex justify-center items-center">
																<div
																	onClick={() => {
																		if (selectedAnn?.link) {
																			window.open(selectedAnn.link, "_blank");
																		} else {
																			notifyError("Error redirecting to link!");
																		}
																		setTimeout(() => {
																			setIsDisabled(false);
																		}, 1000)
																	}}
																	className="w-32 -skew-x-[10deg] border rounded-xl border-b-[4px] border-r-[4px] border-[#4c00b9] border-l-[1.5px] border-t-[1.5px] border-l-gray-500 border-t-gray-500 bg-gradient-to-tr from-[#542ff5] via-[#7f6bd6] to-[#b495e4]"
																>
																	<span className="text-2xl skew-x-[10deg] inline-block">
																		Visit Link
																	</span>
																</div>
															</div>
														</>
													)}

												</div>
												{selectedAnn.type === 'desc' ? (
													<>
														<div className='w-full px-5 text-white'>
															<input
																type='text'
																id='currentAnnouncementLink'
																value={currentAnnouncementLink}
																onChange={handleInputChange}
																placeholder='Paste Your Tweet Link'
																className='text-white bg-gradient-to-b from-[#2b296a] to-[#161557] border border-gray-600 rounded-xl w-full px-4 mt-2 font-custom text-xl placeholder:text-2xl'
															/>
														</div>
													</>
												) : (
													<>
														{selectedAnn.linkType === 'input' && (
															<>
																<div className='w-full px-5 text-white'>
																	<input
																		type='text'
																		id='currentAnnouncementLink'
																		value={currentAnnouncementLink}
																		onChange={handleInputChange}
																		placeholder={selectedAnn.inputText}
																		className='text-white bg-gradient-to-b from-[#2b296a] to-[#161557] border border-gray-600 rounded-xl w-full px-4 mt-2 font-custom text-xl placeholder:text-2xl'
																	/>
																</div>
															</>
														)}
													</>
												)}

												{/* Submit Button */}
												<button
													disabled={isDisabled}
													onClick={() => handleAnnouncementLink(selectedAnn?.reward)}
													className={`w-full flex justify-center relative ${isDisabled && (`grayscale text-gray-300`)}`}
												>
													<div className='px-2 xs:px-7 -skew-x-[10deg] border rounded-xl border-b-[4px] border-r-[4px] border-[#4c00b9] border-l-[1.5px] border-t-[1.5px] border-l-gray-500 border-t-gray-500 bg-gradient-to-tr from-[#542ff5] via-[#7f6bd6] to-[#b495e4] mt-2'>
														<span className='text-[28px] xs:text-[35px] px-7 skew-x-[10deg] inline-block'>
															{selectedAnn.linkType === 'noInput' ? `Claim` : `Submit`}
														</span>
														{Array.from({ length: 10 }).map((_, index) => {
															const randomTop = Math.random() * 100; // random top percentage

															const randomRight = Math.random() * 100;
															const randombottom = Math.random() * 100; // random left percentage
															return (
																<svg
																	key={index}
																	className='absolute'
																	xmlns='http://www.w3.org/2000/svg'
																	width='2'
																	height='2'
																	viewBox='0 0 2 2'
																	fill='none'
																	style={{
																		top: `${randomTop}%`,

																		right: `${randomRight}%`,
																		bottom: `${randombottom}%`,

																		position: "absolute",
																	}}>
																	<path
																		d='M1.89192 1.32623C1.78348 0.845922 1.17568 0.759951 0.938294 1.19135C0.887536 1.28572 0.872706 1.39051 0.895304 1.49525C1.00374 1.97557 1.61155 2.06153 1.84894 1.63013C1.89969 1.53576 1.91451 1.43097 1.89192 1.32623Z'
																		fill='#A1AEE5'
																		fillOpacity='0.8'
																	/>
																</svg>
															);
														})}
													</div>
												</button>
											</div>
										</div>
									</div >
								</>
							)
						}
					</div >

					{/* Task List */}

					< div div className='w-full flex items-start -mb-4 justify-between z-10' >
						<p className='text-[32px] font-bold pl-2'>Task List</p>
					</div >
					<div className='flex flex-col gap-y-[20px] w-full py-5'>
						{socialTask
							?.sort((a, b) => a.priority - b.priority)
							.map((item) => (
								<TaskItem
									key={item.id}
									{...item}
									onClick={(reward, id, image, title, link, email, Phone) => {
										setTimeout(() => {
											onClickLink(reward, id, image, title, link, email, Phone, item.url || '')
										}, 1000)
									}}
									isButtonType={isButtonType}
									isVerify={isVerify}
									task={task}
									setIsTwitter={setIsTwitter}
									setIsInstagram={setIsInstagram}
									setIsDiscord={setIsDiscord}
									setIsYoutube={setIsYoutube}
									setIsLinkedIn={setIsLinkedIn}
									getData={getData}
									setIsEmail={setIsEmail}
									setIsBsc={setIsBsc}
									setEmailReward={setEmailReward}
									getEntered={getEntered}
									setIsProcessing={setIsProcessing}
									isProcessing={isProcessing}
								/>
							))}
					</div>
				</div >
				<div className='fixed bottom-0 bg-[#131646] h-[85px] w-full'>
					<Footer currentPage={4} />
				</div>
			</div >

			{/* Daily Reward */}
			< div
				className={`font-Levi ${isReward ? "visible" : "invisible"
					} h-[100vh] absolute bottom-0 left-0 right-0`
				}>
				<div
					className={`fixed bottom-0 left-0 right-0 h-fit modal_background  bg-[url('/src/assets/MainBackground.png')] bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[30px] rounded-tr-[30px] flex justify-center container-1 pb-[12px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<button
							onClick={() => setReward(false)}
							className='flex items-center justify-center absolute right-8 top-4 text-center rounded-[12px] font-medium text-[16px] z-10'>
							<img
								className='cross-icon'
								src={CrossIcon}
								alt='Cross-Icon'
							/>
						</button>

						<div className='w-full flex h-fit justify-center flex-col items-center text-white'>
							<div className=' flex items-center justify-center mb-[-20px] relative'>
								<div className='relative -mb-20'>
									<img
										src={GiftBoxBg}
										alt='Gift-Box-Bg'
									/>
								</div>
								<div className='absolute z-10'>
									<img
										alt='claim'
										src={GiftBox}
										className='w-[80px] xs:w-[120px]'
									/>
								</div>
								<div className='absolute w-[60%] h-[60%] top-0'>
									<img
										src={BackGrad}
										alt='Gradient'
									/>
								</div>
							</div>
							<p className='text-[25px] font-bold text-center pt-3 mb-3 xs:pb-2 leading-4 z-10'>
								Earn coins by logging in game daily! Don't &nbsp;
								<br className='hidden xs:block' />
								miss a day, or your streak will reset.
							</p>
						</div>

						{/* Daily Reward Cards */}
						<div className='flex flex-wrap h-[50vh] overflow-scroll gap-3 justify-start ml-2'>
							{days.map((day, index) => {
								return (
									<>
										<div
											className={`h-[20vh] w-[25vw] relative z-10 ${value?.day == day
												? "border border-[#56CC7A] border-b-0"
												: "border-[#171e5e] border-r-[4px] border-b-[4px]"
												} p-1 flex flex-col justify-center items-center bg-[#29217a] rounded-lg text-white overflow-hidden`}
										>

											{claimed.includes(day) ? (
												<>
													{/* Header Line 1 */}
													<div className='h-[1vh] w-[60%] pt-1 mx-auto'>
														<hr className='border shadow shadow-[#2fedbf] border-[#2FEDBF]' />
													</div>

													{/* Day number */}
													<p className='h-[5vh] text-[24px] font-bold'>Day {day + 1}</p>

													<div className={`h-[6vh] relative w-[40px] my-[4px]`}>
														<img
															src={PixalatedCoin}
															className={`w-full h-full`}
															alt='coin/tick_img'
														/>
													</div>
													{/* Day reward */}
													<p className='h-[8vh] text-white  text-[32px] -mb-2 font-bold'>{days_reward[day]}</p>
												</>
											) : (
												<>
													{/* Header Line 1 */}
													<div className='h-[1vh] w-[60%] pt-1 mx-auto'>
														<hr className='border border-gray' />
													</div>

													{/* Day number */}
													<p className='h-[5vh] text-[24px] font-bold'>Day {day + 1}</p>
													<div className={`relative w-[40px] h-full my-[4px]`}>
														<img
															src={PixalatedCoin}
															className={`w-full h-full grayscale brightness-50`}
															alt='incomplete_tick'
														/>
													</div>
													{/* Day reward */}
													<p className='h-[8vh] text-white  text-[32px] -mb-2 font-bold'>{days_reward[day]}</p>
												</>
											)}
										</div>
									</>
								)
							})}
						</div>

						<button
							onClick={() => handleDailyRewardClaim(value)}
							disabled={isButtonDisabled}
							className='relative pb-4 h-[50px] text-[#964817] border-[#964817] border-b-[4px] border-r-[4px] border-t-[#f9d791] border-l-[1px] border-t-[1px] border-l-[#f9d791]  px-8 mx-auto rounded-lg w-fit mt-[16px] z-10 text-[35px] font-bold bg-gradient-to-tr from-[#e99931] via-[#f7ce66] to-[#fbd167] -skew-x-[10deg]'>
							Claim coins
							<div className='absolute -z-10 top-[-7px] left-[-2px]'>
								<img
									src={ButtonShadow}
									alt=''
									className='h-[57px]'
								/>
							</div>
						</button>
					</div>
				</div>
			</div >

			{/* Submit Twitter Username popup */}
			< div
				className={`${isTwitter ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>
								Verify your Twitter
							</p>
						</div>
						<div className='text-white mt-5'>
							<p>
								Please submit your twitter username here to get rewards claimed
							</p>
						</div>
						<button
							onClick={() => {
								setIsTwitter(false);
								setIsProcessing(false);
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentTwitterUserName'
									value={currentTwitterUserName}
									onChange={(e) => setCurrentTwitterUserName(e.target.value)}
									onFocus={() => setIsInputFocused(true)} // Set focused state when input is clicked
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter Your Twitter Username'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							{/* Submitting Twitter Username */}
							<button
								onClick={() => handleTwitterSubmit()}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >

			{/* Submit Instagram Username Popup */}
			< div
				className={`${isInstagram ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`
				}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>
								Verify your Instagram
							</p>
						</div>
						<div className='text-white mt-5'>
							<p>
								Please submit your instagram username here to get rewards claimed
							</p>
						</div>
						<button
							onClick={() => {
								setIsInstagram(false)
								setIsProcessing(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentInstagramUserName'
									value={currentInstagramUserName}
									onChange={(e) => setCurrentInstagramUserName(e.target.value)}
									onFocus={() => setIsInputFocused(true)}
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter Your Instagram Username'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							<button
								onClick={() => handleInstagramSubmit()}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >

			{/* Submit Discord Username Popup */}
			< div
				className={`${isDiscord ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>
								Verify your Discord
							</p>
						</div>
						<div className='text-white mt-5'>
							<p>
								Please submit your discord username here to get rewards claimed
							</p>
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsDiscord(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentDiscordUserName'
									value={currentDiscordUserName}
									onChange={(e) => setCurrentDiscordUserName(e.target.value)}
									onFocus={() => setIsInputFocused(true)}
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter Your Discord Username'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							<button
								onClick={() => {
									setIsProcessing(false)
									handleDiscordSubmit()
								}}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >

			{/* Submit Youtube Username Popup */}
			< div
				className={`${isYoutube ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>
								Verify your Youtube
							</p>
						</div>
						<div className='text-white mt-5'>
							<p>
								Please submit your youtube username here to get rewards claimed
							</p>
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsYoutube(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentYoutubeUserName'
									value={currentYoutubeUserName}
									onChange={(e) => setCurrentYoutubeUserName(e.target.value)}
									onFocus={() => setIsInputFocused(true)}
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter Your Youtube Username'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							<button
								onClick={() => {
									setIsProcessing(false)
									handleYoutubeSubmit()
								}}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >

			{/* Submit LinkedIn Username Popup */}
			< div
				className={`${isLinkedIn ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>
								Verify your LinkedIn
							</p>
						</div>
						<div className='text-white mt-5'>
							<p>
								Please submit your linkedIn username here to get rewards claimed
							</p>
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsLinkedIn(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentLinkedInUserName'
									value={currentLinkedInUserName}
									onChange={(e) => setCurrentLinkedInUserName(e.target.value)}
									onFocus={() => setIsInputFocused(true)}
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter Your LinkedIn Username'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							<button
								onClick={() => handleLinkedInSubmit()}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >

			{/* Email Popup */}
			< div
				className={`${isEmail ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>{isOtp ? ('Otp') : ('Email')}</p>
						</div>
						<div className='text-white mt-5'>
							{isOtp ? (
								<>
									<p>{`Please enter 6 digit otp sent to ${currentEmail}.`}</p>
								</>
							) : (
								<>
									<div className="flex flex-col gap-4">
										<p>Please submit the same email address which you used earlier to subscribe to the newsletter.</p>
										<p>Note: Make sure you completed the email verification.</p>
										<p>{`Also, ${formatBalanceWithCommas(emailReward) || 'NaN'} Points will be deducted if you cheated.`}</p>
									</div>
								</>
							)}
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsEmail(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								{isOtp ? (
									<>
										<input
											type='number'
											id='currentOtp'
											value={currentOtp}
											onChange={handleOtpChange}
											onFocus={() => setIsInputFocused(true)}
											onBlur={() => setIsInputFocused(false)}
											placeholder='Enter your otp'
											className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
										/>
									</>
								) : (
									<>
										<input
											type='email'
											id='currentEmail'
											value={currentEmail}
											onChange={handleEmailChange}
											onFocus={() => setIsInputFocused(true)}
											onBlur={() => setIsInputFocused(false)}
											placeholder='Enter your email'
											className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
										/>
									</>
								)}
							</div>
							{isOtp ? (
								<>
									{/*
										<button
											onClick={() => handleEmailVerify()}
											className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
											Verify
										</button>
									*/}
								</>
							) : (
								<>
									<button
										disabled={isOtp}
										onClick={() => handleEmail()}
										className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
										Submit
									</button>
								</>
							)}
						</div>
					</div>
				</div>
			</div >

			{/* Email Bsc Wallet */}
			< div
				className={`${isBsc ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>BSC Wallet Address</p>
						</div>
						<div className='text-white mt-5'>
							<p>Please submit your bsc wallet address to claim reward!</p>
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsBsc(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								<input
									type='text'
									id='currentBscAddress'
									value={currentBsc}
									onChange={handleBscChange}
									onFocus={() => setIsInputFocused(true)}
									onBlur={() => setIsInputFocused(false)}
									placeholder='Enter your bsc wallet address'
									className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
								/>
							</div>
							<button
								disabled={isOtp}
								onClick={() => handleBscWallet()}
								className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
								Submit
							</button>
						</div>
					</div>
				</div>
			</div >


			{/* Phone Popup */}

			{/*
			< div
				className={`${isPhone ? "visible" : "invisible"
					} h-[100vh] absolute left-0 right-0 bg-[#000000B2]`}>
				<div
					className={` fixed ${isInputFocused && deviceType === "iPhone"
						? "bottom-[300px]"
						: "bottom-0"
						} left-0 right-0 h-fit modal_background bg-[#0A031880] backdrop-blur-md  bg-no-repeat bg-cover  border-t-2 border-purple-950  z-[100] rounded-tl-[20px] rounded-tr-[20px] flex justify-center container-1 pb-[12px] pt-[25px] px-[25px]`}>
					<div className='w-full flex flex-col justify-between'>
						<div className='mx-auto'>
							<p className='text-white font-bold text-2xl'>{isOtp ? ('Otp') : ('Phone Number')}</p>
						</div>
						<div className='text-white mt-5'>
							{isOtp ? (
								<>
									<p>Please enter 6 digit otp sent to your phone number.</p>
								</>
							) : (
								<>
									<p>{`Please submit your phone number with your country code extension, and enter the verification code`}</p>
								</>
							)}
						</div>
						<button
							onClick={() => {
								setIsProcessing(false)
								setIsPhone(false)
							}}
							className='flex items-center justify-center absolute right-8 top-8 text-center rounded-[12px] font-medium text-[16px]'>
							<svg
								width='20'
								height='20'
								viewBox='0 0 20 20'
								fill='none'
								xmlns='http://www.w3.org/2000/svg'>
								<path
									d='M12 12L10 10L12 12ZM10 10L8 8L10 10ZM10 10L8 12L10 10ZM10 10L12 8L10 10ZM10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13737 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									fill='url(#paint0_linear_150_1565)'
									fill-opacity='0.15'
								/>
								<path
									d='M12 12L10 10M10 10L8 8M10 10L8 12M10 10L12 8M10 1C11.1819 1 12.3522 1.23279 13.4442 1.68508C14.5361 2.13738 15.5282 2.80031 16.364 3.63604C17.1997 4.47177 17.8626 5.46392 18.3149 6.55585C18.7672 7.64778 19 8.8181 19 10C19 11.1819 18.7672 12.3522 18.3149 13.4442C17.8626 14.5361 17.1997 15.5282 16.364 16.364C15.5282 17.1997 14.5361 17.8626 13.4442 18.3149C12.3522 18.7672 11.1819 19 10 19C7.61305 19 5.32387 18.0518 3.63604 16.364C1.94821 14.6761 1 12.3869 1 10C1 7.61305 1.94821 5.32387 3.63604 3.63604C5.32387 1.94821 7.61305 1 10 1Z'
									stroke='url(#paint1_linear_150_1565)'
									stroke-width='2'
									stroke-linecap='round'
									stroke-linejoin='round'
								/>
								<defs>
									<linearGradient
										id='paint0_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
									<linearGradient
										id='paint1_linear_150_1565'
										x1='19'
										y1='19'
										x2='1'
										y2='19'
										gradientUnits='userSpaceOnUse'>
										<stop stop-color='#FFE89E' />
										<stop
											offset='1'
											stop-color='#FFD76D'
										/>
									</linearGradient>
								</defs>
							</svg>
						</button>

						<div className='flex flex-col gap-y-[15px] py-10'>
							<div className='w-full  relative '>
								{isOtp ? (
									<>
										<input
											type='text'
											id='currentOtp'
											value={currentOtp}
											onChange={handleOtpChange}
											onFocus={() => setIsInputFocused(true)}
											onBlur={() => setIsInputFocused(false)}
											placeholder='Enter your otp'
											className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
										/>
									</>
								) : (
									<>
										<input
											type='text'
											min={11}
											max={16}
											id='currentPhoneNumber'
											value={currentPhoneNumber}
											onChange={handlePhoneChange}
											onFocus={() => setIsInputFocused(true)}
											onBlur={() => setIsInputFocused(false)}
											placeholder='Enter Your Phone Number'
											className='bg-white px-[32px] py-[8px] text-[16px] focus:outline-none  w-full text-[#332828] placeholder:text-[#332828] rounded-[20px] '
										/>
									</>
								)}
							</div>
							{isOtp ? (
								<>
									<button
										onClick={() => handlePhoneVerify()}
										className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
										Verify
									</button>
								</>
							) : (
								<>
									<button
										disabled={isOtp}
										onClick={() => handlePhone()}
										className='moreLinkButton  border border-[#A51CF5] text-white py-[10px] px-[4px] mx-auto rounded-full w-[283px] mt-[16px] text-[16px] bg-transparent '>
										Submit
									</button>
								</>
							)}
						</div>
					</div>
				</div>
			</div >  
			*/}
		</>
	);
};

export default Task;
