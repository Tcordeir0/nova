import { useState } from "react";
import { CheckCircle, XCircle, Loader2, CreditCard, Trash2, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FinanceAction } from "@/hooks/useFinance";
import type { Subscription } from "@/lib/api";

const META: Record<FinanceAction['action'], { icon: React.ReactNode; label: string; colorClass: string }> = {
  create_subscription: { icon: <CreditCard className="h-4 w-4" />, label: 'Registar assinatura', colorClass: 'text-emerald-400' },
  update_subscription: { icon: <PenLine className="h-4 w-4" />,    label: 'Atualizar assinatura', colorClass: 'text-blue-400'    },
  delete_subscription: { icon: <Trash2 className="h-4 w-4" />,     label: 'Remover assinatura',  colorClass: 'text-red-400'     },
  create_expense:      { icon: <CreditCard className="h-4 w-4" />, label: 'Registar gasto',       colorClass: 'text-emerald-400' },
  delete_expense:      { icon: <Trash2 className="h-4 w-4" />,     label: 'Remover gasto',        colorClass: 'text-red-400'     },
};

interface FinanceActionCardProps {
  action: FinanceAction;
  subscriptions: Subscription[];
  onConfirm: (action: FinanceAction) => Promise<string>;
  onDismiss: () => void;
}

export function FinanceActionCard({ action, subscriptions, onConfirm, onDismiss }: FinanceActionCardProps) {
  const [status, setStatus] = useState<'pending' | 'loading' | 'done' | 'error'>('pending');
  const [resultMsg, setResultMsg] = useState('');

  const meta = META[action.action];
  const targetName = action.name ?? action.description ??
    (action.id ? subscriptions.find(s => s.id === action.id)?.name : undefined);

  const handleConfirm = async () => {
    setStatus('loading');
    try {
      setResultMsg(await onConfirm(action));
      setStatus('done');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      setResultMsg(`❌ Erro: ${message}`);
      setStatus('error');
    }
  };

  if (status === 'done' || status === 'error') {
    return (
      <div className={cn(
        "mt-3 px-3 py-2 rounded-xl text-sm border",
        status === 'done'
          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
          : "bg-red-500/10 border-red-500/30 text-red-300"
      )}>
        {resultMsg}
      </div>
    );
  }

  return (
    <div className="mt-3 p-3 rounded-xl bg-card/80 border border-primary/20 text-sm space-y-2">
      <div className={cn("flex items-center gap-2 font-semibold", meta.colorClass)}>
        {meta.icon}
        <span>{meta.label}</span>
      </div>
      <div className="space-y-1 text-muted-foreground text-xs">
        {targetName && (
          <div>📌 <span className="text-foreground font-medium">{targetName}</span></div>
        )}
        {action.amount !== undefined && (
          <div>
            💶 <span className="text-foreground font-medium">€{Number(action.amount).toFixed(2)}</span>
            {action.billing_cycle && (
              <span> / {action.billing_cycle === 'monthly' ? 'mês' : action.billing_cycle === 'yearly' ? 'ano' : action.billing_cycle}</span>
            )}
          </div>
        )}
        {action.due_day != null && (
          <div>📅 Vence dia <span className="text-foreground font-medium">{action.due_day}</span> de cada mês</div>
        )}
        {action.category && (
          <div>🏷️ <span className="text-foreground">{action.category}</span></div>
        )}
        {action.paid_at && (
          <div>📅 <span className="text-foreground">{new Date(action.paid_at + 'T12:00:00').toLocaleDateString('pt-BR')}</span></div>
        )}
      </div>
      <div className="flex gap-2 pt-1">
        <button
          onClick={handleConfirm}
          disabled={status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-primary/20 border border-primary/40 text-primary hover:bg-primary/30 transition-all font-medium text-xs disabled:opacity-60"
        >
          {status === 'loading'
            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
            : <CheckCircle className="h-3.5 w-3.5" />}
          Confirmar
        </button>
        <button
          onClick={onDismiss}
          disabled={status === 'loading'}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-muted/50 border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-all text-xs disabled:opacity-60"
        >
          <XCircle className="h-3.5 w-3.5" /> Cancelar
        </button>
      </div>
    </div>
  );
}
