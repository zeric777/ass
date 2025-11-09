import { useEffect, useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import styles from "./App.module.css"
import { Routes, Route, Link } from "react-router-dom"
import Login from "./Login.jsx"
import Register from './Register.jsx';
import Dashboard from './Dashboard.jsx';
import {Hostlist, Alllist} from './listings';

function App() {
  const [token, setToken] = useState(null);
  useEffect(() => {
    const lsToken = localStorage.getItem('token');
    setToken(lsToken);
  },[]);
  return (
    <div>
      <nav>
        
        {token ? (
          <>
            <Link to="/">HOME</Link>|
            <Link to="/Dashboard">Dashboard</Link>
          </>
        ) : (
          <>
            <Link to="/">HOME</Link>|
            <Link to="/Login">Login</Link>|
            <Link to="/Register">Register</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path='/' element={<b>Home</b>} />
        <Route path='/Login' element={<Login setToken={setToken}/>} />
        <Route path='/Register' element={<Register setToken={setToken}/>} />
        <Route path='/Dashboard' element={<Dashboard token={token} setToken={setToken} />} />
        <Route path="/All_listings" element={<Alllist />} />
        <Route path="/Host_listings" element={<Hostlist />} />  
      </Routes>
        
    </div>
  )
}

export default App
