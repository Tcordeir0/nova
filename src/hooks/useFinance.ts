import { useState, useEffect, useCallback } from "react";
import { api, type Subscription, type Expense } from "@/lib/api";

export interface FinanceAction {
  action: 'create_subscription' | 'update_subscription' | 'delete_subscription' | 'create_expense' | 'delete_expense';
  id?: string;
  name?: string;
  description?: string;
  amount?: number;
  currency?: string;
  category?: string;
  due_day?: number;
  billing_cycle?: string;
  notes?: string;
  paid_at?: string;
}

export function useFinance() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [subs, exps] = await Promise.all([
        api.finance.subscriptions.list(),
        api.finance.expenses.list(),
      ]);
      setSubscriptions(subs);
      setExpenses(exps);
    } catch {
      // finance é feature opcional — falha silenciosa
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const getFinanceContext = useCallback((): string => {
    if (subscriptions.length === 0 && expenses.length === 0) return "";

    const active = subscriptions.filter(s => s.is_active);
    const totalMonthly = active.reduce((sum, s) => {
      return sum + (s.billing_cycle === 'yearly' ? s.amount / 12 : s.amount);
    }, 0);

    const today = new Date();
    const upcoming = active
      .filter(s => s.due_day)
      .map(s => {
        const d = (s.due_day! - today.getDate() + 31) % 31 || 31;
        return { ...s, daysUntil: d };
      })
      .sort((a, b) => a.daysUntil - b.daysUntil)
      .slice(0, 5);

    const subsText = active.length
      ? active.map(s => `${s.name} €${Number(s.amount).toFixed(2)}/${s.billing_cycle === 'monthly' ? 'mês' : s.billing_cycle === 'yearly' ? 'ano' : s.billing_cycle}${s.due_day ? ` (dia ${s.due_day})` : ''}`).join(', ')
      : 'nenhuma';

    const upcomingText = upcoming.length
      ? upcoming.map(s => `${s.name} em ${s.daysUntil} dia(s)`).join(', ')
      : '';

    const thisMonth = today.toISOString().slice(0, 7);
    const monthExpenses = expenses
      .filter(e => e.paid_at?.startsWith(thisMonth))
      .reduce((sum, e) => sum + Number(e.amount), 0);

    return [
      `FINANÇAS DO UTILIZADOR:`,
      `Assinaturas ativas (${active.length}): ${subsText}`,
      `Total mensal: €${totalMonthly.toFixed(2)}`,
      upcomingText ? `Próximos vencimentos: ${upcomingText}` : '',
      monthExpenses > 0 ? `Gastos avulso este mês: €${monthExpenses.toFixed(2)}` : '',
    ].filter(Boolean).join('\n');
  }, [subscriptions, expenses]);

  const executeAction = useCallback(async (action: FinanceAction): Promise<string> => {
    switch (action.action) {
      case 'create_subscription': {
        const sub = await api.finance.subscriptions.create({
          name: action.name!,
          amount: action.amount!,
          currency: action.currency || 'EUR',
          category: action.category || 'outros',
          due_day: action.due_day ?? null,
          billing_cycle: action.billing_cycle || 'monthly',
          next_due: null,
          is_active: true,
          notes: action.notes ?? null,
        });
        setSubscriptions(prev => [...prev, sub]);
        return `✅ Assinatura **${sub.name}** (€${Number(sub.amount).toFixed(2)}/mês) registada!`;
      }
      case 'update_subscription': {
        const upd = await api.finance.subscriptions.update(action.id!, {
          ...(action.name !== undefined && { name: action.name }),
          ...(action.amount !== undefined && { amount: action.amount }),
          ...(action.due_day !== undefined && { due_day: action.due_day }),
          ...(action.billing_cycle && { billing_cycle: action.billing_cycle }),
          ...(action.category && { category: action.category }),
          ...(action.notes !== undefined && { notes: action.notes }),
        });
        setSubscriptions(prev => prev.map(s => s.id === action.id ? upd : s));
        return `✅ Assinatura **${upd.name}** atualizada.`;
      }
      case 'delete_subscription': {
        await api.finance.subscriptions.delete(action.id!);
        const sub = subscriptions.find(s => s.id === action.id);
        setSubscriptions(prev => prev.filter(s => s.id !== action.id));
        return `✅ Assinatura **${sub?.name || action.name || action.id}** removida.`;
      }
      case 'create_expense': {
        const exp = await api.finance.expenses.create({
          description: action.description!,
          amount: action.amount!,
          currency: action.currency || 'EUR',
          category: action.category || 'outros',
          paid_at: action.paid_at || new Date().toISOString().slice(0, 10),
        });
        setExpenses(prev => [...prev, exp]);
        return `✅ Gasto **${exp.description}** (€${Number(exp.amount).toFixed(2)}) registado.`;
      }
      case 'delete_expense': {
        await api.finance.expenses.delete(action.id!);
        const exp = expenses.find(e => e.id === action.id);
        setExpenses(prev => prev.filter(e => e.id !== action.id));
        return `✅ Gasto **${exp?.description || action.id}** removido.`;
      }
      default:
        throw new Error('Ação desconhecida');
    }
  }, [subscriptions, expenses]);

  return { subscriptions, expenses, isLoading, fetchAll, getFinanceContext, executeAction };
}
