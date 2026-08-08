import React, { useState } from 'react';
import { useAppContext, Lift } from '@/context/AppContext';
import { Card, Badge, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PenSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function FleetTab() {
  const { lifts, setLifts } = useAppContext();
  const [filterMake, setFilterMake] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedLifts, setSelectedLifts] = useState<Set<string>>(new Set());

  // Reprogram modal state
  const [isReprogramModalOpen, setIsReprogramModalOpen] = useState(false);
  const [reprogramTarget, setReprogramTarget] = useState<Lift | 'bulk' | null>(null);
  const [newEmergencyNumber, setNewEmergencyNumber] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const makes = ['All', ...Array.from(new Set(lifts.map(l => l.make)))];

  const filteredLifts = lifts.filter(l => {
    if (filterMake !== 'All' && l.make !== filterMake) return false;
    if (filterStatus !== 'All' && l.status.toLowerCase() !== filterStatus.toLowerCase()) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online': return <Badge variant="success">ONLINE</Badge>;
      case 'fault': return <Badge variant="warning">FAULT</Badge>;
      case 'offline': return <Badge variant="error">OFFLINE</Badge>;
      default: return <Badge variant="default">{status.toUpperCase()}</Badge>;
    }
  };

  const toggleSelectAll = () => {
    if (selectedLifts.size === filteredLifts.length) {
      setSelectedLifts(new Set());
    } else {
      setSelectedLifts(new Set(filteredLifts.map(l => l.id)));
    }
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedLifts);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedLifts(next);
  };

  const handleReprogramClick = (lift: Lift) => {
    setReprogramTarget(lift);
    setNewEmergencyNumber(lift.emergencyNumber);
    setIsReprogramModalOpen(true);
  };

  const handleBulkReprogramClick = () => {
    setReprogramTarget('bulk');
    setNewEmergencyNumber('');
    setIsReprogramModalOpen(true);
  };

  const executeReprogram = async () => {
    if (!newEmergencyNumber) return;
    setIsUpdating(true);
    toast.info("Connecting to units for reprogramming...");

    // Simulate 2s delay
    await new Promise(r => setTimeout(r, 2000));

    if (reprogramTarget === 'bulk') {
      setLifts(prev => prev.map(l => 
        selectedLifts.has(l.id) ? { ...l, emergencyNumber: newEmergencyNumber } : l
      ));
      toast.success(`Emergency numbers updated for ${selectedLifts.size} units.`);
      setSelectedLifts(new Set());
    } else if (reprogramTarget) {
      setLifts(prev => prev.map(l => 
        l.id === reprogramTarget.id ? { ...l, emergencyNumber: newEmergencyNumber } : l
      ));
      toast.success(`Emergency number updated for ${reprogramTarget.id}`);
    }

    setIsUpdating(false);
    setIsReprogramModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Fleet Directory</h2>
        
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {selectedLifts.size > 0 && (
            <Button variant="primary" onClick={handleBulkReprogramClick} className="mr-2 animate-in fade-in zoom-in duration-200">
              Reprogram Selected ({selectedLifts.size})
            </Button>
          )}
          
          <select 
            className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none"
            value={filterMake}
            onChange={e => setFilterMake(e.target.value)}
          >
            {makes.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          
          <select 
            className="bg-input border-border text-sm rounded-md px-3 py-2 text-foreground focus:ring-1 focus:ring-ring outline-none"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="online">Online</option>
            <option value="fault">Fault</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedLifts.size === filteredLifts.length && filteredLifts.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-input bg-background text-primary focus:ring-primary"
                  />
                </th>
                <th className="px-4 py-3 font-medium">Unit ID</th>
                <th className="px-4 py-3 font-medium">Site</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell">Client</th>
                <th className="px-4 py-3 font-medium hidden lg:table-cell">Make / Model</th>
                <th className="px-4 py-3 font-medium">Emergency No.</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Last Test</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredLifts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">No lifts match the filters.</td>
                </tr>
              ) : (
                filteredLifts.map(lift => (
                  <tr key={lift.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3">
                      <input 
                        type="checkbox" 
                        checked={selectedLifts.has(lift.id)}
                        onChange={() => toggleSelect(lift.id)}
                        className="rounded border-input bg-background text-primary focus:ring-primary"
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-primary font-medium">{lift.id}</td>
                    <td className="px-4 py-3 font-medium">{lift.site}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{lift.client}</td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <span className="text-foreground">{lift.make}</span>
                      <span className="text-muted-foreground ml-1">{lift.model}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{lift.emergencyNumber}</td>
                    <td className="px-4 py-3">{getStatusBadge(lift.status)}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{lift.lastTest}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleReprogramClick(lift)} title="Reprogram">
                        <PenSquare className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={isReprogramModalOpen} onOpenChange={setIsReprogramModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reprogramTarget === 'bulk' 
                ? `Reprogram Emergency Number — ${selectedLifts.size} Units`
                : `Reprogram Emergency Number — ${(reprogramTarget as Lift)?.id}`}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-2">New Emergency Autodial Number</label>
              <Input 
                value={newEmergencyNumber}
                onChange={e => setNewEmergencyNumber(e.target.value)}
                placeholder="+44 800..."
                className="font-mono"
                disabled={isUpdating}
              />
            </div>
            <Button 
              className="w-full" 
              onClick={executeReprogram} 
              disabled={isUpdating || !newEmergencyNumber}
            >
              {isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : 'Update'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
