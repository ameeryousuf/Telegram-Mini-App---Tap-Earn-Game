import React, { createContext, useContext, useState, useEffect } from "react";
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, updateDoc, deleteField, query, where, addDoc, deleteDoc, orderBy, limit, startAfter, endBefore, limitToLast } from 'firebase/firestore';
import { getStorage, deleteObject } from 'firebase/storage';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import axios from 'axios';


// databaseUrl: process.env.REACT_APP_DATABASE_URL,

// Firebase configuration
const firebaseConfig = {
    apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
    authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.REACT_APP_FIREBASE_APP_ID
};


// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const firebaseAuth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);
const storage = getStorage(firebaseApp);

const FirebaseContext = createContext(null);

export const useFirebase = () => useContext(FirebaseContext);

export const FirebaseProvider = (props) => {

    const apiUrl = process.env.REACT_APP_API_URL;

    const [isOpen, setIsOpen] = useState(false);

    const toggleSidebar = () => {
        setIsOpen(!isOpen);
    };

    const [userId, setUserId] = useState(null);

    const [username, setUsername] = useState(null);

    const [email, setEmail] = useState(null);

    const [userType, setUserType] = useState(null);

    const [isAuth, setAuth] = useState(null);

    const [users, setUsers] = useState([]);

    // const [telegramUsers, setTelegramUsers] = useState([]);

    const [annoucement, setAnnoucement] = useState([]);

    const [loading, setLoading] = useState(false);

    const [tasks, setTasks] = useState([]);

    const [dailyTasks, setDailyTasks] = useState([]);

    const [metrics, setMetrics] = useState(null);

    const [authPage, setAuthPage] = useState("login");

    const [isModalOpen, setModalOpen] = useState(false);

    const [sendData, setSendData] = useState(false);

    const [socialTaskHistory, setSocialTaskHistory] = useState(null);

    const [dailyTaskHistory, setDailyTaskHistory] = useState(null);

    // Function to refresh auth state on page load/refresh
    useEffect(() => {
        setLoading(true);
        const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
            if (user) {
                const uid = user.uid;
                setUserId(uid);
                setAuth(true);

                const userRef = doc(firestore, 'users', uid);
                const docSnap = await getDoc(userRef);

                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    setUsername(`${userData.fname} ${userData.lname}`);
                    setUserType(userData.userType);
                    setEmail(userData.email);
                }
            } else {
                // Clear the data if the user is not authenticated
                setAuth(false);
                setUsername(null);
                setUserId(null);
                setUserType(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    const registerUser = async (fname, lname, email, password, tick) => {
        setLoading(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
            const user = userCredential.user;
            const uid = user.uid;

            // Store additional user information in Firestore
            await setDoc(doc(firestore, 'users', uid), {
                fname: fname,
                lname: lname,
                email: email,
                userType: 'user'
            });

            if (tick) {
                return { success: true };
            }
            else {
                setUserId(uid);
                setAuth(true);
                setUsername(`${fname} ${lname}`);
                setUserType('user');
                return { success: true };
            }
        } catch (error) {
            console.error("Error during registration:", error);
            return { success: false, message: "Error creating user!" };
        } finally {
            setLoading(false);
        }
    };

    const loginUser = async (email, password) => {
        setLoading(true);
        try {
            const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
            const user = userCredential.user;
            const uid = user.uid;

            setUserId(uid);
            setAuth(true);

            const userRef = doc(firestore, 'users', uid);
            const docSnap = await getDoc(userRef);

            if (docSnap.exists()) {
                const userData = docSnap.data();
                setUsername(`${userData.fname} ${userData.lname}`);
                setUserType(userData.userType);
                return { success: true };
            } else {
                return { success: false, message: "No such document!" };
            }
        } catch (error) {
            console.error("Error logging in:", error);
            return { success: false, message: "Error logging in!" };
        } finally {
            setLoading(false);
        }
    };

    const logoutUser = async () => {
        setLoading(true);
        try {
            await signOut(firebaseAuth);
            setAuth(false);
            setUsername(null);
            setUserId(null);
            setUserType(null);
            return { success: true };
        } catch (error) {
            console.error("Error during logout:", error);
            return { success: false, message: "Error logging out!" };
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            console.log("Fetching Dashboard Users!");
            const usersQuery = query(collection(firestore, 'users'), where('email', '!=', email));
            const querySnapshot = await getDocs(usersQuery);
            const nonAdminUsers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setUsers(nonAdminUsers);
            return { success: true };
        } catch (error) {
            console.error("Error fetching non-admin users:", error);
            return { success: false, message: "Error fetching users!" };
        }
    };

    const [telegramUsers, setTelegramUsers] = useState([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [lastVisible, setLastVisible] = useState(null);
    const [firstVisible, setFirstVisible] = useState(null);

    const fetchTotalDocumentCount = async () => {
        const usersRef = collection(firestore, 'telegramUsers');
        const snapshot = await getDocs(usersRef);
        const totalCount = snapshot.size;
        return totalCount;
    };

    // Fetch initial data - First page with 5 users
    const fetchTelegramUsers = async () => {
        const usersRef = collection(firestore, 'telegramUsers');
        const usersQuery = query(usersRef, orderBy('balance', 'desc'), limit(5));

        const snapshot = await getDocs(usersQuery);
        const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const lastVisible = snapshot.docs[snapshot.docs.length - 1];
        const firstVisible = snapshot.docs[0];

        setTelegramUsers(users);
        setLastVisible(lastVisible);
        setFirstVisible(firstVisible);
        setCurrentPage(1);
    };

    // Fetch next page of users
    const fetchNextPage = async () => {
        if (!lastVisible) return;

        const usersRef = collection(firestore, 'telegramUsers');
        const usersQuery = query(usersRef, orderBy('balance', 'desc'), startAfter(lastVisible), limit(5));

        const snapshot = await getDocs(usersQuery);
        if (!snapshot.empty) {
            const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            setTelegramUsers(users);
            setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
            setFirstVisible(snapshot.docs[0]);
            setCurrentPage(prev => prev + 1);
        }
    };

    // Fetch previous page of users
    const fetchPrevPage = async () => {
        if (!firstVisible || currentPage === 1) return;

        const usersRef = collection(firestore, 'telegramUsers');
        const usersQuery = query(
            usersRef,
            orderBy('balance', 'desc'),
            endBefore(firstVisible),
            limitToLast(5)
        );

        const snapshot = await getDocs(usersQuery);
        if (!snapshot.empty) {
            const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            setTelegramUsers(users);
            setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
            setFirstVisible(snapshot.docs[0]);
            setCurrentPage(prev => prev - 1);
        }
    };

    const updateUser = async (id, firstName, lastName) => {
        setLoading(true);
        try {
            await updateDoc(doc(firestore, 'users', id), {
                fname: firstName,
                lname: lastName
            });
            return { success: true };
        } catch (error) {
            return { success: false };
        } finally {
            setLoading(false);
        }
    };

    const createTask = async (values) => {
        try {
            setLoading(true);
            // Reference to the tasks collection
            const tasksCollection = collection(firestore, 'socialTask');

            // Check if the priority is already taken
            const snapshot = await getDocs(query(tasksCollection, where("priority", "==", values.priority)));
            if (!snapshot.empty) {
                console.log("Priority taken");
                return { success: false, message: "Priority is already taken!" };
            }
            if (values.link === '') {
                await addDoc(tasksCollection, {
                    image: values.type,
                    priority: values.priority,
                    title: values.title,
                    reward: values.reward,
                    createdAt: new Date()
                });
            }
            else {
                await addDoc(tasksCollection, {
                    image: values.type,
                    priority: values.priority,
                    title: values.title,
                    link: values.link || "",
                    reward: values.reward,
                    createdAt: new Date()
                });
            }
            // Add a new document to the tasks collection

            return { success: true };
        } catch (error) {
            return { success: false, message: "Internal Server Error!" };
        } finally {
            setLoading(false);
        }
    };

    const fetchTasks = async () => {
        try {
            console.log("Fetching Social Tasks!");
            const tasksRef = collection(firestore, 'socialTask');
            // Create a query that orders tasks by priority in ascending order
            const q = query(tasksRef, orderBy("priority", "asc"));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                return { success: false, message: 'No tasks found!' };
            }

            const tasksData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            if (tasksData.length > 0) {
                const updatedTasks = await Promise.all(
                    tasksData.map(async (data) => {
                        try {
                            // Check if the task id exists in announcementHistory
                            const announcementHistoryRef = doc(firestore, `socialTasksHistory/${data.id}`);
                            const announcementHistoryDoc = await getDoc(announcementHistoryRef);

                            let numberOfParticipants = 0;

                            // If the task is found in announcementHistory, fetch users
                            if (announcementHistoryDoc.exists()) {
                                const usersRef = collection(firestore, `socialTasksHistory/${data.id}/users`);
                                const usersSnapshot = await getDocs(usersRef);
                                numberOfParticipants = usersSnapshot.docs.length;
                            }

                            return { ...data, numberOfParticipants };
                        } catch (error) {
                            return { ...data, numberOfParticipants: 0 };
                        }
                    })
                );
                // Sort tasks by priority after all async operations are complete
                updatedTasks.sort((a, b) => a.priority - b.priority);
                setTasks(updatedTasks);
            }
            return { success: true };
        } catch (error) {
            console.error("Error fetching tasks:", error);
            return { success: false, message: "Error fetching tasks!" };
        }
    };

    const updateTask = async ({ uid, type, priority, title, link, reward }) => {
        try {
            setLoading(true);

            // Check if the priority is already taken by another task
            const tasksCollection = collection(firestore, 'socialTask');
            const snapshot = await getDocs(query(tasksCollection, where("priority", "==", priority)));
            if (!snapshot.empty && snapshot.docs[0].id !== uid) {
                console.log("Priority taken");
                return { success: false, message: "Priority is already taken!" };
            }

            // Update the task if the priority is available
            await updateDoc(doc(firestore, 'socialTask', uid), {
                image: type,
                priority,
                title,
                link,
                reward,
                createdAt: new Date()
            });

            return { success: true };
        } catch (error) {
            console.log("Error updating task", error);
            return { success: false };
        } finally {
            setLoading(false);
        }
    };

    const deleteTask = async (uid) => {
        try {
            setLoading(true);
            await deleteDoc(doc(firestore, 'socialTask', uid));
            return { success: true };
        } catch (error) {
            return { success: false };
        } finally {
            setLoading(false);
        }
    }

    const createDailyTask = async (values) => {
        try {
            setLoading(true);
            // Reference to the tasks collection
            const tasksCollection = collection(firestore, 'dailyTask');

            // Check if the priority is already taken
            const snapshot = await getDocs(query(tasksCollection, where("priority", "==", values.priority)));
            if (!snapshot.empty) {
                console.log("Priority taken");
                return { success: false, message: "Priority is already taken!" };
            }

            // Add a new document to the tasks collection
            await addDoc(tasksCollection, {
                image: values.type,
                priority: values.priority,
                title: values.title,
                link: values.link,
                reward: values.reward,
                createdAt: new Date()
            });

            return { success: true };
        } catch (error) {
            return { success: false, message: "Internal Server Error!" };
        } finally {
            setLoading(false);
        }
    };

    const fetchDailyTask = async () => {
        try {
            console.log("Fetching Daily Tasks!");
            const tasksRef = collection(firestore, 'dailyTask');
            const q = query(tasksRef, orderBy("priority", "asc"));
            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                console.log("Empty!");
                return { success: false, message: 'No tasks found!' };
            }

            const tasksData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            if (tasksData.length > 0) {
                const updatedTasks = await Promise.all(
                    tasksData.map(async (data) => {
                        try {
                            // Check if the task id exists in announcementHistory
                            const announcementHistoryRef = doc(firestore, `dailyTasksHistory/${data.id}`);
                            const announcementHistoryDoc = await getDoc(announcementHistoryRef);

                            let numberOfParticipants = 0;

                            // If the task is found in announcementHistory, fetch users
                            if (announcementHistoryDoc.exists()) {
                                const usersRef = collection(firestore, `dailyTasksHistory/${data.id}/users`);
                                const usersSnapshot = await getDocs(usersRef);
                                numberOfParticipants = usersSnapshot.docs.length;
                            }

                            return { ...data, numberOfParticipants };
                        } catch (error) {
                            console.log("Error fetching history for task ID:", data.id);
                            return { ...data, numberOfParticipants: 0 };
                        }
                    })
                );
                // Sort tasks by priority after all async operations are complete
                updatedTasks.sort((a, b) => a.priority - b.priority);
                setDailyTasks(updatedTasks);
            }

            return { success: true };
        } catch (error) {
            console.error("Error fetching tasks:", error);
            return { success: false, message: "Error fetching tasks!" };
        }
    };

    const updateDailyTask = async ({ uid, type, priority, title, link, reward }) => {
        try {
            setLoading(true);

            // Check if the priority is already taken by another task
            const tasksCollection = collection(firestore, 'dailyTask');
            const snapshot = await getDocs(query(tasksCollection, where("priority", "==", priority)));
            if (!snapshot.empty && snapshot.docs[0].id !== uid) {
                console.log("Priority taken");
                return { success: false, message: "Priority is already taken!" };
            }

            // Update the task if the priority is available
            await updateDoc(doc(firestore, 'dailyTask', uid), {
                image: type,
                priority,
                title,
                link,
                reward,
                createdAt: new Date()
            });

            return { success: true };
        } catch (error) {
            console.log("Error updating task", error);
            return { success: false };
        } finally {
            setLoading(false);
        }
    };

    const deleteDailyTask = async (uid) => {
        try {
            setLoading(true);
            await deleteDoc(doc(firestore, 'dailyTask', uid));
            return { success: true };
        } catch (error) {
            return { success: false };
        } finally {
            setLoading(false);
        }
    }

    const createAnnoucement = async (values) => {
        try {
            setLoading(true);

            let downloadURL = '';
            let downloadIconURL = '';

            if (values.image) {
                const storageRef = ref(storage, `announcements/${Date.now()}_${values.image.name}`);

                const snapshot = await uploadBytes(storageRef, values.image);

                downloadURL = await getDownloadURL(snapshot.ref);
            }

            if (values.icon) {
                const storageRef = ref(storage, `announcements/${Date.now()}_${values.icon.name}`);

                const snapshot = await uploadBytes(storageRef, values.icon);

                downloadIconURL = await getDownloadURL(snapshot.ref);
            }

            // Add the announcement to Firestore
            const annoucementCollection = collection(firestore, 'announcements');

            if (values.type === 'desc') {
                await addDoc(annoucementCollection, {
                    type: values.type,
                    title: values.title,
                    subtitle: values.subtitle,
                    description: values.description,
                    reward: values.reward,
                    status: false,
                    image: downloadURL || null,
                    imageName: values.imageName || null,
                    icon: downloadIconURL || null,
                    iconName: values.iconName || null
                });
            } else {
                if (values.linkType === 'input') {
                    await addDoc(annoucementCollection, {
                        title: values.title,
                        subtitle: values.subtitle,
                        type: values.type,
                        link: values.link,
                        linkType: values.linkType,
                        inputText: values.inputText,
                        reward: values.reward,
                        status: false,
                        image: downloadURL || null,
                        imageName: values.imageName,
                        icon: downloadIconURL || null,
                        iconName: values.iconName,
                    });
                } else {
                    await addDoc(annoucementCollection, {
                        title: values.title,
                        subtitle: values.subtitle,
                        type: values.type,
                        link: values.link,
                        linkType: values.linkType,
                        reward: values.reward,
                        status: false,
                        image: downloadURL || null,
                        imageName: values.imageName,
                        icon: downloadIconURL || null,
                        iconName: values.iconName,
                    });
                }
            }
            return { success: true };
        } catch (error) {
            console.error("Error creating announcement:", error);
            return { success: false, error: error.message };
        } finally {
            setLoading(false);
        }
    };

    const fetchAnnoucement = async () => {
        try {
            console.log("Fetching Announcements");
            const tasksRef = collection(firestore, 'announcements');
            const snapshot = await getDocs(tasksRef);
            if (snapshot.empty) {
                return { success: false, message: 'No annoucements found!' };
            }

            const tasksData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            if (tasksData.length > 0) {
                const updatedTasks = await Promise.all(
                    tasksData.map(async (data) => {
                        try {
                            // Check if the task id exists in announcementHistory
                            const announcementHistoryRef = doc(firestore, `announcementHistory/${data.id}`);
                            const announcementHistoryDoc = await getDoc(announcementHistoryRef);

                            let numberOfParticipants = 0;

                            // If the task is found in announcementHistory, fetch users
                            if (announcementHistoryDoc.exists()) {
                                const usersRef = collection(firestore, `announcementHistory/${data.id}/users`);
                                const usersSnapshot = await getDocs(usersRef);
                                numberOfParticipants = usersSnapshot.docs.length;
                            }

                            return { ...data, numberOfParticipants };
                        } catch (error) {
                            return { ...data, numberOfParticipants: 0 };
                        }
                    })
                );
                updatedTasks.sort((a, b) => a.priority - b.priority);
                setAnnoucement(updatedTasks);
            }
            return { success: true };
        } catch (error) {
            console.error("Error fetching annoucement:", error);
            return { success: false, message: "Error fetching annoucements!" };
        }
    };

    const [loader, setLoader] = useState(false);


    const [annoucementHistoryTitles, setAnnoucementHistoryTitles] = useState(null);
    const [annoucementHistoryUsers, setAnnoucementHistoryUsers] = useState(null);

    const fetchAnnouncementTitles = async () => {
        try {
            console.log("Fetching Announcement History Titles!");

            const announcementHistoryRef = collection(firestore, 'announcementHistory');
            const announcementHistorySnapshot = await getDocs(announcementHistoryRef);

            const announcementTitles = announcementHistorySnapshot.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title
            }));

            setAnnoucementHistoryTitles(announcementTitles);
        } catch (error) {
            console.error("Error fetching announcement titles:", error);
        }
    };

    const fetchAnnouncementUsers = async (announcementId) => {

        console.log("Fetching Announcement History Users!");
        try {
            setLoader(true);
            const announcementRef = doc(firestore, 'announcementHistory', announcementId);
            const announcementDoc = await getDoc(announcementRef);

            if (!announcementDoc.exists()) {
                console.error("Announcement not found");
                return;
            }

            const announcementData = announcementDoc.data();


            const usersRef = collection(firestore, `announcementHistory/${announcementId}/users`);
            const usersQuery = query(
                usersRef,
                orderBy("timestamp", "desc"),
                limit(50)
            );
            const usersSnapshot = await getDocs(usersQuery);

            const usersData = usersSnapshot.docs.map(userDoc => ({
                id: userDoc.id,
                ...userDoc.data(),
            }));


            const totalParticipants = usersSnapshot.size;


            let data;
            if (announcementData.type === 'desc') {
                data = {
                    type: 'desc',
                    id: announcementId,
                    title: announcementData.title,
                    reward: announcementData.reward,
                    description: announcementData.description,
                    users: usersData,
                    participants: totalParticipants
                };
            } else {
                if (annoucement.linkType === 'noInput') {
                    data = {
                        type: 'link',
                        linkType: 'noInput',
                        id: announcementId,
                        title: announcementData.title,
                        reward: announcementData.reward,
                        link: announcementData.link,
                        users: usersData,
                        participants: totalParticipants
                    };
                } else if (annoucement.linkType === 'input') {
                    data = {
                        type: 'link',
                        linkType: 'input',
                        id: announcementId,
                        title: announcementData.title,
                        reward: announcementData.reward,
                        link: announcementData.link,
                        inputText: announcementData.inputText,
                        users: usersData,
                        participants: totalParticipants
                    };
                }
            }

            setAnnoucementHistoryUsers(data);
        } catch (error) {
            console.error("Error fetching users and announcement details:", error);
        } finally {
            setLoader(false);
        }
    };

    const [dailyTaskHistoryTitles, setDailyTaskHistoryTitles] = useState(null);
    const [dailyTaskHistoryUsers, setDailyTaskHistoryUsers] = useState(null);

    const fetchDailyTaskTitles = async () => {
        try {
            console.log("Fetching Daily Task History Titles!");

            const dailyTasksHistoryRef = collection(firestore, 'dailyTasksHistory');
            const dailyTasksHistorySnapshot = await getDocs(dailyTasksHistoryRef);

            const dailyTaskTitles = dailyTasksHistorySnapshot.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title
            }));

            setDailyTaskHistoryTitles(dailyTaskTitles);
        } catch (error) {
            console.error("Error fetching daily task titles:", error);
        }
    };

    const fetchDailyTaskUsers = async (dailyTaskId) => {
        try {
            setLoader(true);
            console.log(`Fetching Users for Daily Task history ID: ${dailyTaskId}`);

            const dailyTaskRef = doc(firestore, 'dailyTasksHistory', dailyTaskId);
            const dailyTaskDoc = await getDoc(dailyTaskRef);

            if (!dailyTaskDoc.exists()) {
                console.error("Daily task not found");
                return;
            }

            const dailyTaskData = dailyTaskDoc.data();

            const usersRef = collection(firestore, `dailyTasksHistory/${dailyTaskId}/users`);
            const usersQuery = query(
                usersRef,
                orderBy("timestamp", "desc"),
                limit(50)
            );
            const usersSnapshot = await getDocs(usersQuery);

            const usersData = usersSnapshot.docs.map(userDoc => ({
                id: userDoc.id,
                ...userDoc.data(),
            }));

            const totalParticipants = usersSnapshot.size;

            const data = {
                id: dailyTaskId,
                title: dailyTaskData.title,
                link: dailyTaskData.link,
                reward: dailyTaskData.reward,
                type: dailyTaskData.type,
                users: usersData,
                participants: totalParticipants
            };

            setDailyTaskHistoryUsers(data);
        } catch (error) {
            console.error("Error fetching users for daily task:", error);
        } finally {
            setLoader(false);
        }
    }

    const [socialTaskHistoryTitles, setSocialTaskHistoryTitles] = useState(null);
    const [socialTaskHistoryUsers, setSocialTaskHistoryUsers] = useState(null);

    const fetchSocialTaskTitles = async () => {
        try {
            console.log("Fetching Social Task History Titles!");

            const socialTasksHistoryRef = collection(firestore, 'socialTasksHistory');
            const socialTasksHistorySnapshot = await getDocs(socialTasksHistoryRef);

            const socialTaskTitles = socialTasksHistorySnapshot.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title
            }));

            setSocialTaskHistoryTitles(socialTaskTitles);
        } catch (error) {
            console.error("Error fetching social task titles:", error);
        }
    };

    const fetchSocialTaskUsers = async (taskId) => {
        try {
            setLoader(true);
            console.log(`Fetching Users for social Task History ID: ${taskId}`);

            const socialTaskRef = doc(firestore, 'socialTasksHistory', taskId);
            const socialTaskDoc = await getDoc(socialTaskRef);

            if (!socialTaskDoc.exists()) {
                console.error("Social task not found");
                return;
            }

            const TaskData = socialTaskDoc.data();

            const usersRef = collection(firestore, `socialTasksHistory/${taskId}/users`);
            const usersQuery = query(
                usersRef,
                orderBy("timestamp", "desc"),
                limit(50)
            );
            const usersSnapshot = await getDocs(usersQuery);

            const usersData = usersSnapshot.docs.map(userDoc => ({
                id: userDoc.id,
                ...userDoc.data(),
            }));

            const totalParticipants = usersSnapshot.size;

            const data = {
                id: taskId,
                title: TaskData.title,
                link: TaskData.link,
                reward: TaskData.reward,
                type: TaskData.type,
                users: usersData,
                participants: totalParticipants
            };

            setSocialTaskHistoryUsers(data);
        } catch (error) {
            console.error("Error fetching users for social task:", error);
        } finally {
            setLoader(false);
        }
    };


    const updateAnnoucement = async (data) => {
        try {
            setLoading(true);

            console.log(" I am updating announcment!", data);

            // Fetch the existing announcement document
            const announcementDocRef = doc(firestore, 'announcements', data.uid);
            const announcementSnapshot = await getDoc(announcementDocRef);

            const prevData = announcementSnapshot.data()
            console.log("Prevvvv Data", prevData);


            if (!announcementSnapshot.exists()) {
                throw new Error('Announcement not found');
            }

            // Image
            let downloadURL, imageName;
            // Icon
            let downloadURLIcon, iconName;

            // Image handling logic
            if (data.selectedImage) {

                if (data.image) {

                    if (prevData.image) {
                        const imageRef = ref(storage, prevData.image);
                        await deleteObject(imageRef);
                    }

                    const storageRef = ref(storage, `announcements/${Date.now()}_${data.image.name}`);
                    const snapshot = await uploadBytes(storageRef, data.image);
                    downloadURL = await getDownloadURL(snapshot.ref);
                    imageName = data.image.name;

                } else {
                    downloadURL = prevData.image;
                    imageName = prevData.imageName;
                }
            } else {
                if (prevData.image) {
                    const imageRef = ref(storage, prevData.image);
                    await deleteObject(imageRef);
                }
            }

            // Icon handling logic
            if (data.selectedIcon) {

                if (data.icon) {

                    if (prevData.icon) {
                        const iconRef = ref(storage, prevData.icon);
                        await deleteObject(iconRef);
                    }

                    const storageRef = ref(storage, `announcements/${Date.now()}_${data.icon.name}`);
                    const snapshot = await uploadBytes(storageRef, data.icon);
                    downloadURLIcon = await getDownloadURL(snapshot.ref);
                    iconName = data.icon.name;

                } else {
                    downloadURLIcon = prevData.icon;
                    iconName = prevData.iconName;
                }
            } else {
                if (prevData.icon) {
                    const iconRef = ref(storage, prevData.icon);
                    await deleteObject(iconRef);
                }
            }

            if (data.type === 'desc') {
                await updateDoc(announcementDocRef, {
                    type: data.type,
                    title: data.title,
                    subtitle: data.subtitle,
                    description: data.description,
                    link: deleteField(),
                    linkType: deleteField(),
                    inputText: deleteField(),
                    reward: data.reward,
                    status: false,
                    image: downloadURL || null,
                    imageName: imageName || null,
                    icon: downloadURLIcon || null,
                    iconName: iconName || null,
                });
            } else {
                if (data.linkType === 'input') {
                    await updateDoc(announcementDocRef, {
                        type: data.type,
                        title: data.title,
                        subtitle: data.subtitle,
                        description: deleteField(),
                        link: data.link,
                        linkType: data.linkType,
                        inputText: data.inputText,
                        reward: data.reward,
                        status: false,
                        image: downloadURL || null,
                        imageName: imageName || null,
                        icon: downloadURLIcon || null,
                        iconName: iconName || null,
                    });
                } else {
                    await updateDoc(announcementDocRef, {
                        type: data.type,
                        title: data.title,
                        subtitle: data.subtitle,
                        description: deleteField(),
                        link: data.link,
                        linkType: data.linkType,
                        inputText: deleteField(),
                        reward: data.reward,
                        status: false,
                        image: downloadURL || null,
                        imageName: imageName || null,
                        icon: downloadURLIcon || null,
                        iconName: iconName || null,
                    });
                }
            }

            return { success: true };
        } catch (error) {
            console.error("Error updating announcement:", error);
            return { success: false, error: error.message };
        } finally {
            setLoading(false);
        }
    };

    const toggleAnnoucementStatus = async (uid, status) => {
        try {
            setLoading(true);

            let announcementDocRef = doc(firestore, 'announcements', uid);

            if (status === true) {
                await updateDoc(announcementDocRef, { status: false });

                await getDoc(announcementDocRef);
                return { success: true };
            } else if (status === false) {
                await updateDoc(announcementDocRef, { status: true });

                const response = await axios.get(`${apiUrl}/update-users-status`);
                if (response.data.success === 'failed') {
                    return { success: false, error: response.data.message };
                }

                return { success: true };
            }
        } catch (error) {
            console.error("Error updating announcement:", error);
            return { success: false, error: error.message };
        } finally {
            setLoading(false);
        }
    };

    const deleteAnnoucement = async (uid) => {
        try {
            setLoading(true);

            const announcementDoc = await getDoc(doc(firestore, 'announcements', uid));

            if (announcementDoc.exists()) {
                const announcementData = announcementDoc.data();
                const imagePath = announcementData.image;
                const iconpath = announcementData.icon;

                await deleteDoc(doc(firestore, 'announcements', uid));

                if (imagePath) {
                    const imageRef = ref(storage, imagePath);
                    await deleteObject(imageRef);
                }
                if (iconpath) {
                    const iconRef = ref(storage, iconpath);
                    await deleteObject(iconRef);
                }
            }
            return { success: true };
        } catch (error) {
            console.error("Error deleting announcement:", error);
            return { success: false, error: error.message };
        } finally {
            setLoading(false);
        }
    };

    const calculateDashboardMetrics = async () => {
        try {
            console.log("Calculating Dashboard Metrics!");
            // Fetch users data
            const usersCollectionRef = collection(firestore, 'users');
            const usersSnapshot = await getDocs(usersCollectionRef);

            const telegramUsersCollectionRef = collection(firestore, 'telegramUsers');
            const telegramUsersSnapshot = await getDocs(telegramUsersCollectionRef);

            const totalUsers = usersSnapshot.size;
            const totalTelegramUsers = telegramUsersSnapshot.size;

            const userTypes = {};
            usersSnapshot.forEach((doc) => {
                const userType = doc.data().userType;
                if (userTypes[userType]) {
                    userTypes[userType] += 1;
                } else {
                    userTypes[userType] = 1;
                }
            });

            // Fetch announcements data
            const announcementsCollectionRef = collection(firestore, 'announcements');
            const activeAnnouncementsQuery = query(announcementsCollectionRef, where("status", "==", true));
            const activeAnnouncementsSnapshot = await getDocs(activeAnnouncementsQuery);
            const activeAnnouncements = activeAnnouncementsSnapshot.size;

            // Fetch tasks data
            const tasksCollectionRef = collection(firestore, 'socialTask');
            const tasksSnapshot = await getDocs(tasksCollectionRef);
            const totalTasks = tasksSnapshot.size;

            const tasksByType = {};
            tasksSnapshot.forEach((doc) => {
                const taskType = doc.data().image;
                if (tasksByType[taskType]) {
                    tasksByType[taskType] += 1;
                } else {
                    tasksByType[taskType] = 1;
                }
            });

            const data = {
                totalUsers,
                totalTelegramUsers,
                userTypes,
                activeAnnouncements,
                totalTasks,
                tasksByType
            }
            setMetrics(data);
        } catch (error) {
            console.error("Error calculating dashboard metrics:", error);
            return { success: false, message: "Error calculating metrics" };
        }
    };

    return (
        <FirebaseContext.Provider value={{
            registerUser,
            loginUser,
            logoutUser,
            fetchUsers,
            fetchTelegramUsers,
            fetchNextPage,
            fetchPrevPage,
            updateUser,
            createTask,
            fetchTasks,
            updateTask,
            deleteTask,
            createAnnoucement,
            fetchAnnoucement,
            updateAnnoucement,
            deleteAnnoucement,
            toggleAnnoucementStatus,
            setTelegramUsers,
            telegramUsers,
            setLoading,
            loading,
            userId,
            username,
            isAuth,
            users,
            userType,
            tasks,
            annoucement,
            metrics,
            createDailyTask,
            fetchDailyTask,
            updateDailyTask,
            deleteDailyTask,
            setDailyTasks,
            dailyTasks,
            authPage,
            setAuthPage,
            toggleSidebar,
            isOpen,
            setModalOpen,
            isModalOpen,
            setSendData,
            sendData,
            socialTaskHistory,
            dailyTaskHistory,

            annoucementHistoryTitles,
            fetchAnnouncementTitles,
            annoucementHistoryUsers,
            fetchAnnouncementUsers,

            dailyTaskHistoryTitles,
            fetchDailyTaskTitles,
            dailyTaskHistoryUsers,
            fetchDailyTaskUsers,

            socialTaskHistoryTitles,
            fetchSocialTaskTitles,
            socialTaskHistoryUsers,
            fetchSocialTaskUsers,

            calculateDashboardMetrics,
            fetchTotalDocumentCount,
            currentPage,

            loader,
            setLoader
        }}>
            {props.children}
        </FirebaseContext.Provider>
    );
};

export default FirebaseContext;
