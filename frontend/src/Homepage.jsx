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
    const[find,setfind] = useState(false)
    useEffect(() => {
    (async () => {
      try {
            const response = await axios.get('http://localhost:5005/listings',{});
            const all = response.data.listings
            const id = all.map(function (x) { return x.id; });
            
            const details = await Promise.all(
                id.map(async (listingId) => {
                    const d = await axios.get(`http://localhost:5005/listings/${listingId}`);
                    const full = d.data?.listing || d.data || {};
                    full.id = listingId;
                    return full;
                })
            );
            const published = details.filter(x =>
                x.published === true ||
                (Array.isArray(x.availability) && x.availability.length != 0)
            );
            
            const filters = published.filter(function(x){
                var password = false;
                var passbed = false;
                var passdate = false;
                var passprice = false;
                const words = (locate || '').trim().toLowerCase().split(/\s+/).filter(w => w.length > 0);
                const title = (x.title || '').toLowerCase();
                const city  = ((x.address && x.address.city) ? String(x.address.city) : '').toLowerCase();
                    if (words.length === 0){
                        password = true;
                    }
                    for (var i = 0; i < words.length; i++) {
                        var w = words[i];
                        if (title.indexOf(w) !== -1 || city.indexOf(w) !== -1) {
                            password = true;
                        }
                    }
                    if (bedroom==''){
                        passbed = true;
                    }
                    if (Number(x.metadata.bedrooms)>=bedroom){
                        passbed = true;
                    }
                    
                    if (x.price >= priceRange[0] && x.price <= priceRange[1]) {
                        passprice = true;
                    }

                    if (start=='' && end==''){
                        passdate = true
                    }else{
                        passdate = false;
                        for (var j = 0; j < x.availability.length; j++) {
                            if (new Date(x.availability[j].start) <= new Date(start) &&
                                new Date(x.availability[j].end) >= new Date(end)) {
                                passdate = true;
                                break;
                            }
                        }
                        if (new Date(end) < new Date(start)) {
                            passdate = false;
                        }
                    }
                    if(password || passbed|| passdate||passprice){
                        setfind(true)
                    }

                    

                    return password && passbed && passprice && passdate;
                });
            if(search==0){
                setalist(all);
            }else{
                setalist(filters);
            }
            
            console.log("home detail:",published)
            }
        catch (error){
            console.log(error);
            alert(error.response?.data?.error || 'Something went wrong')
        }
    })();
  }, [search]);
  return (
    <div className={style_list.homepage_total}>
      <div className={style_list.filter_total}>
        <div className={style_list.filter}>
            <input placeholder="search city location/Title" onChange={(e) => setlocate(e.target.value)}/>
            <input placeholder="Number of bedrooms" type="number" onChange={(e) => setbedroom(e.target.value)}/>
            <h4>Start:</h4>
            <input type="date" onChange={(e) => setstart(e.target.value)} />
            <h4>End:</h4>
            <input type="date" onChange={(e) => setend(e.target.value)} />
            <IconButton className={style_list.searchbutton} type="button" aria-label="search" onClick={() => setsearch(k => k + 1)} >
                <SearchIcon />
            </IconButton>
        </div>
        <div className={style_list.sliderWrap} style={{ marginTop: 6 }}>
            <div className={style_list.sliderHeader} style={{ marginBottom: 4 }}>
                Price range: ${priceRange[0]} — ${priceRange[1]}
            </div>
            <Slider
                value={priceRange}
                onChange={(e, v) => setPriceRange(v)}   
                valueLabelDisplay="auto"
                min={0}
                max={10000}
                step={10}
                disableSwap
            />
        </div>
      </div>
      <div className={style_list.sectionDivider} role="separator" aria-hidden="true" />
      <h2>All The Results</h2>
      <div className={style_list.homepage}>
        {alist.length > 0 ? (
            alist.map(item => (
            <div key={item.id} className={style_list.each_item}>
                <h3 style={{margin:'4px 0'}}>{item.title}</h3>
                <div>{item.Title}</div>
                <div><b>Price:</b> ${item.price}(per night)</div>
                <div><b>Address:</b> {item.address.street}, {item.address.city}, {item.address.country}</div>
                {item.thumbnail && (
                <img src={item.thumbnail} alt={item.title} style={{width:200,height:150, marginTop:8, borderRadius:6}} />
                )}
                <div>Total reviews: {item.reviews.length}</div>
            </div>
            ))
        ) : (
            <h3>No listings are available!</h3>
        )}
        </div>

    </div>
  );
}

export default Homelist