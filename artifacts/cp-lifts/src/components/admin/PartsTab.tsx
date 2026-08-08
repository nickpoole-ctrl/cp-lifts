import React, { useState } from 'react';
import { useAppContext, Part } from '@/context/AppContext';
import { Card, Button, Input } from '@/components/ui/core';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Minus } from 'lucide-react';
import { toast } from 'sonner';

export default function PartsTab() {
  const { parts, setParts } = useAppContext();
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newPart, setNewPart] = useState({ partNumber: '', name: '', category: 'Universal', costPrice: '', sellPrice: '', stock: '', reorderThreshold: '' });

  const handleStockChange = (id: string, delta: number) => {
    setParts(prev => prev.map(p => {
      if (p.id === id) {
        const newStock = Math.max(0, p.stock + delta);
        if (newStock !== p.stock) {
          toast.warning(`Stock updated: ${newStock} for ${p.partNumber}`);
        }
        return { ...p, stock: newStock };
      }
      return p;
    }));
  };

  const handleAddSubmit = () => {
    if (!newPart.partNumber || !newPart.name) return;
    const id = `PART-${String(parts.length + 1).padStart(3, '0')}`;
    const part: Part = {
      id,
      partNumber: newPart.partNumber,
      name: newPart.name,
      category: newPart.category,
      costPrice: Number(newPart.costPrice) || 0,
      sellPrice: Number(newPart.sellPrice) || 0,
      stock: Number(newPart.stock) || 0,
      reorderThreshold: Number(newPart.reorderThreshold) || 0,
    };
    setParts(prev => [...prev, part]);
    setIsAddOpen(false);
    setNewPart({ partNumber: '', name: '', category: 'Universal', costPrice: '', sellPrice: '', stock: '', reorderThreshold: '' });
    toast.success('Part added to inventory');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold uppercase tracking-tight">Parts Inventory</h2>
        <Button onClick={() => setIsAddOpen(true)}>Add Part</Button>
      </div>

      <Card className="overflow-hidden border-border border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-secondary/50 text-muted-foreground text-[10px] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-medium">Part Number</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Category</th>
                <th className="px-4 py-3 font-medium hidden md:table-cell text-right">Cost (£)</th>
                <th className="px-4 py-3 font-medium text-right">Sell (£)</th>
                <th className="px-4 py-3 font-medium text-center">Stock</th>
                <th className="px-4 py-3 font-medium text-center hidden sm:table-cell">Min</th>
                <th className="px-4 py-3 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {parts.map(part => {
                const isLowStock = part.stock <= part.reorderThreshold;
                return (
                  <tr key={part.id} className={`transition-colors ${isLowStock ? 'bg-destructive/5 hover:bg-destructive/10' : 'hover:bg-secondary/20'}`}>
                    <td className="px-4 py-3 font-mono text-primary font-medium">{part.partNumber}</td>
                    <td className="px-4 py-3 font-medium">{part.name}</td>
                    <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{part.category}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground hidden md:table-cell text-right">{part.costPrice.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono font-medium text-right">{part.sellPrice.toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block min-w-[2rem] font-mono font-bold text-lg ${isLowStock ? 'text-destructive' : 'text-foreground'}`}>
                        {part.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-muted-foreground text-center hidden sm:table-cell">{part.reorderThreshold}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="outline" size="sm" className="h-7 w-7 p-0" onClick={() => handleStockChange(part.id, -1)}>
                          <Minus className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm" className="h-7 w-7 p-0" onClick={() => handleStockChange(part.id, 1)}>
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Part</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Input placeholder="Part Number (e.g. KN-DO-123)" value={newPart.partNumber} onChange={e => setNewPart({...newPart, partNumber: e.target.value})} className="font-mono" />
            <Input placeholder="Part Name" value={newPart.name} onChange={e => setNewPart({...newPart, name: e.target.value})} />
            <select 
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={newPart.category} 
              onChange={e => setNewPart({...newPart, category: e.target.value})}
            >
              <option value="Universal">Universal</option>
              <option value="KONE">KONE</option>
              <option value="Otis">Otis</option>
              <option value="Schindler">Schindler</option>
              <option value="Avire">Avire</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Cost Price (£)" value={newPart.costPrice} onChange={e => setNewPart({...newPart, costPrice: e.target.value})} />
              <Input type="number" placeholder="Sell Price (£)" value={newPart.sellPrice} onChange={e => setNewPart({...newPart, sellPrice: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Initial Stock" value={newPart.stock} onChange={e => setNewPart({...newPart, stock: e.target.value})} />
              <Input type="number" placeholder="Reorder Threshold" value={newPart.reorderThreshold} onChange={e => setNewPart({...newPart, reorderThreshold: e.target.value})} />
            </div>
            <Button className="w-full mt-2" onClick={handleAddSubmit} disabled={!newPart.partNumber || !newPart.name}>Add to Inventory</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
