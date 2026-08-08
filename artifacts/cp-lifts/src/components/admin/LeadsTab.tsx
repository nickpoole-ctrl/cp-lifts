import React, { useState } from 'react';
import { useAppContext, Lead } from '@/context/AppContext';
import { Card, Badge, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function LeadsTab() {
  const { leads, setLeads } = useAppContext();
  const [filter, setFilter] = useState('All');
  
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [newLead, setNewLead] = useState({ company: '', contact: '', phone: '', email: '', estimatedLifts: '', estimatedAnnualValue: '', notes: '' });

  const filteredLeads = leads.filter(l => {
    if (filter === 'All') return true;
    return l.status.toLowerCase() === filter.toLowerCase().replace(' ', '_');
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'new': return 'bg-secondary text-secondary-foreground border-secondary-foreground/20';
      case 'contacted': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'site_visit': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'quoted': return 'bg-primary/10 text-primary border-primary/20';
      case 'won': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'lost': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-secondary text-secondary-foreground border-border';
    }
  };

  const getNextStatus = (current: string): { status: string, label: string } | null => {
    const sequence = ['new', 'contacted', 'site_visit', 'quoted', 'won'];
    const idx = sequence.indexOf(current);
    if (idx >= 0 && idx < sequence.length - 1) {
      return { status: sequence[idx + 1], label: sequence[idx + 1].replace('_', ' ') };
    }
    return null;
  };

  const advanceStatus = (id: string, nextStatus: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: nextStatus as any } : l));
    toast.success('Lead status updated');
  };

  const handleCreateSubmit = () => {
    if (!newLead.company) return;
    const id = `LEAD-${String(leads.length + 1).padStart(3, '0')}`;
    const lead: Lead = {
      id,
      company: newLead.company,
      contact: newLead.contact,
      phone: newLead.phone,
      email: newLead.email,
      status: 'new',
      estimatedLifts: Number(newLead.estimatedLifts) || 0,
      estimatedAnnualValue: Number(newLead.estimatedAnnualValue) || 0,
      notes: newLead.notes
    };
    setLeads(prev => [lead, ...prev]);
    setIsNewLeadOpen(false);
    setNewLead({ company: '', contact: '', phone: '', email: '', estimatedLifts: '', estimatedAnnualValue: '', notes: '' });
    toast.success('Lead created');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Sales Pipeline</h2>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            {['All', 'New', 'Contacted', 'Site Visit', 'Quoted', 'Won', 'Lost'].map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <Button onClick={() => setIsNewLeadOpen(true)}>New Lead</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredLeads.map(lead => {
          const next = getNextStatus(lead.status);
          return (
            <Card key={lead.id} className="flex flex-col border border-border">
              <div className="p-4 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg">{lead.company}</h3>
                  <span className={`px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded border ${getStatusColor(lead.status)}`}>
                    {lead.status.replace('_', ' ')}
                  </span>
                </div>
                
                <div className="text-sm text-muted-foreground mb-4">
                  <div>{lead.contact}</div>
                  <div className="font-mono text-xs mt-0.5">{lead.phone} | {lead.email}</div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4 bg-secondary/30 p-3 rounded-lg border border-border">
                  <div>
                    <div className="text-[10px] uppercase text-muted-foreground tracking-wider">Est. Lifts</div>
                    <div className="font-medium">{lead.estimatedLifts}</div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase text-muted-foreground tracking-wider">Est. Value/Yr</div>
                    <div className="font-mono text-primary font-bold">£{lead.estimatedAnnualValue.toLocaleString()}</div>
                  </div>
                </div>

                <div className="text-sm text-foreground/80 italic">
                  "{lead.notes}"
                </div>
              </div>

              {next && (
                <div className="p-3 border-t border-card-border bg-card-border/20 flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="w-full justify-between font-medium text-xs uppercase tracking-wide border border-dashed border-border"
                    onClick={() => advanceStatus(lead.id, next.status)}
                  >
                    Mark: {next.label} →
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
        {filteredLeads.length === 0 && (
          <div className="col-span-full py-12 text-center text-muted-foreground bg-card rounded-lg border border-border border-dashed">
            No leads found for this stage.
          </div>
        )}
      </div>

      <Dialog open={isNewLeadOpen} onOpenChange={setIsNewLeadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Lead</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input placeholder="Company Name" value={newLead.company} onChange={e => setNewLead({...newLead, company: e.target.value})} />
            <Input placeholder="Contact Name" value={newLead.contact} onChange={e => setNewLead({...newLead, contact: e.target.value})} />
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="Phone" value={newLead.phone} onChange={e => setNewLead({...newLead, phone: e.target.value})} />
              <Input placeholder="Email" value={newLead.email} onChange={e => setNewLead({...newLead, email: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Est. Lifts" value={newLead.estimatedLifts} onChange={e => setNewLead({...newLead, estimatedLifts: e.target.value})} />
              <Input type="number" placeholder="Est. Annual £" value={newLead.estimatedAnnualValue} onChange={e => setNewLead({...newLead, estimatedAnnualValue: e.target.value})} />
            </div>
            <textarea 
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="Notes..."
              value={newLead.notes}
              onChange={e => setNewLead({...newLead, notes: e.target.value})}
            />
            <Button className="w-full mt-2" onClick={handleCreateSubmit} disabled={!newLead.company}>Add Lead</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
