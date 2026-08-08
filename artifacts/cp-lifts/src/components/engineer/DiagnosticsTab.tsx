import React, { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle, Search, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Input } from '@/components/ui/core';

// ─── DATA TYPES ──────────────────────────────────────────────────────────────

interface FaultEntry {
  code: string;
  name: string;
  description: string;
  resettable?: boolean;
}

interface BrandData {
  id: string;
  name: string;
  shortName: string;
  tier: 1 | 2;
  controllers?: string;
  source?: string;
  notes?: string[];
  faults: FaultEntry[];
}

// ─── KONE LCE DATA (TIER 1 — VERIFIED) ────────────────────────────────────

const KONE_FAULTS: FaultEntry[] = [
  { code: 'E-04', name: 'Drive Unit Fault', description: 'General drive unit fault. Check drive unit status display and error log. Inspect power supply connections.' },
  { code: 'E-05', name: 'Drive Overcurrent', description: 'Motor phase overcurrent detected. Check motor winding resistance and drive unit current limits.' },
  { code: 'E-06', name: 'Drive Overvoltage', description: 'DC bus voltage exceeded upper threshold. Check mains supply and braking resistor.' },
  { code: 'E-07', name: 'Drive Undervoltage', description: 'DC bus voltage below minimum threshold. Check mains voltage and supply fuses.' },
  { code: 'E-08', name: 'Drive Overtemperature', description: 'Drive unit or motor temperature too high. Check cooling fans, ambient temperature, and load conditions.' },
  { code: 'E-10', name: 'Motor Thermal Protection', description: 'Motor thermistor or thermal relay activated. Allow motor to cool and check for overloading.' },
  { code: 'E-14', name: 'Safety Circuit Open', description: 'Safety chain break detected. Inspect all safety contacts: buffers, governors, door contacts, pit stop switch.' },
  { code: 'E-15', name: 'Final Limit Switch', description: 'Terminal deceleration or final limit switch operated. Check car position and limit switch settings.' },
  { code: 'E-16', name: 'Door Lock Chain Open', description: 'One or more landing or car door locks open during travel. Inspect all door interlock contacts.' },
  { code: 'E-17', name: 'Door Open Timeout', description: 'Door failed to close within the permitted time. Check door operator, interlock, and obstruction detection.' },
  { code: 'E-18', name: 'Door Close Timeout', description: 'Door failed to open within the permitted time. Check door operator motor, limit switches, and mechanical obstructions.' },
  { code: 'E-22', name: 'Rope Slack Contact', description: 'Rope slack or rope break switch activated. Inspect suspension ropes and rope tension. Do not reset without full rope inspection.' },
  { code: 'E-23', name: 'Governor Rope Switch', description: 'Governor rope tension switch activated. Check governor rope and tensioning sheave.' },
  { code: 'E-25', name: 'Safety Gear Activated', description: 'Mechanical safety gear tripped. Full inspection required before reset. Do not reset without engineer sign-off.' },
  { code: 'E-30', name: 'Buffer Contact Open', description: 'Pit buffer safety contact open. Inspect buffers and contacts. Ensure car is not on buffers.' },
  { code: 'E-32', name: 'Phase Failure / Sequence', description: 'Mains supply phase lost or incorrect phase sequence detected. Check main supply and phase monitoring relay.' },
  { code: 'E-33', name: 'Motor Encoder Fault', description: 'Encoder signal lost or out of range. Check encoder cable, connections, and encoder unit on motor.' },
  { code: 'E-40', name: 'Levelling Error', description: 'Car unable to reach floor level within tolerance. Check encoder, floor selector, and mechanical alignment.' },
  { code: 'E-41', name: 'Floor Selector Error', description: 'Floor position signal inconsistent. Inspect floor selector tape, vane sensors, and shaft wiring.' },
  { code: 'E-44', name: 'Car Door Contact Fault', description: 'Car door electrical contact open or inconsistent. Inspect car door interlock and wiring harness.' },
  { code: 'E-50', name: 'Mainline Contactor Fault', description: 'Mainline contactor welded or failed to close. Inspect contactor, coil, and auxiliary contacts.' },
  { code: 'E-52', name: 'Brake Contactor Fault', description: 'Brake contactors did not operate correctly. Inspect brake contactors and brake coil resistance.' },
  { code: 'E-55', name: 'Brake Confirmation Fault', description: 'Brake feedback switches do not confirm brake release or application. Inspect mechanical brake and switches.' },
  { code: 'E-60', name: 'Emergency Power Operation', description: 'Lift running on emergency/battery power. Normal when ARD active. Check mains supply on restoration.' },
  { code: 'E-64', name: 'Rescue Operation Active', description: 'ARD (Automatic Rescue Device) rescue operation in progress or incomplete. Check ARD battery and mains.' },
  { code: 'E-70', name: 'Controller Communication Loss', description: 'Loss of communication between LCE controller boards. Check CAN bus connections and termination resistors.' },
  { code: 'E-72', name: 'Inspection Mode Active', description: 'Inspection (service) switch enabled on car roof or pit. Disable inspection switch to return to normal service.' },
  { code: 'E-75', name: 'Fire Service Active', description: 'Fire recall or fire service mode activated. Check fire alarm panel and recall switch status.' },
  { code: 'E-80', name: 'Overload', description: 'Car weight exceeds rated load. Car will not depart until load reduced. Check load weighing device calibration.' },
  { code: 'E-82', name: 'Anti-Nuisance Active', description: 'Anti-nuisance cancellation triggered by multiple unloaded car calls. Normal operation — car calls cleared.' },
  { code: 'E-85', name: 'COP/LOP Communication Fault', description: 'Car or landing operating panel communication error. Check bus wiring and panel connections.' },
  { code: 'E-90', name: 'Autodialer / Alarm Fault', description: 'Lift alarm phone or autodialer (Memcom/Avire) communication fault. Test alarm call and check line connection.' },
  { code: 'E-92', name: 'Power Failure', description: 'Mains power interruption detected. Check main supply. Car should have returned to designated floor if ARD fitted.' },
  { code: 'E-95', name: 'Parameter Checksum Error', description: 'EEPROM or parameter memory checksum mismatch. Download parameters from backup or contact KONE service.' },
  { code: 'E-99', name: 'System Reset', description: 'Controller has performed a system reset. Check event log for preceding fault codes that may have caused the reset.' },
];

