import React from 'react';
import { useAppContext } from '@/context/AppContext';
import { Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui/core';

export default function OperationsTab() {
  const { lifts, jobs, engineers, compliance } = useAppContext();

  const totalLifts = lifts.length;
  const onlineLifts = lifts.filter(l => l.status === 'online').length;
  const faultLifts = lifts.filter(l => l.status === 'fault').length;
  const openJobs = jobs.filter(j => j.status === 'open').length;
  const availableEngineers = engineers.filter(e => e.status === 'available').length;
  const overdueLOLER = compliance.filter(c => c.status === 'overdue' || c.status === 'no_record').length;

  const KpiTile = ({ label, value, highlight }: { label: string, value: number, highlight?: 'amber' | 'red' | 'green' }) => {
    let colorClass = 'text-foreground';
    if (highlight === 'amber' && value > 0) colorClass = 'text-amber-500';
    if (highlight === 'red' && value > 0) colorClass = 'text-destructive';
    if (highlight === 'green') colorClass = 'text-green-500';

    return (
      <Card className="flex flex-col justify-center p-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{label}</div>
        <div className={`text-4xl font-bold font-mono ${colorClass}`}>{value}</div>
      </Card>
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online': return <Badge variant="success">ONLINE</Badge>;
      case 'fault': return <Badge variant="warning">FAULT</Badge>;
      case 'offline': return <Badge variant="error">OFFLINE</Badge>;
      case 'available': return <Badge variant="success">AVAILABLE</Badge>;
      case 'on-job': return <Badge variant="warning">ON JOB</Badge>;
      case 'open': return <Badge variant="outline" className="text-blue-400 border-blue-400/20">OPEN</Badge>;
      case 'overdue': return <Badge variant="error">OVERDUE</Badge>;
      case 'no_record': return <Badge variant="default">NO RECORD</Badge>;
      default: return <Badge variant="default">{status.toUpperCase()}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Operations Overview</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiTile label="Total Units" value={totalLifts} />
        <KpiTile label="Online" value={onlineLifts} highlight="green" />
        <KpiTile label="Faults" value={faultLifts} highlight="amber" />
        <KpiTile label="Open Jobs" value={openJobs} highlight="amber" />
        <KpiTile label="Available Eng" value={availableEngineers} />
        <KpiTile label="LOLER Overdue" value={overdueLOLER} highlight="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Active Faults</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {lifts.filter(l => l.status === 'fault').length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">No active faults</div>
              ) : (
                lifts.filter(l => l.status === 'fault').map(lift => (
                  <div key={lift.id} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-medium text-primary mb-1">{lift.id}</div>
                      <div className="text-sm">{lift.site}</div>
                      <div className="text-xs text-muted-foreground">{lift.make} {lift.model}</div>
                    </div>
                    {getStatusBadge(lift.status)}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Open Jobs</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {jobs.filter(j => j.status === 'open').length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">No open jobs</div>
              ) : (
                jobs.filter(j => j.status === 'open').slice(0,5).map(job => (
                  <div key={job.id} className="p-4 flex items-center justify-between">
                    <div>
                      <div className="font-mono font-medium text-primary mb-1">{job.id}</div>
                      <div className="text-sm">{job.site}</div>
                      <div className="text-xs text-muted-foreground capitalize">{job.type}</div>
                    </div>
                    {getStatusBadge(job.status)}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engineer Status</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {engineers.map(eng => (
                <div key={eng.id} className="p-4 flex items-center justify-between">
                  <div>
                    <div className="font-medium mb-1">{eng.name}</div>
                    <div className="text-xs text-muted-foreground">{eng.area}</div>
                  </div>
                  {getStatusBadge(eng.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>LOLER Overdue</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {compliance.filter(c => c.status === 'overdue' || c.status === 'no_record').length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">All units compliant</div>
              ) : (
                compliance.filter(c => c.status === 'overdue' || c.status === 'no_record').map(comp => {
                  const lift = lifts.find(l => l.id === comp.liftId);
                  return (
                    <div key={comp.liftId} className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-mono font-medium text-primary mb-1">{comp.liftId}</div>
                        <div className="text-sm">{lift?.site}</div>
                        <div className="text-xs text-muted-foreground">
                          Due: <span className="text-destructive font-mono">{comp.nextDue || 'N/A'}</span>
                        </div>
                      </div>
                      {getStatusBadge(comp.status)}
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
