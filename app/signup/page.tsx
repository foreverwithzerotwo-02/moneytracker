"use client";

import { useState } from "react";
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
import { useRouter } from "next/navigation";
import { Mail, Lock, User, ArrowLeft, Loader2 } from "lucide-react";

export default function SignupPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password.length < 6) return alert("密码至少需要6位");

        setLoading(true);

        // Supabase 注册 API
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            alert(error.message);
        } else {
            // 注册成功后，Supabase 通常会自动登录
            alert("注册成功！即将开启记账之旅");
            router.push("/");
            router.refresh();
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-white flex flex-col px-8">
            {/* 返回按钮 */}
            <button
                onClick={() => router.back()}
                className="mt-12 p-2 w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-400 active:scale-90 transition-all"
            >
                <ArrowLeft size={20} />
            </button>

            <div className="mt-10 mb-12">
                <h1 className="text-3xl font-black text-gray-900 mb-3">创建新账号</h1>
                <p className="text-gray-400 leading-relaxed">
                    注册以享受云端同步，<br />
                    让每一分开支都有迹可循。
                </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-5">
                <div className="space-y-4">
                    {/* 邮箱输入框 */}
                    <div className="group flex items-center gap-3 p-4 bg-gray-50 rounded-[24px] border border-transparent focus-within:border-blue-500 focus-within:bg-white transition-all">
                        <Mail className="text-gray-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="email"
                            placeholder="您的邮箱地址"
                            className="bg-transparent outline-none w-full text-sm font-medium"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* 密码输入框 */}
                    <div className="group flex items-center gap-3 p-4 bg-gray-50 rounded-[24px] border border-transparent focus-within:border-blue-500 focus-within:bg-white transition-all">
                        <Lock className="text-gray-300 group-focus-within:text-blue-500 transition-colors" size={20} />
                        <input
                            type="password"
                            placeholder="设置登录密码 (6位以上)"
                            className="bg-transparent outline-none w-full text-sm font-medium"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div className="pt-6">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-5 bg-blue-600 text-white rounded-[24px] font-black shadow-2xl shadow-blue-200 flex items-center justify-center gap-3 active:scale-[0.98] transition-all disabled:bg-gray-200 disabled:shadow-none"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            "开启记账之旅"
                        )}
                    </button>
                </div>
            </form>

            <p className="mt-auto mb-10 text-center text-sm text-gray-400">
                已经有账号了？ <span className="text-blue-600 font-bold cursor-pointer" onClick={() => router.push('/login')}>立即登录</span>
            </p>
        </div>
    );
}