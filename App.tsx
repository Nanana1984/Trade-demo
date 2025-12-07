
import React, { useEffect, useState, useRef } from 'react';
import { User, Coin, Position, SystemStats } from './types';
import { store } from './services/mockStore';
import Header from './components/Header';
import OrderForm from './components/OrderForm';
import PositionTable from './components/PositionTable';
import CommunityFeed from './components/CommunityFeed';
import AdminDashboard from './components/AdminDashboard';
import AuthModal from './components/AuthModal';
import MarketList from './components/MarketList';
import WalletModal from './components/WalletModal';
import UserProfileDashboard from './components/UserProfileDashboard';
import Introduction from './components/Introduction';
import PrivacyPolicy from './components/PrivacyPolicy';
import LegalDisclaimer from './components/LegalDisclaimer';

declare global {
  interface Window {
    TradingView: any;
  }
}

type View = 'MARKETS' | 'TRADE' | 'COMMUNITY' | 'ADMIN' | 'PROFILE' | 'INTRO' | 'PRIVACY' | 'LEGAL' | 'FULL_CHART';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(store.getCurrentUser());
  const [marketData, setMarketData] = useState<Coin[]>(store.getMarketData() as Coin[]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTCUSDT');
  const [positions, setPositions] = useState<Position[]>([]);
  const [activeView, setActiveView] = useState<View>('INTRO');
  const [showAuth, setShowAuth] = useState(false);
  const [initialRegisterMode, setInitialRegisterMode] = useState(false);
  const [showWallet, setShowWallet] = useState(false);
  const [stats, setStats] = useState<SystemStats>(store.getSystemStats());
  
  // View Other Profile State
  const [viewedProfileUser, setViewedProfileUser] = useState<User | null>(null);

  // Fullscreen Logic
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
      if (!document.fullscreenElement) {
          chartContainerRef.current?.requestFullscreen();
      } else {
          document.exitFullscreen();
      }
  };

  useEffect(() => {
      const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
      document.addEventListener('fullscreenchange', handleFsChange);
      return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Global Loop
  useEffect(() => {
    const interval = setInterval(() => {
      setMarketData([...(store.getMarketData() as Coin[])]);
      setStats(store.getSystemStats());
      
      const updatedUser = store.getCurrentUser();
      if (updatedUser) {
           setUser(updatedUser); 
           setPositions(store.getUserPositions(updatedUser.id));
      } else {
           if (user) {
               setUser(null);
               setShowAuth(false);
               setShowWallet(false);
           }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [user?.id]);

  const handleLogout = () => {
    store.logout();
    setUser(null);
    setViewedProfileUser(null);
  };

  const handleLoginSuccess = (u: User) => {
      setUser(u);
      setShowAuth(false);
  }

  const handleSelectCoin = (symbol: string) => {
      setSelectedSymbol(symbol);
      setActiveView('TRADE');
  };

  const handleOpenFullChart = (symbol: string) => {
      setSelectedSymbol(symbol);
      setActiveView('FULL_CHART');
  };
  
  const handleViewProfile = (targetUser: User) => {
      setViewedProfileUser(targetUser);
      setActiveView('PROFILE');
  };

  const currentCoin = marketData.find(c => c.symbol === selectedSymbol) || marketData[0];

  return (
    <div className="h-screen bg-[#161a1e] text-[#eaecef] font-sans flex flex-col overflow-hidden">
      <Header 
        user={user} 
        onLogout={handleLogout} 
        onLoginClick={() => { setInitialRegisterMode(false); setShowAuth(true); }}
        onRegisterClick={() => { setInitialRegisterMode(true); setShowAuth(true); }}
        currentCoin={currentCoin}
        activeView={activeView === 'FULL_CHART' ? 'MARKETS' : activeView} // Highlight Markets or nothing when in Full Chart
        setActiveView={(v) => {
            setActiveView(v);
            if(v === 'PROFILE') setViewedProfileUser(null); 
        }}
        onOpenWallet={() => setShowWallet(true)}
      />

      <div className="flex-1 flex overflow-hidden relative">
          {activeView === 'INTRO' && (
              <Introduction />
          )}

          {activeView === 'PRIVACY' && (
              <PrivacyPolicy />
          )}

          {activeView === 'LEGAL' && (
              <LegalDisclaimer />
          )}

          {activeView === 'MARKETS' && (
              <MarketList coins={marketData} onSelectCoin={handleSelectCoin} />
          )}

          {activeView === 'ADMIN' && user?.role !== 'user' && (
              <AdminDashboard />
          )}

          {activeView === 'PROFILE' && (user || viewedProfileUser) && (
              <UserProfileDashboard 
                  user={viewedProfileUser || user!} 
                  currentUser={user}
                  onViewProfile={handleViewProfile}
              />
          )}

          {activeView === 'COMMUNITY' && (
              <div className="w-full flex justify-center bg-[#161a1e] overflow-auto">
                  <CommunityFeed 
                    symbol={selectedSymbol} 
                    user={user} 
                    onViewProfile={handleViewProfile}
                    onSelectCoin={handleOpenFullChart}
                  />
              </div>
          )}

          {activeView === 'FULL_CHART' && (
              <div className="w-full h-full bg-[#161a1e] relative">
                  <TradingViewWidget symbol={selectedSymbol} cleanMode={true} />
              </div>
          )}

          {activeView === 'TRADE' && (
            <main className="flex-1 flex flex-col md:flex-row w-full">
                <div className="flex-1 flex flex-col min-w-0 border-r border-[#2b3139]">
                    <div ref={chartContainerRef} className="flex-1 relative bg-[#161a1e] min-h-[500px] group">
                        <TradingViewWidget symbol={selectedSymbol} />
                        <button
                            onClick={toggleFullscreen}
                            className="absolute top-3 right-3 z-10 bg-[#2b3139] hover:bg-[#474d57] text-[#848e9c] hover:text-white p-2 rounded border border-[#474d57] shadow-lg transition-opacity opacity-0 group-hover:opacity-100"
                            title={isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
                        >
                            {isFullscreen ? (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5M15 15l5.25 5.25" /></svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" /></svg>
                            )}
                        </button>
                    </div>
                    <div className="h-1/3 min-h-[250px] border-t border-[#2b3139] bg-[#1e2329] overflow-hidden flex flex-col">
                        <PositionTable positions={positions} currentPrices={marketData} />
                    </div>
                </div>
                <div className="w-full md:w-[320px] lg:w-[400px] flex flex-col bg-[#1e2329] border-l border-[#2b3139] shrink-0">
                    <OrderForm 
                        symbol={selectedSymbol} 
                        currentPrice={currentCoin.price} 
                        user={user}
                        marketData={marketData}
                        onCoinChange={handleSelectCoin}
                        onAuthReq={() => { setInitialRegisterMode(false); setShowAuth(true); }}
                        onOpenWallet={() => setShowWallet(true)}
                    />
                </div>
            </main>
          )}
      </div>

      <footer className="bg-[#1e2329] text-xs text-[#848e9c] flex flex-col border-t border-[#2b3139] shrink-0">
          {/* Market Ticker */}
          <div className="w-full overflow-hidden h-10 flex items-center relative border-b border-[#2b3139] bg-[#161a1e]">
               <style>{`
                @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
                .animate-marquee { display: flex; animation: marquee 45s linear infinite; }
                .animate-marquee:hover { animation-play-state: paused; }
               `}</style>
               <div className="animate-marquee whitespace-nowrap flex items-center">
                  {[...marketData, ...marketData].map((coin, index) => {
                      const change = Number(coin.change24h || 0);
                      const isUp = change >= 0;
                      return (
                        <div key={`${coin.symbol}-${index}`} className={`text-base inline-flex items-center space-x-3 px-6 transition`}>
                            <span className="font-bold text-[#eaecef]">{coin.symbol.replace('USDT','')}</span>
                            <span className={isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'}>{coin.price.toFixed(coin.price < 1 ? 4 : 2)}</span>
                            <span className={`text-xs ${isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{isUp ? '+' : ''}{change.toFixed(2)}%</span>
                        </div>
                    );
                  })}
               </div>
          </div>
          
          {/* Stats */}
          <div className="flex flex-wrap justify-between items-center py-2 px-6 gap-y-2">
              <div className="flex flex-wrap gap-x-6 gap-y-1">
                  <span>Hệ thống: <span className="text-[#0ECB81]">Ổn định</span></span>
                  <span>Online: <span className="text-white">{stats.onlineUsers}</span></span>
                  <span>Thành viên: <span className="text-white">{stats.totalUsers}</span></span>
                  <span>Tổng Tài Sản: <span className="text-[#FCD535] font-bold">${stats.totalAssets.toLocaleString('en-US', {maximumFractionDigits: 0})}</span></span>
                  {!isNaN(stats.totalVolume) && stats.totalVolume > 0 && <span>Vol 24h: <span className="text-white">${Math.floor(stats.totalVolume).toLocaleString()}</span></span>}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#848e9c] items-center">
                   <div className="flex gap-4">
                       <button onClick={() => setActiveView('PRIVACY')} className="hover:text-[#FCD535] transition underline">Chính sách bảo mật thông tin</button>
                       <span>|</span>
                       <button onClick={() => setActiveView('LEGAL')} className="hover:text-[#FCD535] transition underline">Tuyên bố miễn trừ trách nhiệm pháp lý</button>
                   </div>
                   <div className="flex gap-4 ml-4 pl-4 border-l border-[#2b3139]">
                       <span>Sport: <b className="text-white">{stats.totalSpotTrades}</b></span>
                       <span>Long: <b className="text-[#0ECB81]">{stats.totalLongTrades}</b></span>
                       <span>Short: <b className="text-[#F6465D]">{stats.totalShortTrades}</b></span>
                       <span>Tổng Lệnh: <b className="text-[#FCD535]">{stats.totalSpotTrades + stats.totalLongTrades + stats.totalShortTrades}</b></span>
                   </div>
              </div>
          </div>

          {/* WARNING MARQUEE */}
          <div className="bg-yellow-900/30 text-[#FCD535] py-2 overflow-hidden border-t border-[#FCD535]/20">
              <div className="animate-marquee whitespace-nowrap font-bold text-sm">
                  <span className="mx-10">⚠ Hệ Thống Này Được Lập Bởi ADMIN : Nguyễn Chí Trọng Nghĩa. Đây Là Nơi Để Giao Lưu Học Hỏi Và Nghiên Cứu Không Phải Để Đầu Tư. Liên Hệ : <a href="https://zalo.me/0989999884" target="_blank" rel="noreferrer" className="underline">0989999884</a>. Xin Cảm Ơn Các Bạn. Kính Chúc Các Bạn Giao Lưu Học Hỏi Gặt Hái Được Nhiều Giá Trị.</span>
                  <span className="mx-10">⚠ Hệ Thống Này Được Lập Bởi ADMIN : Nguyễn Chí Trọng Nghĩa. Đây Là Nơi Để Giao Lưu Học Hỏi Và Nghiên Cứu Không Phải Để Đầu Tư. Liên Hệ : <a href="https://zalo.me/0989999884" target="_blank" rel="noreferrer" className="underline">0989999884</a>. Xin Cảm Ơn Các Bạn. Kính Chúc Các Bạn Giao Lưu Học Hỏi Gặt Hái Được Nhiều Giá Trị.</span>
              </div>
          </div>
      </footer>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onSuccess={handleLoginSuccess} initialRegister={initialRegisterMode} />}
      {showWallet && user && <WalletModal user={user} onClose={() => setShowWallet(false)} />}
    </div>
  );
};

const TradingViewWidget: React.FC<{ symbol: string; cleanMode?: boolean }> = ({ symbol, cleanMode = false }) => {
    const containerId = cleanMode ? 'tv_chart_container_full' : 'tv_chart_container'; 
    useEffect(() => {
        const container = document.getElementById(containerId);
        if (container) container.innerHTML = '';
        const initWidget = () => {
             if (window.TradingView) {
                new window.TradingView.widget({
                    "autosize": true, "symbol": `BINANCE:${symbol}`, "interval": "15", "timezone": "Asia/Ho_Chi_Minh",
                    "theme": "dark", "style": "1", "locale": "vi_VN", "toolbar_bg": "#f1f3f6",
                    "enable_publishing": false, 
                    "allow_symbol_change": cleanMode, // Enable for full chart
                    "container_id": containerId,
                    "hide_side_toolbar": false, "details": true,
                    "overrides": cleanMode ? {
                        "paneProperties.vertGridProperties.color": "rgba(0,0,0,0)",
                        "paneProperties.horzGridProperties.color": "rgba(0,0,0,0)",
                        "scalesProperties.backgroundColor": "#161a1e",
                        "paneProperties.background": "#161a1e",
                    } : undefined,
                    "studies": [
                      { "id": "MASimple@tv-basicstudies", "inputs": { "length": 7 }, "overrides": { "Plot.color": "#E040FB", "Plot.linewidth": 1 } },
                      { "id": "MASimple@tv-basicstudies", "inputs": { "length": 25 }, "overrides": { "Plot.color": "#FCD535", "Plot.linewidth": 1 } },
                      { "id": "MASimple@tv-basicstudies", "inputs": { "length": 99 }, "overrides": { "Plot.color": "#76FF03", "Plot.linewidth": 1 } }
                    ]
                });
            }
        };
        const timeout = setTimeout(initWidget, 100);
        return () => clearTimeout(timeout);
    }, [symbol, cleanMode]);
    return <div id={containerId} className="w-full h-full" />;
};

export default App;
