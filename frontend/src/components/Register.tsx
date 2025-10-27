import { useState } from "react";
import { Link, useNavigate } from 'react-router-dom';
import register from "../functions/register";
import { useToken } from '../context/TokenContext';
import { TextField, Button, Grid, Typography, Container, Box } from '@mui/material';

const Register = () => {

    const { setToken } = useToken();

    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [errorMessage, setErrorMessage] = useState('');

    const navigate = useNavigate();

    const handleRegister = async (event: any) => {
        event.preventDefault();
        if (!name || !email || !password) {
            setErrorMessage('Please fill in all fields');
            return;
        }
        try {
            const response = await register(name, email, password);

            if (response.error) {
                setErrorMessage(response.error);
                return;
            } else {
                setToken(response.token);
                navigate('/user/homepage');
            }
        } catch (error) {
            setErrorMessage('registration failed. Please try again later.');
        }
    }

    return (
        <Container maxWidth="xs">
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 3 }}>
                <Typography variant="h4" gutterBottom>Register</Typography>
                <form onSubmit={handleRegister} style={{ width: '100%' }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <TextField
                                label="Name"
                                variant="outlined"
                                fullWidth
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </Grid>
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
                        <Grid item xs={12}>
                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                fullWidth
                            >
                                Register
                            </Button>
                        </Grid>
                    </Grid>
                </form>
                <Box sx={{ marginTop: 2 }}>
                    <Typography variant="body2">
                        Already a member? <Link to="/login">Login</Link>
                    </Typography>
                </Box>
            </Box>
        </Container>
    )
}

export default Register