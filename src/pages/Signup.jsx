import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) { toast.error('Fill in all fields'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await signUp(email, password, name);
      navigate('/dashboard');
      toast.success('Welcome to HabitFlow! 🚀');
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') toast.error('Email already registered');
      else toast.error('Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg)' }}>
      {/* Left — Branding */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        className="hidden lg:flex flex-col justify-between p-12 w-1/2 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a1d27 0%, #2d2f47 100%)' }}
      >
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10" style={{ background: '#6c63ff' }} />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full opacity-10" style={{ background: '#a78bfa' }} />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)' }}>
            <Zap size={20} color="white" fill="white" />
          </div>
          <span className="text-xl font-bold text-white">HabitFlow</span>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
            Start your<br />journey today.
          </h2>
          <p className="text-white/60 text-lg mb-8">Join thousands of people building better habits one day at a time.</p>
          <div className="p-5 rounded-2xl border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <p className="text-white/80 text-sm italic mb-3">"You don't rise to the level of your goals, you fall to the level of your systems."</p>
            <p className="text-white/40 text-xs">— James Clear, Atomic Habits</p>
          </div>
        </div>

        <p className="text-white/30 text-sm relative z-10">© 2025 HabitFlow. All rights reserved.</p>
      </motion.div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>Create your account</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Free forever. No credit card required.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Full Name</label>
              <div className="flex items-center gap-3 rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                <User size={16} color="var(--text-muted)" />
                <input id="signup-name" type="text" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} className="flex-1 bg-transparent text-sm outline-none" style={{ color: 'var(--text)' }} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Email</label>
              <div className="flex items-center gap-3 rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                <Mail size={16} color="var(--text-muted)" />
                <input id="signup-email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="flex-1 bg-transparent text-sm outline-none" style={{ color: 'var(--text)' }} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-2 block" style={{ color: 'var(--text-muted)' }}>Password</label>
              <div className="flex items-center gap-3 rounded-xl border px-4 py-3" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                <Lock size={16} color="var(--text-muted)" />
                <input id="signup-password" type={showPass ? 'text' : 'password'} placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} className="flex-1 bg-transparent text-sm outline-none" style={{ color: 'var(--text)' }} />
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} color="var(--text-muted)" /> : <Eye size={16} color="var(--text-muted)" />}
                </button>
              </div>
            </div>

            <motion.button
              id="signup-btn"
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm mt-2"
              style={{ background: 'linear-gradient(135deg, #6c63ff, #a78bfa)', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </motion.button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold" style={{ color: '#6c63ff' }}>Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
