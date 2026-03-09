"use client";

import { useState } from "react";
import { createClient } from '@/lib/supabase/client';
const supabase = createClient();
import { ChevronLeft, Lock, Eye, EyeOff, Loader2, CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRecordStore } from "@/store/useRecordStore";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { user } = useRecordStore(); // 假设你的 store 里存了当前用户信息
  
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleUpdate = async () => {
    // 1. 基础校验
    if (!oldPassword) return alert("请输入原密码以验证身份");
    if (newPassword.length < 6) return alert("新密码至少需要 6 位");
    if (newPassword !== confirmPassword) return alert("两次输入的密码不一致");
    if (oldPassword === newPassword) return alert("新密码不能与原密码相同");

    setLoading(true);

    try {
      // 2. 关键步骤：使用原密码重新验证身份
      // Supabase 必须先确保“当前这个人确实知道旧密码”
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user?.email || "",
        password: oldPassword,
      });

      if (authError) {
        throw new Error("原密码错误，身份验证失败");
      }

      // 3. 身份验证通过后，执行更新
      const { error: updateError } = await supabase.auth.updateUser({ 
        password: newPassword 
      });

      if (updateError) throw updateError;

      setIsSuccess(true);
      setTimeout(() => router.back(), 2000);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-4 animate-bounce">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-2xl font-black text-gray-900">密码修改成功</h2>
        <p className="text-gray-400 mt-2">为了安全，请使用新密码重新登录</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      <div className="bg-white px-6 py-4 flex items-center sticky top-0 z-10">
        <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-400">
          <ChevronLeft size={20} />
        </button>
        <h1 className="ml-4 text-base font-bold text-gray-900">安全设置</h1>
      </div>

      <div className="p-6 max-w-md mx-auto space-y-8 mt-4">
        <div className="bg-amber-50 p-4 rounded-2xl flex items-start gap-3 border border-amber-100">
          <ShieldAlert className="text-amber-500 shrink-0" size={20} />
          <p className="text-xs text-amber-700 leading-relaxed font-medium">
            修改密码需要验证您的当前身份。如果您忘记了原密码，请在登录页点击“忘记密码”通过邮箱重置。
          </p>
        </div>

        <div className="space-y-6">
          {/* 原密码 */}
          <div className="space-y-2">
            <label className="text-xs font-black text-gray-400 ml-1 uppercase">原密码</label>
            <input
              type="password"
              placeholder="请输入当前正在使用的密码"
              className="w-full p-5 bg-white border border-gray-100 rounded-[24px] outline-none focus:border-pink-500 transition-all text-lg font-medium shadow-sm"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
          </div>

          <hr className="border-gray-100" />

          {/* 新密码组 */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 ml-1 uppercase">新密码</label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  placeholder="请输入 6 位以上新密码"
                  className="w-full p-5 bg-white border border-gray-100 rounded-[24px] outline-none focus:border-pink-500 transition-all text-lg font-medium shadow-sm"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <button onClick={() => setShowPwd(!showPwd)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300">
                  {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-gray-400 ml-1 uppercase">确认新密码</label>
              <input
                type="password"
                placeholder="请再次输入新密码"
                className="w-full p-5 bg-white border border-gray-100 rounded-[24px] outline-none focus:border-pink-500 transition-all text-lg font-medium shadow-sm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleUpdate}
          disabled={loading || !oldPassword || !newPassword}
          className="w-full py-5 bg-gray-900 text-white rounded-[24px] font-black text-lg shadow-xl shadow-gray-200 active:scale-[0.98] transition-all disabled:bg-gray-200 flex items-center justify-center gap-3 mt-4"
        >
          {loading ? <Loader2 className="animate-spin" size={22} /> : <Lock size={22} />}
          {loading ? "正在验证身份..." : "安全更新密码"}
        </button>
      </div>
    </div>
  );
}