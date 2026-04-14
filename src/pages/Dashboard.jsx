import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { getTasks, adminGetTasks } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const STATUSES   = [null,'todo','in_progress','done'];
const PRIORITIES = [null,'high','medium','low'];
const PAGE_SIZE  = 9;

const STATUS_LABELS   = { null:'All', todo:'To Do', in_progress:'In Progress', done:'Done' };
const PRIORITY_LABELS = { null:'All Priorities', high:'High', medium:'Medium', low:'Low' };

const StatCard = ({ label, value, color, icon, sub }) => (
  <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'20px 22px', position:'relative', overflow:'hidden' }}>
    <div style={{ position:'absolute', top:-20, right:-10, fontSize:64, opacity:.06 }}>{icon}</div>
    <div style={{ fontSize:12, color:'var(--text2)', fontWeight:500, textTransform:'uppercase', letterSpacing:'.6px', marginBottom:8 }}>{label}</div>
    <div style={{ fontSize:32, fontWeight:800, color, lineHeight:1 }}>{value}</div>
    {sub && <div style={{ fontSize:12, color:'var(--text3)', marginTop:6 }}>{sub}</div>}
  </div>
);

const Chip = ({ label, active, onClick, color }) => (
  <button onClick={onClick} style={{
    padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:500, cursor:'pointer', transition:'all .15s',
    border: active ? `1px solid ${color||'var(--primary)'}` : '1px solid var(--border)',
    background: active ? `${color||'var(--primary)'}22` : 'var(--bg2)',
    color: active ? (color||'var(--primary)') : 'var(--text2)',
  }}>{label}</button>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [tasks,    setTasks]    = useState([]);
  const [total,    setTotal]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(true);
  const [status,   setStatus]   = useState(null);
  const [priority, setPriority] = useState(null);
  const [search,   setSearch]   = useState('');
  const [modal,    setModal]    = useState(null); // null | 'new' | task-object
  const [view,     setView]     = useState('grid'); // 'grid' | 'list'
  const [globalStats, setGlobalStats] = useState({ total:0, todo:0, inProgress:0, done:0, high:0 });

  const fetchGlobalStats = useCallback(async () => {
    try {
      const fn = user?.role === 'admin' ? adminGetTasks : getTasks;
      const [allRes, todoRes, inProgRes, doneRes, highRes] = await Promise.all([
        fn({ page:1, page_size:1 }),
        fn({ page:1, page_size:1, status:'todo' }),
        fn({ page:1, page_size:1, status:'in_progress' }),
        fn({ page:1, page_size:1, status:'done' }),
        fn({ page:1, page_size:1, priority:'high' }),
      ]);
      setGlobalStats({
        total:      allRes.data.total,
        todo:       todoRes.data.total,
        inProgress: inProgRes.data.total,
        done:       doneRes.data.total,
        high:       highRes.data.total,
      });
    } catch { /* stats are non-critical, fail silently */ }
  }, [user]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: PAGE_SIZE };
      if (status)   params.status   = status;
      if (priority) params.priority = priority;
      const fn = user?.role === 'admin' ? adminGetTasks : getTasks;
      const { data } = await fn(params);
      setTasks(data.items);
      setTotal(data.total);
    } catch { toast.error('Failed to load tasks'); }
    finally { setLoading(false); }
  }, [page, status, priority, user]);

  const refreshAll = useCallback(() => {
    fetchTasks();
    fetchGlobalStats();
  }, [fetchTasks, fetchGlobalStats]);

  useEffect(() => { fetchTasks(); fetchGlobalStats(); }, [fetchTasks, fetchGlobalStats]);
  useEffect(() => { setPage(1); }, [status, priority]);

  const filtered = search.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()))
    : tasks;

  const stats = globalStats;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <Navbar onAdd={() => setModal('new')} />

      <div style={{ maxWidth:1200, margin:'0 auto', padding:'28px 24px' }}>

        {/* Welcome + search row */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:16, marginBottom:28, flexWrap:'wrap' }}>
          <div>
            <h1 style={{ fontSize:26, fontWeight:800, marginBottom:3 }}>
              Good {new Date().getHours()<12?'morning':new Date().getHours()<18?'afternoon':'evening'}, {user?.full_name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color:'var(--text2)', fontSize:14 }}>
              {stats.total > 0 ? `You have ${stats.todo} task${stats.todo!==1?'s':''} to do and ${stats.inProgress} in progress.` : 'No tasks yet — create your first one!'}
            </p>
          </div>
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text3)', fontSize:14 }}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"
                style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'9px 14px 9px 36px', color:'var(--text)', fontSize:14, width:220, transition:'border .2s' }}
                onFocus={e=>e.target.style.borderColor='var(--primary)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
            </div>
            {/* View toggle */}
            <div style={{ display:'flex', background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', overflow:'hidden' }}>
              {[['grid','⊞'],['list','☰']].map(([v,icon])=>(
                <button key={v} onClick={()=>setView(v)} style={{ padding:'8px 13px', border:'none', background: view===v ? 'var(--border2)' : 'transparent', color: view===v ? 'var(--text)' : 'var(--text3)', fontSize:16, transition:'all .15s' }}>{icon}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:14, marginBottom:28 }}>
          <StatCard label="Total Tasks"   value={stats.total}      color="var(--text)"     icon="📋" sub={`${PAGE_SIZE} per page`} />
          <StatCard label="To Do"         value={stats.todo}       color="#94a3b8"         icon="○" />
          <StatCard label="In Progress"   value={stats.inProgress} color="var(--accent)"   icon="⟳" />
          <StatCard label="Completed"     value={stats.done}       color="var(--success)"  icon="✓" />
          <StatCard label="High Priority" value={stats.high}       color="var(--danger)"   icon="🔥" />
        </div>

        {/* Filters */}
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:22, alignItems:'center' }}>
          <span style={{ fontSize:13, color:'var(--text2)', marginRight:4 }}>Status:</span>
          {STATUSES.map(s => (
            <Chip key={String(s)} label={STATUS_LABELS[s]} active={status===s} onClick={()=>setStatus(s)} />
          ))}
          <div style={{ width:1, height:20, background:'var(--border)', margin:'0 6px' }} />
          {PRIORITIES.map(p => {
            const c = {high:'var(--danger)',medium:'var(--warning)',low:'var(--success)'}[p];
            return <Chip key={String(p)} label={PRIORITY_LABELS[p]} active={priority===p} onClick={()=>setPriority(p)} color={c} />;
          })}
        </div>

        {/* Task grid / list */}
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 0', gap:16 }}>
            <div style={{ width:40, height:40, border:'3px solid var(--border2)', borderTopColor:'var(--primary)', borderRadius:'50%' }} className="spin" />
            <p style={{ color:'var(--text2)', fontSize:14 }}>Loading tasks…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 0', gap:12, textAlign:'center' }}>
            <div style={{ fontSize:56 }}>📭</div>
            <h3 style={{ fontSize:18, fontWeight:600 }}>{search ? 'No matching tasks' : 'No tasks yet'}</h3>
            <p style={{ color:'var(--text2)', fontSize:14 }}>{search ? 'Try a different search term' : 'Click "+ New Task" to create your first task'}</p>
          </div>
        ) : (
          <div style={{
            display: view === 'grid' ? 'grid' : 'flex',
            flexDirection: view === 'list' ? 'column' : undefined,
            gridTemplateColumns: view === 'grid' ? 'repeat(auto-fill,minmax(320px,1fr))' : undefined,
            gap: 14,
          }}>
            {filtered.map(t => (
              <TaskCard key={t.id} task={t} onEdit={setModal} onRefresh={refreshAll} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, marginTop:32 }}>
            <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
              style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'8px 16px', color: page===1?'var(--text3)':'var(--text)', fontSize:13, cursor: page===1?'not-allowed':'pointer' }}>
              ← Prev
            </button>
            {Array.from({length:totalPages},(_,i)=>i+1).filter(p=> p===1||p===totalPages||Math.abs(p-page)<=1).reduce((acc,p,i,arr)=>{
              if(i>0&&arr[i-1]!==p-1) acc.push('…');
              acc.push(p); return acc;
            },[]).map((p,i)=> p==='…'
              ? <span key={`e${i}`} style={{ color:'var(--text3)', padding:'0 4px' }}>…</span>
              : <button key={p} onClick={()=>setPage(p)}
                  style={{ width:36, height:36, borderRadius:8, border:`1px solid ${page===p?'var(--primary)':'var(--border)'}`, background: page===p?'var(--primary)':'var(--card)', color: page===p?'#fff':'var(--text2)', fontSize:13, fontWeight: page===p?700:400 }}>
                  {p}
                </button>
            )}
            <button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page===totalPages}
              style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'8px 16px', color: page===totalPages?'var(--text3)':'var(--text)', fontSize:13, cursor: page===totalPages?'not-allowed':'pointer' }}>
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {modal && (
        <TaskModal
          task={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={refreshAll}
        />
      )}
    </div>
  );
}
