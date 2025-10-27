const login = async (email: string, password: string) => {
    const url = 'http://localhost:5000/login'
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
    })
    const data = await response.json()
    if (!data?.token) throw new Error('Login failed. maybe wrong username or password')
    return data
}

export default login;