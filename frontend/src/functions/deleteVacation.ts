const deleteVacation = async (vacationId: number, userToken: string) => {
    try {
        const url = `http://localhost:5000/vacation/${vacationId}`;

        const options = {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': userToken
            }
        };

        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`Failed with status ${response.status}`);
        }

        return true;
    }
    catch (e) {
        console.error("❌ Error deleting vacation:", e);
        alert('Error deleting vacation');
        return false;
    }
}

export default deleteVacation;