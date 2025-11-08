import React, { useState } from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import axios from 'axios'

function Login() {
     const [email, setEmail] = React.useState('');
     const [password, setPassword] = React.useState('');
     const submit = async()=>{
        console.log("email:",email,"password",password)
        try {
            const response = await axios.post('http://localhost:5005/user/auth/register',{
                    email,
                    password,
                });
            localStorage.setItem('token',response.data.token);
            }catch (error){
            console.log(error);
        }
        
     }
    return(
        <div>
            Welcome to Airbrb!<br />
            <TextField id="login-email" label="Email" variant="outlined" value={email} onChange={(event) => setEmail(event.target.value)} /><br />
            <TextField id="login-password" label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} variant="outlined" /><br />
            <Button variant='contained' onClick={submit}>Submit</Button>
        </div>
    )
}

export default Login