import { useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import React from 'react';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import axios from 'axios' ;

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
        <div>
            <form onSubmit={submit}>
                Register!<br />
                <TextField id="reigister-email" label="Email" variant="outlined" value={email} onChange={(event) => setEmail(event.target.value)}/><br></br>
                <TextField id="register-password" label="Password" type="password" variant="outlined" value={password} onChange={(event) => setPassword(event.target.value)}/><br></br>
                <TextField id="register-confirm_password" label="Confirm_Password" type="password" variant="outlined" value={Confirmpassword} onChange={(event) => setConfirmpassword(event.target.value)}/><br></br>
                <TextField id="reigister-name" label="name" variant="outlined" value={name} onChange={(event) => setName(event.target.value)}/><br></br>
                <Button type='submit' variant='contained' >Register</Button>
            </form>
        </div>
    )
}

export default Register