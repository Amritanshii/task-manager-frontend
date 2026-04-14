import { useState } from 'react';
import { format, isPast, isToday } from 'date-fns';
import toast from 'react-hot-toast';
import { deleteTask, updateTask } from '../api/client';

const priorityColor = { low:'#10b981', medium:'#f59e0b', high:'#ef4444' };
const priorityBg    = { low:'#10b98118', medium:'#f59e0b18', high:'#ef444418' };
const statusColor   = { todo:'#64748b', in_progress:'#3b82f6', done:'#10b981' };
const statusBg      = { todo:'#64748b18', in_progress:'#3b82f618', done:'#10b98118' };
const statusLabel   = { todo:'To Do', in_progress:'In Progress', done:'Done' };

export default function TaskCard({ task, onEdit, onRefresh }) {
  const [deleting, setDeleting]     = useState(false);
  const [confirming, setConfirming] = useState(false);

  const dueDate = task.due_date ? new Date(task.due_date) : null;
  const overdue = dueDate && isPast(dueDate) && task.status !== 'done';
  const dueToday = dueDate && isToday(dueDate);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTask(task.id);
      toast.success('Task deleted');
      onRefresh();
    } catch { toast.error('Failed to delete'); setDeleting(false); }
  };

  const cycleStatus = async () => {
    const order = ['todo','in_progress','done'];
    const next  = order[(order.indexOf(task.status) + 1) % order.length];
    try {
      await updateTask(task.id, { status: next });
      onRefresh();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div className="fade-in" style={{
      background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)',
      padding:'18px 20px', transition:'border-color .2s, transform .15s, box-shadow .15s',
      cursor:'default', position:'relative', overflow:'hidden',
    }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--border2)';e.currentTarget.style.transform='translateY(-1px)';e.currentTarget.style.boxShadow='var(--shadow)';}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.transform='translateY(0)';e.currentTarget.style.boxShadow='none';}}>

      {/* Priority accent bar */}
      <div style={{ position:'absolute', top:0, left:0, width:3, height:'100%', background:priorityColor[task.priority], borderRadius:'3px 0 0 3px' }} />

      {/* Top row */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, marginLeft:8 }}>
        <div style={{ flex:1, minWidth:0 }}>
          <h3 style={{
            fontSize:15, fontWeight:600, lineHeight:1.4, marginBottom:6,
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            color: task.status === 'done' ? 'var(--text2)' : 'var(--text)',
            overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
          }}>{task.title}</h3>
          {task.description && (
            <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.5, marginBottom:10,
              overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>
              {task.description}
            </p>
          )}
        </div>
        {/* Action buttons */}
        <div style={{ display:'flex', gap:4, flexShrink:0 }}>
          <button onClick={() => onEdit(task)} title="Edit"
            style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:7, width:30, height:30, color:'var(--text2)', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', transition:'all .15s' }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--primary)';e.currentTarget.style.color='var(--primary)';}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text2)';}}>
            ✏️
          </button>
          {!confirming ? (
            <button onClick={() => setConfirming(true)} title="Delete"
              style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:7, width:30, height:30, color:'var(--text2)', fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', transition:'all .15s' }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--danger)';e.currentTarget.style.color='var(--danger)';}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--border)';e.currentTarget.style.color='var(--text2)';}}>
              🗑️
            </button>
          ) : (
            <div style={{ display:'flex', gap:4 }}>
              <button onClick={handleDelete} disabled={deleting}
                style={{ background:'var(--danger)', border:'none', borderRadius:7, padding:'0 10px', height:30, color:'#fff', fontSize:12, fontWeight:600 }}>
                {deleting ? '…' : 'Yes'}
              </button>
              <button onClick={() => setConfirming(false)}
                style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:7, padding:'0 10px', height:30, color:'var(--text2)', fontSize:12 }}>
                No
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom badges */}
      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginLeft:8, marginTop:4 }}>
        {/* Status toggle */}
        <button onClick={cycleStatus} title="Click to advance status"
          style={{ background:statusBg[task.status], color:statusColor[task.status], border:`1px solid ${statusColor[task.status]}44`,
            borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:600, cursor:'pointer', transition:'opacity .15s' }}
          onMouseEnter={e=>e.currentTarget.style.opacity='.8'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>
          {statusLabel[task.status]}
        </button>
        {/* Priority */}
        <span style={{ background:priorityBg[task.priority], color:priorityColor[task.priority], border:`1px solid ${priorityColor[task.priority]}44`, borderRadius:20, padding:'3px 10px', fontSize:11, fontWeight:600 }}>
          {task.priority.charAt(0).toUpperCase()+task.priority.slice(1)}
        </span>
        {/* Due date */}
        {dueDate && (
          <span style={{ fontSize:11, color: overdue ? 'var(--danger)' : dueToday ? 'var(--warning)' : 'var(--text3)', display:'flex', alignItems:'center', gap:4, marginLeft:'auto' }}>
            {overdue ? '⚠️' : dueToday ? '⏰' : '📅'} {format(dueDate, 'MMM d, yyyy')}
          </span>
        )}
      </div>
    </div>
  );
}
