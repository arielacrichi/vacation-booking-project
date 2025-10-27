import { useState, useEffect } from "react";
import { useToken } from '../context/TokenContext';
import getVacations from "../functions/getVacations";
import followVacation from "../functions/followVacation";
import unfollowVacation from "../functions/unfollowVacation";
import LogoutButton from "./loggoutButton";

import vacationType from "../types/vacationType";
import folowingType from "../types/folowingType";

const UserHomePage = () => {

    //pagination

    const { token, userId } = useToken();

    const [vacations, setVacations] = useState<vacationType[]>([]);
    const [folowings, setFolowing] = useState<folowingType[]>([]);
    const [filter, setFilter] = useState<'all' | 'followed'>('all');

    useEffect(() => {
        getVacations(token)
            .then((data: any) => {
                setVacations(data.vacations);
                setFolowing(data.folowing);
            }).catch(err => {
                console.error(err);
            })
    }, [token])

    // Follow Vacation
    const handleFollow = async (vacationId: number) => {
        try {
            await followVacation(userId, vacationId, token);
            setFolowing((prev) => [...prev, { user_id: userId, vacation_id: vacationId }]);
        } catch (error) {
            console.error('Error following vacation:', error);
        }
    };

    // Unfollow Vacation
    const handleUnfollow = async (vacationId: number) => {
        try {
            await unfollowVacation(userId, vacationId, token);
            setFolowing((prev) => prev.filter((follow) => follow.vacation_id !== vacationId));
        } catch (error) {
            console.error('Error unfollowing vacation:', error);
        }
    };

    // Filter the vacations based on the 'filter' state
    const filteredVacations = vacations.filter(vacation => {
        if (filter === 'followed') {
            // Filter by userId and vacationId
            const isFollowed = folowings.some(following => following.vacation_id === vacation.id && following.user_id === userId);
            return isFollowed; // Only show the vacation if followed by the user
        }
        return true; // Show all vacations if the filter is 'all'
    });

    const formatDateTime = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        };

        return new Date(dateString).toLocaleString('he-IL', options);
    };

    // Get the follower count for each vacation
    const getFollowerCount = (vacationId: number) => {
        return folowings.filter((following) => following.vacation_id === vacationId).length;
    };

    return <div>

        <div>
            <button><LogoutButton /></button>
            <button onClick={() => setFilter('all')}>All Vacations</button>
            <button onClick={() => setFilter('followed')}>Followed Vacations</button>
        </div>

        {filteredVacations.map((vac) => {
            const isFollowed = folowings.some(
                (following) => following.vacation_id === vac.id && following.user_id === userId
            );
            return <div key={vac.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "20px" }}>
                <img src={"http://localhost:5000/uploads/" + vac.imageName} alt={vac.destination} style={{ width: "300px", height: "200px", objectFit: "cover" }} />
                <h3>{vac.destination}</h3>
                <p><b>{formatDateTime(vac.startDate)}</b> - <b>{formatDateTime(vac.endDate)}</b></p>
                <p><b>${vac.price}</b></p>
                <p>{vac.description}</p>
                {/* Display the follow/unfollow button and follower count */}
                <div>
                    {isFollowed ? (
                        <><button onClick={() => handleUnfollow(vac.id)}>Unfollow</button></>
                    ) : (
                        <>
                            <button onClick={() => handleFollow(vac.id)}>Follow</button>
                        </>
                    )}
                    <p>{getFollowerCount(vac.id)} Followers</p>
                </div>
            </div>;
        })}
    </div>
}

export default UserHomePage;