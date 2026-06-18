import React, { useEffect, useState } from 'react';
import { useFirebase } from '../../Context/Firebase';
import axios from 'axios';
import { toast } from 'react-toastify';
import { saveAs } from 'file-saver';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import { Circles } from 'react-loader-spinner';

const History = () => {

    const apiUrl = process.env.REACT_APP_API_URL;

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 50;

    const [data1, setData1] = useState();

    const [filter, setFilter] = useState('annoucement');

    const [activeId, setActiveId] = useState(null);

    const [active, setActive] = useState(null);

    const {
        setLoader,
        loader,

        annoucementHistoryTitles,
        fetchAnnouncementTitles,
        fetchAnnouncementUsers,
        annoucementHistoryUsers,

        dailyTaskHistoryTitles,
        fetchDailyTaskTitles,
        dailyTaskHistoryUsers,
        fetchDailyTaskUsers,

        socialTaskHistoryTitles,
        fetchSocialTaskTitles,
        socialTaskHistoryUsers,
        fetchSocialTaskUsers,
    } = useFirebase();

    useEffect(() => {
        if (filter === 'annoucement') {
            if (!annoucementHistoryTitles) {
                fetchAnnouncementTitles();
            }
        } else if (filter === 'social') {
            if (!socialTaskHistoryTitles) {
                fetchSocialTaskTitles();
            }
        } else if (filter === 'daily') {
            if (!dailyTaskHistoryTitles) {
                fetchDailyTaskTitles();
            }
        }
    }, [filter]);

    // Update data when the history data changes
    useEffect(() => {
        if (filter === 'annoucement') {
            setData1(annoucementHistoryTitles);
        } else if (filter === 'social') {
            setData1(socialTaskHistoryTitles);
        } else if (filter === 'daily') {
            setData1(dailyTaskHistoryTitles);
        } else {
            setActive(null);
            setActiveId(null);
        }
    }, [filter, annoucementHistoryTitles, socialTaskHistoryTitles, dailyTaskHistoryTitles]);

    useEffect(() => {
        if (filter === 'annoucement') {
            setActive(annoucementHistoryUsers);
        } else if (filter === 'social') {
            setActive(socialTaskHistoryUsers);
        } else if (filter === 'daily') {
            setActive(dailyTaskHistoryUsers);
        }
    }, [annoucementHistoryUsers, dailyTaskHistoryUsers, socialTaskHistoryUsers])

    const handleClick = async (data) => {
        console.log("CLICK DATA ====> ", data);
        if (filter === 'annoucement') {
            await fetchAnnouncementUsers(data.id);
            setActiveId(data.id);
        } else if (filter === 'social') {
            await fetchSocialTaskUsers(data.id);
            setActiveId(data.id);
        } else if (filter === 'daily') {
            await fetchDailyTaskUsers(data.id);
            setActiveId(data.id);
        } else {
            setActiveId(null);
            setActive(null);
        }
    }

    const handleDownloadData = async () => {
        try {
            let data;
            if (filter === 'annoucement') {
                if (active.linkType === 'input') {
                    data = {
                        type: 'input',
                        title: active.title,
                        link: active.link,
                        linkType: active.linkType,
                        inputText: active.inputText,
                        reward: active.reward,
                        users: active.users,
                    };
                } else if (active.linkType === 'noInput') {
                    data = {
                        type: 'noInput',
                        title: active.title,
                        link: active.link,
                        linkType: active.linkType,
                        reward: active.reward,
                        users: active.users,
                    };
                } else if (active.type === 'desc') {
                    data = {
                        type: 'desc',
                        title: active.title,
                        description: active.description,
                        reward: active.reward,
                        users: active.users,
                    };
                }
            } else {
                data = {
                    type: 'other',
                    title: active.title,
                    link: active.link,
                    reward: active.reward,
                    users: active.users,
                };
            }

            const res = await axios.post(`${apiUrl}/download-history`, {
                data: data,
            }, {
                responseType: 'arraybuffer',
            });

            if (res.data.status === 'failed') {
                setTimeout(() => {
                    toast.error(res.data.message);
                }, 500);
            } else {
                const contentDisposition = res.headers['content-disposition'];
                let filename = 'data.xlsx';

                if (contentDisposition) {
                    const match = contentDisposition.match(/filename="?(.+)"?/);
                    if (match) {
                        filename = match[1];
                    }
                }

                const blob = new Blob([res.data], { type: res.headers['content-type'] });
                saveAs(blob, filename);
                toast.success("Data Downloaded Successfully!");
            }
        } catch (error) {
            console.log("Error downloading data!", error);
            toast.error("Internal Server Error!");
        }
    };

    // Pagination Logic
    let totalPages, startIndex, endIndex, currentUser;
    if (active?.users) {
        totalPages = Math.ceil(active.users?.length / itemsPerPage);
        startIndex = (currentPage - 1) * itemsPerPage;
        endIndex = startIndex + itemsPerPage;
        currentUser = active.users?.slice(startIndex, endIndex);
    }

    const handlePageChange = (event, page) => {
        setCurrentPage(page);
    };


    return (
        <>
            <div>
                <div className='flex flex-row justify-between'>
                    <h1 className='font-bold text-left mx-10 w-full max-w-2xl'>
                        History
                    </h1>
                </div>
                <hr className='my-5 border-1 border-[white] mx-2' />
            </div>
            <div className='flex justify-start gap-3'>
                <button
                    className={`p-2 border-2 rounded-xl hover:text-sm ${filter === 'annoucement' && `bg-bluebtn text-gray-900 border-none`}`}
                    onClick={() => {
                        setFilter('annoucement');
                        setActive(null);
                    }}
                >
                    Annoucements
                </button>
                <button
                    className={`p-2 border-2 rounded-xl hover:text-sm ${filter === 'social' && `bg-bluebtn text-gray-900 border-none`}`}
                    onClick={() => {
                        setFilter('social');
                        setActive(null);
                    }}
                >
                    Social Tasks
                </button>
                <button
                    className={`p-2 border-2 rounded-xl hover:text-sm ${filter === 'daily' && `bg-bluebtn text-gray-900 border-none`}`}
                    onClick={() => {
                        setFilter('daily');
                        setActive(null);
                    }}
                >
                    Daily Tasks
                </button>
            </div>
            {/* Box */}
            <div className='md:w-[170vh] md:overflow-x-hidden border-2 flex my-5 overflow-x-hidden'>
                {/* Sidebar list */}
                <div className='list md:w-[42.5vh] p-5 border-r-2'>
                    <h1 className='text-center'>
                        List of{' '}
                        <span>
                            {filter === 'annoucement'
                                ? 'Announcements'
                                : filter === 'social'
                                    ? 'Social Tasks'
                                    : 'Daily Tasks'}
                        </span>
                    </h1>
                    <hr className='m-2' />
                    {data1?.map((data, index) => {
                        return (
                            <div
                                key={data.id}
                                onClick={() => { handleClick(data) }}
                                className={`hover:italic hover:text-md hover:text-bluebtn hover:cursor-pointer flex border-2 my-2 rounded-lg ${data.id === activeId ? 'text-bluebtn' : ''}`}
                            >
                                <h1 className='text-center w-1/5'>{index + 1}</h1>
                                <p className='text-center w-4/5'>{data.title}</p>
                            </div>
                        )
                    })}
                </div>


                {loader ? (
                    <>
                        <div className='flex justify-center items-center details w-full md:w-3/4 p-5 h-[60vh]'>
                            <Circles
                                height="100"
                                width="100"
                                color="#2fedbf"
                                ariaLabel="loading"
                            />
                        </div>
                    </>
                ) : (
                    <>
                        {/* Details section */}
                        <div className='details w-full md:w-3/4 p-5'>
                            {active && (
                                <div className='flex flex-col gap-2'>
                                    <h1 className='text-center font-bold text-xl'>
                                        {active.title}
                                    </h1>
                                    <hr className='m-2' />
                                    <div className='w-full flex justify-between'>
                                        <div className='w-1/2'>
                                            <p>
                                                <span className='font-bold underline mr-2'>
                                                    Type:
                                                </span>
                                                {active.type}
                                            </p>

                                            {active.type === 'link' && (
                                                <>
                                                    <p>
                                                        <span className='font-bold underline mr-2'>
                                                            Link Type:
                                                        </span>
                                                        {active.linkType}
                                                    </p>
                                                </>
                                            )}

                                            <p>
                                                <span className='font-bold underline mr-2'>
                                                    {filter !== 'annoucement' ? (
                                                        <>
                                                            Link:
                                                        </>
                                                    ) : (
                                                        <>
                                                            {active.type === 'desc' ? (
                                                                <>
                                                                    Description:
                                                                </>
                                                            ) : (
                                                                <>
                                                                    link:
                                                                </>
                                                            )}

                                                        </>
                                                    )}
                                                </span>
                                                {filter !== 'annoucement' ? (
                                                    <>
                                                        {active.link}
                                                    </>
                                                ) : (
                                                    <>
                                                        {active.type === 'desc' ? (
                                                            <>
                                                                {active.description}
                                                            </>
                                                        ) : (
                                                            <>
                                                                {active.linkType === 'input' ? (
                                                                    <>
                                                                        {active.link}
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        {active.link}
                                                                    </>
                                                                )}
                                                            </>
                                                        )}
                                                    </>
                                                )}
                                            </p>

                                            {active.linkType === 'input' && (
                                                <>
                                                    <p>
                                                        <span className='font-bold underline mr-2'>
                                                            Input Text:
                                                        </span>
                                                        {active.inputText}
                                                    </p>
                                                </>
                                            )}

                                            <p>
                                                <span className='font-bold underline mr-2'>
                                                    Reward:
                                                </span>
                                                {active.reward}
                                            </p>
                                        </div>
                                        <div className='w-1/2 flex justify-end h-10'>
                                            <button
                                                className='mx-2 py-1 px-4 rounded-md bg-blue-800 text-white hover:bg-transparent hover:border-2 hover:border-blue-800 hover:text-blue-800'
                                                onClick={handleDownloadData}
                                            >
                                                Download
                                            </button>
                                        </div>
                                    </div>

                                    {currentUser?.length > 0 ? (
                                        <>
                                            <h1 className='text-xl font-semibold text-center'>List of Participants <span>({active.users.length})</span></h1>
                                            <table className="min-w-full table-auto border-collapse m-2">
                                                <thead>
                                                    <tr className="text-white border-b">
                                                        <th className="px-6 py-3 text-left text-sm font-medium">Sr.NO</th>
                                                        <th className="px-6 py-3 text-left text-sm font-medium">ID</th>
                                                        <th className="px-6 py-3 text-left text-sm font-medium">Username</th>
                                                        <th className="px-6 py-3 text-left text-sm font-medium">First Name</th>
                                                        <th className="px-6 py-3 text-left text-sm font-medium">Last Name</th>
                                                        {filter === 'annoucement' && active.linkType !== 'noInput' && (
                                                            <th className="px-6 py-3 text-left text-sm font-medium">
                                                                {active.type === 'desc' ? (
                                                                    <>
                                                                        Tweet Link
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        User Input
                                                                    </>
                                                                )}
                                                            </th>
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {currentUser?.map((user, index) => (
                                                        <tr key={user.id} className="border-b last:border-none">
                                                            <td className="px-6 py-4 text-sm">{index + 1}</td>
                                                            <td className="px-6 py-4 text-sm">{user.id}</td>
                                                            <td className="px-6 py-4 text-sm">{user.username || "not available"}</td>
                                                            <td className="px-6 py-4 text-sm">{user.first_name || "not available"}</td>
                                                            <td className="px-6 py-4 text-sm">{user.last_name || "not available"}</td>
                                                            {filter === 'annoucement' && active.linkType !== 'noInput' && (
                                                                <td className="px-6 py-4 text-sm">{user.userInput || "not available"}</td>
                                                            )}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <div className='flex mt-5'>
                                                <div className='my-5 w-1/2'>
                                                    {/* Buttons */}
                                                    <Stack spacing={2} className='text-white'>
                                                        <Pagination
                                                            count={totalPages}
                                                            page={currentPage}
                                                            shape="rounded"
                                                            onChange={handlePageChange}
                                                            sx={{
                                                                '& .MuiPaginationItem-root': {
                                                                    color: 'white',
                                                                },
                                                                '& .MuiPaginationItem-root.Mui-selected': {
                                                                    backgroundColor: '#1E40AF',
                                                                    color: 'white',
                                                                },
                                                                '& .MuiPaginationItem-root:hover': {
                                                                    backgroundColor: '#fff !important',
                                                                    color: '#000 !important',
                                                                },
                                                            }}
                                                        />
                                                    </Stack>
                                                </div>
                                                <div className='my-5 w-1/2 text-white text-end'>
                                                    {/* Page of Pages  */}
                                                    Page {currentPage} of {totalPages}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div className='mt-40 italic text-xl flex justify-center items-center'>
                                            <h1>No users found...</h1>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </>
    )
}

export default History;
