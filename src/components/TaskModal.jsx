import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { createTask, updateTask } from '../api/client';

const PRIORITIES = ['low','medium','high'];
const STATUSES   = ['todo','in_progress','done'];

const priorityColor = { low:'#10b981', medium:'#f59e0b', high:'#ef4444' };
const statusLabel   = { todo:'To Do', in_progress:'In Progress', done:'Done' };
const priorityLabel = { low:'Low', medium:'Medium', high:'High' };

export default function TaskModal({ task, onClose, onSaved }) {
  const editing = !!task;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'todo',
    due_date: task?.due_date ? task.due_date.slice(0,16) : '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handle = async e => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, due_date: form.due_date || null };
      if (editing) await updateTask(task.id, payload);
      else await createTask(payload);
      toast.success(editing ? 'Task updated!' : 'Task created!');
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save task');
    } finally { setSaving(false); }
  };

  const inputStyle = {
    width:'100%', background:'var(--bg2)', border:'1px solid var(--border)',
    borderRadius:'var(--radius)', padding:'10px 14px', color:'var(--text)',
    fontSize:14, transition:'border-color .2s',
  };

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:300, padding:16, backdropFilter:'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="slide-up" style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', padding:32, width:'100%', maxWidth:520, boxShadow:'var(--shadow-lg)' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
          <div>
            <h2 style={{ fontSize:20, fontWeight:700 }}>{editing ? 'Edit Task' : 'Create New Task'}</h2>
            <p style={{ color:'var(--text2)', fontSize:13, marginTop:2 }}>{editing ? 'Update the task details below' : 'Fill in the details for your new task'}</p>
          </div>
          <button onClick={onClose} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:8, width:32, height:32, color:'var(--text2)', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center' }}>✕</button>
        </div>

        <form onSubmit={handle}>
          {/* Title */}
          <div style={{ marginBottom:18 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 }}>Task title <span style={{ color:'var(--danger)' }}>*</span></label>
            <input style={inputStyle} type="text" placeholder="e.g. Design landing page"
              value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))}
              onFocus={e=>e.target.style.borderColor='var(--primary)'} onBlur={e=>e.target.style.borderColor='var(--border)'}
              autoFocus />
          </div>

          {/* Description */}
          <div style={{ marginBottom:18 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 }}>Description <span style={{ color:'var(--text3)', fontWeight:400 }}>(optional)</span></label>
            <textarea style={{ ...inputStyle, minHeight:90, resize:'vertical', lineHeight:1.5 }}
              placeholder="Add more details about this task…"
              value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))}
              onFocus={e=>e.target.style.borderColor='var(--primary)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
          </div>

          {/* Priority + Status */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:18 }}>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 }}>Priority</label>
              <div style={{ display:'flex', gap:6 }}>
                {PRIORITIES.map(p => (
                  <button key={p} type="button" onClick={() => setForm(f=>({...f, priority:p}))}
                    style={{ flex:1, padding:'8px 4px', borderRadius:8, border:`1px solid ${form.priority===p ? priorityColor[p] : 'var(--border)'}`,
                      background: form.priority===p ? `${priorityColor[p]}22` : 'var(--bg2)',
                      color: form.priority===p ? priorityColor[p] : 'var(--text2)', fontSize:12, fontWeight:600, transition:'all .15s' }}>
                    {priorityLabel[p]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 }}>Status</label>
              <select value={form.status} onChange={e=>setForm(f=>({...f, status:e.target.value}))}
                style={{ ...inputStyle, cursor:'pointer', appearance:'none', padding:'8px 14px' }}>
                {STATUSES.map(s => <option key={s} value={s}>{statusLabel[s]}</option>)}
              </select>
            </div>
          </div>

          {/* Due Date */}
          <div style={{ marginBottom:24 }}>
            <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 }}>Due date <span style={{ color:'var(--text3)', fontWeight:400 }}>(optional)</span></label>
            <input style={{ ...inputStyle, colorScheme:'dark' }} type="datetime-local"
              value={form.due_date} onChange={e=>setForm(f=>({...f, due_date:e.target.value}))}
              onFocus={e=>e.target.style.borderColor='var(--primary)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
          </div>

          {/* Actions */}
          <div style={{ display:'flex', gap:10 }}>
            <button type="button" onClick={onClose}
              style={{ flex:1, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'11px', color:'var(--text2)', fontSize:14, fontWeight:500 }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ flex:2, background:'linear-gradient(135deg,#7c3aed,#6d28d9)', border:'none', borderRadius:'var(--radius)', padding:'11px', color:'#fff', fontSize:14, fontWeight:600, opacity: saving ? .7 : 1 }}>
              {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
