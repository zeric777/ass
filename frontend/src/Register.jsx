import { useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import React from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import axios from 'axios' ;
import style_register from './App.module.css'

function Register(prop) {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [Confirmpassword, setConfirmpassword] = React.useState('');
    const [name, setName] = React.useState('');
    const navigate = useNavigate();
    const submit = async(e)=>{
        e.preventDefault();
        if (password != Confirmpassword){
            alert("Password not same!!!")
            return;
        }else if(password === ""){
            alert("Please enter Password")
            return;
        }
        console.log("email:",email,"password",password)
        try {
            const response = await axios.post('http://localhost:5005/user/auth/register',{
                    email,
                    password,
                    name
                });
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
        <div className={style_register.register}>
            <form onSubmit={submit} className={style_register.form_style}>
                <a className={style_register.word_style}>Register!</a>
                <TextField id="reigister-email" label="Email" variant="outlined" value={email} onChange={(event) => setEmail(event.target.value)}/>
                <TextField id="register-password" label="Password" type="password" variant="outlined" value={password} onChange={(event) => setPassword(event.target.value)}/>
                <TextField id="register-confirm_password" label="Confirm_Password" type="password" variant="outlined" value={Confirmpassword} onChange={(event) => setConfirmpassword(event.target.value)}/>
                <TextField id="reigister-name" label="Name" variant="outlined" value={name} onChange={(event) => setName(event.target.value)}/>
                <Link to="/Login">Already have account? Click here login!</Link>
                <Button type='submit' variant='contained' >Register</Button>
            </form>
        </div>
    )
}

export default Register