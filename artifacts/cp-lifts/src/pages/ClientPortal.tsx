import React, { useState } from 'react';
import { useAppContext, Job } from '@/context/AppContext';
import { LogOut, ArrowUp, Building2, AlertTriangle, CheckCircle, ClipboardList, Camera } from 'lucide-react';
import { Button, Card, Badge, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

type Tab = 'lifts' | 'history' | 'compliance';

export default function ClientPortal() {
  const { currentUser, setCurrentUser, lifts, jobs } = useAppContext();
  const [activeTab, setActiveTab] = useState<Tab>('lifts');
  
  const [isCalloutOpen, setIsCalloutOpen] = useState(false);
  const [calloutData, setCalloutData] = useState({ liftId: '', description: '', priority: 'standard' });
  const { setJobs } = useAppContext();

  const myLifts = lifts.filter(l => l.client === currentUser?.clientCompany);
  const hasIssues = myLifts.some(l => l.status === 'fault' || l.status === 'offline');

  const handleRequestCallout = () => {
    if (!calloutData.liftId || !calloutData.description) return;
    const lift = myLifts.find(l => l.id === calloutData.liftId);
    if (!lift) return;

    const id = `JOB-${String(jobs.length + 1).padStart(4, '0')}`;
    const job: Job = {
      id,
      liftId: lift.id,
      site: lift.site,
      client: lift.client,
      type: 'fault',
      priority: calloutData.priority as any,
      status: 'open',
      description: calloutData.description,
      payout: calloutData.priority === 'urgent' ? 200 : 150
    };

    setJobs(prev => [job, ...prev]);
    setIsCalloutOpen(false);
    setCalloutData({ liftId: '', description: '', priority: 'standard' });
    toast.success('Callout request submitted — our team will be in touch shortly.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-sidebar shrink-0">
        <div className="flex h-16 items-center px-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <ArrowUp className="w-5 h-5 text-primary-foreground stroke-[3]" />
            </div>
            <span className="font-bold uppercase tracking-wide text-lg hidden sm:inline">Client Portal</span>
          </div>

          <div className="flex gap-1 md:gap-2">
            {[
              { id: 'lifts', label: 'My Lifts', icon: Building2 },
              { id: 'history', label: 'History', icon: ClipboardList },
              { id: 'compliance', label: 'Compliance', icon: CheckCircle }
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
            <Button variant="primary" size="sm" className="hidden sm:flex uppercase tracking-widest text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black" onClick={() => setIsCalloutOpen(true)}>
              Request Callout
            </Button>
            <div className="hidden md:flex flex-col items-end border-l border-border pl-3">
              <span className="font-semibold text-sm leading-tight">{currentUser?.name}</span>
              <span className="text-[10px] text-muted-foreground uppercase">{currentUser?.clientCompany}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentUser(null)} className="h-9 w-9 p-0 ml-1">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {hasIssues && activeTab === 'lifts' && (
            <div className="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center gap-3 font-semibold">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>One or more of your units requires attention. Review unit status below.</span>
            </div>
          )}
          
          <div className="sm:hidden mb-6">
            <Button className="w-full uppercase tracking-widest font-bold bg-amber-500 hover:bg-amber-600 text-black" onClick={() => setIsCalloutOpen(true)}>
              Request Callout
            </Button>
          </div>

          {activeTab === 'lifts' && <MyLiftsTab />}
          {activeTab === 'history' && <HistoryTab />}
          {activeTab === 'compliance' && <ComplianceTab />}
        </div>
      </main>

      <Dialog open={isCalloutOpen} onOpenChange={setIsCalloutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Callout</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">Select Unit</label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-mono"
                value={calloutData.liftId}
                onChange={e => setCalloutData({...calloutData, liftId: e.target.value})}
              >
                <option value="">-- Select a unit --</option>
                {myLifts.map(l => (
                  <option key={l.id} value={l.id}>{l.id} - {l.site}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">Priority</label>
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                value={calloutData.priority}
                onChange={e => setCalloutData({...calloutData, priority: e.target.value})}
              >
                <option value="standard">Standard (Next Available)</option>
                <option value="urgent">Urgent (4hr SLA)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1">Issue Description</label>
              <textarea 
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Describe the issue..."
                value={calloutData.description}
                onChange={e => setCalloutData({...calloutData, description: e.target.value})}
              />
            </div>
            <Button className="w-full text-black bg-amber-500 hover:bg-amber-600 font-bold uppercase tracking-wider mt-2" onClick={handleRequestCallout} disabled={!calloutData.liftId || !calloutData.description}>
              Submit Request
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MyLiftsTab() {
  const { lifts, currentUser, compliance } = useAppContext();
  const myLifts = lifts.filter(l => l.client === currentUser?.clientCompany);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">My Lifts</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myLifts.map(lift => {
          const comp = compliance.find(c => c.liftId === lift.id);
          const isOverdue = comp?.status === 'overdue' || comp?.status === 'no_record';
          
          return (
            <Card key={lift.id} className="p-5 flex flex-col relative overflow-hidden border border-border">
              {lift.status === 'fault' && <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>}
              {lift.status === 'offline' && <div className="absolute top-0 left-0 w-1 h-full bg-destructive"></div>}
              {lift.status === 'online' && <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>}

              <div className="flex justify-between items-start mb-4 ml-2">
                <div>
                  <div className="text-3xl font-bold font-mono text-primary tracking-tight leading-none mb-1">{lift.id}</div>
                  <div className="font-semibold text-lg">{lift.site}</div>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-secondary/50 border border-border">
                  <div className={`w-2 h-2 rounded-full ${lift.status === 'online' ? 'bg-green-500' : lift.status === 'fault' ? 'bg-amber-500 animate-pulse' : 'bg-destructive'}`}></div>
                  <span className="text-[10px] uppercase font-bold tracking-wider">{lift.status}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-4 text-sm ml-2 bg-secondary/20 p-4 rounded-lg border border-border">
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Make & Model</div>
                  <div className="font-medium">{lift.make} {lift.model}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Emergency No.</div>
                  <div className="font-mono text-xs">{lift.emergencyNumber}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">Last Test Call</div>
                  <div className="font-mono text-muted-foreground text-xs">{lift.lastTest}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-muted-foreground tracking-wider mb-0.5">LOLER Status</div>
                  <div className="font-medium flex items-center gap-1">
                    {isOverdue ? <AlertTriangle className="w-3 h-3 text-destructive" /> : <CheckCircle className="w-3 h-3 text-green-500" />}
                    <span className={isOverdue ? 'text-destructive font-bold' : 'text-green-500'}>
                      {comp?.nextDue || 'OVERDUE'}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function HistoryTab() {
  const { jobs, currentUser } = useAppContext();
  const myJobs = jobs.filter(j => j.client === currentUser?.clientCompany);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">Service History</h2>
      
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-medium">Job ID</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Unit ID</th>
                <th className="px-4 py-3 font-medium">Site</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Date</th>
                <th className="px-4 py-3 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myJobs.sort((a,b) => (b.completedDate || 'z').localeCompare(a.completedDate || 'z')).map(job => (
                <tr key={job.id} className="hover:bg-secondary/20">
                  <td className="px-4 py-3 font-mono text-primary font-medium">{job.id}</td>
                  <td className="px-4 py-3 font-mono text-muted-foreground hidden sm:table-cell">{job.liftId || '-'}</td>
                  <td className="px-4 py-3 font-medium">{job.site}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="uppercase text-[10px]">{job.type}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {job.status === 'complete' ? <Badge variant="success" className="gap-1"><CheckCircle className="w-3 h-3"/> COMPLETE</Badge> : 
                     job.status === 'dispatched' ? <Badge variant="warning">IN PROGRESS</Badge> : 
                     <Badge variant="default">OPEN</Badge>}
                  </td>
                  <td className="px-4 py-3 font-mono text-muted-foreground hidden md:table-cell">{job.completedDate || '-'}</td>
                  <td className="px-4 py-3 text-right">
                    {job.status === 'complete' && job.photos && job.photos.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground bg-secondary px-2 py-1 rounded">
                        <Camera className="w-3 h-3" /> {job.photos.length}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ComplianceTab() {
  const { compliance, lifts, currentUser, jobs, setJobs } = useAppContext();
  
  const myLifts = lifts.filter(l => l.client === currentUser?.clientCompany);
  const myComp = compliance.filter(c => myLifts.some(l => l.id === c.liftId));

  const compliant = myComp.filter(c => c.status === 'compliant').length;
  const dueSoon = myComp.filter(c => c.status === 'due_soon').length;
  const overdue = myComp.filter(c => c.status === 'overdue').length;
  const noRecord = myComp.filter(c => c.status === 'no_record').length;

  const handleRequestInspection = (liftId: string) => {
    const lift = myLifts.find(l => l.id === liftId);
    if (!lift) return;
    const id = `JOB-${String(jobs.length + 1).padStart(4, '0')}`;
    const job: Job = {
      id, liftId, site: lift.site, client: lift.client, type: 'loler_inspection', priority: 'standard', status: 'open', description: `LOLER Inspection requested for ${liftId}`, payout: 100
    };
    setJobs(prev => [job, ...prev]);
    toast.success(`Inspection requested for ${liftId}`);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold uppercase tracking-tight mb-4">LOLER Compliance</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 flex flex-col justify-center border-l-2 border-l-green-500">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Compliant</div>
          <div className="text-3xl font-bold font-mono text-green-500">{compliant}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center border-l-2 border-l-amber-500">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Due Soon</div>
          <div className="text-3xl font-bold font-mono text-amber-500">{dueSoon}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center border-l-2 border-l-destructive">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Overdue</div>
          <div className="text-3xl font-bold font-mono text-destructive">{overdue}</div>
        </Card>
        <Card className="p-4 flex flex-col justify-center border-l-2 border-l-muted">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">No Record</div>
          <div className="text-3xl font-bold font-mono text-muted-foreground">{noRecord}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {myComp.map(comp => {
          const lift = myLifts.find(l => l.id === comp.liftId);
          const needsInspection = comp.status === 'overdue' || comp.status === 'no_record';
          
          return (
            <Card key={comp.liftId} className={`p-5 flex flex-col border ${needsInspection ? 'border-destructive/50 bg-destructive/5' : 'border-border'}`}>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="font-mono text-lg font-bold text-primary">{comp.liftId}</div>
                  <div className="font-medium text-sm">{lift?.site}</div>
                </div>
                {comp.status === 'compliant' ? <Badge variant="success">COMPLIANT</Badge> :
                 comp.status === 'due_soon' ? <Badge variant="warning">DUE SOON</Badge> :
                 comp.status === 'overdue' ? <Badge variant="error">OVERDUE</Badge> :
                 <Badge variant="default">NO RECORD</Badge>}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm bg-background p-3 rounded border border-border mb-4">
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground block mb-0.5">Last Insp.</span>
                  <span className="font-mono">{comp.lastInspection || '-'}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted-foreground block mb-0.5">Next Due</span>
                  <span className={`font-mono font-bold ${needsInspection ? 'text-destructive' : 'text-foreground'}`}>{comp.nextDue || '-'}</span>
                </div>
              </div>

              {needsInspection && (
                <Button variant="outline" className="w-full border-destructive/50 text-destructive hover:bg-destructive hover:text-white" onClick={() => handleRequestInspection(comp.liftId)}>
                  Request Inspection
                </Button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
