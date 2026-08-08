import React, { useState } from 'react';
import { useAppContext, Job, Engineer } from '@/context/AppContext';
import { Card, Badge, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Star } from 'lucide-react';
import { toast } from 'sonner';

export default function JobsTab() {
  const { jobs, setJobs, engineers, setEngineers } = useAppContext();
  const [filter, setFilter] = useState('All');
  
  // Create Job Modal
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newJob, setNewJob] = useState({ site: '', client: '', type: 'service', priority: 'standard', description: '', payout: '' });

  // Dispatch Modal
  const [dispatchJobTarget, setDispatchJobTarget] = useState<Job | null>(null);

  const filteredJobs = jobs.filter(j => {
    if (filter === 'All') return true;
    return j.status.toLowerCase() === filter.toLowerCase();
  });

  const getPriorityBadge = (p: string) => {
    if (p === 'urgent') return <Badge variant="error">URGENT</Badge>;
    if (p === 'high') return <Badge variant="warning">HIGH</Badge>;
    return <Badge variant="default">STD</Badge>;
  };

  const getStatusBadge = (s: string) => {
    if (s === 'complete') return <Badge variant="success">COMPLETE</Badge>;
    if (s === 'dispatched') return <Badge variant="warning">DISPATCHED</Badge>;
    return <Badge variant="outline" className="border-blue-400/20 text-blue-400">OPEN</Badge>;
  };

  const handleCreateSubmit = () => {
    const id = `JOB-${String(jobs.length + 1).padStart(4, '0')}`;
    const job: Job = {
      id,
      site: newJob.site,
      client: newJob.client,
      type: newJob.type as any,
      priority: newJob.priority as any,
      description: newJob.description,
      payout: Number(newJob.payout) || 0,
      status: 'open',
    };
    setJobs(prev => [job, ...prev]);
    setIsCreateOpen(false);
    setNewJob({ site: '', client: '', type: 'service', priority: 'standard', description: '', payout: '' });
    toast.success(`Job ${id} created`);
  };

  const handleDispatch = (eng: Engineer) => {
    if (!dispatchJobTarget) return;
    
    setJobs(prev => prev.map(j => 
      j.id === dispatchJobTarget.id ? { ...j, status: 'dispatched', engineerId: eng.id } : j
    ));
    setEngineers(prev => prev.map(e =>
      e.id === eng.id ? { ...e, status: 'on-job' } : e
    ));

    toast.warning(`Job dispatched to ${eng.name}`);
    setDispatchJobTarget(null);
  };

  const handleMarkComplete = (jobId: string) => {
    setJobs(prev => prev.map(j => 
      j.id === jobId ? { ...j, status: 'complete', completedDate: new Date().toISOString().split('T')[0] } : j
    ));
    toast.success('Job marked complete');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Jobs</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            {['All', 'Open', 'Dispatched', 'Complete'].map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <Button onClick={() => setIsCreateOpen(true)}>Create Job</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredJobs.map(job => (
          <Card key={job.id} className="flex flex-col border-l-4 border-l-border" style={{ borderLeftColor: job.status === 'open' ? 'hsl(var(--primary))' : undefined }}>
            <div className="p-4 flex-1">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-mono text-primary font-bold">{job.id}</div>
                  <div className="font-medium">{job.site}</div>
                  <div className="text-xs text-muted-foreground">{job.client}</div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  {getStatusBadge(job.status)}
                  {getPriorityBadge(job.priority)}
                </div>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs uppercase bg-secondary px-2 py-0.5 rounded text-secondary-foreground">{job.type}</span>
                <span className="font-mono text-lg ml-auto font-semibold">£{job.payout}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-3">{job.description}</p>
              
              {job.engineerId && (
                <div className="text-xs flex items-center gap-2 bg-background p-2 rounded border border-border mt-auto">
                  <span className="text-muted-foreground uppercase tracking-wider">Eng:</span>
                  <span className="font-medium">{engineers.find(e => e.id === job.engineerId)?.name || job.engineerId}</span>
                </div>
              )}
            </div>
            
            <div className="p-3 border-t border-card-border bg-card-border/30 flex justify-end gap-2">
              {job.status === 'open' && (
                <Button size="sm" onClick={() => setDispatchJobTarget(job)}>Dispatch</Button>
              )}
              {job.status === 'dispatched' && (
                <Button size="sm" variant="outline" onClick={() => handleMarkComplete(job.id)}>Mark Complete</Button>
              )}
              {job.status === 'complete' && (
                <span className="text-xs text-muted-foreground font-mono">COMPLETED {job.completedDate}</span>
              )}
            </div>
          </Card>
        ))}
        {filteredJobs.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card rounded-lg border border-border border-dashed">
            No jobs found for this filter.
          </div>
        )}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Job</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input placeholder="Site Name" value={newJob.site} onChange={e => setNewJob({...newJob, site: e.target.value})} />
            <Input placeholder="Client" value={newJob.client} onChange={e => setNewJob({...newJob, client: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <select className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none" value={newJob.type} onChange={e => setNewJob({...newJob, type: e.target.value})}>
                <option value="service">Service</option>
                <option value="fault">Fault</option>
                <option value="repair">Repair</option>
                <option value="reprogram">Reprogram</option>
              </select>
              <select className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none" value={newJob.priority} onChange={e => setNewJob({...newJob, priority: e.target.value})}>
                <option value="standard">Standard</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <Input type="number" placeholder="Payout (£)" value={newJob.payout} onChange={e => setNewJob({...newJob, payout: e.target.value})} />
            <textarea 
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="Description..."
              value={newJob.description}
              onChange={e => setNewJob({...newJob, description: e.target.value})}
            />
            <Button className="w-full mt-2" onClick={handleCreateSubmit} disabled={!newJob.site || !newJob.payout}>Create</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!dispatchJobTarget} onOpenChange={(open) => !open && setDispatchJobTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dispatch {dispatchJobTarget?.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-4">
            {engineers.filter(e => e.status === 'available').length === 0 ? (
              <p className="text-center text-muted-foreground">No available engineers.</p>
            ) : (
              engineers.filter(e => e.status === 'available').map(eng => (
                <div key={eng.id} className="flex items-center justify-between p-3 border border-border rounded-lg bg-background hover:border-primary/50 transition-colors">
                  <div>
                    <div className="font-semibold">{eng.name}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      {eng.area} • {eng.cert} • <Star className="w-3 h-3 text-primary fill-primary inline-block" /> {eng.rating}
                    </div>
                  </div>
                  <Button size="sm" onClick={() => handleDispatch(eng)}>Select</Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
