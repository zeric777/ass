import { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import Button from '@mui/material/Button'
import axios from 'axios'
import {Hostlist, Alllist} from './listings'

function Dashboard(props) {
    const navigate = useNavigate();
    useEffect(() => {
        console.log(props)
        if (!props.token) {
            navigate('/');   
        }
    }, [props.token, navigate]);
    const logout = async()=>{
        const token = localStorage.getItem('token');
        try {
            const response = await axios.post('http://localhost:5005/user/auth/logout',{},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            localStorage.removeItem('token');
            localStorage.removeItem('email');
            props.setToken(null);
            navigate('/')
            }
        catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
        
     }
    return(
        <>
            hello!!!!!<br />
            <Button color="secondary" onClick={() => navigate('/Host_listings')}>host list</Button>|
            <Button color="secondary" onClick={() => navigate('/All_listings')}>all list</Button><br />
            <Button variant='contained' onClick={logout} >Logout</Button>
        </>
    )
}

export default Dashboard