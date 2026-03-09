"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRecordStore } from "@/store/useRecordStore";

export default function FloatingNav() {
  const pathname = usePathname();
  const { user } = useRecordStore();
  const router = useRouter();

  const handleAddClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      alert("请先登录，开启云端同步功能");
      router.push("/login");
    }
  };

  const navItems = [
    { 
      label: '账单', 
      path: '/', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2C20.5523 2 21 2.44772 21 3V6.757L19 8.757V4H5V20H19V17.242L21 15.242V21C21 21.5523 20.5523 22 20 22H4C3.44772 22 3 21.5523 3 21V3C3 2.44772 3.44772 2 4 2H20ZM21.7782 8.80761L23.1924 10.2218L15.4142 18L13.9979 17.9979L14 16.5858L21.7782 8.80761ZM13 12V14H8V12H13ZM16 8V10H8V8H16Z"></path></svg> 
    },
    { 
      label: '统计', 
      path: '/stats', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3V19H21V21H3V3H5ZM20.2929 6.29289L21.7071 7.70711L16 13.4142L13 10.415L8.70711 14.7071L7.29289 13.2929L13 7.58579L16 10.585L20.2929 6.29289Z"></path></svg> 
    },
    { label: 'placeholder', isCenter: true },
    { 
      label: '发现', 
      path: '/explore', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6.14286V18.9669L9.06476 16.7963L15.0648 19.7963L20 17.6812V4.85714L21.303 4.2987C21.5569 4.18992 21.8508 4.30749 21.9596 4.56131C21.9862 4.62355 22 4.69056 22 4.75827V19L15 22L9 19L2.69696 21.7013C2.44314 21.8101 2.14921 21.6925 2.04043 21.4387C2.01375 21.3765 2 21.3094 2 21.2417V7L4 6.14286ZM16.2426 11.2426L12 15.4853L7.75736 11.2426C5.41421 8.89949 5.41421 5.10051 7.75736 2.75736C10.1005 0.414214 13.8995 0.414214 16.2426 2.75736C18.5858 5.10051 18.5858 8.89949 16.2426 11.2426ZM12 12.6569L14.8284 9.82843C16.3905 8.26633 16.3905 5.73367 14.8284 4.17157C13.2663 2.60948 10.7337 2.60948 9.17157 4.17157C7.60948 5.73367 7.60948 8.26633 9.17157 9.82843L12 12.6569Z"></path></svg> 
    },
    { 
      label: '我的', 
      path: '/profile', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4 22C4 17.5817 7.58172 14 12 14C16.4183 14 20 17.5817 20 22H18C18 18.6863 15.3137 16 12 16C8.68629 16 6 18.6863 6 22H4ZM12 13C8.685 13 6 10.315 6 7C6 3.685 8.685 1 12 1C15.315 1 18 3.685 18 7C18 10.315 15.315 13 12 13ZM12 11C14.21 11 16 9.21 16 7C16 4.79 14.21 3 12 3C9.79 3 8 4.79 8 7C8 9.21 9.79 11 12 11Z"></path></svg> 
    },
  ];

  return (
    /* 容器：手机端贴底铺满(bottom-0)，电脑端悬浮(md:bottom-6) */
    <div className="fixed bottom-0 md:bottom-6 left-0 right-0 z-10 flex justify-center">
      <nav className={`
        flex items-center justify-between bg-white/90 backdrop-blur-xl border-t border-gray-100
        /* 手机端样式：直接铺满 */
        w-full px-6 py-2 pb-6
        /* 电脑端样式：变为胶囊 */
        md:w-[460px] md:rounded-[32px] md:border md:px-8 md:py-3 md:pb-3 md:shadow-[0_8px_32px_rgba(0,0,0,0.08)]
      `}>
        {navItems.map((item) => {
          if (item.isCenter) {
            return (
              <Link
                href="/add"
                key="add-btn"
                onClick={handleAddClick}
                className="flex items-center justify-center w-14 h-14 bg-pink-400 text-white text-3xl rounded-full shadow-lg shadow-pink-200 hover:scale-110 active:scale-95 transition-all -translate-y-5 border-4 border-white"
              >
                ＋
              </Link>
            );
          }

          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path!}
              className="flex flex-col items-center gap-1 group relative min-w-[50px]"
            >
              <div className={`w-6 h-6 transition-all ${isActive ? 'text-pink-400 scale-110' : 'text-gray-400 group-hover:text-pink-300'}`}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-bold transition-colors ${isActive ? 'text-pink-400' : 'text-gray-400 group-hover:text-pink-300'}`}>
                {item.label}
              </span>
              {/* 手机端激活状态的小横条 */}
              {isActive && (
                <div className="absolute -bottom-1 w-4 h-0.5 bg-pink-400 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}