import React, { useState,useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom"
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import axios from 'axios'


function Hostlist(){
    const [hlist,sethlist] = useState([])
    const myEmail = localStorage.getItem('email') || '';
    useEffect(() => {
    (async () => {
      try {
            const response = await axios.get('http://localhost:5005/listings',{});
            console.log("myemail",myEmail)
            console.log(response.data.listings)
            const host = (response.data.listings || []).filter(
                 (item) => item.owner === myEmail)
            console.log("host",host)
            sethlist(host)
            }
        catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
    })();
  }, []);
  return (
    <div>
      <h2>My Hosted Listings</h2>
      {hlist.map(item => (
        <div key={item.id} style={{border:'1px solid #ddd', borderRadius:8, padding:12, marginBottom:12}}>
          <h3 style={{margin:'4px 0'}}>{item.title}</h3>
          <div><b>Owner:</b> {item.owner}</div>
          <div><b>Price:</b> ${item.price}</div>
          {item.thumbnail && (
            <img src={item.thumbnail} alt={item.title} style={{width:200, marginTop:8, borderRadius:6}} />
          )}
        </div>
      ))}
    </div>
  );
}

function Alllist(){
    const [alist,setalist] = useState([])
    const myEmail = localStorage.getItem('email') || '';
    useEffect(() => {
    (async () => {
      try {
            const response = await axios.get('http://localhost:5005/listings',{});
            const all = (response.data.listings || []).filter(
                 (item) => item.owner === myEmail)
            console.log(response.data.listings)
            setalist(all)
            }
        catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
    })();
  }, []);
  return (
    <div>
      <h2>All Listings</h2>
      {alist.map(item => (
        <div key={item.id} style={{border:'1px solid #ddd', borderRadius:8, padding:12, marginBottom:12}}>
          <h3 style={{margin:'4px 0'}}>{item.title}</h3>
          <div><b>Owner:</b> {item.owner}</div>
          <div><b>Price:</b> ${item.price}</div>
          {item.thumbnail && (
            <img src={item.thumbnail} alt={item.title} style={{width:200, marginTop:8, borderRadius:6}} />
          )}
        </div>
      ))}
    </div>
  );
}

export  {Hostlist,Alllist}