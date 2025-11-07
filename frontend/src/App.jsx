import { useState } from 'react';
import reactLogo from './assets/react.svg';
import viteLogo from '/vite.svg';
import styles from "./App.module.css"
import { Routes, Route, Link } from "react-router-dom"
import Login from "./Login.jsx"
import Register from './Register.jsx';

function App() {
  
  return (
    <div>
      <nav>
        <Link to="/">HOME</Link>|
        <Link to="/LOGIN">Login</Link>|
        <Link to="/REGISTER">Register</Link>
      </nav>
      <Routes>
        <Route path='/' element={<b>Home</b>} />
        <Route path='/LOGIN' element={<Login />} />
        <Route path='/REGISTER' element={<Register />} />
      </Routes>
        
    </div>
  )
}

export default App