// ─── TVC ETHOS / ETHOS TWO / HYLOGIC DATA (TIER 1 — VERIFIED) ──────────────

const MANUALLY_RESETTABLE = new Set([
  'DJR Tripped', 'Multi Lev Err', 'Multi Hed Err', 'LU/LD/DZ Lost',
  'Miss BFR/TFR', 'TFL Shutdown', 'TU Limit Flt', 'Lock Short',
  'VCOM Rep.Flt', 'Brake Conf Er', 'Valv Tst Fail', 'Out of DZ Stp',
  'MC Stuck', 'Safe Gear Flt'
]);

const TVC_FAULTS: FaultEntry[] = [
  { code: '110% Overload', name: '110% Overload', description: 'Car is overloaded, WS110 input active.' },
  { code: 'BFR/TFR Error', name: 'BFR/TFR Error', description: 'Top and bottom floor position reset error. BFR and TFR inputs indicate the lift at the top and bottom.' },
  { code: 'Brake Conf Er', name: 'Brake Confirmation Error', description: 'Multiple brake confirmation errors reported. Reset via Toolbox menu.', resettable: true },
  { code: 'Call Transfer', name: 'Call Transfer', description: 'Landing calls transferred or cancelled; the car has been delayed.' },
  { code: 'Car Call Req', name: 'Car Call Required', description: 'A car call is needed to reset a fault condition.' },
  { code: 'Car Net. Fail', name: 'Car Network Failure', description: 'Serial call car network has failed. Door node or car node not functioning.' },
  { code: 'Car Push Flt', name: 'Car Push Fault', description: 'Lost CPF (Car Push Feed) input.' },
  { code: 'DJR Tripped', name: 'Double Journey Timer Tripped', description: 'Double journey timer expired. Reset via the Toolbox menu.', resettable: true },
  { code: 'Dor Limit Err', name: 'Door Limit Error', description: 'Front or rear door limit error; contradictory DOL/DCL input states.' },
  { code: 'Drive Fault', name: 'Drive Fault', description: 'Drive fault bit set within serial drive.' },
  { code: 'Drv Coms Fail', name: 'Drive Communications Failure', description: 'Communication between Ethos and Drive failed.' },
  { code: 'E2 Corrupt', name: 'Parameter Memory Corruption', description: 'Parameter memory (EEPROM) corruption detected.' },
  { code: 'E-SE Map Err', name: 'E-SE Shaft Map Error', description: 'E-SE shaft map error — shaft encoder mapping mismatch.' },
  { code: 'ESUP No Duty', name: 'Emergency Supply — Not Duty Car', description: 'Emergency supply active but this is not the duty car in a group.' },
  { code: 'FDr Close Flt', name: 'Front Door Close Fault', description: 'Front door close protection timeout; front doors have failed to close fully.' },
  { code: 'F-Dr Open Flt', name: 'Front Door Open Fault', description: 'Front door open protection timeout; front doors have failed to open fully.' },
  { code: 'Frnt Door Jam', name: 'Front Door Jam', description: 'Front door unable to fully open or fully close.' },
  { code: 'Land Push Flt', name: 'Landing Push Fault', description: 'Lost LPF (Landing Push Feed) input.' },
  { code: 'Lnd Net. Fail', name: 'Landing Network Failure', description: 'Serial call landing network has failed. More than 50% of nodes lost.' },
  { code: 'Lift Alert Sig', name: 'Lift Alert Signal', description: 'Unintentional movement detection active.' },
  { code: 'Lift in Serv.', name: 'Lift in Service', description: 'Lift is in service. This is a normal status indicator, not a fault.' },
  { code: 'Lock Short', name: 'Gate Lock Short', description: 'Front or rear gate lock short detected. Reset via Toolbox menu.', resettable: true },
  { code: 'Low Pressure', name: 'Low Pressure', description: 'Low hydraulic pressure indicated.' },
  { code: 'LTLR Tripped', name: 'Low-Speed Protection Timer Tripped', description: 'Low speed protection timer tripped.' },
  { code: 'LU/LD/DZ Lost', name: 'Leveller / Door Zone Input Lost', description: 'LU, LD or DZ input lost whilst stationary. Reset via Toolbox menu.', resettable: true },
  { code: 'MC Stuck', name: 'Main Contactor Stuck', description: 'The main contactor is stuck in the closed position. Reset via Toolbox menu.', resettable: true },
  { code: 'Miss BFR/TFR', name: 'Missing BFR/TFR Resets', description: 'Missing BFR/TFR position resets. Reset via Toolbox menu.', resettable: true },
  { code: 'MMI Serv Actv', name: 'MMI Service Active', description: 'A service mode has been activated via the MMI (controller display/keypad).' },
  { code: 'MRT Tripped', name: 'Motor / Motor-Room Over-Temperature', description: 'Motor or motor-room over-temperature; MRT input activated.' },
  { code: 'Multi Hed Err', name: 'Multiple Head Errors', description: 'Multiple head errors detected. Reset via Toolbox menu.', resettable: true },
  { code: 'Multi Lev Err', name: 'Multiple Leveller Errors', description: 'Multiple leveller errors detected. Reset via Toolbox menu.', resettable: true },
  { code: 'Multi PreLock', name: 'Multi-Prelock Failure', description: 'Multi-prelock failure; door has failed to lock on a number of occasions.' },
  { code: 'MultiStart Er', name: 'Multi-Start Error', description: 'Lift has failed to move a number of times consecutively.' },
  { code: 'NERR IP Lost', name: 'NERR Input Lost', description: 'The NERR (Not-Error) input has been lost.' },
  { code: 'No Dispatcher', name: 'No Dispatcher', description: 'Group landing push feed failure — no dispatcher signal.' },
  { code: 'Out of DZ Stp', name: 'Stopped Outside Door Zone', description: 'Lift has stopped outside of the door zone. Reset via Toolbox menu.', resettable: true },
  { code: 'Out of Serv.', name: 'Out of Service', description: 'Lift is out of service.' },
  { code: 'PS Missing', name: 'PS Input Missing', description: 'PS Ethos input is missing.' },
  { code: 'R_Dr Open Flt', name: 'Rear Door Open Fault', description: 'Rear door open protection timeout; rear doors have failed to open fully.' },
  { code: 'RDr Close Flt', name: 'Rear Door Close Fault', description: 'Rear door close protection timeout; rear doors have failed to close fully.' },
  { code: 'Rear Door Jam', name: 'Rear Door Jam', description: 'Rear door unable to fully open or fully close.' },
  { code: 'Recall Failed', name: 'Recall Failed', description: 'Fire Service, Fire Alarm Recall or Emergency Recall has failed to return car to the recall floor.' },
  { code: 'Rope brake fl', name: 'Rope Brake Fault', description: 'Rope brake fault detected.' },
  { code: 'Safe Gear Flt', name: 'Safety Gear Fault', description: 'Safety gear fault activated. Full inspection required before reset. Reset via Toolbox menu.', resettable: true },
  { code: 'Safety Chain', name: 'Safety Chain Fault', description: 'Safety chain fault; LAR and TTR inputs are both on or both off (should always be opposite).' },
  { code: 'SE Coms Fail', name: 'Shaft Encoder Communications Failure', description: 'Communications failure to the shaft encoder.' },
  { code: 'Se Dive Fail', name: 'Shaft Encoder Dive Failure', description: 'Shaft encoder dive (descent) failure.' },
  { code: 'SelfTest Fail', name: 'Self-Test Failure', description: 'A self test has failed and no subsequent lift journey has been observed.' },
  { code: 'Stuck AU/AD', name: 'APX (AU/AD) Input Stuck', description: 'The APX (AU/AD) input has not changed state during a terminal-to-terminal floor run.' },
  { code: 'Stuck SU/SD', name: 'SPX (SU/SD) Input Stuck', description: 'The SPX (SU/SD) input has not changed state during a terminal-to-terminal floor run.' },
  { code: 'TFL Shutdown', name: 'Top Final Limit Shutdown', description: 'Top final limit service active; TFL input lost. Reset via the Toolbox menu.', resettable: true },
  { code: 'TU Limit Flt', name: 'Test Up Limit Fault', description: 'Test up limit fault; TU input lost on TFR or active on BFR. Reset via the Toolbox menu in test.', resettable: true },
  { code: 'Valv Tst Fail', name: 'Valve Test Failure', description: 'Hydraulic valve test has failed. Reset via Toolbox menu.', resettable: true },
  { code: 'VCOM Com Fail', name: 'VCOM Communication Failure', description: 'VCOM communication failure between controller and VCOM unit.' },
  { code: 'VCOM Map Err', name: 'VCOM Shaft Map Error', description: 'VCOM shaft map error — position mapping mismatch.' },
  { code: 'VCOM Para Err', name: 'VCOM Parameter Error', description: 'VCOM parameter error — configuration mismatch or corruption.' },
  { code: 'VCOM PS Missg', name: 'VCOM Power Signal Missing', description: 'VCOM PS (power supply) signal missing.' },
  { code: 'VCOM/E-SE Sek', name: 'VCOM / E-Series Power-Up Seek', description: 'VCOM or E-Series power-up seek in progress; looking for both BFR and TFR resets.' },
  { code: 'VCOM Rep.Flt', name: 'VCOM Repeat Fault', description: 'Repeat fault reported from VCOM. Reset via Toolbox menu.', resettable: true },
  { code: 'Watchdog Fault', name: 'Watchdog Fault', description: 'External watchdog circuit disabled or not responding.' },
].map(f => ({ ...f, resettable: MANUALLY_RESETTABLE.has(f.code) || !!f.resettable }));

