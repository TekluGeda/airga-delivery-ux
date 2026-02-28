import { ShieldCheck, TrendingUp, ArrowDownLeft, ArrowUpRight, DollarSign, Wallet } from 'lucide-react';
import { useApp } from '../store';
import { Card, Badge, Button } from '../components/ui-core';
import { toast } from 'sonner';

export const AdminDashboard = () => {
  const { transactions, addTransaction } = useApp();

  const totalVolume = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const pendingPayouts = transactions.filter(t => t.type === 'payment' && t.status === 'completed').length;

  const handlePayout = () => {
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: 'Processing provider payouts...',
        success: () => {
          addTransaction({
            requestId: 'bulk',
            amount: 500,
            platform: 'Mpesa',
            status: 'completed',
            type: 'payout'
          });
          return 'Payouts processed successfully!';
        },
        error: 'System error',
      }
    );
  };

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-yellow-400" />
        <h1 className="text-2xl font-black text-white">Financial Monitor</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="bg-yellow-400 border-none">
          <p className="text-[10px] font-black uppercase text-black/60">Total Volume</p>
          <p className="text-2xl font-black text-black">{totalVolume} ETB</p>
          <TrendingUp className="h-4 w-4 text-black/40 mt-2" />
        </Card>
        <Card className="bg-zinc-800 border-none">
          <p className="text-[10px] font-black uppercase text-white/40">Active Tasks</p>
          <p className="text-2xl font-black text-white">{pendingPayouts}</p>
          <div className="flex gap-1 mt-2">
            <div className="h-1 flex-1 bg-yellow-400 rounded-full" />
            <div className="h-1 flex-1 bg-zinc-700 rounded-full" />
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Recent Transactions</h2>
          <Button variant="outline" size="sm" onClick={handlePayout} className="h-8 text-[10px]">
            <Wallet className="mr-1 h-3 w-3" /> Payout All
          </Button>
        </div>

        <div className="space-y-3">
          {transactions.map(tx => (
            <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800">
              <div className="flex items-center gap-3">
                <div className={tx.type === 'payment' ? 'p-2 rounded-lg bg-green-500/10 text-green-500' : 'p-2 rounded-lg bg-yellow-500/10 text-yellow-500'}>
                  {tx.type === 'payment' ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">
                    {tx.type === 'payment' ? 'Customer Payment' : 'Provider Payout'}
                  </p>
                  <p className="text-[10px] text-zinc-500">{tx.platform} • {new Date(tx.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
              <div className="text-right">
                <p className={`text-sm font-black ${tx.type === 'payment' ? 'text-green-500' : 'text-yellow-500'}`}>
                  {tx.type === 'payment' ? '+' : '-'}{tx.amount} ETB
                </p>
                <Badge variant="success">Cleared</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Card className="bg-zinc-900/50 border-dashed">
        <div className="flex items-center gap-3">
          <DollarSign className="h-8 w-8 text-zinc-700" />
          <div>
            <p className="text-sm font-bold text-white">System Integrity</p>
            <p className="text-xs text-zinc-500">All digital gateways (Telebirr, M-Pesa) are currently operational.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};