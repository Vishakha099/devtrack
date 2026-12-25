import { useEffect, useState } from 'react';
import Dashboard from './Dashboard';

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
      <Dashboard items={items} />
      <form onSubmit={add} className="space-y-2">
        <input className="w-full border rounded p-2" name="company" placeholder="Company" required />
        <input className="w-full border rounded p-2" name="role" placeholder="Role" required />
        <button className="w-full bg-green-600 text-white rounded p-2">Add application</button>
      </form>
      {error && <p className="text-red-600">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
  {statuses.map(status => (
    <div key={status} className="border rounded p-2 min-h-40 space-y-2"
      onDragOver={e => e.preventDefault()}
      onDrop={e => {
        e.preventDefault();
        const id = e.dataTransfer.getData('id');
        if (items.some(i => i._id === id)) run('/' + id, 'PATCH', { status });
      }}>
      <h2 className="font-bold capitalize">{status}</h2>
      {items.filter(item => item.status === status).map(item => (
        <div key={item._id} draggable
          onDragStart={e => e.dataTransfer.setData('id', item._id)}
          className="border rounded p-2 space-y-2 cursor-move">
          <p className="break-words"><b>{item.company}</b><br />{item.role}</p>
          <select className="border rounded p-1 w-full" value={item.status}
            onChange={e => run('/' + item._id, 'PATCH', { status: e.target.value })}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <button className="text-red-600" onClick={() => run('/' + item._id, 'DELETE')}>Delete</button>
        </div>
      ))}
    </div>
  ))}
</div>
    </section>
  );
}