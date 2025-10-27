const register = async (name: string, email: string, password: string) => {
    const url = 'http://localhost:5000/register'
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
    })
    const data = await response.json()

    if (response.status !== 200) {
        return { error: data.error || 'Registration failed.' };
    }
    
    return data
}

export default register;