"use client";

import { useState } from "react";
import { useRecordStore } from "@/store/useRecordStore";
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
import { Plus, Wallet, CreditCard, Banknote, ChevronLeft, Loader2, X, TrendingUp, LineChart } from "lucide-react";
import { useRouter } from "next/navigation";

// ==================== 官方图标 ====================
const WechatIcon = ({ className }: { className?: string }) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path fill="currentColor" d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
    </svg>
);

const AlipayIcon = ({ className }: { className?: string }) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className={className}>
        <path fill="currentColor" d="M19.695 15.07c3.426 1.158 4.203 1.22 4.203 1.22V3.846c0-2.124-1.705-3.845-3.81-3.845H3.914C1.808.001.102 1.722.102 3.846v16.31c0 2.123 1.706 3.845 3.813 3.845h16.173c2.105 0 3.81-1.722 3.81-3.845v-.157s-6.19-2.602-9.315-4.119c-2.096 2.602-4.8 4.181-7.607 4.181-4.75 0-6.361-4.19-4.112-6.949.49-.602 1.324-1.175 2.617-1.497 2.025-.502 5.247.313 8.266 1.317a16.796 16.796 0 0 0 1.341-3.302H5.781v-.952h4.799V6.975H4.77v-.953h5.81V3.591s0-.409.411-.409h2.347v2.84h5.744v.951h-5.744v1.704h4.69a19.453 19.453 0 0 1-1.986 5.06c1.424.52 2.702 1.011 3.654 1.333m-13.81-2.032c-.596.06-1.71.325-2.321.869-1.83 1.608-.735 4.55 2.968 4.55 2.151 0 4.301-1.388 5.99-3.61-2.403-1.182-4.438-2.028-6.637-1.809" />
    </svg>
);

const PRESET_ACCOUNTS = [
    { name: '微信支付', type: '电子钱包', color: '#07C160', icon: 'wechat' },
    { name: '支付宝', type: '电子钱包', color: '#1677FF', icon: 'alipay' },
    { name: '现金', type: '现金', color: '#F59E0B', icon: 'cash' },
    { name: '东方财富', type: '投资理财', color: '#E60012', icon: 'stock' },
    { name: '同花顺', type: '投资理财', color: '#E4393C', icon: 'stock' },
    { name: '天天基金', type: '投资理财', color: '#FF5000', icon: 'fund' },
    { name: '招商银行', type: '银行卡', color: '#E10B17', icon: 'cmb' },
    { name: '建设银行', type: '银行卡', color: '#003B8F', icon: 'ccb' },
    { name: '工商银行', type: '银行卡', color: '#C7000B', icon: 'icbc' },
    { name: '农业银行', type: '银行卡', color: '#008566', icon: 'abc' },
    { name: '中国银行', type: '银行卡', color: '#A71E32', icon: 'boc' },
    { name: '交通银行', type: '银行卡', color: '#00367A', icon: 'bocom' },
    { name: '中信银行', type: '银行卡', color: '#ED1C24', icon: 'citic' },
    { name: '浦发银行', type: '银行卡', color: '#003473', icon: 'spdb' },
    { name: '广发银行', type: '银行卡', color: '#E40012', icon: 'cgb' },
];

interface Account {
    id: string;
    name: string;
    type: string;
    balance: number;
    color: string;
    icon?: string;
}

interface RecordItem {
    id: string;
    amount: number;
    type: 'income' | 'expense';
    note: string | null;
    record_date: string;
    created_at: string;
    categories?: { name: string; icon?: string };
}

