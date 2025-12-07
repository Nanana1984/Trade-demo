
import React, { useState, useEffect, useMemo } from 'react';
import { User, Position, Post, BadgeType, Coin } from '../types';
import { store } from '../services/mockStore';
import WalletModal from './WalletModal';
import MatrixBackground from './MatrixBackground';
import PremiumCard from './PremiumCard';

interface Props {
    user: User; // The user profile being viewed
    currentUser: User | null; // The currently logged in user
    onViewProfile: (u: User) => void;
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

// Simple SVG Line Chart Component
const SimpleLineChart = ({ data, color }: { data: number[], color: string }) => {
    if (data.length < 2) return <div className="h-full flex items-center justify-center text-[#848e9c] text-xs">Không đủ dữ liệu</div>;
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const points = data.map((val, idx) => {
        const x = (idx / (data.length - 1)) * 100;
        const y = 100 - ((val - min) / range) * 100;
        return `${x},${y}`;
    }).join(' ');
    
    return (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" preserveAspectRatio="none">
             <polyline fill="none" stroke={color} strokeWidth="2" points={points} vectorEffect="non-scaling-stroke" />
        </svg>
    )
}

const UserProfileDashboard: React.FC<Props> = ({ user, currentUser, onViewProfile }) => {
    const isMe = currentUser?.id === user.id;
    const canSeePrivate = isMe || currentUser?.role === 'admin' || currentUser?.role === 'superadmin';

    const [tab, setTab] = useState<'ASSETS' | 'PNL_ANALYSIS' | 'HISTORY' | 'RANK' | 'TIMELINE' | 'OPEN_POSITIONS'>('TIMELINE');
    const [history, setHistory] = useState<Position[]>([]);
    const [openPositions, setOpenPositions] = useState<Position[]>([]);
    const [marketData, setMarketData] = useState<Coin[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [userPosts, setUserPosts] = useState<Post[]>([]);
    const [rank, setRank] = useState(0);
    const [timeFilter, setTimeFilter] = useState<'7D' | '30D' | 'ALL'>('7D');
    
    // Edit Modal State
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState({ 
        nickname: '', avatar: '', bio: '', birthday: '', 
        facebook: '', zalo: '', telegram: '' 
    });

    // Change Password Modal
    const [showChangePassModal, setShowChangePassModal] = useState(false);
    const [passForm, setPassForm] = useState({ oldPass: '', newPass: '', confirmPass: '' });
    
    // Transfer Modal
    const [showTransferModal, setShowTransferModal] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            setMarketData(store.getMarketData() as Coin[]);
            const allPos = store.getUserPositions(user.id);
            setHistory(allPos.filter(p => p.status !== 'OPEN'));
            setOpenPositions(allPos.filter(p => p.status === 'OPEN'));
        }, 1000);

        setUserPosts(store.getPostsByUser(user.id));

        const users = store.getAllUsers();
        setAllUsers(users);
        const sortedUsers = [...users].sort((a, b) => {
            const totalA = a.balanceFunding + a.balanceSpot + a.balanceFutures;
            const totalB = b.balanceFunding + b.balanceSpot + b.balanceFutures;
            return totalB - totalA;
        });
        const myRank = sortedUsers.findIndex(u => u.id === user.id) + 1;
        setRank(myRank);

