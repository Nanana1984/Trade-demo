
import React from 'react';
import { User, Coin, BadgeType } from '../types';

interface HeaderProps {
  user: User | null;
  currentCoin: Coin;
  onLogout: () => void;
  onLoginClick: () => void;
  onRegisterClick: () => void;
  activeView: 'TRADE' | 'MARKETS' | 'COMMUNITY' | 'ADMIN' | 'PROFILE' | 'INTRO';
  setActiveView: (view: 'TRADE' | 'MARKETS' | 'COMMUNITY' | 'ADMIN' | 'PROFILE' | 'INTRO') => void;
  onOpenWallet: () => void;
}

const getBadgeStyle = (b: BadgeType) => {
    switch (b) {
        case 'Ngôi Sao': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
        case 'Bạc': return 'bg-gray-300 text-gray-900 border-gray-400';
        case 'Vàng': return 'bg-yellow-400 text-black border-yellow-600';
        case 'Kim Cương': return 'bg-cyan-200 text-cyan-900 border-cyan-400';
        case 'ProTrade': return 'bg-blue-600 text-white border-blue-400';
        case 'VipPro': return 'bg-purple-600 text-white border-purple-400';
        case 'No1': return 'bg-red-600 text-white border-red-400';
        case 'Supper Pro': return 'bg-gradient-to-r from-yellow-500 to-red-500 text-white border-yellow-600';
        default: return 'bg-[#474d57] text-white border-[#474d57]';
    }
}

const Header: React.FC<HeaderProps> = ({ user, currentCoin, onLogout, onLoginClick, onRegisterClick, activeView, setActiveView, onOpenWallet }) => {
  const totalBalance = user ? (user.balanceFunding + user.balanceSpot + user.balanceFutures) : 0;
  
  return (
    <header className="h-16 bg-[#1e2329] flex items-center justify-between px-6 border-b border-[#2b3139] shrink-0 gap-6">
      <div className="flex items-center space-x-6 shrink-0">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setActiveView('MARKETS')}>
           <div className="w-8 h-8 bg-[#FCD535] rounded-full flex items-center justify-center text-black font-bold text-sm">V</div>
           <h1 className="hidden md:block text-[#FCD535] font-bold text-xl tracking-wide">Vipzone Pro Trade Demo</h1>
        </div>
        
        <nav className="hidden md:flex space-x-5 text-sm font-bold whitespace-nowrap">
            <button onClick={() => setActiveView('INTRO')} className={`${activeView === 'INTRO' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'}`}>Giới Thiệu</button>
            <button onClick={() => setActiveView('MARKETS')} className={`${activeView === 'MARKETS' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'}`}>Thị trường</button>
            <button onClick={() => setActiveView('TRADE')} className={`${activeView === 'TRADE' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'}`}>Giao dịch</button>
            <button onClick={() => setActiveView('COMMUNITY')} className={`${activeView === 'COMMUNITY' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'} flex items-center gap-1`}>
                Cộng đồng <span className="text-[10px] bg-[#FCD535] text-black px-1 rounded ml-0.5">New</span>
            </button>
            {user && (
                 <button onClick={() => setActiveView('PROFILE')} className={`${activeView === 'PROFILE' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'}`}>Hồ sơ</button>
            )}
            {(user?.role === 'admin' || user?.role === 'superadmin') && (
                 <button onClick={() => setActiveView('ADMIN')} className={`${activeView === 'ADMIN' ? 'text-[#FCD535]' : 'text-[#eaecef] hover:text-[#FCD535]'}`}>{user.role === 'superadmin' ? 'Super Admin' : 'Quản trị'}</button>
            )}
        </nav>
      </div>

      <div className="flex items-center space-x-4 shrink-0 ml-auto">
        {user ? (
          <div className="flex items-center space-x-4 text-sm">
             <button onClick={onOpenWallet} className="flex items-center gap-3 bg-[#2b3139] hover:bg-[#363c45] px-3 py-1.5 rounded transition border border-transparent hover:border-[#474d57]">
                <div className="flex flex-col items-end">
                    <div className="flex items-center gap-1.5">
                        <span className="text-white font-bold">{user.nickname}</span>
                        {user.badges?.map(b => (
                             <span key={b} className={`text-[9px] px-1 rounded font-bold border ${getBadgeStyle(b)}`}>{b}</span>
                        ))}
                    </div>
                    <span className={`text-[10px] font-bold ${user.subscriptionExpiry < Date.now() ? 'text-[#F6465D] animate-bounce' : 'text-[#0ECB81]'}`}>
                        Hạn: {new Date(user.subscriptionExpiry).toLocaleDateString('vi-VN')}
                    </span>
                    <span className="text-[#FCD535] text-xs font-bold mt-0.5">Tổng: {totalBalance.toFixed(2)} $</span>
                </div>
             </button>
             <button onClick={onLogout} className="bg-[#F6465D] hover:bg-[#D9304E] text-white px-4 py-2 rounded-full font-bold shadow-lg transition">Đăng xuất</button>
          </div>
        ) : (
          <div className="flex space-x-3 text-sm">
            <button onClick={onLoginClick} className="text-[#eaecef] hover:text-[#FCD535] font-medium">Đăng nhập</button>
            <button onClick={onRegisterClick} className="bg-[#FCD535] text-black px-4 py-1.5 rounded font-bold hover:bg-[#e0bc2e]">Đăng ký</button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
