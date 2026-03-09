"use client";

import { useState, useEffect, useMemo } from "react";
import { isSameMonth, parseISO } from 'date-fns';
import { useRouter } from "next/navigation";
import { createClient } from '@/lib/supabase/client';
import { MyDatePicker } from "@/components/MyDatePicker";
import CategoryPicker from '@/components/CategoryPicker'; // 预留分类组件的引入位置
const supabase = createClient();
import { ChevronLeft, Calendar, StickyNote, Check } from "lucide-react"; // 使用 lucide 图标库
import { useRecordStore } from "@/store/useRecordStore";
import { Loader2 } from "lucide-react";

export default function AddRecordPage() {
    const router = useRouter();
    const { user, isLoading, accounts, fetchRecords, refreshAccounts } = useRecordStore();

    // 状态管理
    const [amount, setAmount] = useState("");
    const [note, setNote] = useState("");
    const [selectedCat, setSelectedCat] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);  // 账目分类
    const [date, setDate] = useState<Date | undefined>(new Date());  // 日期
    const [recordType, setRecordType] = useState<'expense' | 'income'>('expense');  // 记账类型
    const [errors, setErrors] = useState<{ [key: string]: string }>({});  // 错误信息
    const [selectedAccountId, setSelectedAccountId] = useState("");  // 选择资产
    const expenseCats = useMemo(() =>
        categories.filter(c => c.type === 'expense'), [categories]
    );
    const incomeCats = useMemo(() =>
        categories.filter(c => c.type === 'income'), [categories]
    );

    useEffect(() => {
        // 如果加载完成了，发现没有用户，就踢回登录页
        if (!isLoading && !user) {
            alert("请先登录");
            // 可以在跳转时带上参数，让登录页显示提示
            router.replace("/login?message=protected");
        }
    }, [user, isLoading, router]);

    // 1. 如果还在加载用户信息，显示一个全屏加载动画，防止内容闪现
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        );
    }

    // 2. 如果加载完成且没用户，直接返回 null（因为 useEffect 会处理跳转）
    if (!user) {
        return null;
    }

    useEffect(() => {
        // 异步函数：去数据库拿分类
        async function getCategories() {
            const { data, error } = await supabase
                .from('categories') // 表名
                .select('*')        // 拿所有列
                .order('id', { ascending: true }); // 按ID排序

            if (error) {
                console.error("加载分类失败:", error.message);
            } else {
                setCategories(data || []); // 更新状态
                console.log(data);

            }
            setLoading(false);
        }

        getCategories();
    }, []);

    const handleSave = async (e: any) => {
        e.preventDefault();

        const newErrors: { [key: string]: string } = {};

        if (!selectedCat) newErrors.selectedCat = "请选择一个分类";
        if (!amount || Number(amount) <= 0) newErrors.amount = "请输入有效的金额（必须大于0）";
        if (!date) newErrors.date = "请选择日期";
        if (!selectedAccountId) newErrors.account = "请选择一个资产账户";   // ← 新增校验

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});
        setLoading(true);

        try {
            const { error } = await supabase
                .from('records')
                .insert([{
                    amount: Number(amount),
                    category_id: selectedCat,
                    record_date: date?.toISOString().split('T')[0],  // 确保是 YYYY-MM-DD
                    note: note || null,
                    type: recordType,
                    user_id: user.id,
                    account_id: selectedAccountId,        // ← 关键！必须传
                }]);

            if (error) throw error;

            alert("记账成功！");

            fetchRecords(user?.id);  // 刷新账单列表
            refreshAccounts()

            // 重置
            setAmount("");
            setNote("");
            setSelectedCat(null);
            setDate(new Date());
            setRecordType('expense');
            setSelectedAccountId("");   // 重置账户选择

            router.push('/');
        } catch (error: any) {
            console.error("保存失败:", error);
            alert("保存失败：" + error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* 1. 顶部导航 */}
            <div className="p-4 flex items-center justify-between">
                <button onClick={() => router.back()} className="p-2 hover:bg-white rounded-full transition-colors">
                    <ChevronLeft size={24} />
                </button>
                <div className="flex bg-gray-200 p-1 rounded-xl">
                    <button
                        onClick={() => setRecordType("expense")}
                        className={`px-6 py-1.5 rounded-lg cursor-pointer text-sm duration-200 font-bold transition-all ${recordType === "expense" ? "bg-white shadow-sm text-pink-400" : "text-gray-500"}`}
                    >支出</button>
                    <button
                        onClick={() => setRecordType("income")}
                        className={`px-6 py-1.5 rounded-lg text-sm cursor-pointer duration-200 font-bold transition-all ${recordType === "income" ? "bg-white shadow-sm text-green-500" : "text-gray-500"}`}
                    >收入</button>
                </div>
                <div className="w-10"></div>
            </div>

            {/* 2. 金额输入区（巨幕） */}
            <div className="px-8 py-10 text-center">
                <p className="text-gray-400 text-sm mb-2">输入金额</p>
                <div className="flex items-center justify-center gap-5">
                    <span className="text-3xl font-bold text-gray-400">¥</span>
                    <input
                        type="number"
                        autoFocus
                        min={0}
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="bg-transparent text-gray-600 text-6xl font-black w-full max-w-[250px] outline-none placeholder:text-gray-200"
                    />
                </div>
                {errors.amount && <span style={{ color: 'red', fontSize: '12px', display: 'block' }}>{errors.amount}</span>}
            </div>

            {/* 3. 内容表单区 */}
            <div className="flex-1 bg-white rounded-t-[40px] shadow-[0_-10px_40px_rgba(0,0,0,0.04)] p-8 space-y-8">
                {/* 分类网格 */}
                <section>
                    <h3 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-4">选择分类</h3>
                    <CategoryPicker
                        categories={recordType === 'expense' ? expenseCats : incomeCats}
                        selectedId={selectedCat ?? ""}
                        onSelect={setSelectedCat}
                    />
                    {/* 错误提示 */}
                    {errors.selectedCat && <span style={{ color: 'red', fontSize: '12px' }}>{errors.selectedCat}</span>}
                </section>

                {/* 备注与日期 */}
                <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                        <Calendar size={20} className="text-gray-400" />
                        <MyDatePicker date={date} setDate={setDate} />
                        {errors.date && <span style={{ color: 'red', fontSize: '12px', display: 'block' }}>{errors.date}</span>}
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                        <StickyNote size={20} className="text-gray-400" />
                        <input
                            placeholder="添加备注..."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="bg-transparent flex-1 outline-none text-sm"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-xs text-gray-400 ml-1">选择账户</label>
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {accounts.map(acc => (
                            <button
                                key={acc.id}
                                onClick={() => setSelectedAccountId(acc.id)}
                                className={`px-4 py-2 rounded-2xl text-sm whitespace-nowrap transition-all border ${selectedAccountId === acc.id
                                    ? 'bg-pink-500 text-white border-pink-500 shadow-lg shadow-pink-100'
                                    : 'bg-white text-gray-500 border-gray-100'
                                    }`}
                            >
                                {acc.name} (¥{acc.balance})
                            </button>
                        ))}
                    </div>
                    {errors.account && (
                        <span className="text-red-500 text-xs block mt-1 ml-1">{errors.account}</span>
                    )}
                </div>

                {/* 保存按钮 */}
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl cursor-pointer duration-200 transform hover:scale-95 hover:bg-pink-300 shadow-pink-100 transition-all active:scale-95 ${loading ? 'bg-gray-300' : 'bg-pink-400 text-white'}`}
                >
                    {loading ? "正在保存..." : "确认保存"}
                </button>
            </div>
        </div>
    );
}