import { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom"
import Button from '@mui/material/Button'
import axios from 'axios'
import { Hostlist, Alllist } from './listings'
import guide from './App.module.css'

function Dashboard(props) {
    const navigate = useNavigate();
    useEffect(() => {
        console.log(props)
        if (!props.token) {
            navigate('/');
        }
    }, [props.token, navigate]);
    return (
        <div className={guide.guide}>
            <button className={guide.button_left} onClick={() => navigate('/Host_listings')}>host list</button>
            <button className={guide.button_right} onClick={() => navigate('/All_listings')}>all list</button>
        </div>
    )
}

export default Dashboard