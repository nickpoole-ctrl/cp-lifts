import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, Badge, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ComplianceTab() {
  const { compliance, setCompliance, lifts } = useAppContext();
  
  const [inspectTarget, setInspectTarget] = useState<string | null>(null);
  const [competentPerson, setCompetentPerson] = useState('');
  // Object storing checklist responses keyed by question index 0-32
  const [checklist, setChecklist] = useState<Record<number, 'pass' | 'fail' | 'na'>>({});

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'compliant': return <Badge variant="success">COMPLIANT</Badge>;
      case 'due_soon': return <Badge variant="warning">DUE SOON</Badge>;
      case 'overdue': return <Badge variant="error" className="gap-1"><AlertTriangle className="w-3 h-3" /> OVERDUE</Badge>;
      case 'no_record': return <Badge variant="default">NO RECORD</Badge>;
      default: return <Badge variant="default">{status.toUpperCase()}</Badge>;
    }
  };

  const getResultBadge = (result: string | null) => {
    if (result === 'pass') return <span className="text-green-500 font-bold uppercase text-xs">PASS</span>;
    if (result === 'fail') return <span className="text-destructive font-bold uppercase text-xs">FAIL</span>;
    return <span className="text-muted-foreground uppercase text-xs">-</span>;
  };

  const checklistSections = [
    { title: "Pre-Inspection", items: [
      "Previous examination certificates reviewed",
      "Maintenance records inspected",
      "Lift isolated and locked out",
      "Shaft clear of obstructions"
    ]},
    { title: "Structural", items: [
      "Car frame and sling — no cracks or deformation",
      "Guide rails — secure and aligned",
      "Buffers — condition and clearance",
      "Counterweight — guide shoes and fixings",
      "Pit — dry, clean, free of unauthorised items"
    ]},
    { title: "Safety Devices", items: [
      "Governor — function test",
      "Safety gear — condition and test",
      "Overspeed governor rope — condition",
      "Pit stop switch — operational",
      "Top of car stop switch — operational"
    ]},
    { title: "Doors", items: [
      "Car doors — operation and interlock",
      "Landing doors — operation and interlock",
      "Door reversal devices — tested",
      "Door operator — condition and fixings"
    ]},
    { title: "Emergency Systems", items: [
      "Alarm bell — tested",
      "Emergency lighting — tested",
      "Autodialer (Memcom/Avire) — call test passed",
      "Emergency evacuation procedure posted"
    ]},
    { title: "Electrical", items: [
      "Control panel — condition and labelling",
      "Earth continuity — confirmed",
      "Emergency stop devices — tested",
      "Lighting circuits — functional"
    ]},
    { title: "Function Tests", items: [
      "Normal operation — smooth, level stopping",
      "Overload device — tested",
      "Final limit switches — tested",
      "Landing accuracy — within ±10mm"
    ]},
    { title: "Compliance", items: [
      "Examination report to be issued within 28 days",
      "Defects notified to dutyholder",
      "Certificate to be retained minimum 2 years"
    ]}
  ];

  const totalItems = 33; // 4+5+5+4+4+4+4+3
  const answeredItems = Object.keys(checklist).length;
  const isSubmitReady = answeredItems === totalItems && competentPerson.trim() !== '';

  const getGlobalIndex = (sectionIdx: number, itemIdx: number) => {
    let count = 0;
    for (let i = 0; i < sectionIdx; i++) {
      count += checklistSections[i].items.length;
    }
    return count + itemIdx;
  };

  const handleInspectClick = (liftId: string) => {
    setInspectTarget(liftId);
    setCompetentPerson('');
    setChecklist({});
  };

  const handleSubmitExamination = () => {
    if (!inspectTarget) return;

    const hasFailures = Object.values(checklist).includes('fail');
    const result = hasFailures ? 'fail' : 'pass';
    const status = hasFailures ? 'overdue' : 'compliant'; // Fail keeps it non-compliant
    
    const todayStr = new Date().toISOString().split('T')[0];
    const nextDueObj = new Date();
    nextDueObj.setMonth(nextDueObj.getMonth() + 6);
    const nextDueStr = nextDueObj.toISOString().split('T')[0];

    setCompliance(prev => prev.map(c => 
      c.liftId === inspectTarget 
        ? { ...c, lastInspection: todayStr, result, status, nextDue: nextDueStr }
        : c
    ));

    toast.success(`LOLER examination submitted for ${inspectTarget}`);
    setInspectTarget(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold uppercase tracking-tight">LOLER Compliance</h2>
      </div>

      <Card className="overflow-hidden border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-medium">Unit ID</th>
                <th className="px-4 py-3 font-medium">Site</th>
                <th className="px-4 py-3 font-medium">Last Insp.</th>
                <th className="px-4 py-3 font-medium">Next Due</th>
                <th className="px-4 py-3 font-medium text-center">Result</th>
                <th className="px-4 py-3 font-medium text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {compliance.map(comp => {
                const lift = lifts.find(l => l.id === comp.liftId);
                const isOverdue = comp.status === 'overdue';
                return (
                  <tr key={comp.liftId} className={`transition-colors ${isOverdue ? 'bg-destructive/5' : 'hover:bg-secondary/20'}`}>
                    <td className="px-4 py-3 font-mono text-primary font-medium">{comp.liftId}</td>
                    <td className="px-4 py-3 font-medium">{lift?.site}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">{comp.lastInspection || '-'}</td>
                    <td className={`px-4 py-3 font-mono ${isOverdue ? 'text-destructive font-bold' : 'text-muted-foreground'}`}>{comp.nextDue || '-'}</td>
                    <td className="px-4 py-3 text-center">{getResultBadge(comp.result)}</td>
                    <td className="px-4 py-3 text-center">{getStatusBadge(comp.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => handleInspectClick(comp.liftId)}>
                        Inspect
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={!!inspectTarget} onOpenChange={(open) => !open && setInspectTarget(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 gap-0">
          <div className="p-6 border-b border-border bg-card shrink-0">
            <DialogHeader>
              <DialogTitle className="text-xl">LOLER Thorough Examination — <span className="font-mono text-primary">{inspectTarget}</span></DialogTitle>
            </DialogHeader>
            <div className="mt-4 flex gap-4 items-center">
              <div className="flex-1">
                <div className="text-xs uppercase text-muted-foreground mb-1 tracking-wider">Progress</div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300" 
                    style={{ width: `${(answeredItems / totalItems) * 100}%` }}
                  />
                </div>
                <div className="text-xs font-mono text-muted-foreground mt-1 text-right">{answeredItems} / {totalItems}</div>
              </div>
              <div className="w-1/3">
                <Input 
                  placeholder="Competent Person Name" 
                  value={competentPerson} 
                  onChange={e => setCompetentPerson(e.target.value)} 
                  className="bg-background"
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-background">
            {checklistSections.map((section, sIdx) => (
              <div key={section.title}>
                <h3 className="font-bold text-lg border-b border-border pb-2 mb-4 text-primary">{section.title}</h3>
                <div className="space-y-3">
                  {section.items.map((item, iIdx) => {
                    const gIdx = getGlobalIndex(sIdx, iIdx);
                    const val = checklist[gIdx];
                    return (
                      <div key={item} className="flex justify-between items-center p-3 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors">
                        <span className="text-sm flex-1">{item}</span>
                        <div className="flex gap-1 ml-4 shrink-0">
                          <button 
                            className={`px-3 py-1 rounded text-xs font-bold transition-colors ${val === 'pass' ? 'bg-green-500 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary-foreground hover:text-background'}`}
                            onClick={() => setChecklist(prev => ({...prev, [gIdx]: 'pass'}))}
                          >PASS</button>
                          <button 
                            className={`px-3 py-1 rounded text-xs font-bold transition-colors ${val === 'fail' ? 'bg-destructive text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary-foreground hover:text-background'}`}
                            onClick={() => setChecklist(prev => ({...prev, [gIdx]: 'fail'}))}
                          >FAIL</button>
                          <button 
                            className={`px-3 py-1 rounded text-xs font-bold transition-colors ${val === 'na' ? 'bg-blue-500 text-white' : 'bg-secondary text-muted-foreground hover:bg-secondary-foreground hover:text-background'}`}
                            onClick={() => setChecklist(prev => ({...prev, [gIdx]: 'na'}))}
                          >N/A</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-border bg-card shrink-0 flex justify-end">
            <Button 
              size="lg" 
              className="px-8 font-bold tracking-wide uppercase" 
              disabled={!isSubmitReady}
              onClick={handleSubmitExamination}
            >
              Submit Examination
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