// ─── BRAND DATABASE ───────────────────────────────────────────────────────────

const BRANDS: BrandData[] = [
  {
    id: 'kone',
    name: 'KONE',
    shortName: 'KONE LCE',
    tier: 1,
    controllers: 'LCE (Lift Control Equipment)',
    source: 'KONE LCE Technical Manual — Official Documentation',
    notes: [
      'Fault codes displayed as E-XX on the LCE controller status panel.',
      'Clear fault history via the KONE Service Tool after resolving root cause.',
      'Multiple faults may appear simultaneously — address in order of safety relevance.',
    ],
    faults: KONE_FAULTS,
  },
  {
    id: 'tvc',
    name: 'TVC (Thames Valley Controls)',
    shortName: 'TVC Ethos',
    tier: 1,
    controllers: 'Ethos / Ethos Two / Hylogic',
    source: 'TVC Ethos Operations Manual (TVL273) — Official Documentation',
    notes: [
      'Faults shown as "STATE" text on the controller LCD, toggling with service status every 1.5 seconds when active.',
      'Manually resettable faults (marked below) require clearing via the physical Toolbox key and menu on the controller — a power cycle alone will NOT clear them.',
      'Toolbox access: insert Toolbox key → navigate to Faults → Clear Faults → confirm.',
    ],
    faults: TVC_FAULTS,
  },
  {
    id: 'otis',
    name: 'Otis',
    shortName: 'Otis',
    tier: 2,
    controllers: 'Gen2, Compass, Otis ONE, Hydrofit, and others',
    faults: [],
  },
  {
    id: 'schindler',
    name: 'Schindler',
    shortName: 'Schindler',
    tier: 2,
    controllers: '3300, 5300, 5500, 6300, Cube, and others',
    faults: [],
  },
  {
    id: 'tke',
    name: 'TK Elevator / ThyssenKrupp (TKE)',
    shortName: 'TKE',
    tier: 2,
    controllers: 'Evolution, Synergy, MRL, TAC50 and others',
    faults: [],
  },
  {
    id: 'dac',
    name: 'DAC (Digital Advanced Control)',
    shortName: 'DAC',
    tier: 2,
    controllers: 'DAC-L, DAC-LS, DAC-HSV and others',
    faults: [],
  },
];

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export default function DiagnosticsTab() {
  const [activeBrandId, setActiveBrandId] = useState('kone');
  const [search, setSearch] = useState('');
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const brand = BRANDS.find(b => b.id === activeBrandId)!;

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return brand.faults;
    return brand.faults.filter(f =>
      f.code.toLowerCase().includes(q) ||
      f.name.toLowerCase().includes(q) ||
      f.description.toLowerCase().includes(q)
    );
  }, [brand, search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold uppercase tracking-tight">
          Fault Code Reference
        </h2>
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest border border-border px-2 py-1 rounded font-mono">
          Internal Use Only
        </span>
      </div>

      {/* Brand selector */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-border">
        {BRANDS.map(b => (
          <button
            key={b.id}
            onClick={() => { setActiveBrandId(b.id); setSearch(''); setExpandedCode(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors border
              ${activeBrandId === b.id
                ? b.tier === 1
                  ? 'bg-primary/15 border-primary text-primary'
                  : 'bg-amber-500/10 border-amber-500/60 text-amber-400'
                : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
              }`}
            data-testid={`brand-tab-${b.id}`}
          >
            {b.tier === 1
              ? <CheckCircle className="w-3 h-3" />
              : <AlertTriangle className="w-3 h-3" />
            }
            {b.shortName}
          </button>
        ))}
      </div>

      {/* Tier badge + caution banner */}
      {brand.tier === 1 ? (
        <div className="flex items-center gap-2 px-3 py-2 rounded bg-primary/10 border border-primary/30 text-sm">
          <CheckCircle className="w-4 h-4 text-primary shrink-0" />
          <div>
            <span className="font-bold text-primary uppercase tracking-wide text-xs">Tier 1 — Verified</span>
            <span className="text-muted-foreground text-xs ml-2">{brand.source}</span>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-2 px-3 py-3 rounded bg-amber-500/10 border border-amber-500/40 text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-400 uppercase tracking-wide text-xs block">Tier 2 — Web-Sourced Reference Only</span>
            <span className="text-amber-200/70 text-xs leading-relaxed">
              Data for this manufacturer is sourced from third-party websites and may be incomplete, generation-dependent, or inaccurate.
              Verify against OEM documentation before relying on this information in the field.
            </span>
          </div>
        </div>
      )}

      {/* Controller info + notes */}
      <div className="flex flex-col gap-1">
        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground/60 uppercase tracking-wider">Controllers: </span>
          {brand.controllers}
        </p>
        {brand.notes && brand.notes.map((note, i) => (
          <div key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary/60" />
            <span>{note}</span>
          </div>
        ))}
      </div>

      {/* Empty placeholder for Tier 2 */}
      {brand.faults.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-border rounded-lg text-center">
          <AlertTriangle className="w-10 h-10 mb-3 text-amber-500/40" />
          <h3 className="font-bold uppercase tracking-wide text-muted-foreground mb-1">{brand.name} — Data Pending</h3>
          <p className="text-xs text-muted-foreground max-w-sm leading-relaxed">
            Official fault code data for {brand.name} has not yet been loaded.
            CP Lifts engineers can supply OEM documentation to have verified fault codes added here.
          </p>
        </div>
      ) : (
        <>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              className="pl-9 h-9 text-sm font-mono"
              placeholder={`Search ${brand.shortName} codes, names, or descriptions…`}
              value={search}
              onChange={e => { setSearch(e.target.value); setExpandedCode(null); }}
              data-testid="fault-code-search"
            />
          </div>

          <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
            {filtered.length} of {brand.faults.length} entries
            {brand.id === 'tvc' && (
              <span className="ml-3 text-amber-400">
                ⚠ Entries marked TOOLBOX RESET require manual clearance via physical Toolbox key
              </span>
            )}
          </div>

          {/* Fault table */}
          <div className="rounded-lg border border-border overflow-hidden">
            <div className="grid grid-cols-[auto_1fr_auto] bg-secondary/50 px-4 py-2 text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">
              <span className="w-36">Code</span>
              <span>Name / Description</span>
              {brand.id === 'tvc' && <span className="text-right">Reset</span>}
            </div>

            <div className="divide-y divide-border">
              {filtered.length === 0 ? (
                <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                  No fault codes match "{search}"
                </div>
              ) : filtered.map(fault => {
                const isExpanded = expandedCode === fault.code;
                return (
                  <button
                    key={fault.code}
                    className="w-full text-left grid grid-cols-[auto_1fr_auto] px-4 py-3 hover:bg-secondary/30 transition-colors group"
                    onClick={() => setExpandedCode(isExpanded ? null : fault.code)}
                    data-testid={`fault-row-${fault.code}`}
                  >
                    <span className="w-36 font-mono text-primary text-sm font-bold pt-0.5">{fault.code}</span>
                    <span className="min-w-0">
                      <span className="font-semibold text-sm block leading-tight">{fault.name}</span>
                      {isExpanded ? (
                        <span className="text-xs text-muted-foreground leading-relaxed block mt-1.5 pr-4">
                          {fault.description}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground leading-snug block mt-0.5 truncate pr-4">
                          {fault.description}
                        </span>
                      )}
                    </span>
                    <span className="flex flex-col items-end gap-1 pl-2 pt-0.5">
                      {fault.resettable && (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 whitespace-nowrap">
                          Toolbox Reset
                        </span>
                      )}
                      {isExpanded
                        ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
                        : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground" />
                      }
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
