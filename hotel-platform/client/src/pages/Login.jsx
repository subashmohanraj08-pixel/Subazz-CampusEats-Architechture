import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Elephant, { CottageGarden } from '../components/Elephant.jsx';
import { useAuth } from '../auth.jsx';
import { check } from '../api.js';
import { loginSchema, signupSchema } from '../../../shared/schemas.js';

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [typing, setTyping] = useState(false);
  const [show, setShow] = useState(false);
  const [msg, setMsg] = useState('');
  const auth = useAuth();
  const go = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const user = await (isNew ? auth.signup : auth.login)(check(isNew ? signupSchema : loginSchema, values));
      go(user.role === 'admin' ? '/admin' : '/');
    } catch (err) { setMsg(err.message); }
  };
  return (
    <main className="login">
      <CottageGarden />
      <Elephant hide={typing && !show} />
      <form className="glass" onSubmit={submit}>
        <h1>{isNew ? 'Join us' : 'Welcome Back'}</h1>
        <p>{isNew ? 'Create your guest account' : 'Log in to continue your journey'}</p>
        {isNew && <input name="name" placeholder="Full name" aria-label="Full name" autoComplete="name" />}
        <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" />
        <div className="pass">
          <input name="password" type={show ? 'text' : 'password'} placeholder="Password" aria-label="Password"
            autoComplete={isNew ? 'new-password' : 'current-password'} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? '🙈' : '👁'}</button>
        </div>
        <button className="btn rose">{isNew ? 'Sign Up' : 'Log In'} →</button>
        <p className="error" role="alert">{msg}</p>
        <p>{isNew ? 'Already have an account?' : "Don't have an account?"} <button type="button" className="link" onClick={() => { setNew(!isNew); setMsg(''); }}>{isNew ? 'Log In' : 'Sign Up'}</button></p>
      </form>
    </main>
  );
}
