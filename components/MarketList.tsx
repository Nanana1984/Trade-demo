
import React, { useState, useEffect } from 'react';
import { Coin, Position, User, BadgeType } from '../types';
import { store } from '../services/mockStore';
import MatrixBackground from './MatrixBackground';
import PremiumCard from './PremiumCard';

interface Props {
    coins: Coin[];
    onSelectCoin: (symbol: string) => void;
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

const MarketList: React.FC<Props> = ({ coins, onSelectCoin }) => {
    const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SPOT_ACTIVE' | 'FUTURES_ACTIVE' | 'SYSTEM_STATS'>('OVERVIEW');
    const [allPositions, setAllPositions] = useState<Position[]>([]);
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            setAllPositions(store.getAllPositions());
            setUsers(store.getAllUsers());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const formatPrice = (price: number) => price.toFixed(price < 1 ? 6 : 2);
    const formatLarge = (num: number) => {
        if(isNaN(num)) return '0.00';
        if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
        if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
        if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
        return num.toLocaleString();
    }

    const getUserNickname = (id: string) => {
        const u = users.find(user => user.id === id);
        return u ? u.nickname : 'Unknown';
    }

    // --- OVERVIEW DATA ---
    const sortedByVol = [...coins].sort((a,b) => b.volume - a.volume);
    const sortedByGain = [...coins].sort((a,b) => b.change24h - a.change24h);
    const popularCoins = sortedByVol.slice(0, 3);
    const newCoins = coins.slice(-3).reverse();
    const gainersCoins = sortedByGain.slice(0, 3);
    const topVolCoins = sortedByVol.slice(0, 3);

    const HighlightCard = ({ title, items, type }: { title: string, items: Coin[], type: 'POPULAR'|'NEW'|'GAIN'|'VOL' }) => (
        <PremiumCard className="flex-1 min-w-[280px]">
            <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                     <h3 className="text-[#eaecef] font-medium text-base">{title}</h3>
                     <span className="text-[#848e9c] text-xs hover:text-[#FCD535] cursor-pointer">Nhiều hơn &gt;</span>
                </div>
                <div className="space-y-4">
                    {items.map(coin => {
                        const change = coin.change24h;
                        return (
                            <div key={coin.symbol} className="flex justify-between items-center cursor-pointer hover:bg-[#2b3139] p-1 rounded" onClick={() => onSelectCoin(coin.symbol)}>
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-[#2b3139] border border-[#474d57] flex items-center justify-center text-[10px] text-[#FCD535]">
                                        {coin.symbol.replace('USDT','')[0]}
                                    </div>
                                    <span className="text-[#eaecef] font-bold text-sm">{coin.symbol.replace('USDT','')}</span>
                                </div>
                                <div className="flex gap-4 text-sm w-36 justify-end">
                                    <span className="text-[#eaecef] w-16 text-right">
                                        {type === 'VOL' || type === 'POPULAR' ? `$${formatLarge(coin.volume)}` : `$${formatPrice(coin.price)}`}
                                    </span>
                                    <span className={`w-14 text-right font-medium ${change >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                        {change >= 0 ? '+' : ''}{change.toFixed(2)}%
                                    </span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </PremiumCard>
    );

    // --- POSITION TABLE RENDERER ---
    const PositionTable = ({ positions }: { positions: Position[] }) => (
        <PremiumCard className="rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-[#2b3139] text-[#848e9c]">
                    <tr>
                        <th className="p-3">Thành viên</th>
                        <th className="p-3">Cặp Coin</th>
                        <th className="p-3">Loại</th>
                        <th className="p-3">Giá vào</th>
                        <th className="p-3">Giá hiện tại</th>
                        <th className="p-3">Số lượng</th>
                        <th className="p-3">Margin</th>
                        <th className="p-3">PNL (USDT)</th>
                        <th className="p-3">ROE (%)</th>
                    </tr>
                </thead>
                <tbody className="text-[#eaecef] bg-[#161a1e]/80">
                    {positions.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-[#848e9c]">Chưa có lệnh nào</td></tr>}
                    {positions.map(pos => {
                        const coin = coins.find(c => c.symbol === pos.symbol);
                        const currentPrice = coin ? coin.price : pos.entryPrice;
                        const direction = (pos.side === 'LONG' || pos.side === 'BUY') ? 1 : -1;
                        const pnl = (currentPrice - pos.entryPrice) * pos.amount * direction;
                        const roe = pos.margin > 0 ? (pnl / pos.margin) * 100 : 0;
                        const isWin = pnl >= 0;
                        const sideText = pos.side === 'LONG' ? 'Mua/Long' : pos.side === 'SHORT' ? 'Bán/Short' : pos.side === 'BUY' ? 'Mua' : 'Bán';

                        return (
                            <tr key={pos.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50">
                                <td className="p-3 font-bold text-[#FCD535]">{getUserNickname(pos.userId)}</td>
                                <td className="p-3 font-bold">{pos.symbol.replace('USDT','')} <span className="text-xs bg-[#474d57] px-1 rounded ml-1">{pos.leverage}x</span></td>
                                <td className={`p-3 font-bold ${direction === 1 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{sideText}</td>
                                <td className="p-3">{formatPrice(pos.entryPrice)}</td>
                                <td className="p-3">{formatPrice(currentPrice)}</td>
                                <td className="p-3">{pos.amount.toFixed(4)}</td>
                                <td className="p-3">{pos.margin.toFixed(2)}</td>
                                <td className={`p-3 font-bold ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{pnl.toFixed(2)}</td>
                                <td className={`p-3 ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{roe.toFixed(2)}%</td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </PremiumCard>
    );

    // --- SYSTEM STATS ---
    const getStats = () => {
        const activePosWithPnl = allPositions.filter(p => p.status === 'OPEN').map(pos => {
            const coin = coins.find(c => c.symbol === pos.symbol);
            const currentPrice = coin ? coin.price : pos.entryPrice;
            const direction = (pos.side === 'LONG' || pos.side === 'BUY') ? 1 : -1;
            const pnl = (currentPrice - pos.entryPrice) * pos.amount * direction;
            return { ...pos, currentPnl: pnl };
        });

        // Top 12 Futures Winners/Losers
        const futuresPos = activePosWithPnl.filter(p => p.marketType === 'FUTURES');
        const topProfitFutures = [...futuresPos].sort((a,b) => b.currentPnl - a.currentPnl).slice(0, 12);
        const topLossFutures = [...futuresPos].sort((a,b) => a.currentPnl - b.currentPnl).slice(0, 12);

        // Top 12 Spot Winners/Losers
        const spotPos = activePosWithPnl.filter(p => p.marketType === 'SPOT');
        const topProfitSpot = [...spotPos].sort((a,b) => b.currentPnl - a.currentPnl).slice(0, 12);
        const topLossSpot = [...spotPos].sort((a,b) => a.currentPnl - b.currentPnl).slice(0, 12);

        // Top 12 Investors (Balance)
        const topInvestors = [...users].sort((a,b) => (b.balanceFunding+b.balanceSpot+b.balanceFutures) - (a.balanceFunding+a.balanceSpot+a.balanceFutures)).slice(0, 12);

        // Liquidation Stats
        const now = Date.now();
        const liquidated = allPositions.filter(p => p.status === 'LIQUIDATED');
        const liq24h = liquidated.filter(p => now - p.timestamp < 24*60*60*1000).length;
        const liq7d = liquidated.filter(p => now - p.timestamp < 7*24*60*60*1000).length;
        const liq30d = liquidated.filter(p => now - p.timestamp < 30*24*60*60*1000).length;

        // Market Sentiment Calc
        const btcCoin = coins.find(c => c.symbol === 'BTCUSDT');
        const btcDom = btcCoin && coins.length > 0 ? (btcCoin.marketCap / coins.reduce((a,b)=>a+b.marketCap, 0)) * 100 : 50;
        
        const longCount = activePosWithPnl.filter(p => p.side === 'LONG' || p.side === 'BUY').length;
        const shortCount = activePosWithPnl.filter(p => p.side === 'SHORT').length;
        const totalSent = longCount + shortCount;
        const longPct = totalSent > 0 ? (longCount/totalSent)*100 : 50;

        return { topProfitFutures, topLossFutures, topProfitSpot, topLossSpot, topInvestors, liq24h, liq7d, liq30d, btcDom, longPct };
    }

    const stats = getStats();
    const fearGreed = store.fearGreedIndex;

    const TopRankTable = ({ title, data, type }: { title: string, data: any[], type: 'PNL' | 'ASSET' }) => (
        <PremiumCard className="flex flex-col rounded-lg">
            <h3 className="bg-[#2b3139] p-4 font-bold text-[#FCD535] text-center border-b border-[#474d57] uppercase">{title}</h3>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead className="text-[#848e9c] bg-[#161a1e]">
                        <tr>
                            <th className="p-3 text-center">#</th>
                            <th className="p-3">Thành viên</th>
                            {type === 'PNL' && <th className="p-3">Coin</th>}
                            <th className="p-3 text-right">{type === 'PNL' ? 'PNL (USDT)' : 'Tổng Tài Sản'}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((item, i) => {
                            const u = users.find(user => user.id === (type === 'PNL' ? item.userId : item.id));
                            if (!u) return null;
                            return (
                                <tr key={item.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50">
                                    <td className="p-3 text-center">
                                        <span className={`w-5 h-5 inline-flex items-center justify-center rounded text-[10px] font-bold ${i===0?'bg-[#FCD535] text-black':i===1?'bg-[#C0C0C0] text-black':i===2?'bg-[#CD7F32] text-black':'bg-[#2b3139] text-[#848e9c]'}`}>{i+1}</span>
                                    </td>
                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            {u.avatar ? <img src={u.avatar} className="w-5 h-5 rounded-full object-cover"/> : <div className="w-5 h-5 rounded-full bg-[#474d57]"></div>}
                                            <div className="flex flex-col">
                                                <span className="font-bold text-[#eaecef] truncate max-w-[100px]">{u.nickname}</span>
                                                <div className="flex gap-1">{u.badges?.slice(0,1).map(b=><span key={b} className={`text-[8px] px-1 rounded border ${getBadgeStyle(b)}`}>{b}</span>)}</div>
                                            </div>
                                        </div>
                                    </td>
                                    {type === 'PNL' && (
                                        <td className="p-3 font-bold">
                                            {item.symbol.replace('USDT','')} 
                                            <span className={`text-[9px] ml-1 px-1 rounded ${item.side==='LONG'?'bg-[#0ECB81]/20 text-[#0ECB81]':'bg-[#F6465D]/20 text-[#F6465D]'}`}>{item.side} {item.leverage}x</span>
                                        </td>
                                    )}
                                    <td className={`p-3 text-right font-bold ${type === 'ASSET' ? 'text-[#FCD535]' : (item.currentPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]')}`}>
                                        {type === 'ASSET' ? `$${(u.balanceFunding+u.balanceSpot+u.balanceFutures).toLocaleString()}` : `${item.currentPnl > 0 ? '+' : ''}${item.currentPnl.toFixed(2)} $`}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </PremiumCard>
    );

    return (
        <div className="flex-1 bg-[#161a1e] p-6 overflow-auto relative">
            <MatrixBackground className="absolute inset-0 z-0 opacity-10" />
            
            <div className="relative z-10 flex flex-col h-full">
                {/* TABS */}
                <div className="flex gap-6 border-b border-[#2b3139] mb-6 overflow-x-auto bg-[#1e2329]/50 backdrop-blur rounded-t-lg px-2 pt-2 shrink-0">
                    <button onClick={() => setActiveTab('OVERVIEW')} className={`pb-3 font-bold whitespace-nowrap px-4 ${activeTab === 'OVERVIEW' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c] hover:text-[#eaecef]'}`}>Tổng Quan</button>
                    <button onClick={() => setActiveTab('SPOT_ACTIVE')} className={`pb-3 font-bold whitespace-nowrap px-4 ${activeTab === 'SPOT_ACTIVE' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c] hover:text-[#eaecef]'}`}>Lệnh Sport Đang Mở</button>
                    <button onClick={() => setActiveTab('FUTURES_ACTIVE')} className={`pb-3 font-bold whitespace-nowrap px-4 ${activeTab === 'FUTURES_ACTIVE' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c] hover:text-[#eaecef]'}`}>Lệnh Future Đang Mở</button>
                    <button onClick={() => setActiveTab('SYSTEM_STATS')} className={`pb-3 font-bold whitespace-nowrap px-4 ${activeTab === 'SYSTEM_STATS' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c] hover:text-[#eaecef]'}`}>Thống Kê Hệ Thống</button>
                </div>

                {/* CONTENT */}
                <div className="flex-1 overflow-auto custom-scrollbar">
                    {activeTab === 'OVERVIEW' && (
                        <div>
                            <div className="mb-6">
                                <div className="flex flex-wrap gap-4">
                                    <HighlightCard title="Phổ biến" items={popularCoins} type="POPULAR" />
                                    <HighlightCard title="Mới" items={newCoins} type="NEW" />
                                    <HighlightCard title="Top tăng giá" items={gainersCoins} type="GAIN" />
                                    <HighlightCard title="Volume lớn nhất" items={topVolCoins} type="VOL" />
                                </div>
                            </div>
                            <div className="mt-8">
                                <h2 className="text-xl font-bold text-[#eaecef] mb-4">Top token theo vốn hóa thị trường</h2>
                                <PremiumCard className="rounded-lg">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="text-[#848e9c] text-xs font-medium border-b border-[#2b3139] bg-[#1e2329]">
                                            <tr>
                                                <th className="py-3 pr-4 pl-4 cursor-pointer hover:text-[#eaecef]">Tên</th>
                                                <th className="py-3 px-4 text-right cursor-pointer hover:text-[#eaecef]">Giá</th>
                                                <th className="py-3 px-4 text-right cursor-pointer hover:text-[#eaecef]">Thay đổi (24h)</th>
                                                <th className="py-3 px-4 text-right cursor-pointer hover:text-[#eaecef]">KL 24h</th>
                                                <th className="py-3 pl-4 pr-4 text-right cursor-pointer hover:text-[#eaecef]">Vốn hóa thị trường</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-[#eaecef] text-sm bg-[#161a1e]/80">
                                            {sortedByVol.map(coin => {
                                                const change = Number(coin.change24h || 0);
                                                const isUp = change >= 0;
                                                return (
                                                    <tr key={coin.symbol} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50 transition cursor-pointer group" onClick={() => onSelectCoin(coin.symbol)}>
                                                        <td className="py-4 pl-4 pr-4 font-bold flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-[#2b3139] border border-[#474d57] flex items-center justify-center text-xs font-bold text-[#FCD535] shadow-sm">{coin.symbol.replace('USDT','')[0]}</div>
                                                            <div className="flex items-center gap-2"><span className="text-base text-[#eaecef] font-bold group-hover:text-[#FCD535] transition">{coin.symbol.replace('USDT', '')}</span><span className="text-xs text-[#848e9c] font-normal">USDT</span></div>
                                                        </td>
                                                        <td className="py-4 px-4 font-bold text-right text-[#eaecef]">${formatPrice(coin.price)}</td>
                                                        <td className={`py-4 px-4 font-bold text-right ${isUp ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{isUp ? '+' : ''}{change.toFixed(2)}%</td>
                                                        <td className="py-4 px-4 text-right text-[#eaecef] font-medium">${formatLarge(coin.volume || 0)}</td>
                                                        <td className="py-4 pl-4 pr-4 text-right text-[#eaecef] font-medium">${formatLarge(coin.marketCap || 0)}</td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </PremiumCard>
                            </div>
                        </div>
                    )}

                    {activeTab === 'SPOT_ACTIVE' && (
                        <div>
                            <h2 className="text-2xl font-bold text-[#FCD535] mb-4">Các lệnh Sport đang được đặt</h2>
                            <PositionTable positions={allPositions.filter(p => p.marketType === 'SPOT' && p.status === 'OPEN')} />
                        </div>
                    )}

                    {activeTab === 'FUTURES_ACTIVE' && (
                        <div>
                            <h2 className="text-2xl font-bold text-[#FCD535] mb-4">Các lệnh Future đang được đặt</h2>
                            <PositionTable positions={allPositions.filter(p => p.marketType === 'FUTURES' && p.status === 'OPEN')} />
                        </div>
                    )}

                    {activeTab === 'SYSTEM_STATS' && (
                        <div className="space-y-8 pb-10">
                            {/* MARKET SENTIMENT DASHBOARD */}
                            <PremiumCard className="rounded-xl">
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-[#eaecef] mb-6 flex items-center gap-2"><span className="text-2xl">🧠</span> TÂM LÝ & CHỈ SỐ THỊ TRƯỜNG</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                        {/* Fear & Greed */}
                                        <div className="bg-[#161a1e] p-4 rounded-lg text-center border border-[#2b3139]">
                                            <div className="text-sm text-[#848e9c] mb-2 font-bold uppercase">Chỉ số Sợ hãi & Tham lam</div>
                                            <div className="relative w-32 h-16 mx-auto overflow-hidden">
                                                <div className="absolute top-0 left-0 w-32 h-32 rounded-full border-[12px] border-[#2b3139] border-t-[#0ECB81] border-r-[#FCD535] border-l-[#F6465D] transform rotate-[-45deg]"></div>
                                                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-2xl font-black text-[#eaecef]">{fearGreed.value}</div>
                                            </div>
                                            <div className={`mt-2 font-bold ${fearGreed.value > 50 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{fearGreed.status}</div>
                                        </div>

                                        {/* Liquidation Stats */}
                                        <div className="bg-[#161a1e] p-4 rounded-lg border border-[#2b3139]">
                                            <div className="text-sm text-[#848e9c] mb-3 font-bold uppercase flex items-center gap-2">🔥 Lệnh Thanh Lý (Cháy TK)</div>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center"><span className="text-xs">24 Giờ qua</span><span className="font-bold text-[#F6465D] text-lg">{stats.liq24h}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-xs">7 Ngày qua</span><span className="font-bold text-[#F6465D] text-lg">{stats.liq7d}</span></div>
                                                <div className="flex justify-between items-center"><span className="text-xs">30 Ngày qua</span><span className="font-bold text-[#F6465D] text-lg">{stats.liq30d}</span></div>
                                            </div>
                                        </div>

                                        {/* Long/Short Ratio */}
                                        <div className="bg-[#161a1e] p-4 rounded-lg border border-[#2b3139]">
                                            <div className="text-sm text-[#848e9c] mb-3 font-bold uppercase">Tỷ lệ Long / Short (Toàn sàn)</div>
                                            <div className="flex justify-between text-xs font-bold mb-1">
                                                <span className="text-[#0ECB81]">Long {stats.longPct.toFixed(1)}%</span>
                                                <span className="text-[#F6465D]">Short {(100-stats.longPct).toFixed(1)}%</span>
                                            </div>
                                            <div className="w-full h-4 bg-[#2b3139] rounded-full overflow-hidden flex">
                                                <div className="bg-[#0ECB81] h-full transition-all duration-1000" style={{width: `${stats.longPct}%`}}></div>
                                                <div className="bg-[#F6465D] h-full flex-1"></div>
                                            </div>
                                            <p className="text-[10px] text-[#848e9c] mt-2 italic">Dựa trên khối lượng vị thế đang mở</p>
                                        </div>

                                        {/* BTC Dominance */}
                                        <div className="bg-[#161a1e] p-4 rounded-lg border border-[#2b3139] flex flex-col justify-center items-center">
                                            <div className="text-sm text-[#848e9c] mb-1 font-bold uppercase">BTC Dominance</div>
                                            <div className="text-3xl font-black text-[#FCD535]">{stats.btcDom.toFixed(2)}%</div>
                                            <div className="text-xs text-[#0ECB81] mt-1">Xu hướng: Tăng nhẹ</div>
                                        </div>
                                    </div>
                                </div>
                            </PremiumCard>

                            {/* TOP 12 LISTS */}
                            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
                                <TopRankTable title="🏆 Top 12 Nhà Đầu Tư" data={stats.topInvestors} type="ASSET" />
                                <TopRankTable title="📈 Top 12 Lãi Futures" data={stats.topProfitFutures} type="PNL" />
                                <TopRankTable title="📉 Top 12 Lỗ Futures" data={stats.topLossFutures} type="PNL" />
                                <TopRankTable title="📈 Top 12 Lãi Spot" data={stats.topProfitSpot} type="PNL" />
                                <TopRankTable title="📉 Top 12 Lỗ Spot" data={stats.topLossSpot} type="PNL" />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MarketList;
