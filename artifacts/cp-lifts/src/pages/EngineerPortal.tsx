import React, { useState } from 'react';
import { useAppContext, Job } from '@/context/AppContext';
import { LogOut, ArrowUp, Wrench, Briefcase, PoundSterling, Camera, BookOpen } from 'lucide-react';
import { Button, Card, Badge, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import DiagnosticsTab from '@/components/engineer/DiagnosticsTab';

type Tab = 'available' | 'my-jobs' | 'earnings' | 'diagnostics';

export default function EngineerPortal() {
  const { currentUser, setCurrentUser, jobs, setJobs, engineers, setEngineers } = useAppContext();
  const [activeTab, setActiveTab] = useState<Tab>('available');

  const engineerRecord = engineers.find(e => e.id === currentUser?.engineerId);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-sidebar shrink-0">
        <div className="flex h-16 items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center shadow-[0_0_10px_rgba(232,160,32,0.2)]">
              <ArrowUp className="w-5 h-5 text-primary-foreground stroke-[3]" />
            </div>
            <span className="font-bold uppercase tracking-wide text-lg hidden sm:inline">CP Lifts Eng</span>
          </div>

          <div className="flex gap-1 md:gap-2">
            {[
              { id: 'available', label: 'Available', icon: Wrench },
              { id: 'my-jobs', label: 'My Jobs', icon: Briefcase },
              { id: 'earnings', label: 'Earnings', icon: PoundSterling },
              { id: 'diagnostics', label: 'Fault Codes', icon: BookOpen }
            ].map(t => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as Tab)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors
                    ${activeTab === t.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="font-semibold text-sm leading-tight">{currentUser?.name}</span>
              <span className="text-[10px] text-primary font-mono">{engineerRecord?.status.toUpperCase()}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentUser(null)} className="h-9 w-9 p-0">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'available' && <AvailableJobsTab />}
          {activeTab === 'my-jobs' && <MyJobsTab />}
          {activeTab === 'earnings' && <EarningsTab />}
          {activeTab === 'diagnostics' && <DiagnosticsTab />}
        </div>
      </main>
    </div>
  );
}

