import { Component } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// Error boundary so crashes show a readable message instead of blank screen
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(err) {
    return { error: err };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight:'100vh', background:'#08080f', display:'flex', alignItems:'center', justifyContent:'center', padding:32 }}>
          <div style={{ background:'#12121e', border:'1px solid #ef444455', borderRadius:12, padding:32, maxWidth:540, width:'100%' }}>
            <h2 style={{ color:'#ef4444', fontSize:18, fontWeight:700, marginBottom:12 }}>Something went wrong</h2>
            <pre style={{ color:'#94a3b8', fontSize:12, whiteSpace:'pre-wrap', wordBreak:'break-word' }}>
              {this.state.error?.message || String(this.state.error)}
            </pre>
            <button onClick={() => window.location.reload()}
              style={{ marginTop:20, background:'#7c3aed', border:'none', borderRadius:8, padding:'10px 20px', color:'#fff', fontSize:14, cursor:'pointer' }}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1a1a2e',
                color: '#e2e8f0',
                border: '1px solid #2a2a45',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#1a1a2e' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#1a1a2e' } },
            }}
          />
          <Routes>
            <Route path="/login"    element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