export default function AccountsPage() {
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { accounts, refreshAccounts, user } = useRecordStore();

    const [isModalOpen, setIsModalOpen] = useState(false);           // 新增资产弹窗
    const [showDetail, setShowDetail] = useState(false);             // 资产详情弹窗
    const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
    const [accountRecords, setAccountRecords] = useState<RecordItem[]>([]);
    const [detailLoading, setDetailLoading] = useState(false);

    const [selectedPreset, setSelectedPreset] = useState(PRESET_ACCOUNTS[0]);
    const [initBalance, setInitBalance] = useState("");

    // ==================== 分组（首页风格） ====================
    const groupedAccounts = accounts.reduce((acc: any, curr: any) => {
        if (!acc[curr.type]) acc[curr.type] = { list: [], total: 0 };
        acc[curr.type].list.push(curr);
        acc[curr.type].total += curr.balance;
        return acc;
    }, {});

    const totalAssets = accounts.reduce((sum: number, acc: any) => sum + acc.balance, 0);

    const getIcon = (icon: string | undefined, type: string, mode: 'modal' | 'list' = 'modal') => {
        const isModal = mode === 'modal';
        const size = isModal ? 20 : 22;
        if (icon === 'wechat') return <WechatIcon className={isModal ? "w-5 h-5" : "w-[22px] h-[22px]"} />;
        if (icon === 'alipay') return <AlipayIcon className={isModal ? "w-5 h-5" : "w-[22px] h-[22px]"} />;
        // 新增：理财类图标
        if (type === '投资理财' || icon === 'stock') return <TrendingUp size={size} strokeWidth={2.5} />;
        if (type === '现金' || icon === 'cash') return <Banknote size={size} strokeWidth={2.5} />;
        if (type === '银行卡') return <CreditCard size={size} strokeWidth={2.5} />;
        return <Wallet size={size} strokeWidth={2.5} />;
    };

    const EastMoneyIcon = ({ className }: { className?: string }) => (
        <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 80L45 45L65 65L90 20" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="20" cy="80" r="6" fill="currentColor" />
            <circle cx="90" cy="20" r="6" fill="currentColor" />
        </svg>
    );

    // ==================== 打开资产详情 ====================
    const openAccountDetail = async (acc: Account) => {
        setSelectedAccount(acc);
        setShowDetail(true);
        setDetailLoading(true);

        const { data, error } = await supabase
            .from('records')
            .select(`
                id, amount, type, note, record_date, created_at,
                categories (name, icon)
            `)
            .eq('account_id', acc.id)
            .order('record_date', { ascending: false });

        if (!error && data) {
            // @ts-ignore
            setAccountRecords(data);
        }
        setDetailLoading(false);
    };

    // ==================== 新增资产（不生成流水） ====================
    const handleAddAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);

        const initAmount = initBalance.trim() ? parseFloat(initBalance) : 0;

        const { error } = await supabase
            .from('accounts')
            .insert([{
                user_id: user.id,
                name: selectedPreset.name,
                type: selectedPreset.type,
                color: selectedPreset.color,
                icon: selectedPreset.icon,
                balance: initAmount,
            }]);

        if (error) {
            alert('添加失败：' + error.message);
        } else {
            await refreshAccounts();
        }

        setInitBalance("");
        setSelectedPreset(PRESET_ACCOUNTS[0]);
        setIsModalOpen(false);
        setLoading(false);
    };

    // ==================== 删除资产 ====================
    const handleDeleteAccount = async () => {
        if (!selectedAccount || !user) return;

        const confirmDelete = window.confirm(
            `确定要删除“${selectedAccount.name}”吗？\n删除后，该账户下的所有交易流水也将被永久清空！`
        );

        if (!confirmDelete) return;

        setLoading(true);
        try {
            // 1. 删除关联的账单流水 (如果没有设置数据库级联删除，需要手动删)
            const { error: recordsError } = await supabase
                .from('records')
                .delete()
                .eq('account_id', selectedAccount.id);

            if (recordsError) throw recordsError;

            // 2. 删除资产账户
            const { error: accError } = await supabase
                .from('accounts')
                .delete()
                .eq('id', selectedAccount.id);

            if (accError) throw accError;

            // 3. 刷新数据并关闭弹窗
            await refreshAccounts();
            setShowDetail(false);
            setSelectedAccount(null);
        } catch (error: any) {
            alert('删除失败：' + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F9FB] pb-32">
            {/* Header */}
            <div className="bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-20">
                <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-400">
                    <ChevronLeft size={20} />
                </button>
                <h1 className="text-base font-bold text-gray-900">资产管理</h1>
                <div className="w-10" />
            </div>

            <div className="px-5 py-6 space-y-8 max-w-2xl mx-auto">
                {/* 总资产大卡片 */}
                <div className="bg-gradient-to-br from-pink-300 to-pink-500 p-8 rounded-[32px] text-white shadow-2xl shadow-gray-200 relative overflow-hidden">
                    <div className="relative z-10">
                        <p className="text-gray-900 text-xs font-medium mb-2 opacity-80">当前净资产</p>
                        <h2 className="text-4xl font-black tracking-tight">
                            <span className="text-xl mr-1 opacity-50 font-medium">¥</span>
                            {totalAssets.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </h2>
                        <div className="mt-6 flex gap-4">
                            <div className="px-3 py-1 bg-white/10 rounded-full text-[10px] backdrop-blur-md border border-white/5">
                                账户数量: {accounts.length}
                            </div>
                        </div>
                    </div>
                    <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-pink-500/20 blur-[60px] rounded-full" />
                </div>

                {/* 资产列表 - 可点击 */}
                {Object.entries(groupedAccounts).map(([type, group]: [string, any]) => (
                    <div key={type} className="space-y-4">
                        <div className="flex justify-between items-end px-1">
                            <h3 className="text-sm font-black text-gray-900">{type}</h3>
                            <span className="text-[11px] font-bold text-gray-400">小计 ¥{group.total.toLocaleString()}</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3">
                            {group.list.map((acc: Account) => (
                                <div
                                    key={acc.id}
                                    onClick={() => openAccountDetail(acc)}
                                    className="bg-white p-4 rounded-3xl flex items-center justify-between border border-gray-100 shadow-sm active:scale-[0.98] hover:shadow-md hover:border-pink-200 transition-all cursor-pointer"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md" style={{ backgroundColor: acc.color }}>
                                            {getIcon(acc.icon, acc.type, 'list')}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{acc.name}</p>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{acc.type}</p>
                                        </div>
                                    </div>
                                    <p className="font-black text-gray-900">¥{acc.balance.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}

                {/* 添加按钮 */}
                <button onClick={() => setIsModalOpen(true)} className="w-full py-5 border-2 border-dashed border-gray-200 rounded-[28px] text-gray-400 font-bold flex items-center justify-center gap-2 hover:border-pink-200 hover:text-pink-500 transition-all">
                    <Plus size={20} /> 添加资产账户
                </button>
            </div>

            {/* ==================== 优化后的弹窗 ==================== */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-md p-0 md:p-6">
                    <div className="bg-white w-full max-w-lg rounded-t-[32px] md:rounded-[32px] max-h-[85vh] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-3 mb-1 md:hidden" />

                        <div className="px-6 pt-2 pb-8 md:p-8">
                            <header className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-900">新增资产账户</h2>
                                <button onClick={() => setIsModalOpen(false)} className="w-9 h-9 flex items-center justify-center text-gray-400 hover:text-gray-600">
                                    <X size={24} />
                                </button>
                            </header>

                            <div className="grid grid-cols-4 gap-3 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar pb-2">
                                {PRESET_ACCOUNTS.map((preset) => (
                                    <button
                                        key={preset.name}
                                        onClick={() => setSelectedPreset(preset)}
                                        className={`flex flex-col items-center gap-2 py-3 px-2 rounded-2xl transition-all border-2 ${selectedPreset.name === preset.name
                                            ? 'border-pink-500 bg-pink-50 scale-105 shadow'
                                            : 'border-transparent bg-gray-50 hover:bg-gray-100'
                                            }`}
                                    >
                                        <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: preset.color }}>
                                            {getIcon(preset.icon, preset.type, 'modal')}
                                        </div>
                                        <span className={`text-[10px] font-medium text-center leading-tight ${selectedPreset.name === preset.name ? 'text-pink-600' : 'text-gray-600'
                                            }`}>
                                            {preset.name}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div className="mt-6">
                                <label className="text-xs font-medium text-gray-400 ml-1">初始余额（可选）</label>
                                <div className="relative mt-1.5">
                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-3xl text-gray-300 font-light">¥</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        className="w-full pl-12 pr-6 py-5 bg-gray-50 rounded-3xl text-3xl font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-pink-400"
                                        value={initBalance}
                                        onChange={e => setInitBalance(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleAddAccount}
                                disabled={loading}
                                className="mt-8 w-full py-5 bg-gray-900 hover:bg-black disabled:bg-gray-700 text-white rounded-[28px] font-bold text-lg active:scale-[0.985] transition-all flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin" size={22} /> : null}
                                {loading ? "正在创建..." : `创建 ${selectedPreset.name}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showDetail && selectedAccount && (
                <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-md p-0 md:p-6">
                    <div className="bg-white w-full max-w-2xl rounded-t-[32px] md:rounded-[32px] max-h-[92vh] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10">
                        {/* 拖拽手柄 */}
                        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mt-3 mb-1 md:hidden" />

                        <div className="p-6 md:p-8">
                            <div className="flex justify-between items-center mb-6">
                                <div className="flex items-center gap-3">
                                    <h2 className="text-2xl font-bold">资产详情</h2>
                                    {/* 删除按钮 */}
                                    <button
                                        onClick={handleDeleteAccount}
                                        disabled={loading}
                                        className="p-2 text-red-400 hover:bg-red-50 rounded-full transition-colors"
                                        title="删除资产"
                                    >
                                        {loading ? <Loader2 size={18} className="animate-spin" /> : <X size={20} />}
                                    </button>
                                </div>
                                <button onClick={() => setShowDetail(false)} className="text-gray-400 hover:text-gray-600">
                                    <X size={28} />
                                </button>
                            </div>

                            {/* 资产大卡片 */}
                            <div className="bg-gradient-to-br from-pink-300 to-pink-500 p-8 rounded-[28px] text-white mb-8 shadow-xl" style={{ backgroundColor: selectedAccount.color }}>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-3xl flex items-center justify-center text-white text-4xl shadow-inner" style={{ backgroundColor: selectedAccount.color }}>
                                        {getIcon(selectedAccount.icon, selectedAccount.type)}
                                    </div>
                                    <div>
                                        <p className="text-lg opacity-90">{selectedAccount.name}</p>
                                        <p className="text-sm opacity-75">{selectedAccount.type}</p>
                                    </div>
                                </div>
                                <div className="mt-8">
                                    <p className="text-sm opacity-75">当前余额</p>
                                    <p className="text-5xl font-black tracking-tighter mt-1">¥{selectedAccount.balance.toLocaleString()}</p>
                                </div>
                            </div>

                            {/* 流水标题 */}
                            <div className="flex items-center justify-between mb-4 px-1">
                                <h3 className="font-bold text-lg">交易流水</h3>
                                <span className="text-xs text-gray-400">{accountRecords.length} 笔</span>
                            </div>

                            {/* 流水列表 */}
                            {detailLoading ? (
                                <div className="text-center py-12 text-gray-400">加载流水中...</div>
                            ) : accountRecords.length === 0 ? (
                                <div className="text-center py-12 text-gray-400">暂无交易记录</div>
                            ) : (
                                <div className="space-y-6 max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
                                    {accountRecords.map((record) => (
                                        <div key={record.id} className="bg-white p-4 rounded-2xl border border-gray-100 flex justify-between items-center">
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-2xl">{record.categories?.icon || '📝'}</span>
                                                    <div>
                                                        <p className="font-medium">{record.note || record.categories?.name || '无备注'}</p>
                                                        <p className="text-xs text-gray-400">{record.record_date}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`font-bold text-lg ${record.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                                                {record.type === 'income' ? '+' : '-'}{record.amount}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}