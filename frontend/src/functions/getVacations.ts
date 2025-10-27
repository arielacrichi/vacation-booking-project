const getVacations = async (userToken: string) => {
    try {
        const url = 'http://localhost:5000/vacationsData'
        const options = {
            headers: {
                'x-auth-token': userToken
            }
        }
        const response = await fetch(url, options)
        if (response.ok) {
            const vacations = await response.json()
            return vacations
        } else {
            throw new Error('Problem fetching vacations')
        }
    } catch (error) {
        console.error(error)
        throw new Error('Problem fetching')
    }
}

export default getVacations