import React, { useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import axios from 'axios'
import style from './App.module.css'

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
        <div className={style.login}>
            <form onSubmit={submit} className={style.form_style}>
                <a className={style.word_style}>Welcome to Airbrb!</a>
                <TextField id="login-email" className={style.login_emailandpassword} label="Email" variant="outlined" value={email} onChange={(event) => setEmail(event.target.value)} />
                <TextField id="login-password" className={style.login_emailandpassword} label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} variant="outlined" />
                <Link to="/Register">Don't have account? Click here register!</Link>
                <Button variant='contained' type='submit'>Submit</Button>
            </form>
        </div>
    )
}

export default Login