"use client";

import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  User, 
  Lock, 
  Bell, 
  Cloud, 
  Moon, 
  ShieldCheck, 
  Info, 
  LogOut,
  ChevronRight,
  Palette
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  const handleUnderDevelopment = () => {
    alert("🚀 该功能正在拼命开发中，敬请期待！");
  };

  const menuGroups = [
    {
      title: "账号安全",
      items: [
        { 
          icon: <User size={20} />, 
          label: "个人资料", 
          action: handleUnderDevelopment, 
          color: "text-blue-500", 
          bg: "bg-blue-50" 
        },
        { 
          icon: <Lock size={20} />, 
          label: "修改登录密码", 
          action: () => router.push('/settings/password'), 
          color: "text-pink-500", 
          bg: "bg-pink-50" 
        },
      ]
    },
    {
      title: "偏好设置",
      items: [
        { 
          icon: <Palette size={20} />, 
          label: "主题换肤", 
          action: handleUnderDevelopment, 
          color: "text-purple-500", 
          bg: "bg-purple-50",
          status: "多色可选"
        },
        { 
          icon: <Bell size={20} />, 
          label: "记账提醒", 
          action: handleUnderDevelopment, 
          color: "text-orange-500", 
          bg: "bg-orange-50" 
        },
        { 
          icon: <Moon size={20} />, 
          label: "深色模式", 
          action: handleUnderDevelopment, 
          color: "text-indigo-500", 
          bg: "bg-indigo-50",
          status: "跟随系统"
        },
      ]
    },
    {
      title: "数据与关于",
      items: [
        { 
          icon: <Cloud size={20} />, 
          label: "数据导出", 
          action: handleUnderDevelopment, 
          color: "text-cyan-500", 
          bg: "bg-cyan-50" 
        },
        { 
          icon: <ShieldCheck size={20} />, 
          label: "隐私协议", 
          action: handleUnderDevelopment, 
          color: "text-emerald-500", 
          bg: "bg-emerald-50" 
        },
        { 
          icon: <Info size={20} />, 
          label: "关于 Gemini 记账", 
          action: handleUnderDevelopment, 
          color: "text-gray-500", 
          bg: "bg-gray-100",
          status: "v1.0.2"
        },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FB] pb-12">
      {/* 顶部导航 */}
      <div className="bg-white px-6 py-4 flex items-center sticky top-0 z-10 border-b border-gray-50">
        <button 
          onClick={() => router.back()} 
          className="w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full text-gray-400 active:scale-90 transition-all"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="ml-4 text-base font-bold text-gray-900">设置中心</h1>
      </div>

      <div className="p-5 max-w-2xl mx-auto space-y-6">
        {menuGroups.map((group, idx) => (
          <div key={idx} className="space-y-3">
            <h3 className="px-1 text-xs font-black text-gray-400 uppercase tracking-widest">
              {group.title}
            </h3>
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              {group.items.map((item, itemIdx) => (
                <button
                  key={itemIdx}
                  onClick={item.action}
                  className={`w-full flex items-center justify-between p-5 hover:bg-gray-50 active:bg-gray-100 transition-colors ${
                    itemIdx !== group.items.length - 1 ? "border-b border-gray-50" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${item.bg} ${item.color} rounded-2xl flex items-center justify-center`}>
                      {item.icon}
                    </div>
                    <span className="font-bold text-gray-700">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status && (
                      <span className="text-xs text-gray-300 font-medium">{item.status}</span>
                    )}
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* 退出登录按钮 */}
        <button 
          onClick={() => alert('退出登录逻辑待接入')}
          className="w-full mt-4 p-5 bg-white border border-red-50 text-red-500 rounded-[32px] font-black flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
        >
          <LogOut size={20} />
          退出当前账号
        </button>

        <p className="text-center text-[10px] text-gray-300 font-medium pt-4">
          GEMINI FINANCE · 优雅记账 每一天
        </p>
      </div>
    </div>
  );
}