        return () => clearInterval(interval);
    }, [user]);

    const handleEditOpen = () => {
        setEditForm({
            nickname: user.nickname,
            avatar: user.avatar || '',
            bio: user.bio || '',
            birthday: user.birthday || '',
            facebook: user.socialLinks?.facebook || '',
            zalo: user.socialLinks?.zalo || '',
            telegram: user.socialLinks?.telegram || ''
        });
        setShowEditModal(true);
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setEditForm(prev => ({ ...prev, avatar: reader.result as string }));
            reader.readAsDataURL(file);
        }
    };

    const handleEditSave = () => {
        store.updateProfile(user.id, {
            nickname: editForm.nickname,
            avatar: editForm.avatar,
            bio: editForm.bio,
            birthday: editForm.birthday,
            socialLinks: {
                facebook: editForm.facebook,
                zalo: editForm.zalo,
                telegram: editForm.telegram
            }
        });
        setShowEditModal(false);
        alert("Cập nhật hồ sơ thành công!");
    }

    const handleChangePass = () => {
        if (passForm.newPass !== passForm.confirmPass) { alert("Mật khẩu mới không khớp"); return; }
        try {
            store.changePassword(user.id, passForm.oldPass, passForm.newPass);
            alert("Đổi mật khẩu thành công!");
            setShowChangePassModal(false);
            setPassForm({ oldPass: '', newPass: '', confirmPass: '' });
        } catch(e: any) {
            alert(e.message);
        }
    }

    const handleUpgrade = () => {
        window.open('https://zalo.me/0989999884', '_blank');
    };

    const handleClosePosition = (posId: string) => {
        if(!isMe) return;
        store.closePosition(posId);
        alert("Đã chốt vị thế thành công");
    }

    // --- ANALYTICS ---
    const analytics = useMemo(() => {
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        let filteredHistory = [...history];
        if (timeFilter === '7D') filteredHistory = history.filter(p => (now - p.timestamp) <= 7 * oneDay);
        else if (timeFilter === '30D') filteredHistory = history.filter(p => (now - p.timestamp) <= 30 * oneDay);

        let totalProfit = 0; let totalLoss = 0; let winningTrades = 0; let losingTrades = 0;
        const dailyPnl: {[key: string]: number} = {};
        
        filteredHistory.forEach(p => {
            const val = p.pnl || 0;
            if (val >= 0) { totalProfit += val; winningTrades++; } else { totalLoss += Math.abs(val); losingTrades++; }
            
            // Daily Chart Data
            const dateKey = new Date(p.timestamp).toLocaleDateString();
            if(!dailyPnl[dateKey]) dailyPnl[dateKey] = 0;
            dailyPnl[dateKey] += val;
        });

        const netPnl = totalProfit - totalLoss;
        const totalTrades = winningTrades + losingTrades;
        const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;
        
        // Asset Fluctuation Mock (Base + Cumulative PNL)
        const baseAsset = 10000;
        const assetChartData = Object.values(dailyPnl).reduce((acc: number[], curr) => {
            const prev = acc.length > 0 ? acc[acc.length - 1] : baseAsset;
            acc.push(prev + curr);
            return acc;
        }, []);

        return { totalProfit, totalLoss, netPnl, winRate, winningTrades, losingTrades, totalTrades, dailyPnl, assetChartData };
    }, [history, timeFilter]);

    const formatCurrency = (val: number) => val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const getAvatar = (u: User) => {
        if (u.avatar) return <img src={u.avatar} alt="avt" className="w-full h-full object-cover" />;
        return <div className="w-full h-full bg-[#2b3139] flex items-center justify-center font-bold text-white text-3xl">{u.nickname.substring(0,2).toUpperCase()}</div>;
    }

    const isFree = user.badges.includes('Free') && user.role === 'user';

    return (
        <div className="flex-1 bg-[#161a1e] p-4 md:p-8 overflow-y-auto relative">
            <MatrixBackground className="absolute inset-0 z-0 opacity-10" />
            <div className="relative z-10">
                <PremiumCard className="mb-8 rounded-xl">
                    <div className="p-6 flex flex-col md:flex-row gap-6 relative">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-[#FCD535] shadow-xl shrink-0">
                            {getAvatar(user)}
                        </div>
                        <div className="flex-1">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold text-[#eaecef] flex items-center gap-2">
                                        {user.nickname}
                                        {user.badges?.map(b => (
                                            <span key={b} className={`text-xs px-2 py-0.5 rounded border font-bold ${getBadgeStyle(b)}`}>{b}</span>
                                        ))}
                                    </h1>
                                    {canSeePrivate && (
                                        <div className="flex flex-col gap-1 mt-1 text-sm text-[#848e9c]">
                                            <span>📧 {user.email}</span>
                                            <span>📱 {user.phoneNumber || 'N/A'}</span>
                                            {isFree && <span className="text-[#FCD535]">📝 Bài đăng hôm nay: {user.dailyPostCount || 0}/2</span>}
                                        </div>
                                    )}
                                    <div className="flex gap-4 mt-2 text-sm text-[#FCD535]">
                                        {user.birthday && <span>🎂 {user.birthday}</span>}
                                        {user.socialLinks?.facebook && <a href={user.socialLinks.facebook} target="_blank" className="hover:underline">Facebook</a>}
                                        {user.socialLinks?.zalo && <span>Zalo: {user.socialLinks.zalo}</span>}
                                    </div>
                                    <p className="text-[#eaecef] text-sm mt-3 max-w-lg italic">"{user.bio || 'Chưa cập nhật bio'}"</p>
                                    
                                    <div className="flex gap-2 mt-3 flex-wrap">
                                        <span className="bg-[#2b3139] text-[#0ECB81] px-2 py-1 rounded text-xs font-bold border border-[#0ECB81]/30">TOP {rank} SERVER</span>
                                        <span className="bg-[#2b3139] text-[#eaecef] px-2 py-1 rounded text-xs font-bold border border-[#474d57]">{user.followers.length} Người theo dõi</span>
                                    </div>
                                </div>
                                <div className="mt-4 md:mt-0 flex flex-col gap-2 items-end">
                                    {isMe && (
                                        <>
                                            <button onClick={handleEditOpen} className="bg-[#2b3139] border border-[#474d57] text-[#eaecef] font-bold text-sm px-6 py-2 rounded hover:bg-[#474d57] transition">Chỉnh sửa hồ sơ</button>
                                            <button onClick={() => setShowChangePassModal(true)} className="bg-[#2b3139] border border-[#FCD535] text-[#FCD535] font-bold text-sm px-6 py-2 rounded hover:bg-[#FCD535] hover:text-black transition">Đổi mật khẩu</button>
                                        </>
                                    )}
                                    <button onClick={handleUpgrade} className="bg-gradient-to-r from-[#FCD535] to-[#f0b90b] text-black font-bold text-sm px-6 py-2 rounded hover:opacity-90 transition shadow-lg animate-pulse">
                                        👑 Thăng Cấp Tài Khoản
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </PremiumCard>

                <div className="flex gap-6 border-b border-[#2b3139] mb-6 overflow-x-auto bg-[#1e2329]/50 backdrop-blur rounded-t-lg px-2 pt-2">
                    {['TIMELINE', 'PNL_ANALYSIS', 'ASSETS', 'OPEN_POSITIONS', 'HISTORY', 'RANK'].map(t => (
                        <button key={t} onClick={() => setTab(t as any)} className={`pb-3 font-bold whitespace-nowrap px-4 ${tab === t ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c] hover:text-[#eaecef]'}`}>
                            {t === 'TIMELINE' ? 'Dòng thời gian' : t === 'PNL_ANALYSIS' ? 'Phân tích PNL' : t === 'ASSETS' ? 'Tài sản & Ví' : t === 'OPEN_POSITIONS' ? 'Vị thế chưa chốt' : t === 'HISTORY' ? 'Lịch sử lệnh' : 'Bảng Xếp Hạng'}
                        </button>
                    ))}
                </div>

                {tab === 'TIMELINE' && (
                    <div className="max-w-2xl">
                        <h3 className="text-xl font-bold text-[#eaecef] mb-4">Bài viết của {user.nickname}</h3>
                        {userPosts.length === 0 ? <div className="text-[#848e9c] italic bg-[#1e2329] p-6 rounded-lg text-center border border-[#2b3139]">Chưa có bài viết nào.</div> : 
                            <div className="space-y-4">{userPosts.map(post => (
                                <div key={post.id} className="bg-[#1e2329] border border-[#2b3139] rounded-lg p-4">
                                    <div className="flex gap-3 mb-2">
                                        <div className="w-10 h-10 rounded-full overflow-hidden border border-[#2b3139]">{getAvatar(user)}</div>
                                        <div>
                                            <div className="font-bold text-[#eaecef] text-sm">{user.nickname}</div>
                                            <div className="text-848e9c text-xs">{new Date(post.timestamp).toLocaleString()}</div>
                                        </div>
                                    </div>
                                    <p className="text-[#eaecef] text-sm mb-2">{post.content}</p>
                                    {post.image && <img src={post.image} className="rounded-lg w-full mb-2 max-h-60 object-cover" alt="post"/>}
                                </div>
                            ))}</div>
                        }
                    </div>
                )}

                {tab === 'PNL_ANALYSIS' && (
                    <div className="space-y-6">
                        <PremiumCard className="rounded-xl">
                            <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="bg-[#161a1e] p-4 rounded-xl border border-[#2b3139]"><div className="text-[#848e9c] text-xs mb-1">PNL Ròng</div><div className={`text-xl font-bold ${analytics.netPnl >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{formatCurrency(analytics.netPnl)} $</div></div>
                                <div className="bg-[#161a1e] p-4 rounded-xl border border-[#2b3139]"><div className="text-[#848e9c] text-xs mb-1">Tổng Lãi</div><div className="text-xl font-bold text-[#0ECB81]">{formatCurrency(analytics.totalProfit)} $</div></div>
                                <div className="bg-[#161a1e] p-4 rounded-xl border border-[#2b3139]"><div className="text-[#848e9c] text-xs mb-1">Tổng Lỗ</div><div className="text-xl font-bold text-[#F6465D]">{formatCurrency(analytics.totalLoss)} $</div></div>
                                <div className="bg-[#161a1e] p-4 rounded-xl border border-[#2b3139]"><div className="text-[#848e9c] text-xs mb-1">Win Rate</div><div className="text-xl font-bold text-[#FCD535]">{analytics.winRate.toFixed(2)}%</div></div>
                            </div>
                        </PremiumCard>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                            <PremiumCard className="rounded-xl">
                                <div className="p-4">
                                    <h4 className="text-[#eaecef] font-bold mb-4">Biến động tài sản (Tích lũy)</h4>
                                    <div className="h-64 relative border-l border-b border-[#2b3139]">
                                        <SimpleLineChart data={analytics.assetChartData} color="#FCD535" />
                                    </div>
                                </div>
                            </PremiumCard>
                            <PremiumCard className="rounded-xl">
                                <div className="p-4">
                                    <h4 className="text-[#eaecef] font-bold mb-4">Kết quả giao dịch hàng ngày</h4>
                                    <div className="h-64 flex items-end gap-1 border-b border-[#2b3139] pb-1">
                                        {Object.values(analytics.dailyPnl).map((val: number, idx) => (
                                            <div key={idx} className={`flex-1 min-w-[10px] rounded-t ${val >= 0 ? 'bg-[#0ECB81]' : 'bg-[#F6465D]'}`} style={{height: `${Math.min(Math.abs(val)/10, 100)}%`, maxHeight: '100%'}}></div>
                                        ))}
                                        {Object.keys(analytics.dailyPnl).length === 0 && <div className="w-full text-center text-[#848e9c] text-xs self-center">Chưa có dữ liệu</div>}
                                    </div>
                                </div>
                            </PremiumCard>
                        </div>
                    </div>
                )}

                {tab === 'ASSETS' && canSeePrivate && (
                    <PremiumCard className="rounded-xl">
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-[#eaecef] mb-2">Tổng quan tài sản</h3>
                                    <div className="text-4xl font-black text-[#FCD535]">{formatCurrency(user.balanceFunding + user.balanceSpot + user.balanceFutures)} <span className="text-sm text-[#848e9c] font-normal">USDT</span></div>
                                </div>
                                {isMe && (
                                    <button onClick={() => setShowTransferModal(true)} className="bg-[#FCD535] text-black font-bold px-4 py-2 rounded hover:bg-[#e0bc2e] shadow-lg">
                                        💸 Chuyển tiền thành viên
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-6 text-sm">
                                <span className="text-[#848e9c]">Funding: <b className="text-[#eaecef]">{formatCurrency(user.balanceFunding)} $</b></span>
                                <span className="text-[#848e9c]">Sport: <b className="text-[#eaecef]">{formatCurrency(user.balanceSpot)} $</b></span>
                                <span className="text-[#848e9c]">Futures: <b className="text-[#eaecef]">{formatCurrency(user.balanceFutures)} $</b></span>
                            </div>
                        </div>
                    </PremiumCard>
                )}

                {tab === 'OPEN_POSITIONS' && (
                    <PremiumCard className="rounded-lg">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-[#2b3139] text-[#848e9c]">
                                <tr>
                                    <th className="p-4">Cặp Coin</th>
                                    <th className="p-4">Loại</th>
                                    <th className="p-4">Giá vào</th>
                                    <th className="p-4">Giá đánh dấu</th>
                                    <th className="p-4">Số lượng</th>
                                    <th className="p-4">Margin</th>
                                    <th className="p-4">PNL (USDT)</th>
                                    <th className="p-4">ROE (%)</th>
                                    {isMe && <th className="p-4 text-right">Hành động</th>}
                                </tr>
                            </thead>
                            <tbody className="text-[#eaecef]">
                                {openPositions.length === 0 && <tr><td colSpan={isMe?9:8} className="p-6 text-center text-[#848e9c] italic">Không có vị thế đang mở</td></tr>}
                                {openPositions.map(pos => {
                                    const coin = marketData.find(c => c.symbol === pos.symbol) || { price: pos.entryPrice };
                                    const currentPrice = coin.price;
                                    const direction = (pos.side === 'LONG' || pos.side === 'BUY') ? 1 : -1;
                                    const pnl = (currentPrice - pos.entryPrice) * pos.amount * direction;
                                    const roe = pos.margin > 0 ? (pnl / pos.margin) * 100 : 0;
                                    const isWin = pnl >= 0;
                                    
                                    return (
                                        <tr key={pos.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50">
                                            <td className="p-4 font-bold">{pos.symbol.replace('USDT','')} <span className="text-xs bg-[#474d57] px-1 rounded ml-1">{pos.leverage}x</span></td>
                                            <td className={`p-4 font-bold ${direction === 1 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{pos.side}</td>
                                            <td className="p-4">{formatCurrency(pos.entryPrice)}</td>
                                            <td className="p-4 text-[#FCD535]">{formatCurrency(currentPrice)}</td>
                                            <td className="p-4">{pos.amount.toFixed(4)}</td>
                                            <td className="p-4">{formatCurrency(pos.margin)}</td>
                                            <td className={`p-4 font-bold ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{pnl > 0 ? '+' : ''}{formatCurrency(pnl)}</td>
                                            <td className={`p-4 font-bold ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{roe.toFixed(2)}%</td>
                                            {isMe && (
                                                <td className="p-4 text-right">
                                                    <button onClick={() => handleClosePosition(pos.id)} className="bg-[#2b3139] border border-[#FCD535] text-[#FCD535] px-3 py-1 rounded text-xs font-bold hover:bg-[#FCD535] hover:text-black transition shadow-lg">
                                                        Chốt Ngay
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </PremiumCard>
                )}

                {tab === 'HISTORY' && (
                    <PremiumCard className="rounded-lg">
                        <table className="w-full text-left text-sm whitespace-nowrap">
                            <thead className="bg-[#2b3139] text-[#848e9c]"><tr><th className="p-4">Thời gian</th><th className="p-4">Cặp Coin</th><th className="p-4">Loại</th><th className="p-4">Giá đóng</th><th className="p-4">PNL</th><th className="p-4">Trạng thái</th></tr></thead>
                            <tbody className="text-[#eaecef]">
                                {history.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-[#848e9c] italic">Chưa có lịch sử giao dịch</td></tr>}
                                {history.map(pos => {
                                    const pnl = pos.pnl || 0;
                                    const isWin = pnl >= 0;
                                    return (
                                    <tr key={pos.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50">
                                        <td className="p-4 text-xs text-[#848e9c]">{new Date(pos.timestamp).toLocaleString()}</td>
                                        <td className="p-4 font-bold">{pos.symbol.replace('USDT','')} <span className="text-xs bg-[#474d57] px-1 rounded ml-1">{pos.leverage}x</span></td>
                                        <td className={`p-4 font-bold ${pos.side === 'LONG' || pos.side === 'BUY' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{pos.side}</td>
                                        <td className="p-4">{formatCurrency(pos.closePrice || 0)}</td>
                                        <td className={`p-4 font-bold ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{pnl > 0 ? '+' : ''}{formatCurrency(pnl)}</td>
                                        <td className="p-4"><span className={`text-xs px-2 py-1 rounded font-bold ${pos.status === 'LIQUIDATED' ? 'bg-[#F6465D]/20 text-[#F6465D]' : 'bg-[#2b3139] text-[#848e9c]'}`}>{pos.status === 'LIQUIDATED' ? 'THANH LÝ' : 'Đã chốt'}</span></td>
                                    </tr>
                                )})}
                            </tbody>
                        </table>
                    </PremiumCard>
                )}

                {tab === 'RANK' && (
                    <PremiumCard className="rounded-lg">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#2b3139] text-[#848e9c]"><tr><th className="p-4">Hạng</th><th className="p-4">Thành viên</th><th className="p-4">Tổng Tài Sản</th><th className="p-4">Nhãn</th></tr></thead>
                            <tbody className="text-[#eaecef]">
                                {[...allUsers].sort((a,b) => (b.balanceFunding+b.balanceSpot+b.balanceFutures) - (a.balanceFunding+a.balanceSpot+a.balanceFutures)).map((u, index) => (
                                    <tr key={u.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50 cursor-pointer" onClick={() => onViewProfile(u)}>
                                        <td className="p-4 font-bold">{index + 1}</td>
                                        <td className="p-4 flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#474d57]">{getAvatar(u)}</div>
                                            <span className={u.id === currentUser?.id ? 'text-[#FCD535] font-bold' : ''}>{u.nickname}</span>
                                        </td>
                                        <td className="p-4 font-bold text-[#0ECB81]">{formatCurrency(u.balanceFunding + u.balanceSpot + u.balanceFutures)} $</td>
                                        <td className="p-4 flex flex-wrap gap-1">{u.badges?.map(b=><span key={b} className={`text-[9px] px-1 rounded font-bold border ${getBadgeStyle(b)}`}>{b}</span>)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </PremiumCard>
                )}

                {showEditModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <PremiumCard className="w-full max-w-md">
                            <div className="p-6">
                                <h2 className="text-xl font-bold text-[#FCD535] mb-4">Chỉnh sửa hồ sơ</h2>
                                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                                    <input value={editForm.nickname} onChange={e => setEditForm({...editForm, nickname: e.target.value})} placeholder="Tên hiển thị" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <input value={editForm.birthday} onChange={e => setEditForm({...editForm, birthday: e.target.value})} placeholder="Ngày sinh (DD/MM/YYYY)" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <div className="text-sm text-[#848e9c] font-bold mt-2">Mạng xã hội (Công khai)</div>
                                    <input value={editForm.facebook} onChange={e => setEditForm({...editForm, facebook: e.target.value})} placeholder="Link Facebook" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <input value={editForm.zalo} onChange={e => setEditForm({...editForm, zalo: e.target.value})} placeholder="Số Zalo" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <input value={editForm.telegram} onChange={e => setEditForm({...editForm, telegram: e.target.value})} placeholder="Username Telegram" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <div className="text-sm text-[#848e9c] font-bold mt-2">Ảnh đại diện</div>
                                    <input type="file" accept="image/*" onChange={handleFileChange} className="w-full text-xs text-[#848e9c]"/>
                                    <textarea value={editForm.bio} onChange={e => setEditForm({...editForm, bio: e.target.value})} placeholder="Bio giới thiệu..." rows={3} className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                </div>
                                <div className="flex gap-4 mt-6"><button onClick={() => setShowEditModal(false)} className="flex-1 bg-[#2b3139] text-[#eaecef] py-2 rounded">Hủy</button><button onClick={handleEditSave} className="flex-1 bg-[#FCD535] text-black font-bold py-2 rounded">Lưu</button></div>
                            </div>
                        </PremiumCard>
                    </div>
                )}

                {showChangePassModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <PremiumCard className="w-full max-w-sm">
                            <div className="p-6">
                                <h2 className="text-xl font-bold text-[#FCD535] mb-4">Đổi mật khẩu</h2>
                                <div className="space-y-4">
                                    <input type="password" value={passForm.oldPass} onChange={e => setPassForm({...passForm, oldPass: e.target.value})} placeholder="Mật khẩu cũ" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <input type="password" value={passForm.newPass} onChange={e => setPassForm({...passForm, newPass: e.target.value})} placeholder="Mật khẩu mới" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                    <input type="password" value={passForm.confirmPass} onChange={e => setPassForm({...passForm, confirmPass: e.target.value})} placeholder="Nhập lại mật khẩu mới" className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none"/>
                                </div>
                                <div className="flex gap-4 mt-6"><button onClick={() => setShowChangePassModal(false)} className="flex-1 bg-[#2b3139] text-[#eaecef] py-2 rounded">Hủy</button><button onClick={handleChangePass} className="flex-1 bg-[#FCD535] text-black font-bold py-2 rounded">Đổi</button></div>
                            </div>
                        </PremiumCard>
                    </div>
                )}

                {showTransferModal && currentUser && (
                    <WalletModal user={currentUser} onClose={() => setShowTransferModal(false)} />
                )}
            </div>
        </div>
    )
}
export default UserProfileDashboard;
