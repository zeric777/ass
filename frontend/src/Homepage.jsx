import React, { useState,useEffect } from 'react';
import { Link, useNavigate,useParams } from "react-router-dom"
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button'
import Slider from '@mui/material/Slider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios'
import style_list from './App.module.css'


function Homelist(){
    const [alist,setalist] = useState([])
    const navigate = useNavigate();
    const [locate,setlocate] = useState('')
    const [bedroom,setbedroom] = useState('')
    const [start,setstart] = useState('')
    const [end,setend] = useState('')
    const [priceRange, setPriceRange] = useState([300, 500]);
    const [search,setsearch] = useState(0)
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
  }, [search]);
  return (
    <div>
      <div>
        <input placeholder="search city location/Title" onChange={(e) => setlocate(e.target.value)}/>
        <input placeholder="Number of bedrooms" type="number" onChange={(e) => setbedroom(e.target.value)}/>
        Start:<input type="date" onChange={(e) => setstart(e.target.value)} />End:<input type="date" onChange={(e) => setend(e.target.value)} />
        <div style={{ marginTop: 6 }}>
            <div style={{ marginBottom: 4 }}>
                Price range: ${priceRange[0]} — ${priceRange[1]}
            </div>
            <Slider
                value={priceRange}
                onChange={(e, v) => setPriceRange(v)}   
                valueLabelDisplay="auto"
                min={0}
                max={2000}
                step={10}
                disableSwap
            />
        </div>
        <IconButton type="button" sx={{ p: '10px' }} aria-label="search" onClick={() => setsearch(k => k + 1)} >
            <SearchIcon />
        </IconButton>
      </div>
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