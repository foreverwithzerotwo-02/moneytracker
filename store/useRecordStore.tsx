"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
import { User } from "@supabase/supabase-js";

interface RecordStore {
    user: User | null;
    groupedList: any[];
    isLoading: boolean;
    accounts: any[];
    signOut: () => Promise<void>;
    updateBudget: (newAmount: number) => Promise<void>;
    currentBudget: { amount: number, id?: string };
    refreshAccounts: () => Promise<void>;
    fetchRecords: (id: string | undefined) => Promise<boolean>;
}

const RecordContext = createContext<RecordStore | undefined>(undefined);

export function RecordProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [groupedList, setGroupedList] = useState<any[]>([]);
    const [currentBudget, setCurrentBudget] = useState<{ amount: number, id?: string }>({ amount: 0 });
    const [accounts, setAccounts] = useState<any[]>([]);

    // 获取全部账单
    const fetchRecords = async (id: string | undefined) => {
        const { data, error } = await supabase
            .from('records')
            .select(`
      id,
      amount,
      note,
      type,
      created_at,
      account_id,
      record_date,
      categories (id, name, icon)
    `)
            .eq('user_id', id)
            .order('record_date', { ascending: false }); // 必须按时间倒序

        setGroupedList(data || []);

        return true
    };

    // 获取当前月份第一天
    const getStartOfMonth = () => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    };
    // 获取当前预算
    const refreshBudget = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const monthStr = getStartOfMonth();

        const { data, error } = await supabase
            .from('budgets')
            .select('*')
            .eq('user_id', session.user.id)
            .eq('month_date', monthStr)
            .single();

        if (data) {
            setCurrentBudget({ amount: data.amount, id: data.id });
        } else {
            setCurrentBudget({ amount: 0 }); // 或者设置一个默认值
        }
    };
    // 更新预算的方法
    const updateBudget = async (newAmount: number) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const monthStr = getStartOfMonth();

        // 使用 upsert：有则更新，无则插入
        const { error } = await supabase
            .from('budgets')
            .upsert({
                user_id: session.user.id,
                month_date: monthStr,
                amount: newAmount
            }, { onConflict: 'user_id,month_date' });

        if (!error) refreshBudget();
    };

    // 获取资产列表
    const refreshAccounts = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const { data } = await supabase
            .from('accounts')
            .select('*')
            .order('created_at', { ascending: true });

        setAccounts(data || []);
    };

    useEffect(() => {
        // 1. 获取初始 Session
        const initAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setUser(session?.user ?? null);

            const result = await fetchRecords(session?.user?.id); // 获取账单数据

            if (result) {
                setIsLoading(false);
            }
        };

        initAuth();

        // 2. 监听状态变化（登录、登出、Token 过期等）
        // 这相当于 Pinia 的持久化监听，非常强大
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);

            // 获取当前预算
            refreshBudget();
            // 获取资产列表
            refreshAccounts()

            setIsLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
    };

    return (
        <RecordContext.Provider value={{ user, groupedList, isLoading, signOut, updateBudget, currentBudget, accounts, refreshAccounts, fetchRecords }}>
            {children}
        </RecordContext.Provider>
    );
}

// 导出 Hook 供页面调用
export const useRecordStore = () => {
    const context = useContext(RecordContext);
    if (!context) throw new Error("useRecordStore must be used within RecordProvider");
    return context;
};