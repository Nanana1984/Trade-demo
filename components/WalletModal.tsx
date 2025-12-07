
import React, { useState } from 'react';
import { store } from '../services/mockStore';
import { User } from '../types';

interface Props {
    user: User;
    onClose: () => void;
}

const WalletModal: React.FC<Props> = ({ user, onClose }) => {
    const [activeTab, setActiveTab] = useState<'INTERNAL' | 'P2P'>('INTERNAL');
    
    // Internal Transfer State
    const [transferType, setTransferType] = useState<'FUNDING_TO_SPOT' | 'FUNDING_TO_FUTURES' | 'SPOT_TO_FUNDING' | 'FUTURES_TO_FUNDING'>('FUNDING_TO_SPOT');
    const [amount, setAmount] = useState('');

    // P2P State
    const [p2pEmail, setP2pEmail] = useState('');
    const [p2pAmount, setP2pAmount] = useState('');

    const handleInternalTransfer = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            store.transferFunds(transferType, parseFloat(amount));
            alert("Chuyển tiền thành công!");
            setAmount('');
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleP2PTransfer = (e: React.FormEvent) => {
        e.preventDefault();
        try {
            store.transferToUser(p2pEmail.trim(), parseFloat(p2pAmount));
            alert(`Đã chuyển ${p2pAmount} USDT tới ${p2pEmail}`);
            setP2pAmount('');
            setP2pEmail('');
        } catch (e: any) {
            alert(e.message);
        }
    }

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-[#1e2329] w-full max-w-md p-6 rounded-lg border border-[#2b3139] shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-[#848e9c] hover:text-white text-2xl">&times;</button>
                <h2 className="text-xl font-bold text-[#FCD535] mb-6">Ví Của Bạn</h2>

                {/* Account Balances */}
                <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                    <div className="bg-[#161a1e] p-3 rounded border border-[#2b3139] text-center">
                        <div className="text-[#848e9c] mb-1">Ví Tổng</div>
                        <div className="text-[#eaecef] font-bold">{user.balanceFunding.toFixed(2)} $</div>
                    </div>
                    <div className="bg-[#161a1e] p-3 rounded border border-[#2b3139] text-center">
                        <div className="text-[#848e9c] mb-1">Ví Sport</div>
                        <div className="text-[#eaecef] font-bold">{user.balanceSpot.toFixed(2)} $</div>
                    </div>
                    <div className="bg-[#161a1e] p-3 rounded border border-[#2b3139] text-center">
                        <div className="text-[#848e9c] mb-1">Ví Futures</div>
                        <div className="text-[#eaecef] font-bold">{user.balanceFutures.toFixed(2)} $</div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-4 mb-4 border-b border-[#2b3139]">
                    <button 
                        onClick={() => setActiveTab('INTERNAL')}
                        className={`pb-2 font-bold text-sm ${activeTab === 'INTERNAL' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c]'}`}
                    >
                        Chuyển Quỹ Nội Bộ
                    </button>
                    <button 
                        onClick={() => setActiveTab('P2P')}
                        className={`pb-2 font-bold text-sm ${activeTab === 'P2P' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c]'}`}
                    >
                        Chuyển Khoản Người Dùng
                    </button>
                </div>

                {activeTab === 'INTERNAL' ? (
                    <form onSubmit={handleInternalTransfer} className="space-y-4">
                        <div>
                            <label className="block text-[#848e9c] text-sm mb-2">Loại chuyển đổi</label>
                            <select 
                                value={transferType}
                                onChange={(e) => setTransferType(e.target.value as any)}
                                className="w-full bg-[#2b3139] border border-[#474d57] rounded p-2 text-white outline-none"
                            >
                                <option value="FUNDING_TO_SPOT">Ví Tổng ➡ Ví Sport</option>
                                <option value="SPOT_TO_FUNDING">Ví Sport ➡ Ví Tổng</option>
                                <option value="FUNDING_TO_FUTURES">Ví Tổng ➡ Ví Futures</option>
                                <option value="FUTURES_TO_FUNDING">Ví Futures ➡ Ví Tổng</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-[#848e9c] text-sm mb-2">Số tiền (USDT)</label>
                            <input 
                                type="number"
                                min="1"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Nhập số tiền..."
                                className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none focus:border-[#FCD535]"
                            />
                        </div>

                        <button className="w-full bg-[#FCD535] text-black font-bold py-3 rounded hover:bg-[#e0bc2e] transition">
                            Xác Nhận Chuyển
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleP2PTransfer} className="space-y-4">
                        <div className="bg-[#FCD535]/10 border border-[#FCD535] p-3 rounded text-xs text-[#FCD535] mb-2">
                            Lưu ý: Tiền sẽ được trừ từ <b>Ví Tổng (Funding)</b> của bạn.
                        </div>
                        <div>
                            <label className="block text-[#848e9c] text-sm mb-2">Email người nhận</label>
                            <input 
                                type="email"
                                value={p2pEmail}
                                onChange={(e) => setP2pEmail(e.target.value)}
                                placeholder="nguoinhan@gmail.com"
                                className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none focus:border-[#FCD535]"
                            />
                        </div>

                        <div>
                            <label className="block text-[#848e9c] text-sm mb-2">Số tiền (USDT)</label>
                            <input 
                                type="number"
                                min="1"
                                value={p2pAmount}
                                onChange={(e) => setP2pAmount(e.target.value)}
                                placeholder="Nhập số tiền..."
                                className="w-full bg-[#161a1e] border border-[#474d57] rounded p-2 text-white outline-none focus:border-[#FCD535]"
                            />
                        </div>

                        <button className="w-full bg-[#FCD535] text-black font-bold py-3 rounded hover:bg-[#e0bc2e] transition">
                            Gửi Tiền
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default WalletModal;
