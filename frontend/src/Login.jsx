import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import axios from 'axios'

function Login(prop) {
     const [email, setEmail] = React.useState('');
     const [password, setPassword] = React.useState('');
     const navigate = useNavigate();
     const submit = async(e)=>{
        e.preventDefault();
        console.log("email:",email,"password",password)
        try {
            const response = await axios.post('http://localhost:5005/user/auth/login',{
                    email,
                    password,
                });
            console.log(response)
            localStorage.setItem('token',response.data.token);
            localStorage.setItem('email', email);
            prop.setToken(response.data.token);
            navigate('/Dashboard')
            }catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
        
     }
    return(
        <div>
            <form onSubmit={submit}>
                Welcome to Airbrb!<br />
                <TextField id="login-email" label="Email" variant="outlined" value={email} onChange={(event) => setEmail(event.target.value)} /><br />
                <TextField id="login-password" label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} variant="outlined" /><br />
                <Button variant='contained' type='submit'>Submit</Button>
            </form>
        </div>
    )
}

export default Login