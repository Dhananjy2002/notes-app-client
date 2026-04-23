'use client';

import { useState, useEffect } from 'react';
import { useLoginMutation, useRegisterMutation, useGetNotesQuery, useAddNoteMutation } from '@/store/apiSlice';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Plus, LogOut, BookOpen, Lock, Mail, Heading, AlignLeft } from 'lucide-react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: string[]) {
  return twMerge(clsx(inputs));
}

export default function Home() {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (t) setToken(t);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-slate-800 font-sans selection:bg-indigo-100">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <header className="flex justify-between items-center mb-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200">
              <BookOpen size={28} />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Notes<span className="text-indigo-600">Pro</span>
            </h1>
          </motion.div>

          {token && (
            <motion.button 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-100 rounded-xl transition-all duration-300"
            >
              <LogOut size={16} />
              Logout
            </motion.button>
          )}
        </header>

        <AnimatePresence mode="wait">
          {!token ? (
            <motion.div 
              key="auth"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
              transition={{ duration: 0.4 }}
              className="max-w-md mx-auto"
            >
              <AuthCard setToken={setToken} />
            </motion.div>
          ) : (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <Dashboard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function AuthCard({ setToken }: { setToken: (t: string) => void }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [login, { isLoading: isLoggingIn, error: loginError }] = useLoginMutation();
  const [register, { isLoading: isRegistering, error: registerError }] = useRegisterMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      try {
        const res = await login({ email, password }).unwrap();
        if (res.token) {
          localStorage.setItem('token', res.token);
          setToken(res.token);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      try {
        await register({ email, password }).unwrap();
        setIsLogin(true); // Switch to login after register
      } catch (err) {
        console.error(err);
      }
    }
  };

  const isLoading = isLoggingIn || isRegistering;
  const error = (loginError as any)?.data || (registerError as any)?.data;

  return (
    <div className="bg-white/70 backdrop-blur-xl border border-white p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold mb-2">
          {isLogin ? 'Welcome back' : 'Create an account'}
        </h2>
        <p className="text-slate-500 text-sm">
          {isLogin ? 'Enter your details to access your notes.' : 'Sign up to start organizing your ideas.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="relative flex items-center">
            <Mail className="absolute left-4 text-slate-400" size={18} />
            <input 
              type="email" 
              placeholder="Email address"
              className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 px-11 py-3.5 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-slate-400"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        
        <div>
          <div className="relative flex items-center">
            <Lock className="absolute left-4 text-slate-400" size={18} />
            <input 
              type="password" 
              placeholder="Password"
              className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 px-11 py-3.5 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-slate-400"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm text-center font-medium">
            {typeof error === 'string' ? error : 'Authentication failed'}
          </motion.p>
        )}

        <button 
          disabled={isLoading}
          className="w-full relative overflow-hidden group bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-indigo-200 hover:shadow-indigo-300 disabled:opacity-70"
        >
          {isLoading ? (
            <Loader2 className="animate-spin mx-auto" size={20} />
          ) : (
            <span className="relative z-10">{isLogin ? 'Sign In' : 'Sign Up'}</span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-sm text-slate-500">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button 
          type="button" 
          onClick={() => setIsLogin(!isLogin)}
          className="text-indigo-600 font-semibold hover:underline"
        >
          {isLogin ? 'Sign up' : 'Sign in'}
        </button>
      </div>
    </div>
  );
}

function Dashboard() {
  const { data: notes, isLoading, isError, refetch } = useGetNotesQuery(undefined, {
    refetchOnMountOrArgChange: true
  });
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <AddNoteForm />
      </div>
      
      <div className="lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            Your Notes 
            <span className="bg-indigo-100 text-indigo-600 text-xs py-1 px-3 rounded-full font-semibold">
              {notes?.length || 0}
            </span>
          </h2>
          <button onClick={refetch} className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors">
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-indigo-500" size={32} />
          </div>
        ) : isError ? (
          <div className="p-6 bg-red-50 text-red-600 rounded-2xl border border-red-100">
            Failed to load notes.
          </div>
        ) : notes?.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-3xl">
            <div className="mx-auto w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mb-4">
              <BookOpen className="text-slate-300" size={24} />
            </div>
            <p className="text-slate-500 font-medium">It&apos;s quiet here...</p>
            <p className="text-slate-400 text-sm mt-1">Create your first note to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {notes.map((note: any, i: number) => (
                <motion.div
                  key={note._id}
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_25px_-5px_rgba(0,0,0,0.1),0_10px_10px_-5px_rgba(0,0,0,0.04)] transition-all duration-300 group"
                >
                  <h3 className="text-lg font-bold mb-3 text-slate-800 group-hover:text-indigo-600 transition-colors">{note.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{note.content}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

function AddNoteForm() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [addNote, { isLoading }] = useAddNoteMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    try {
      await addNote({ title, content }).unwrap();
      setTitle('');
      setContent('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white/70 backdrop-blur-md border border-white p-6 rounded-3xl shadow-sm">
      <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
        <Plus className="text-indigo-500" size={20} />
        New Note
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <div className="relative flex items-start">
            <Heading className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
            <input 
              placeholder="Give it a title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 px-10 py-3 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all font-medium placeholder:font-normal placeholder:text-slate-400"
            />
          </div>
        </div>
        
        <div>
          <div className="relative flex items-start">
            <AlignLeft className="absolute left-3.5 top-3.5 text-slate-400" size={16} />
            <textarea 
              placeholder="Start typing your thought..."
              value={content}
              onChange={e => setContent(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 text-slate-900 px-10 py-3 min-h-[140px] resize-y rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-slate-400"
            />
          </div>
        </div>
        
        <button 
          disabled={isLoading || !title.trim() || !content.trim()}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
          Save Note
        </button>
      </form>
    </div>
  );
}
