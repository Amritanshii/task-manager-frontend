import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateMe } from '../api/client';

export default function Navbar({ onAdd }) {
  const { user, setUser, signOut } = useAuth();
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [form, setForm] = useState({ full_name: user?.full_name || '', password: '' });
  const [saving, setSaving] = useState(false);

  const handleSignOut = () => { signOut(); navigate('/login'); toast.success('Signed out'); };

  const handleSave = async e => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { full_name: form.full_name };
      if (form.password) payload.password = form.password;
      const { data } = await updateMe(payload);
      setUser(data); setShowEdit(false); toast.success('Profile updated');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const initials = user?.full_name?.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2) || '??';

  return (
    <>
      <nav style={{ background:'var(--card)', borderBottom:'1px solid var(--border)', padding:'0 24px', height:60, display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:100, backdropFilter:'blur(12px)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:30, height:30, background:'linear-gradient(135deg,#7c3aed,#3b82f6)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:16, fontWeight:700 }}>✓</div>
          <span style={{ fontWeight:700, fontSize:17, letterSpacing:'-0.3px' }}>TaskFlow</span>
          {user?.role === 'admin' && <span style={{ background:'var(--primary-glow)', color:'#a78bfa', fontSize:11, fontWeight:600, padding:'2px 8px', borderRadius:20, border:'1px solid rgba(124,58,237,.3)' }}>ADMIN</span>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <button onClick={onAdd} style={{ background:'linear-gradient(135deg,#7c3aed,#6d28d9)', border:'none', borderRadius:'var(--radius)', padding:'8px 16px', color:'#fff', fontSize:13, fontWeight:600, display:'flex', alignItems:'center', gap:6 }}>
            <span style={{ fontSize:18, lineHeight:1 }}>+</span> New Task
          </button>
          <div style={{ position:'relative' }}>
            <button onClick={() => setShowMenu(m=>!m)} style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#3b82f6)', border:'none', color:'#fff', fontWeight:700, fontSize:13 }}>{initials}</button>
            {showMenu && (
              <div style={{ position:'absolute', right:0, top:44, background:'var(--card2)', border:'1px solid var(--border2)', borderRadius:'var(--radius)', minWidth:180, boxShadow:'var(--shadow-lg)', overflow:'hidden', zIndex:200 }}>
                <div style={{ padding:'12px 16px', borderBottom:'1px solid var(--border)' }}>
                  <div style={{ fontWeight:600, fontSize:14 }}>{user?.full_name}</div>
                  <div style={{ color:'var(--text2)', fontSize:12, marginTop:2 }}>{user?.email}</div>
                </div>
                {[['✏️ Edit Profile', () => { setShowEdit(true); setShowMenu(false); }],
                  ['🚪 Sign Out', handleSignOut]].map(([label, fn]) => (
                  <button key={label} onClick={fn} style={{ display:'block', width:'100%', padding:'10px 16px', background:'none', border:'none', color:'var(--text)', fontSize:13, textAlign:'left', cursor:'pointer' }}
                    onMouseEnter={e=>e.target.style.background='var(--border)'} onMouseLeave={e=>e.target.style.background='none'}>
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </nav>

      {showEdit && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:300, padding:16 }} onClick={e=>e.target===e.currentTarget&&setShowEdit(false)}>
          <div className="slide-up" style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', padding:32, width:'100%', maxWidth:400 }}>
            <h2 style={{ fontSize:18, fontWeight:700, marginBottom:20 }}>Edit Profile</h2>
            <form onSubmit={handleSave}>
              {[['Full name','text','full_name',user?.full_name],['New password (optional)','password','password','']].map(([lbl,type,key,ph])=>(
                <div key={key} style={{ marginBottom:16 }}>
                  <label style={{ display:'block', fontSize:13, color:'var(--text2)', marginBottom:6 }}>{lbl}</label>
                  <input type={type} defaultValue={ph} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
                    style={{ width:'100%', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'10px 14px', color:'var(--text)', fontSize:14 }}
                    onFocus={e=>e.target.style.borderColor='var(--primary)'} onBlur={e=>e.target.style.borderColor='var(--border)'} />
                </div>
              ))}
              <div style={{ display:'flex', gap:10, marginTop:24 }}>
                <button type="button" onClick={()=>setShowEdit(false)} style={{ flex:1, background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'10px', color:'var(--text2)', fontSize:14 }}>Cancel</button>
                <button type="submit" disabled={saving} style={{ flex:1, background:'linear-gradient(135deg,#7c3aed,#6d28d9)', border:'none', borderRadius:'var(--radius)', padding:'10px', color:'#fff', fontSize:14, fontWeight:600 }}>{saving?'Saving…':'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
