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
    return(
        <>
            hello!!!!!<br />
            <Button color="secondary" onClick={() => navigate('/Host_listings')}>host list</Button>|
            <Button color="secondary" onClick={() => navigate('/All_listings')}>all list</Button><br />
            
        </>
    )
}

export default Dashboard