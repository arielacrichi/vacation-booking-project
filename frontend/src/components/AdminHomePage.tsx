import { useState, useEffect } from "react";
import { useToken } from '../context/TokenContext';
import getVacations from "../functions/getVacations";
import deleteVacation from "../functions/deleteVacation";
import CreateVacationForm from "./CreateVacationForm";
import EditVacationForm from "./EditVacationForm";
import FollowersChart from "./FollowersChart";
import LogoutButton from "./loggoutButton";
import { useNavigate } from 'react-router-dom';

import vacationType from "../types/vacationType";
import folowingType from "../types/folowingType";

const AdminHomePage = () => {

    const { token } = useToken();
    const [vacations, setVacations] = useState<vacationType[]>([]);
    const [folowings, setFolowing] = useState<folowingType[]>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [mode, setMode] = useState<'create' | 'edit' | null>(null);
    const [vacationToEdit, setVacationToEdit] = useState<vacationType | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        getVacations(token)
            .then((data: any) => {
                setVacations(data.vacations);
                setFolowing(data.folowing);
            })
            .catch(err => {
                console.error("Error fetching vacations:", err);
            });
    }, [token]);

    const handleDelete = async (vacationId: number) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this vacation?");
        if (!confirmDelete) return;

        const success = await deleteVacation(vacationId, token);
        if (success) {
            setVacations((prev) => prev.filter((vac) => vac.id !== vacationId)); // ✅ 3. Update UI
        }
    };

    const openCreateDrawer = () => {
        setMode('create');
        setVacationToEdit(null);
        setDrawerOpen(true);
    };

    const openEditDrawer = (vac: vacationType) => {
        setMode('edit');
        setVacationToEdit(vac);
        setDrawerOpen(true);
    };

    const formatDateTime = (dateString: string) => {
        const options: Intl.DateTimeFormatOptions = {
            day: '2-digit',
            month: '2-digit',
            year: '2-digit',
        };

        return new Date(dateString).toLocaleString('he-IL', options);
    };

    const goToChart = () => {
        if (vacations.length === 0 || folowings.length === 0) {
            alert("Data is still loading. Please wait.");
            return;
        }

        navigate('/followers-chart', {
            state: { vacations, folowings },
        });
    };


    return (
        <div className="page">
            <button><LogoutButton /></button>
            <h1>Admin Dashboard</h1>

            <button onClick={openCreateDrawer} style={{ marginBottom: "20px" }}>➕ Add Vacation</button>
            <button onClick={goToChart}>Go to Followers Chart</button>

            <div className="vacationsBox">
                {vacations.map((vac) => (
                    <div key={vac.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "20px" }}>
                        <img src={"http://localhost:5000/uploads/" + vac.imageName} alt={vac.destination} style={{ width: "300px", height: "200px", objectFit: "cover" }} />
                        <h3>{vac.destination}</h3>
                        <p><b>{formatDateTime(vac.startDate)}</b> - <b>{formatDateTime(vac.endDate)}</b></p>
                        <p><b>${vac.price}</b></p>
                        <p>{vac.description}</p>

                        {/* Admin Controls */}
                        <button onClick={() => openEditDrawer(vac)} style={{ marginRight: "10px" }}>✏️ Update</button>
                        <button onClick={() => { handleDelete(vac.id) }}>🗑️ Delete</button>
                    </div>
                ))}
            </div>
            <div className="slideBar"
                style={{
                    position: 'fixed',
                    top: 0,
                    right: drawerOpen ? 0 : '-100%',
                    width: '400px',
                    height: '100%',
                    background: '#fff',
                    boxShadow: '-2px 0 8px rgba(0,0,0,0.2)',
                    transition: 'right 0.3s ease',
                    padding: '20px',
                    zIndex: 1000,
                }}
            >
                <button onClick={() => setDrawerOpen(false)}>❌ Close</button>

                {mode === 'create' && <CreateVacationForm />}
                {mode === 'edit' && vacationToEdit && (
                    <EditVacationForm
                        vacationId={vacationToEdit.id}
                        initialData={vacationToEdit}
                    />
                )}
            </div>

        </div>
    );
};

export default AdminHomePage;