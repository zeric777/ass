import { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import Button from '@mui/material/Button'
import axios from 'axios'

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
            props.setToken(null);
            navigate('/')
            }
        catch (error){
            console.log(error);
            error.response?.data?.error || 'Something went wrong'
        }
        
     }
    return(
        <>
            hello!!!!!
            <Button variant='contained' onClick={logout} >Logout</Button>
        </>
    )
}

export default Dashboard