import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { login } from '../api/client';
import { useAuth } from '../context/AuthContext';

const S = {
  page: { minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center', padding:'24px' },
  glow: { position:'fixed', top:'-20%', left:'50%', transform:'translateX(-50%)', width:600, height:600, background:'radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)', pointerEvents:'none', zIndex:0 },
  card: { width:'100%', maxWidth:420, background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius-lg)', padding:'40px', boxShadow:'var(--shadow-lg)', position:'relative', zIndex:1 },
  logo: { display:'flex', alignItems:'center', gap:10, marginBottom:32 },
  logoIcon: { width:36, height:36, background:'linear-gradient(135deg,#7c3aed,#3b82f6)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 },
  h1: { fontSize:24, fontWeight:700, marginBottom:6 },
  sub: { color:'var(--text2)', fontSize:14, marginBottom:28 },
  label: { display:'block', fontSize:13, fontWeight:500, color:'var(--text2)', marginBottom:6 },
  input: { width:'100%', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'11px 14px', color:'var(--text)', fontSize:14, transition:'border .2s', marginBottom:18 },
  btn: { width:'100%', background:'linear-gradient(135deg,#7c3aed,#6d28d9)', border:'none', borderRadius:'var(--radius)', padding:'12px', color:'#fff', fontSize:15, fontWeight:600, transition:'opacity .2s, transform .1s' },
  footer: { textAlign:'center', marginTop:24, color:'var(--text2)', fontSize:14 },
  link: { color:'var(--primary)', fontWeight:500 },
};

export default function Login() {
  const { signIn } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]     = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await login(form);
      await signIn(data);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={S.page}>
      <div style={S.glow} />
      <div style={S.card} className="fade-in">
        <div style={S.logo}>
          <div style={S.logoIcon}>✓</div>
          <span style={{ fontWeight:700, fontSize:18 }}>TaskFlow</span>
        </div>
        <h1 style={S.h1}>Welcome back</h1>
        <p style={S.sub}>Sign in to your account to continue</p>
        <form onSubmit={handle}>
          <label style={S.label}>Email address</label>
          <input style={S.input} type="email" placeholder="you@example.com" value={form.email}
            onChange={e => setForm(f => ({...f, email: e.target.value}))}
            onFocus={e => e.target.style.borderColor='var(--primary)'}
            onBlur={e  => e.target.style.borderColor='var(--border)'}
            required />
          <label style={S.label}>Password</label>
          <input style={S.input} type="password" placeholder="••••••••" value={form.password}
            onChange={e => setForm(f => ({...f, password: e.target.value}))}
            onFocus={e => e.target.style.borderColor='var(--primary)'}
            onBlur={e  => e.target.style.borderColor='var(--border)'}
            required />
          <button style={{...S.btn, opacity: loading ? .7 : 1}} type="submit" disabled={loading}
            onMouseEnter={e => e.target.style.opacity='.9'}
            onMouseLeave={e => e.target.style.opacity='1'}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p style={S.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={S.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
