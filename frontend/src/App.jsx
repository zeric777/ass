import { useEffect, useState } from 'react';
import { Routes, Route, Link, useNavigate } from "react-router-dom"
import Button from '@mui/material/Button'
import axios from 'axios'
import style_tit from './App.module.css'
import Login from "./Login.jsx"
import Register from './Register.jsx';
import Dashboard from './Dashboard.jsx';
import { Hostlist, Alllist, Hcreate, Hedit, Hpub, Hbook, Reviewcomment} from './listings.jsx';
import { Homelist, Hdetail } from './Homepage.jsx'
import { NotificationsProvider } from './NotificationsProvider.jsx';
import { NotificationBell } from './NotificationBell.jsx';
import { NotificationPanel } from './NotificationPanel.jsx';





function App() {
  const [token, setToken] = useState(null);
  useEffect(() => {
    setToken(localStorage.getItem('token'));
  }, []);
  const navigate = useNavigate();
  const logout = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post('http://localhost:5005/user/auth/logout', {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log(response)
      localStorage.removeItem('token');
      localStorage.removeItem('email');
      setToken(null);
      navigate('/')
    }
    catch (error) {
      console.log(error);
      alert(error.response?.data?.error || 'Something went wrong')
    }
  }
  return (
    <NotificationsProvider token={token} email={localStorage.getItem('email') || ''}>
    <div>
      <nav className={style_tit.title}>
        <div className={style_tit.inner_buttonandlink}>
          <div className={style_tit.link}>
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
          </div>
          {token && <NotificationBell />}
          {token && (
            <Button variant="contained" onClick={logout} className={style_tit.logoutBtn}>Logout</Button>
          )}
        </div>
      </nav>
      <Routes>
        <Route path='/' element={<Homelist />} />
        <Route path='/:id' element={<Hdetail />} />
        <Route path='/Login' element={<Login setToken={setToken} />} />
        <Route path='/Register' element={<Register setToken={setToken} />} />
        <Route path='/Dashboard' element={<Dashboard token={token} setToken={setToken} />} />
        <Route path="/All_listings" element={<Alllist />} />
        <Route path="/Host_listings" element={<Hostlist />} />
        <Route path="/Host_listings/Create" element={<Hcreate />} />
        <Route path="/Host_listings/:id/edit" element={<Hedit />} />
        <Route path="/Host_listings/:id/publish" element={<Hpub />} />
        <Route path="/Host_listings/:id/bookstatus" element={<Hbook />} />
        <Route path="/reviews/:id" element={<Reviewcomment />} />

      </Routes>
      <NotificationPanel />
    </div>
    </NotificationsProvider>
  );
}

export default App
