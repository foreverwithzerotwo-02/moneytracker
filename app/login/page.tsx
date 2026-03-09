"use client";

import { useState } from "react";
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Supabase 登录 API
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    } else {
      router.push("/"); // 登录成功跳回主页
      router.refresh(); // 刷新页面状态
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col px-6 pt-20 bg-white">
      <div className="mb-10">
        <h1 className="text-3xl font-black mb-2">欢迎回来</h1>
        <p className="text-gray-400">登录以同步您的账单数据</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-transparent focus-within:border-blue-500 focus-within:bg-white transition-all">
            <Mail className="text-gray-400" size={20} />
            <input
              type="email"
              placeholder="邮箱地址"
              className="bg-transparent outline-none w-full text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-transparent focus-within:border-blue-500 focus-within:bg-white transition-all">
            <Lock className="text-gray-400" size={20} />
            <input
              type="password"
              placeholder="请输入密码"
              className="bg-transparent outline-none w-full text-sm"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-xl shadow-blue-100 flex items-center justify-center gap-2 active:scale-95 transition-all"
        >
          {loading ? "正在验证..." : "立即登录"}
          <ArrowRight size={18} />
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-gray-400">
        还没有账号？ <span className="text-blue-600 font-bold cursor-pointer" onClick={() => router.push('/signup')}>立即注册</span>
      </p>
    </div>
  );
}