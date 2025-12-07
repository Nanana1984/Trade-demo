
import React, { useState, useEffect, useRef } from 'react';
import { store } from '../services/mockStore';
import { User, Role, BadgeType } from '../types';
import MatrixBackground from './MatrixBackground';
import PremiumCard from './PremiumCard';

const AdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const currentUser = store.getCurrentUser();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Deposit Modal
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [depositTarget, setDepositTarget] = useState<User | null>(null);
    const [depositAmount, setDepositAmount] = useState('');

    // Badge Modal
    const [showBadgeModal, setShowBadgeModal] = useState(false);
    const [badgeTarget, setBadgeTarget] = useState<User | null>(null);
    const [selectedBadges, setSelectedBadges] = useState<BadgeType[]>([]);

    useEffect(() => {
        setUsers(store.getAllUsers());
    }, []);

    const refresh = () => setUsers([...store.getAllUsers()]);

    const handleExtend = (userId: string, months: number) => {
        try { store.updateSubscription(userId, months); refresh(); alert(`Đã gia hạn thêm ${months} tháng.`); } catch (e: any) { alert(e.message); }
    };
    const handleBan = (userId: string) => { try { store.toggleBan(userId); refresh(); } catch (e: any) { alert(e.message); } };
    const handleResetPwd = (userId: string) => { if (!confirm("Reset mật khẩu thành '0989999884'?")) return; try { store.resetPassword(userId); alert('Đã reset mật khẩu thành "0989999884"'); } catch (e: any) { alert(e.message); } };
    const handleRoleChange = (userId: string, newRole: Role) => { try { store.changeUserRole(userId, newRole); refresh(); } catch (e: any) { alert(e.message); } };
    
    const openDeposit = (user: User) => { setDepositTarget(user); setDepositAmount(''); setShowDepositModal(true); }
    const submitDeposit = () => { if (!depositTarget) return; try { const amt = parseFloat(depositAmount); if(isNaN(amt)||amt<=0) throw new Error("Số tiền sai"); store.adminDeposit(depositTarget.id, amt); refresh(); setShowDepositModal(false); alert(`Đã nạp ${amt} $ cho ${depositTarget.nickname}`); } catch(e: any) { alert(e.message); } }

    const openBadgeModal = (user: User) => { setBadgeTarget(user); setSelectedBadges(user.badges || ['Free']); setShowBadgeModal(true); }
    const toggleBadge = (badge: BadgeType) => { setSelectedBadges(prev => prev.includes(badge) ? prev.filter(b => b !== badge) : [...prev, badge]); }
    const submitBadges = () => { if(!badgeTarget) return; try { store.updateUserBadges(badgeTarget.id, selectedBadges); refresh(); setShowBadgeModal(false); alert("Cập nhật nhãn thành công!"); } catch(e: any) { alert(e.message); } }

    // BACKUP & RESTORE
    const handleExport = () => {
        const dataStr = store.exportSystemData();
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `vipzone_backup_${new Date().toISOString().slice(0,10)}.json`;
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
    };

    const handleImportClick = () => fileInputRef.current?.click();
    
    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if(!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                store.importSystemData(event.target?.result as string);
                alert("Khôi phục dữ liệu thành công! Hệ thống sẽ tải lại.");
            } catch(err: any) {
                alert("Lỗi khôi phục: " + err.message);
            }
        };
        reader.readAsText(file);
    };

    const canEdit = (targetUser: User) => {
        if (!currentUser) return false;
        if (currentUser.role === 'superadmin') return true;
        if (currentUser.role === 'admin' && targetUser.role === 'user') return true;
        return false;
    };

    const allBadges: BadgeType[] = ['Free', 'Ngôi Sao', 'Bạc', 'Vàng', 'Kim Cương', 'ProTrade', 'VipPro', 'No1', 'Supper Pro'];

    return (
        <div className="flex-1 p-8 bg-[#161a1e] overflow-auto relative">
            <MatrixBackground className="absolute inset-0 z-0 opacity-10" />
            <div className="relative z-10">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl text-[#FCD535] font-bold">{currentUser?.role === 'superadmin' ? 'Super Admin' : 'Admin'} Dashboard</h2>
                    
                    {currentUser?.role === 'superadmin' && (
                        <div className="flex gap-4">
                            <button onClick={handleExport} className="bg-[#2b3139] border border-[#0ECB81] text-[#0ECB81] px-4 py-2 rounded font-bold hover:bg-[#0ECB81] hover:text-black transition">
                                ⬇ Tải Xuống Dữ Liệu (Backup)
                            </button>
                            <button onClick={handleImportClick} className="bg-[#2b3139] border border-[#F6465D] text-[#F6465D] px-4 py-2 rounded font-bold hover:bg-[#F6465D] hover:text-white transition">
                                ⬆ Khôi Phục Dữ Liệu (Restore)
                            </button>
                            <input type="file" ref={fileInputRef} onChange={handleImportFile} accept=".json" className="hidden" />
                        </div>
                    )}
                </div>

                <PremiumCard className="rounded-lg">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#2b3139] text-[#848e9c]">
                            <tr>
                                <th className="p-4">Tên</th>
                                <th className="p-4">Email / SĐT</th>
                                <th className="p-4">Quyền / Nhãn</th>
                                <th className="p-4">Funding</th>
                                <th className="p-4">Hết hạn</th>
                                <th className="p-4">Trạng thái</th>
                                <th className="p-4 text-center">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="text-[#eaecef]">
                            {users.map(u => {
                                const isEditable = canEdit(u);
                                const isSuperAdminRow = u.role === 'superadmin';
                                return (
                                <tr key={u.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]/50">
                                    <td className="p-4 font-bold">{u.nickname}</td>
                                    <td className="p-4 text-xs">
                                        <div className="text-[#848e9c]">{u.email}</div>
                                        <div className="text-[#FCD535]">{u.phoneNumber}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="mb-1">
                                            {currentUser?.role === 'superadmin' && !isSuperAdminRow ? (
                                                <select value={u.role} onChange={(e) => handleRoleChange(u.id, e.target.value as Role)} className="bg-[#2b3139] border border-[#474d57] rounded px-1 text-xs"><option value="user">User</option><option value="admin">Admin</option></select>
                                            ) : <span className="font-bold text-[#FCD535] uppercase">{u.role}</span>}
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                            {u.badges?.map(b => <span key={b} className="text-[9px] bg-[#474d57] px-1 rounded">{b}</span>)}
                                        </div>
                                    </td>
                                    <td className="p-4 font-bold text-[#0ECB81]">{u.balanceFunding.toLocaleString()} $</td>
                                    <td className="p-4 text-xs"><span className={u.subscriptionExpiry < Date.now() ? 'text-[#F6465D]' : 'text-[#0ECB81]'}>{new Date(u.subscriptionExpiry).toLocaleDateString()}</span></td>
                                    <td className="p-4">{u.isBanned ? <span className="text-[#F6465D] font-bold">ĐÌNH CHỈ</span> : <span className="text-[#0ECB81]">OK</span>}</td>
                                    <td className="p-4 flex gap-2 justify-center flex-wrap w-64">
                                        {isEditable && !isSuperAdminRow && (
                                        <>
                                            <button onClick={() => openDeposit(u)} className="bg-[#2b3139] border border-[#FCD535] text-[#FCD535] px-2 py-1 rounded text-[10px] hover:bg-[#FCD535] hover:text-black font-bold">Nạp Tiền</button>
                                            <button onClick={() => openBadgeModal(u)} className="bg-[#2b3139] border border-[#E040FB] text-[#E040FB] px-2 py-1 rounded text-[10px] hover:bg-[#E040FB] hover:text-white font-bold">Nhãn</button>
                                            <button onClick={() => handleResetPwd(u.id)} className="bg-[#2b3139] border border-gray-500 text-gray-400 px-2 py-1 rounded text-[10px] hover:bg-gray-600 hover:text-white">Reset MK</button>
                                            <div className="flex gap-1">
                                                <button onClick={() => handleExtend(u.id, 3)} className="bg-[#2b3139] border border-blue-500 text-blue-500 px-2 py-1 rounded text-[10px] hover:bg-blue-600 hover:text-white">+3T</button>
                                                <button onClick={() => handleExtend(u.id, 6)} className="bg-[#2b3139] border border-blue-500 text-blue-500 px-2 py-1 rounded text-[10px] hover:bg-blue-600 hover:text-white">+6T</button>
                                                <button onClick={() => handleExtend(u.id, 12)} className="bg-[#2b3139] border border-blue-500 text-blue-500 px-2 py-1 rounded text-[10px] hover:bg-blue-600 hover:text-white">+12T</button>
                                            </div>
                                            <button onClick={() => handleBan(u.id)} className={`px-2 py-1 rounded text-[10px] min-w-[40px] font-bold ${u.isBanned ? 'bg-[#0ECB81] text-black' : 'bg-[#F6465D] text-white'}`}>{u.isBanned ? 'Mở' : 'Khóa'}</button>
                                        </>
                                        )}
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </PremiumCard>

                {showDepositModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <PremiumCard className="w-full max-w-sm">
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-[#FCD535] mb-4">Nạp Tiền</h3>
                                <p className="mb-4 text-[#eaecef]">Cho: <b>{depositTarget?.nickname}</b></p>
                                <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="Nhập số USDT..." className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none mb-4"/>
                                <div className="flex gap-3"><button onClick={() => setShowDepositModal(false)} className="flex-1 bg-[#2b3139] text-white py-2 rounded">Hủy</button><button onClick={submitDeposit} className="flex-1 bg-[#FCD535] text-black font-bold py-2 rounded">Xác nhận</button></div>
                            </div>
                        </PremiumCard>
                    </div>
                )}

                {showBadgeModal && (
                    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
                        <PremiumCard className="w-full max-w-md">
                            <div className="p-6">
                                <h3 className="text-xl font-bold text-[#FCD535] mb-4">Cấp Nhãn</h3>
                                <p className="mb-4 text-[#eaecef]">Cho: <b>{badgeTarget?.nickname}</b></p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {allBadges.map(b => (
                                        <button key={b} onClick={() => toggleBadge(b)} className={`px-3 py-1 rounded text-xs border ${selectedBadges.includes(b) ? 'bg-[#FCD535] text-black border-[#FCD535]' : 'text-[#848e9c] border-[#474d57]'}`}>{b}</button>
                                    ))}
                                </div>
                                <div className="flex gap-3"><button onClick={() => setShowBadgeModal(false)} className="flex-1 bg-[#2b3139] text-white py-2 rounded">Hủy</button><button onClick={submitBadges} className="flex-1 bg-[#FCD535] text-black font-bold py-2 rounded">Lưu</button></div>
                            </div>
                        </PremiumCard>
                    </div>
                )}
            </div>
        </div>
    );
};
export default AdminDashboard;
