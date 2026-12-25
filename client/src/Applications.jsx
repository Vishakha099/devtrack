import { useEffect, useState } from 'react';

async function request(url = '', method = 'GET', body) {
  const res = await fetch('/api/applications' + url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

const statuses = ['saved', 'applied', 'interview', 'offer', 'rejected'];

export default function Applications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  const load = () => request().then(setItems).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(...args) {
    setError('');
    try {
      await request(...args);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    if (await run('', 'POST', Object.fromEntries(new FormData(form)))) form.reset();
  }

  return (
    <section className="space-y-3">
      <form onSubmit={add} className="space-y-2">
        <input className="w-full border rounded p-2" name="company" placeholder="Company" required />
        <input className="w-full border rounded p-2" name="role" placeholder="Role" required />
        <button className="w-full bg-green-600 text-white rounded p-2">Add application</button>
      </form>
      {error && <p className="text-red-600">{error}</p>}
      {items.map(item => (
        <div key={item._id} className="border rounded p-3 space-y-2">
          <p><b>{item.company}</b>: {item.role}</p>
          <select className="border rounded p-1" value={item.status}
            onChange={e => run('/' + item._id, 'PATCH', { status: e.target.value })}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="ml-3 text-red-600" onClick={() => run('/' + item._id, 'DELETE')}>Delete</button>
        </div>
      ))}
    </section>
  );
}