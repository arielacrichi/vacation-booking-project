import { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import { TextField, Button, Grid, Typography, Box, Container } from '@mui/material'
import login from "../functions/login";
import { useToken } from '../context/TokenContext';


const Login = () => {

    const { setToken } = useToken();

    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [errorMessage, setErrorMessage] = useState('');

    const navigate = useNavigate();

    const handleLogin = async (event: any) => {
        event.preventDefault();
        if (!email || !password) {
            setErrorMessage('Please fill in all fields');
            return;
        }
        try {
            const response = await login(email, password);

            if (response.error) {
                setErrorMessage(response.error);
                return;
            } else {
                setToken(response.token);
                navigate('/user/homepage');
            }
        } catch (error) {
            setErrorMessage('Login failed. Please try again later.');
        }
    }

    // return <div>
    //     <form>
    //         <h3>Login</h3>
    //         <label htmlFor="emailInput">email</label>
    //         <input type="email" id="emailInput" required value={email} onChange={(e) => setEmail(e.target.value)} />
    //         <label htmlFor="passwordInput">password</label>
    //         <input type="text" id="passwordInput" value={password} onChange={(e) => setPassword(e.target.value)} />
    //         <button onClick={handleLogin}>Login</button>
    //         {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    //         <small>dont have an account yet? <Link to="/register">register</Link></small>
    //     </form>
    // </div>
    return (
        <Container maxWidth="xs">
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 3 }}>
                <Typography variant="h4" gutterBottom>Login</Typography>
                <form onSubmit={handleLogin} style={{ width: '100%' }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                label="Email"
                                variant="outlined"
                                type="email"
                                fullWidth
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Password"
                                variant="outlined"
                                type="password"
                                fullWidth
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </Grid>
                        {errorMessage && (
                            <Grid item xs={12}>
                                <Typography color="error" variant="body2">{errorMessage}</Typography>
                            </Grid>
                        )}
                    </Grid>
                    {/* Button Below All Fields */}
                    <Box sx={{ marginTop: 2 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            fullWidth
                        >
                            Login
                        </Button>
                    </Box>
                </form>
                <Box sx={{ marginTop: 2 }}>
                    <Typography variant="body2">
                        Don't have an account yet? <Link to="/register">Register</Link>
                    </Typography>
                </Box>
            </Box>
        </Container>
    );
};

export default Login;