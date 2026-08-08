import { Link, useLocation } from 'wouter';
import { useAppContext, USERS } from '@/context/AppContext';
import { Shield, Wrench, Building2, ArrowUp } from 'lucide-react';
import { Button, Input } from '@/components/ui/core';
import { useState } from 'react';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { setCurrentUser } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = USERS.find(u => u.email === email && password === 'demo');
    if (user) {
      setCurrentUser(user);
      if (user.role === 'admin') setLocation('/admin');
      if (user.role === 'engineer') setLocation('/engineer');
      if (user.role === 'client') setLocation('/client');
    } else {
      setError(true);
    }
  };

  const getIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Shield className="w-5 h-5 text-primary" />;
      case 'engineer': return <Wrench className="w-5 h-5 text-primary" />;
      case 'client': return <Building2 className="w-5 h-5 text-primary" />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 text-foreground relative overflow-hidden">
      {/* Subtle grid pattern background for industrial feel */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none opacity-20"></div>
      
      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-12">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-primary rounded-md flex items-center justify-center shadow-[0_0_15px_rgba(232,160,32,0.3)]">
              <ArrowUp className="w-8 h-8 text-primary-foreground stroke-[3]" />
            </div>
            <h1 className="text-4xl font-bold tracking-tighter uppercase text-white">CP Lifts</h1>
          </div>
          <p className="text-muted-foreground uppercase tracking-widest text-sm font-medium">Fleet Management Platform</p>
        </div>

        <div className="space-y-4 mb-8">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Demo Accounts</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {USERS.map(u => (
              <button
                key={u.email}
                type="button"
                onClick={() => {
                  setEmail(u.email);
                  setPassword('demo');
                  setError(false);
                }}
                className="flex flex-col items-center p-4 rounded-lg bg-card border border-card-border hover:border-primary/50 transition-colors text-center group"
                data-testid={`demo-login-${u.role}`}
              >
                <div className="mb-2 p-2 rounded-full bg-secondary group-hover:bg-primary/10 transition-colors">
                  {getIcon(u.role)}
                </div>
                <div className="font-semibold text-sm mb-1">{u.name}</div>
                <div className="text-[10px] text-muted-foreground font-mono mb-2 truncate w-full px-1">{u.email}</div>
                <div className="text-[10px] uppercase tracking-wider bg-secondary px-2 py-1 rounded text-secondary-foreground">{u.role}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg border border-card-border shadow-lg">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">Email</label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="font-mono bg-background"
                placeholder="Enter email"
                data-testid="input-email"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">Password</label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="font-mono bg-background"
                placeholder="••••••••"
                data-testid="input-password"
              />
            </div>
            <Button type="submit" className="w-full text-base font-semibold tracking-wide uppercase" data-testid="button-login">
              Sign In
            </Button>
            {error && (
              <p className="text-destructive text-sm text-center font-medium mt-2">Invalid credentials — please try again.</p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