function AvailableJobsTab() {
  const { jobs, setJobs, currentUser, setEngineers } = useAppContext();
  const openJobs = jobs.filter(j => j.status === 'open');

  const handleAccept = (job: Job) => {
    setJobs(prev => prev.map(j => 
      j.id === job.id ? { ...j, status: 'dispatched', engineerId: currentUser?.engineerId } : j
    ));
    setEngineers(prev => prev.map(e => 
      e.id === currentUser?.engineerId ? { ...e, status: 'on-job' } : e
    ));
    toast.success(`Job accepted — £${job.payout} added to potential earnings`);
  };

  if (openJobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
        <Wrench className="w-16 h-16 mb-4 opacity-20" />
        <h3 className="text-xl font-bold uppercase tracking-tight">No Jobs Available</h3>
        <p className="text-sm mt-2">Check back later or contact dispatch.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-6 text-primary">Available Jobs</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {openJobs.map(job => (
          <Card key={job.id} className="flex flex-col border border-border bg-card hover:border-primary/50 transition-colors">
            <div className="p-5 flex-1">
              <div className="flex justify-between items-start mb-3">
                <div className="font-mono text-muted-foreground text-sm">{job.id}</div>
                <div className="font-mono text-2xl font-bold text-primary">£{job.payout}</div>
              </div>
              <h3 className="text-xl font-bold mb-1">{job.site}</h3>
              <div className="text-sm text-muted-foreground mb-4">{job.client}</div>
              
              <div className="flex gap-2 mb-4">
                <Badge variant="outline" className="uppercase">{job.type}</Badge>
                {job.priority === 'urgent' ? <Badge variant="error">URGENT</Badge> : job.priority === 'high' ? <Badge variant="warning">HIGH</Badge> : <Badge variant="default">STD</Badge>}
              </div>
              
              <p className="text-sm">{job.description}</p>
            </div>
            <div className="p-4 border-t border-border bg-secondary/20">
              <Button className="w-full text-base font-bold uppercase tracking-widest h-12 bg-green-600 hover:bg-green-700 text-white" onClick={() => handleAccept(job)}>
                Accept Job
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MyJobsTab() {
  const { jobs, setJobs, currentUser, setEngineers } = useAppContext();
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [photos, setPhotos] = useState<{name: string, caption: string}[]>([]);

  const myActiveJobs = jobs.filter(j => j.engineerId === currentUser?.engineerId && j.status === 'dispatched');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setPhotos([...photos, { name: e.target.files[0].name, caption: '' }]);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  const updateCaption = (idx: number, val: string) => {
    const next = [...photos];
    next[idx].caption = val;
    setPhotos(next);
  };

  const handleMarkComplete = () => {
    if (!selectedJob) return;
    
    setJobs(prev => prev.map(j => 
      j.id === selectedJob.id 
        ? { ...j, status: 'complete', completedDate: new Date().toISOString().split('T')[0], photos } 
        : j
    ));

    setEngineers(prev => prev.map(e => 
      e.id === currentUser?.engineerId 
        ? { ...e, status: 'available', totalEarnings: e.totalEarnings + selectedJob.payout, totalJobs: e.totalJobs + 1 } 
        : e
    ));

    toast.success(`Job ${selectedJob.id} marked complete — £${selectedJob.payout} earned`);
    setSelectedJob(null);
    setPhotos([]);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-6">My Active Jobs</h2>
      
      {myActiveJobs.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground bg-card rounded-lg border border-border border-dashed">
          You have no active jobs. Accept one from the available list.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myActiveJobs.map(job => (
            <Card key={job.id} className="border-l-4 border-l-amber-500 cursor-pointer hover:bg-secondary/20 transition-colors" onClick={() => { setSelectedJob(job); setPhotos([]); }}>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">{job.site}</h3>
                  <Badge variant="warning">IN PROGRESS</Badge>
                </div>
                <div className="font-mono text-sm text-muted-foreground mb-4">{job.id}</div>
                <p className="text-sm line-clamp-2">{job.description}</p>
                <div className="mt-4 flex justify-between items-center text-sm font-semibold">
                  <span className="text-muted-foreground uppercase tracking-wider text-xs">Tap to view/complete</span>
                  <span className="font-mono text-lg text-primary">£{job.payout}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedJob} onOpenChange={(open) => !open && setSelectedJob(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
          <div className="p-6 border-b border-border bg-card shrink-0">
            <DialogHeader>
              <DialogTitle className="text-xl flex justify-between items-center">
                <span>Job Details</span>
                <span className="font-mono text-primary">{selectedJob?.id}</span>
              </DialogTitle>
            </DialogHeader>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-background">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-muted-foreground uppercase text-[10px] tracking-wider block mb-1">Site</span><span className="font-bold text-base">{selectedJob?.site}</span></div>
              <div><span className="text-muted-foreground uppercase text-[10px] tracking-wider block mb-1">Client</span>{selectedJob?.client}</div>
              <div><span className="text-muted-foreground uppercase text-[10px] tracking-wider block mb-1">Type</span><span className="capitalize">{selectedJob?.type}</span></div>
              <div><span className="text-muted-foreground uppercase text-[10px] tracking-wider block mb-1">Priority</span><span className="capitalize text-destructive font-bold">{selectedJob?.priority}</span></div>
            </div>
            
            <div className="p-4 bg-secondary/30 rounded-lg border border-border">
              <span className="text-muted-foreground uppercase text-[10px] tracking-wider block mb-2">Description</span>
              <p className="text-sm leading-relaxed">{selectedJob?.description}</p>
            </div>

            <div className="border-t border-border pt-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold uppercase tracking-wide">Evidence Photos</h4>
                <div className="relative">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Camera className="w-4 h-4" /> Add Photo
                  </Button>
                  <input type="file" accept="image/*" capture="environment" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handlePhotoUpload} />
                </div>
              </div>
              
              {photos.length === 0 ? (
                <div className="text-center p-8 border border-dashed border-border rounded-lg text-muted-foreground text-sm bg-card">
                  <Camera className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  At least one photo required to complete job.
                </div>
              ) : (
                <div className="space-y-3">
                  {photos.map((p, idx) => (
                    <div key={idx} className="flex gap-3 bg-card p-3 rounded-lg border border-border items-start">
                      <div className="w-20 h-20 bg-secondary rounded flex items-center justify-center text-xs text-muted-foreground text-center p-2 break-all shrink-0">
                        {p.name}
                      </div>
                      <div className="flex-1 space-y-2">
                        <Input placeholder="Photo caption (e.g. 'Belt replaced')" value={p.caption} onChange={e => updateCaption(idx, e.target.value)} className="h-8 text-sm" />
                        <Button variant="ghost" size="sm" className="h-6 px-2 text-destructive text-xs" onClick={() => removePhoto(idx)}>Remove</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="p-4 border-t border-border bg-card shrink-0">
            <Button 
              className="w-full text-base font-bold uppercase tracking-widest h-14 bg-green-600 hover:bg-green-700 disabled:bg-secondary disabled:text-muted-foreground" 
              disabled={photos.length === 0}
              onClick={handleMarkComplete}
            >
              Complete Job & Earn £{selectedJob?.payout}
            </Button>
            {photos.length === 0 && <p className="text-center text-xs text-destructive mt-2">Requires 1+ photo evidence</p>}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EarningsTab() {
  const { jobs, engineers, currentUser } = useAppContext();
  
  const myJobs = jobs.filter(j => j.engineerId === currentUser?.engineerId);
  const completedJobs = myJobs.filter(j => j.status === 'complete');
  const dispatchedJobs = myJobs.filter(j => j.status === 'dispatched');
  
  const eng = engineers.find(e => e.id === currentUser?.engineerId);
  const pending = dispatchedJobs.reduce((acc, j) => acc + j.payout, 0);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">Earnings & Stats</h2>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-center bg-primary/10 border-primary/30">
          <div className="text-[10px] uppercase tracking-wider text-primary font-bold mb-1">Total Earned</div>
          <div className="text-3xl font-bold font-mono text-primary">£{eng?.totalEarnings.toLocaleString()}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Jobs Complete</div>
          <div className="text-3xl font-bold font-mono">{completedJobs.length}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">In Progress</div>
          <div className="text-3xl font-bold font-mono text-amber-500">{dispatchedJobs.length}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center border-dashed">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Pending Payout</div>
          <div className="text-3xl font-bold font-mono text-muted-foreground">£{pending.toLocaleString()}</div>
        </Card>
      </div>

      <Card className="mt-8 overflow-hidden">
        <div className="p-4 border-b border-border bg-secondary/30">
          <h3 className="font-bold uppercase tracking-wide">Job History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-medium">Job ID</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Site</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium text-center">Status</th>
                <th className="px-4 py-3 text-right">Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myJobs.sort((a,b) => (b.completedDate || 'z').localeCompare(a.completedDate || 'z')).map(job => (
                <tr key={job.id} className="hover:bg-secondary/20">
                  <td className="px-4 py-3 font-mono text-primary">{job.id}</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground">{job.completedDate || '-'}</td>
                  <td className="px-4 py-3 font-medium">{job.site}</td>
                  <td className="px-4 py-3 uppercase text-xs">{job.type}</td>
                  <td className="px-4 py-3 text-center">
                    {job.status === 'complete' ? <Badge variant="success">PAID</Badge> : <Badge variant="warning">PENDING</Badge>}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-foreground">£{job.payout}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
