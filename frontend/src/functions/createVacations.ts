
const createVacations = async (vacation: any, userToken: string) => {

    try {
        const url = 'http://localhost:5000/vacation';
        const options = {
            method: 'POST',
            headers: {
                'x-auth-token': userToken
            },
            body: (vacation)
        };

        const response = await fetch(url, options);

        if (!response.ok) {
            throw new Error(`Server responded with status ${response.status}`);
        }

        const data = await response.json();

        return data;
    } catch (error) {
        console.error("❌ Failed to create vacation:", error);
        return null;
    }
}

export default createVacations;