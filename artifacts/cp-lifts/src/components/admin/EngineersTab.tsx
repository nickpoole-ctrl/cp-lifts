import React, { useState } from 'react';
import { useAppContext, Engineer } from '@/context/AppContext';
import { Card, Badge, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Star } from 'lucide-react';
import { toast } from 'sonner';

export default function EngineersTab() {
  const { engineers, setEngineers } = useAppContext();
  
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newEng, setNewEng] = useState({ name: '', area: '', cert: 'NVQ3', phone: '' });

  const getCertBadge = (cert: string) => {
    if (cert === 'NVQ4') return <Badge variant="outline" className="border-primary text-primary">NVQ4</Badge>;
    return <Badge variant="outline" className="border-blue-400 text-blue-400">NVQ3</Badge>;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available': return <Badge variant="success">AVAILABLE</Badge>;
      case 'on-job': return <Badge variant="warning">ON JOB</Badge>;
      case 'offline': return <Badge variant="default">OFFLINE</Badge>;
      default: return <Badge variant="default">{status.toUpperCase()}</Badge>;
    }
  };

  const handleRegisterSubmit = () => {
    if (!newEng.name || !newEng.area) return;
    const id = `ENG-${String(engineers.length + 1).padStart(3, '0')}`;
    const eng: Engineer = {
      id,
      name: newEng.name,
      area: newEng.area,
      cert: newEng.cert,
      rating: 5.0,
      totalJobs: 0,
      totalEarnings: 0,
      status: 'available',
    };
    setEngineers(prev => [...prev, eng]);
    setIsRegisterOpen(false);
    setNewEng({ name: '', area: '', cert: 'NVQ3', phone: '' });
    toast.success(`Engineer ${eng.name} registered.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Engineers</h2>
        <Button onClick={() => setIsRegisterOpen(true)}>Register Engineer</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {engineers.map(eng => (
          <Card key={eng.id} className="p-4 flex flex-col relative overflow-hidden">
            {/* Status accent border line on left */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${eng.status === 'available' ? 'bg-green-500' : eng.status === 'on-job' ? 'bg-amber-500' : 'bg-border'}`}></div>
            
            <div className="pl-2">
              <div className="flex justify-between items-start mb-1">
                <div className="text-xl font-bold tracking-tight">{eng.name}</div>
                {getStatusBadge(eng.status)}
              </div>
              <div className="font-mono text-xs text-muted-foreground mb-4">{eng.id}</div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Area</div>
                  <div className="font-medium text-sm">{eng.area}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Certification</div>
                  <div>{getCertBadge(eng.cert)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Rating</div>
                  <div className="font-medium text-sm text-primary flex items-center gap-1">
                    <Star className="w-3 h-3 fill-primary" /> {eng.rating.toFixed(1)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Total Jobs</div>
                  <div className="font-medium text-sm">{eng.totalJobs}</div>
                </div>
              </div>
              
              <div className="pt-3 mt-auto border-t border-border flex justify-between items-end">
                <div className="text-[10px] uppercase text-muted-foreground tracking-wider">Total Earnings</div>
                <div className="font-mono font-bold text-lg">£{eng.totalEarnings.toLocaleString()}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={isRegisterOpen} onOpenChange={setIsRegisterOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Register Engineer</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input placeholder="Full Name" value={newEng.name} onChange={e => setNewEng({...newEng, name: e.target.value})} />
            <Input placeholder="Coverage Area (e.g., London SE)" value={newEng.area} onChange={e => setNewEng({...newEng, area: e.target.value})} />
            <select 
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={newEng.cert} 
              onChange={e => setNewEng({...newEng, cert: e.target.value})}
            >
              <option value="NVQ2">NVQ2</option>
              <option value="NVQ3">NVQ3</option>
              <option value="NVQ4">NVQ4</option>
            </select>
            <Input placeholder="Phone Number" value={newEng.phone} onChange={e => setNewEng({...newEng, phone: e.target.value})} />
            <Button className="w-full mt-2" onClick={handleRegisterSubmit} disabled={!newEng.name || !newEng.area}>Register</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
