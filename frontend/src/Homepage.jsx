import React, { useState,useEffect } from 'react';
import { Link, useNavigate,useParams } from "react-router-dom"
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import axios from 'axios'
import style_list from './App.module.css'


function Homelist(){
    const [alist,setalist] = useState([])
    const navigate = useNavigate();
    useEffect(() => {
    (async () => {
      try {
            const response = await axios.get('http://localhost:5005/listings',{});
            const all = response.data.listings

            
        
            setalist(all);
            console.log("get all detail:",all)
            }
        catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
    })();
  }, []);
  return (
    <div>
      <div className={style_list.show_list}>
        <h2>All Listings</h2>
        {alist.map(item => (
          <div key={item.id} style={{border:'1px solid #ddd', borderRadius:8, padding:12, marginBottom:12}}>
            <h3 style={{margin:'4px 0'}}>{item.title}</h3>
            <div>{item.Title}</div>
            <div><b>Price:</b> ${item.price}(per night)</div>
            <div><b>Address:</b> {item.address.street}, {item.address.city}, {item.address.country}</div>
            <div>Total reviews: {item.reviews.length}</div>
            {item.thumbnail && (
              <img src={item.thumbnail} alt={item.title} style={{width:200,height:150, marginTop:8, borderRadius:6}} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Homelist