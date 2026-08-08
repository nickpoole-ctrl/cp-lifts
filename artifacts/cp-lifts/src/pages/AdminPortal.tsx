import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Shield, LogOut, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/core';
import OperationsTab from '@/components/admin/OperationsTab';
import FleetTab from '@/components/admin/FleetTab';
import JobsTab from '@/components/admin/JobsTab';
import EngineersTab from '@/components/admin/EngineersTab';
import LeadsTab from '@/components/admin/LeadsTab';
import PartsTab from '@/components/admin/PartsTab';
import ComplianceTab from '@/components/admin/ComplianceTab';

type Tab = 'operations' | 'fleet' | 'jobs' | 'engineers' | 'leads' | 'parts' | 'compliance';

export default function AdminPortal() {
  const { currentUser, setCurrentUser, jobs, lifts, compliance } = useAppContext();
  const [activeTab, setActiveTab] = useState<Tab>('operations');

  const openJobsCount = jobs.filter(j => j.status === 'open').length;
  const offlineLiftsCount = lifts.filter(l => l.status !== 'online').length;
  const overdueComplianceCount = compliance.filter(c => c.status === 'overdue' || c.status === 'no_record').length;

  const tabs: { id: Tab; label: string; badge?: number | null }[] = [
    { id: 'operations', label: 'Operations' },
    { id: 'fleet', label: 'Fleet', badge: offlineLiftsCount > 0 ? offlineLiftsCount : null },
    { id: 'jobs', label: 'Jobs', badge: openJobsCount > 0 ? openJobsCount : null },
    { id: 'engineers', label: 'Engineers' },
    { id: 'leads', label: 'Leads' },
    { id: 'parts', label: 'Parts' },
    { id: 'compliance', label: 'Compliance', badge: overdueComplianceCount > 0 ? overdueComplianceCount : null },
  ];

  const renderTab = () => {
    switch (activeTab) {
      case 'operations': return <OperationsTab />;
      case 'fleet': return <FleetTab />;
      case 'jobs': return <JobsTab />;
      case 'engineers': return <EngineersTab />;
      case 'leads': return <LeadsTab />;
      case 'parts': return <PartsTab />;
      case 'compliance': return <ComplianceTab />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-sidebar shrink-0">
        <div className="flex h-16 items-center px-4 md:px-6">
          <div className="flex items-center gap-3 w-48 shrink-0">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <ArrowUp className="w-5 h-5 text-primary-foreground stroke-[3]" />
            </div>
            <span className="font-bold uppercase tracking-wide text-lg">CP Lifts</span>
          </div>
          
          <div className="flex-1 overflow-x-auto mx-4 hidden md:flex items-center gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`relative px-4 py-2 text-sm font-medium transition-colors uppercase tracking-wider h-16 flex items-center gap-2
                  ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {tab.label}
                {tab.badge !== null && (
                  <span className="bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0.5 rounded-full min-w-[20px] text-center leading-none">
                    {tab.badge}
                  </span>
                )}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 ml-auto shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-sm">
              <div className="p-1.5 bg-secondary rounded-full">
                <Shield className="w-4 h-4 text-primary" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold leading-none">{currentUser?.name}</span>
                <span className="text-[10px] uppercase text-muted-foreground">System Admin</span>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setCurrentUser(null)} className="h-9 w-9 p-0">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Mobile Tabs */}
        <div className="md:hidden flex overflow-x-auto border-t border-border px-2 scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`relative px-3 py-3 text-xs font-medium whitespace-nowrap uppercase flex items-center gap-1.5
                ${activeTab === tab.id ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {tab.label}
              {tab.badge !== null && (
                <span className="bg-destructive text-destructive-foreground text-[9px] px-1 rounded-full">
                  {tab.badge}
                </span>
              )}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        {renderTab()}
      </main>
    </div>
  );
}
