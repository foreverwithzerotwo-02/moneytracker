"use client";

import { useRecordStore } from "@/store/useRecordStore";
import { useRouter } from "next/navigation";
import { 
  LogOut, User, Wallet, Tags, BarChart3, Download, 
  Settings, ChevronRight, ShieldCheck 
} from "lucide-react";

export default function ProfilePage() {
  const { user, isLoading, signOut } = useRecordStore();
  const router = useRouter();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">加载中...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-8 space-y-8">

        {/* ==================== 用户卡片（全新升级） ==================== */}
        <div className="bg-gradient-to-br from-pink-300 via-pink-400 to-pink-500 rounded-[40px] p-10 text-white shadow-2xl shadow-pink-300/40 relative overflow-hidden">
          {/* 装饰光晕 */}
          <div className="absolute -left-10 -top-10 w-48 h-48 bg-white/20 rounded-full blur-3xl" />
          <div className="absolute -right-12 bottom-6 w-56 h-56 bg-white/10 rounded-full blur-3xl" />

          {user ? (
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-white/25 backdrop-blur-xl rounded-3xl flex items-center justify-center text-5xl font-black border border-white/30 shadow-inner">
                {user.email?.charAt(0).toUpperCase()}
              </div>

              <div className="text-center sm:text-left">
                <h2 className="text-3xl font-black tracking-tighter">
                  {user.email?.split('@')[0]}
                </h2>
                <p className="text-pink-100 mt-1 flex items-center gap-2 justify-center sm:justify-start">
                  <ShieldCheck size={18} />
                  <span className="font-medium">普通会员 · 数据已加密</span>
                </p>
                <p className="text-sm text-pink-100/80 mt-3">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-24 h-24 mx-auto bg-white/20 rounded-3xl flex items-center justify-center mb-6">
                <User size={48} />
              </div>
              <p className="text-2xl font-semibold mb-2">尚未登录</p>
              <p className="text-pink-100/80 mb-8">登录后开启云端同步</p>
              <button 
                onClick={() => router.push("/login")}
                className="px-10 py-4 bg-white text-pink-600 font-bold rounded-2xl active:scale-95 transition-all shadow-xl"
              >
                立即登录
              </button>
            </div>
          )}
        </div>

        {/* ==================== 功能菜单 ==================== */}
        {user && (
          <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
            <MenuItem 
              icon={<Wallet size={24} className="text-pink-400" />}
              title="资产管理"
              subtitle="银行卡 · 微信 · 支付宝 · 现金"
              onClick={() => router.push('/accounts')}
            />
            <MenuItem 
              icon={<Tags size={24} className="text-violet-400" />}
              title="账单分类"
              subtitle="收入 / 支出分类管理"
              onClick={() => alert("分类管理开发中～")}
            />
            <MenuItem 
              icon={<BarChart3 size={24} className="text-amber-400" />}
              title="数据报告"
              subtitle="月度 / 年度收支分析"
              onClick={() => alert("报告功能开发中～")}
            />
            <MenuItem 
              icon={<Download size={24} className="text-emerald-400" />}
              title="导出数据"
              subtitle="导出为 Excel / CSV"
              onClick={() => alert("导出功能开发中～")}
            />
            <MenuItem 
              icon={<Settings size={24} className="text-gray-400" />}
              title="应用设置"
              subtitle="主题 · 通知 · 备份"
              onClick={() => router.push('/settings')}
            />

            {/* 退出登录 */}
            <button 
              onClick={signOut}
              className="w-full px-6 py-6 flex items-center justify-between text-red-500 hover:bg-red-50 active:bg-red-100 transition-all group border-t border-gray-100"
            >
              <div className="flex items-center gap-4">
                <LogOut size={24} />
                <span className="font-bold text-lg">退出登录</span>
              </div>
              <ChevronRight size={22} className="text-gray-300 group-hover:text-red-300 transition-colors" />
            </button>
          </div>
        )}

        {/* 底部信息 */}
        <div className="text-center text-xs text-gray-400 pt-6">
          记账·Pro <span className="font-mono">v1.0.3</span><br />
          数据本地 + 云端双重加密保护
        </div>
      </div>
    </div>
  );
}

// ==================== 菜单项组件（更优雅） ====================
function MenuItem({ 
  icon, 
  title, 
  subtitle, 
  onClick 
}: { 
  icon: React.ReactNode; 
  title: string; 
  subtitle: string; 
  onClick: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      className="w-full px-6 py-6 flex items-center justify-between hover:bg-pink-50/70 active:bg-pink-100 transition-all group border-b border-gray-100 last:border-b-0"
    >
      <div className="flex items-center gap-5">
        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110">
          {icon}
        </div>
        <div className="text-left">
          <p className="font-semibold text-gray-800 text-[17px]">{title}</p>
          <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <ChevronRight size={22} className="text-gray-300 group-hover:text-pink-400 transition-colors" />
    </button>
  );
}