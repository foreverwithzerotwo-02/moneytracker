'use client';

import { PlusIcon, ArrowUpIcon, ArrowDownIcon, XMarkIcon, PencilIcon } from '@heroicons/react/24/outline';
import { useEffect, useState, useMemo } from 'react';
import { isSameMonth, parseISO } from 'date-fns';
import CategoryPicker from '@/components/CategoryPicker';
import { MyDatePicker } from "@/components/MyDatePicker";
import { createClient } from '@/lib/supabase/client';
import { useRecordStore } from "@/store/useRecordStore";
import { formatAmount } from "@/lib/utils";

const supabase = createClient();

export default function HomePage() {
  const { user, groupedList: groupedListData, isLoading: storeIsLoading, currentBudget, updateBudget, accounts, fetchRecords, refreshAccounts } = useRecordStore();

  // ==================== 表单状态 ====================
  const [showForm, setShowForm] = useState(false);
  const [recordType, setRecordType] = useState<'expense' | 'income'>('expense');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingRecord, setEditingRecord] = useState<any>(null);

  const [selectedCat, setSelectedCat] = useState('');
  const [amount, setAmount] = useState<number>(0);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [remark, setRemark] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // ==================== 总览卡片切换状态（完全保留原逻辑） ====================
  const [overviewType, setOverviewType] = useState<'budget' | 'expense'>('expense');

  // ==================== 其他状态 ====================
  const [categories, setCategories] = useState<any[]>([]);
  const [groupedList, setGroupedList] = useState<any[]>([]);

  // ==================== Memo ====================
  const expenseCats = useMemo(() => categories.filter(c => c.type === 'expense'), [categories]);
  const incomeCats = useMemo(() => categories.filter(c => c.type === 'income'), [categories]);

  const { totalExpense, totalIncome, balance } = useMemo(() => {
    let expense = 0;
    let income = 0;
    const now = new Date();

    groupedList.forEach((group) => {
      if (isSameMonth(parseISO(group.date), now)) {
        group.items.forEach((item: any) => {
          const val = Number(item.amount);
          if (item.type === 'expense') expense += val;
          else if (item.type === 'income') income += val;
        });
      }
    });

    return {
      totalExpense: formatAmount(expense),
      totalIncome: formatAmount(income),
      balance: formatAmount(income - expense)
    };
  }, [groupedList]);

  // ==================== 日期分组函数（保持原样） ====================
  const formatGroupDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const d1 = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const d2 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffDays = Math.floor((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "今天";
    if (diffDays === 1) return "昨天";
    if (diffDays > 1 && diffDays < 7) {
      const weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
      return weekdays[date.getDay()];
    }
    if (date.getFullYear() === today.getFullYear()) {
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  };

  const groupRecordsByDate = (records: any[]) => {
    const groups: Record<string, any[]> = {};
    records.forEach(record => {
      const key = record.record_date;
      if (!groups[key]) groups[key] = [];
      groups[key].push(record);
    });

    const data = Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map(date => ({
        date,
        displayDate: formatGroupDate(date),
        items: groups[date].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      }));

    setGroupedList(data);
  };

  // ==================== Effects ====================
  useEffect(() => {
    async function getCategories() {
      const { data } = await supabase.from('categories').select('*').order('id');
      setCategories(data || []);
    }

    groupRecordsByDate(groupedListData);
    getCategories();
  }, [groupedListData]);

  // ==================== 表单操作（已优化） ====================
  const resetForm = () => {
    setSelectedCat('');
    setAmount(0);
    setDate(new Date());
    setRemark('');
    setSelectedAccountId('');
    setRecordType('expense');
    setEditingId(null);
    setEditingRecord(null);
    setErrors({});
  };

  const openForm = () => {
    document.body.style.overflow = 'hidden';
    setShowForm(true);
  };

  const closeForm = () => {
    const isChanged = selectedCat !== '' || amount !== 0 || remark !== '' ||
      date?.toDateString() !== new Date().toDateString() ||
      selectedAccountId !== '';

    if (isChanged && !editingId) {
      if (!window.confirm("有未保存内容，确定放弃？")) return;
    }

    document.body.style.overflow = 'unset';
    setShowForm(false);
    resetForm();
  };

  const openEditForm = (item: any) => {
    setEditingId(item.id);
    setEditingRecord(item);
    setSelectedCat(item.categories?.id || '');
    setAmount(item.amount);
    setDate(new Date(item.record_date));
    setRemark(item.note || '');
    setSelectedAccountId(item.account_id || '');
    setRecordType(item.type);
    openForm();
  };
  // ==================== 删除记录（含手动反向调整余额） ====================
  const handleDelete = async () => {
    if (!editingRecord) return;
    if (!confirm("确定删除这笔记录吗？")) return;

    const { error } = await supabase
      .from('records')
      .delete()
      .eq('id', editingRecord.id);

    if (error) {
      alert("删除失败：" + error.message);
      return;
    }

    // 手动反向调整账户余额
    if (editingRecord.account_id) {
      const { data: acc } = await supabase
        .from('accounts')
        .select('balance')
        .eq('id', editingRecord.account_id)
        .single();

      if (acc) {
        const undoDelta = editingRecord.type === 'income'
          ? -Number(editingRecord.amount)
          : Number(editingRecord.amount);

        await supabase
          .from('accounts')
          .update({ balance: acc.balance + undoDelta })
          .eq('id', editingRecord.account_id);
      }
    }

    alert("删除成功！");
    fetchRecords(user?.id)
    refreshAccounts()
    closeForm();
  };

  // ==================== 提交表单（新增 + 编辑 + 余额手动调整） ====================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { [key: string]: string } = {};
    if (!selectedCat) newErrors.selectedCat = "请选择分类";
    if (!amount || amount <= 0) newErrors.amount = "请输入有效金额";
    if (!date) newErrors.date = "请选择日期";
    if (!selectedAccountId) newErrors.account = "请选择资产账户";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      if (!editingId) {
        // === 新增记录（触发器自动更新余额）===
        const { error } = await supabase.from('records').insert([{
          amount,
          category_id: selectedCat,
          record_date: date!.toISOString().split('T')[0],
          note: remark || null,
          type: recordType,
          user_id: user!.id,
          account_id: selectedAccountId,
        }]);
        if (error) throw error;
      } else {
        // === 编辑记录 + 手动调整余额 ===
        const { error } = await supabase.from('records').update({
          amount,
          category_id: selectedCat,
          record_date: date!.toISOString().split('T')[0],
          note: remark || null,
          type: recordType,
          account_id: selectedAccountId,
        }).eq('id', editingId);
        if (error) throw error;

        // 手动处理余额变化
        if (editingRecord) {
          const oldAccId = editingRecord.account_id;
          const oldAmt = Number(editingRecord.amount);
          const oldTyp = editingRecord.type;
          const newAccId = selectedAccountId;
          const newAmt = amount;
          const newTyp = recordType;

          // 1. 撤销旧记录对账户的影响
          if (oldAccId) {
            const { data: oldAcc } = await supabase
              .from('accounts')
              .select('balance')
              .eq('id', oldAccId)
              .single();

            if (oldAcc) {
              const undoDelta = oldTyp === 'income' ? -oldAmt : oldAmt;
              await supabase
                .from('accounts')
                .update({ balance: oldAcc.balance + undoDelta })
                .eq('id', oldAccId);
            }
          }

          // 2. 应用新记录对账户的影响
          if (newAccId) {
            const { data: newAcc } = await supabase
              .from('accounts')
              .select('balance')
              .eq('id', newAccId)
              .single();

            if (newAcc) {
              const applyDelta = newTyp === 'income' ? newAmt : -newAmt;
              await supabase
                .from('accounts')
                .update({ balance: newAcc.balance + applyDelta })
                .eq('id', newAccId);
            }
          }
        }
      }

      alert(editingId ? "修改成功！" : "记账成功！");
      fetchRecords(user?.id)
      refreshAccounts()
      closeForm();
    } catch (err: any) {
      alert("保存失败：" + err.message);
    }
  };

  const handleEditBudget = () => {
    const val = prompt("请输入本月预算金额", currentBudget.amount.toString());
    if (val && !isNaN(Number(val))) updateBudget(Number(val));
  };

  return (
    <main className="min-h-screen bg-gray-50 pb-20">
      {/* ==================== 完整总览卡片（原样保留） ==================== */}
      <div className="bg-pink-400 p-5 text-white rounded-b-3xl shadow-lg transition-all duration-500">
        <div className="py-2">
          <div className='flex justify-between items-start'>
            <div className="min-h-[80px]">
              {overviewType === 'expense' ? (
                <div className="animate-in fade-in slide-in-from-left-3">
                  <p className="text-pink-100 text-sm opacity-90">本月结余</p>
                  <h1 className="text-4xl font-bold mt-1 tracking-tight">¥ {balance}</h1>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-left-3">
                  <div className="flex items-center gap-2">
                    <p className="text-pink-100 text-sm opacity-90">本月预算剩余</p>
                    <button onClick={handleEditBudget} className="p-1 cursor-pointer hover:bg-white/20 rounded-full transition-colors">
                      <PencilIcon className="w-4 h-4 text-pink-100" />
                    </button>
                  </div>
                  <h1 className="text-4xl font-bold mt-1 tracking-tight">
                    ¥ {(currentBudget.amount - Number(totalExpense.replace(/,/g, ''))).toFixed(2)}
                  </h1>
                </div>
              )}
            </div>

            {/* 切换按钮 */}
            <div className='relative flex bg-pink-500/30 p-1 rounded-full overflow-hidden shrink-0 border border-white/10'>
              <div className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] bg-white rounded-full shadow-sm transition-transform duration-300 ease-out ${overviewType === 'expense' ? 'translate-x-0' : 'translate-x-full'}`} />
              <button onClick={() => setOverviewType('expense')} className={`cursor-pointer relative z-10 px-5 py-2.5 rounded-full text-xs font-bold transition-colors ${overviewType === 'expense' ? 'text-pink-500' : 'text-white/80'}`}>消费</button>
              <button onClick={() => setOverviewType('budget')} className={`cursor-pointer relative z-10 px-5 py-2.5 rounded-full text-xs font-bold transition-colors ${overviewType === 'budget' ? 'text-pink-500' : 'text-white/80'}`}>预算</button>
            </div>
          </div>

          {/* 预算进度条 */}
          <div className={`overflow-hidden transition-all duration-500 ${overviewType === 'budget' ? 'max-h-20 mt-4 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className="flex justify-between text-[15px] text-pink-100 mb-1.5 px-1 font-medium">
              <span>
                {Number(totalExpense.replace(/,/g, '')) > currentBudget.amount ? (
                  <span className="text-white font-black bg-red-500/40 px-1.5 py-1 flex items-center rounded">⚠️ 已超出 ¥{(Number(totalExpense.replace(/,/g, '')) - currentBudget.amount).toFixed(2)}</span>
                ) : (
                  `已用 ${((Number(totalExpense.replace(/,/g, '')) / currentBudget.amount) * 100).toFixed(1)}%`
                )}
              </span>
              <span className="opacity-80">总预算 ¥{currentBudget.amount}</span>
            </div>
            <div className="w-full h-2 bg-pink-600/20 rounded-full p-[2px]">
              <div className={`h-full rounded-full transition-all duration-700 ease-out ${(Number(totalExpense.replace(/,/g, '')) / currentBudget.amount) > 0.9 ? 'bg-orange-300' : 'bg-white'}`} style={{ width: `${Math.min((Number(totalExpense.replace(/,/g, '')) / currentBudget.amount) * 100, 100)}%` }} />
            </div>
          </div>
        </div>

        {/* 收入支出卡片 */}
        <div className="flex mt-6 gap-3">
          <div className="flex-1 bg-white/15 p-3 rounded-2xl backdrop-blur-md border border-white/10">
            <div className="flex items-center text-[11px] text-pink-50 text-opacity-80">
              <div className="p-1 bg-green-400/20 rounded-lg mr-2"><ArrowDownIcon className="text-green-500 w-2.5 h-2.5 stroke-5" /></div>
              收入
            </div>
            <p className="text-lg font-bold mt-1 ml-1">¥ {totalIncome}</p>
          </div>
          <div className="flex-1 bg-white/15 p-3 rounded-2xl backdrop-blur-md border border-white/10">
            <div className="flex items-center text-[11px] text-pink-50 text-opacity-80">
              <div className="p-1 bg-red-400/20 rounded-lg mr-2"><ArrowUpIcon className="text-red-400 w-2.5 h-2.5 stroke-5" /></div>
              支出
            </div>
            <p className="text-lg font-bold mt-1 ml-1">¥ {totalExpense}</p>
          </div>
        </div>
      </div>

      {/* 账单列表 */}
      {storeIsLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="relative w-12 h-12">
            <div className="absolute w-full h-full border-4 border-pink-100 rounded-full" />
            <div className="absolute w-full h-full border-4 border-pink-400 rounded-full border-t-transparent animate-spin" />
          </div>
          <p className="mt-4 text-gray-500 text-sm font-medium animate-pulse">正在获取账单...</p>
        </div>
      ) : groupedList.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-3">
          <p className="text-gray-400 text-2xl">暂无账单，快去记一笔吧！</p>
        </div>
      ) : (
        <div className="space-y-8 px-4 mt-6">
          {groupedList.map((group) => (
            <div key={group.date}>
              <h3 className="text-gray-400 text-sm font-bold mb-3 ml-1">{group.displayDate}</h3>
              {/* 该日期下的所有记录 */}
              <div className="space-y-3">
                {group.items.map((item: any) => (
                  <div
                    key={item.id}
                    onClick={() => openEditForm(item)}
                    className="bg-white p-4 rounded-2xl flex items-center justify-between 
                       shadow-sm border border-transparent
                       hover:border-pink-200 hover:shadow-2xl hover:-translate-y-1 
                       cursor-pointer active:scale-[0.985] 
                       transition-all duration-300 ease-out"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-xl">
                        {item.categories?.icon}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{item.note || item.categories?.name}</p>
                        <p className="text-[10px] text-gray-400">
                          {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <span className={`font-bold ${item.type === 'income' ? 'text-green-500' : 'text-gray-500'}`}>
                      {item.type === 'income' ? `+${item.amount}` : `-${item.amount}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 记账表单蒙层 */}
      {showForm && (
        <div className="fixed inset-0 backdrop-blur-[2px] bg-black/50 flex items-end z-50" onClick={(e) => e.target === e.currentTarget && closeForm()}>
          <div className="bg-white w-full rounded-t-3xl max-h-[85vh] overflow-auto p-6 animate-in slide-in-from-bottom">
            {/* 头部 */}
            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-bold">
                {editingId ? '编辑' : '新增'}账单
                <span className="ml-4 text-sm font-normal text-gray-400">
                  {recordType === 'expense' ? '支出' : '收入'}
                </span>
              </h3>
              <button onClick={closeForm}><XMarkIcon className="w-6 h-6" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 类型切换 */}
              <div className="flex bg-gray-100 p-1 rounded-xl w-fit">
                <button type="button" onClick={() => setRecordType('expense')} className={`px-5 py-1.5 rounded-lg text-sm font-bold ${recordType === 'expense' ? 'bg-white shadow text-red-500' : 'text-gray-500'}`}>支出</button>
                <button type="button" onClick={() => setRecordType('income')} className={`px-5 py-1.5 rounded-lg text-sm font-bold ${recordType === 'income' ? 'bg-white shadow text-green-500' : 'text-gray-500'}`}>收入</button>
              </div>

              {/* 分类 */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">分类</label>
                <CategoryPicker
                  categories={recordType === 'expense' ? expenseCats : incomeCats}
                  selectedId={selectedCat}
                  onSelect={setSelectedCat}
                />
                {errors.selectedCat && <p className="text-red-500 text-xs mt-1">{errors.selectedCat}</p>}
              </div>

              {/* 金额 + 日期 */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-gray-600 mb-2">金额</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(Number(e.target.value))}
                    className="w-full text-3xl font-bold border-b-2 border-gray-300 focus:border-pink-400 outline-none py-2"
                    placeholder="0.00"
                  />
                  {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-2">日期</label>
                  <MyDatePicker date={date} setDate={setDate} />
                  {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
                </div>
              </div>

              {/* 备注 */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">备注</label>
                <textarea
                  value={remark}
                  onChange={e => setRemark(e.target.value)}
                  placeholder="去哪儿花了？"
                  className="w-full border-2 border-gray-200 focus:border-pink-400 rounded-2xl p-4 min-h-[80px]"
                />
              </div>

              {/* 资产账户选择（新增/编辑共用） */}
              <div>
                <label className="block text-sm text-gray-600 mb-2">资产账户</label>
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {accounts?.length ? accounts.map((acc: any) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => setSelectedAccountId(acc.id)}
                      className={`px-5 py-3 rounded-2xl text-sm whitespace-nowrap border transition-all flex-shrink-0 ${selectedAccountId === acc.id ? 'bg-pink-500 text-white border-pink-500' : 'bg-white border-gray-200 hover:border-gray-300'}`}
                    >
                      {acc.name}
                    </button>
                  )) : <p className="text-gray-400 py-2">请先去「资产管理」添加账户</p>}
                </div>
                {errors.account && <p className="text-red-500 text-xs mt-1">{errors.account}</p>}
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white py-4 rounded-2xl font-bold active:scale-95 transition"
                >
                  {editingId ? '保存修改' : '记账'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white py-4 rounded-2xl font-bold active:scale-95 transition"
                  >
                    删除
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 底部 + 按钮 */}
      <button onClick={openForm} className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-blue-600 text-white p-4 rounded-full shadow-xl active:scale-90 transition">
        <PlusIcon className="w-8 h-8" />
      </button>
    </main>
  );
}