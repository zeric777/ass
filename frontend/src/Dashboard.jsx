import { useEffect, useState } from 'react';
import { Link, useNavigate } from "react-router-dom"


function Dashboard(props) {
    const navigate = useNavigate();
    useEffect(() => {
        console.log(props)
        if (!props.token) {
            navigate('/');   
        }
    }, [props.token, navigate]);

    return(
        <>hello!!!!!</>
    )
}

export default Dashboard