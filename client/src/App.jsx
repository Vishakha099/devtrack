import { useEffect, useState } from 'react';
import Applications from './Applications';

async function api(path, body) {
  const res = await fetch('/api/auth/' + path, body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [isNew, setIsNew] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('me').then(setUser).catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const form = Object.fromEntries(new FormData(e.target));
    try {
      setUser(await api(isNew ? 'register' : 'login', form));
    } catch (err) {
      setError(err.message);
    }
  }

  async function logout() {
    try {
      await api('logout', {});
      setUser(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const input = 'w-full border rounded p-2';
  const button = 'w-full bg-blue-600 text-white rounded p-2';

  return (
   <main className={`${user ? 'max-w-6xl' : 'max-w-sm'} mx-auto mt-10 p-4 space-y-4`}>
      <h1 className="text-2xl font-bold">DevTrack</h1>
      {error && <p className="text-red-600">{error}</p>}

      {user ? (
        <>
          <p>Welcome, {user.name}!</p>
          
<Applications />
          <button className={button} onClick={logout}>Log out</button>
        </>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-3">
            {isNew && <input className={input} name="name" placeholder="Name" required />}
            <input className={input} name="email" type="email" placeholder="Email" required />
            <input className={input} name="password" type="password" placeholder="Password" minLength={8} required />
            <button className={button}>{isNew ? 'Register' : 'Log in'}</button>
          </form>
          <button className="text-blue-600" onClick={() => { setIsNew(!isNew); setError(''); }}>
            {isNew ? 'Have an account? Log in' : 'New here? Register'}
          </button>
        </>
      )}
    </main>
  );
}