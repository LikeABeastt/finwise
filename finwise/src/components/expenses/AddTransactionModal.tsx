import { useState } from 'react';
import Modal from '../shared/Modal';
import { useAppStore } from '../../store/useAppStore';
import { addTransaction } from '../../services/transactions.service';
import { updateBudget } from '../../services/budgets.service';
import { CATEGORY_META } from '../../utils';
import { Transaction, ExpenseCategory, IncomeCategory, PaymentMethod } from '../../types';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const EXPENSE_CATS: ExpenseCategory[] = ['food','transportation','education','bills','shopping','entertainment','healthcare','family','business','rent','subscriptions','insurance'];
const INCOME_CATS: IncomeCategory[] = ['salary','allowance','freelance','business','side_hustle','investment','gift','refund'];
const PAYMENT_METHODS: PaymentMethod[] = ['cash','credit_card','debit_card','bank_transfer','e_wallet'];

interface Props { onClose: () => void; defaultType?: 'expense' | 'income'; }

export default function AddTransactionModal({ onClose, defaultType = 'expense' }: Props) {
  const { user, addTransaction: addToStore, budgets, updateBudget: updateBudgetStore } = useAppStore();
  const [type, setType] = useState<'expense' | 'income'>(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>(type === 'expense' ? 'food' : 'salary');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [loading, setLoading] = useState(false);

  const cats = type === 'expense' ? EXPENSE_CATS : INCOME_CATS;
  const symbol = user?.currencySymbol || '₱';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !amount || isNaN(Number(amount))) return toast.error('Enter a valid amount.');
    const num = parseFloat(amount);
    if (num <= 0) return toast.error('Amount must be greater than 0.');
    setLoading(true);
    try {
      const data = { type, amount: num, category: category as ExpenseCategory & IncomeCategory, notes, date, paymentMethod, isRecurring: false };
      const id = await addTransaction(user.uid, data);
      addToStore({ ...data, id, uid: user.uid, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as Transaction);

      // Update matching budget
      if (type === 'expense') {
        const matchBudget = budgets.find(b => b.category === category);
        if (matchBudget) {
          const newSpent = matchBudget.spent + num;
          await updateBudget(matchBudget.id, { spent: newSpent });
          updateBudgetStore(matchBudget.id, { spent: newSpent });
          if (newSpent > matchBudget.limit * 0.9) {
            toast(`⚠️ You're near your ${matchBudget.name} budget limit!`, { icon: '⚠️' });
          }
        }
      }

      toast.success(`${type === 'expense' ? 'Expense' : 'Income'} added! 🎉`);
      onClose();
    } catch {
      toast.error('Failed to add transaction.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Add Transaction" onClose={onClose}>
      {/* Type toggle */}
      <div className="flex gap-2 mb-6 p-1 bg-surface-100 dark:bg-surface-700 rounded-xl">
        {(['expense', 'income'] as const).map(t => (
          <button key={t} onClick={() => { setType(t); setCategory(t === 'expense' ? 'food' : 'salary'); }}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 capitalize ${type === t ? (t === 'expense' ? 'bg-coral-500 text-white shadow-soft' : 'bg-mint-500 text-white shadow-soft') : 'text-surface-500 hover:text-surface-700'}`}>
            {t === 'expense' ? '💸 Expense' : '💰 Income'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount */}
        <div>
          <label className="label">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 font-semibold">{symbol}</span>
            <input type="number" step="0.01" min="0" className="input pl-8 text-xl font-mono font-bold"
              placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} required autoFocus />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label">Category</label>
          <div className="grid grid-cols-4 gap-2 max-h-44 overflow-y-auto pr-1">
            {cats.map(cat => {
              const meta = CATEGORY_META[cat] || { emoji: '📌', label: cat };
              return (
                <button key={cat} type="button" onClick={() => setCategory(cat)}
                  className={`p-2.5 rounded-xl border-2 text-center transition-all duration-150 ${category === cat ? 'border-mint-400 bg-mint-50 dark:bg-mint-900/20 scale-105' : 'border-surface-200 dark:border-surface-600 hover:border-mint-300'}`}>
                  <div className="text-xl">{meta.emoji}</div>
                  <p className="text-[10px] font-semibold text-surface-600 dark:text-surface-300 mt-1 truncate">{meta.label.split(' ')[0]}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date */}
        <div>
          <label className="label">Date</label>
          <input type="date" className="input" value={date} onChange={e => setDate(e.target.value)} required />
        </div>

        {/* Payment method (expenses only) */}
        {type === 'expense' && (
          <div>
            <label className="label">Payment Method</label>
            <select className="input" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map(m => <option key={m} value={m}>{m.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
            </select>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="label">Notes <span className="text-surface-400 font-normal">(optional)</span></label>
          <input type="text" className="input" placeholder="What was this for?" value={notes} onChange={e => setNotes(e.target.value)} />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">
            {loading ? 'Saving…' : 'Save Transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
