
import React, { useState, useRef, useEffect } from 'react';
import { User, Coin } from '../types';
import { store } from '../services/mockStore';

interface Props {
  symbol: string;
  currentPrice: number;
  user: User | null;
  marketData: Coin[];
  onCoinChange: (symbol: string) => void;
  onAuthReq: () => void;
  onOpenWallet?: () => void;
}

const OrderForm: React.FC<Props> = ({ symbol, currentPrice, user, marketData, onCoinChange, onAuthReq, onOpenWallet }) => {
  const [marketType, setMarketType] = useState<'SPOT' | 'FUTURES'>('FUTURES');
  const [leverage, setLeverage] = useState(20);
  const [amount, setAmount] = useState<string>('');
  const [side, setSide] = useState<'LONG' | 'SHORT' | 'BUY' | 'SELL'>('LONG');
  const [inputMode, setInputMode] = useState<'USDT' | 'COIN'>('USDT');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => { document.removeEventListener("mousedown", handleClickOutside); };
  }, []);

  const handleTypeChange = (type: 'SPOT' | 'FUTURES') => { setMarketType(type); if(type === 'SPOT') { setSide('BUY'); setLeverage(1); } else { setSide('LONG'); setLeverage(20); } };
  const activeBalance = user ? (marketType === 'SPOT' ? user.balanceSpot : user.balanceFutures) : 0;
  
  let totalBalance = 0; let growthRate = 0; let daysRemaining = 0; let isExpired = false;
  if (user) {
      totalBalance = user.balanceFunding + user.balanceSpot + user.balanceFutures;
      growthRate = ((totalBalance - 10000) / 10000) * 100;
      const diffTime = user.subscriptionExpiry - Date.now();
      daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffTime <= 0) isExpired = true;
  }
  const maxBuyUSDT = activeBalance * leverage;
  const maxBuyCoin = currentPrice > 0 ? maxBuyUSDT / currentPrice : 0;
  let marginRequired = 0;
  if (amount) { const val = parseFloat(amount); if (inputMode === 'USDT') { marginRequired = val / leverage; } else { marginRequired = (val * currentPrice) / leverage; } }
  let estimatedLiqPrice = 0;
  if (marketType === 'FUTURES' && currentPrice > 0) { const maintMargin = 0.005; if (side === 'LONG') { estimatedLiqPrice = currentPrice * (1 - (1/leverage) + maintMargin); } else { estimatedLiqPrice = currentPrice * (1 + (1/leverage) - maintMargin); } }

  const handleOrder = () => {
      if(!user) { onAuthReq(); return; }
      // Block logic
      if (isExpired || user.isBanned) {
          alert(`TÀI KHOẢN ĐÃ HẾT HẠN HOẶC BỊ ĐÌNH CHỈ.\n\nVui lòng liên hệ Super Admin: Nguyễn Chí Trọng Nghĩa (0989.999.884) để gia hạn/mở khóa.`);
          return;
      }
      try {
          const val = parseFloat(amount);
          if(isNaN(val) || val <= 0) return alert('Số lượng không hợp lệ');
          let orderAmountUSDT = inputMode === 'USDT' ? val : val * currentPrice;
          store.placeOrder(symbol, side, orderAmountUSDT, leverage, marketType);
          setAmount(''); alert("Đặt lệnh thành công!");
      } catch (e: any) { alert(e.message); }
  };
  const currentCoinInfo = marketData.find(c => c.symbol === symbol) || { change24h: 0 };
  const changeVal = Number(currentCoinInfo.change24h || 0);

  const handleUpgrade = () => { 
      window.open('https://zalo.me/0989999884', '_blank');
  };

  return (
    <div className="flex flex-col h-full border-l border-[#2b3139] bg-[#1e2329] shadow-2xl">
      {user && (
          <div className="p-4 border-b border-[#2b3139] bg-[#161a1e]">
              <div className="flex justify-between items-center mb-3">
                  <h4 className="text-[#0ECB81] text-base uppercase font-black tracking-wide drop-shadow-md">TRẠNG THÁI TÀI KHOẢN</h4>
                  <button onClick={handleUpgrade} className="text-[10px] bg-gradient-to-r from-[#FCD535] to-[#f0b90b] text-black font-bold px-3 py-1 rounded animate-pulse shadow-lg">👑 Thăng Cấp</button>
              </div>
              <div className="space-y-2">
                  <div className="flex justify-between items-center border-b border-[#2b3139]/50 pb-1">
                      <div className="text-[#FCD535] font-bold text-sm">Tổng tài sản:</div>
                      <div className="text-[#FCD535] font-black text-xl tracking-tight">{totalBalance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})} $</div>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#2b3139]/50 pb-1">
                      <div className="text-[#FCD535] font-bold text-sm">Tăng trưởng:</div>
                      <div className={`font-black text-xl tracking-tight ${growthRate >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{growthRate > 0 ? '+' : ''}{growthRate.toFixed(2)}%</div>
                  </div>
                  <div className="flex justify-between items-center">
                      <div className="text-[#FCD535] font-bold text-sm">Thời hạn:</div>
                      <div className={`font-black text-xl tracking-tight ${daysRemaining < 3 ? 'text-[#F6465D]' : 'text-[#FCD535]'}`}>{isExpired ? 'ĐÃ HẾT HẠN' : `${daysRemaining} ngày`}</div>
                  </div>
              </div>
              {(isExpired || user.isBanned) && (
                  <div className="mt-3 bg-[#F6465D]/20 border border-[#F6465D] p-2 rounded text-xs text-[#F6465D] text-center font-bold animate-pulse">
                      ⚠ TÀI KHOẢN ĐÃ HẾT HẠN/KHÓA<br/>Liên hệ Super Admin: Nguyễn Chí Trọng Nghĩa (0989.999.884)
                  </div>
              )}
          </div>
      )}

      <div className="p-4 flex flex-col gap-4 text-sm flex-1 overflow-auto custom-scrollbar bg-[#1e2329]">
        
        {/* COIN SELECTOR */}
        <div className="mb-1" ref={dropdownRef}>
            <label className="text-[#FCD535] text-sm font-bold mb-2 block uppercase tracking-wide border-b border-[#FCD535]/30 pb-1">CHỌN CẶP GIAO DỊCH</label>
            <div className="relative">
                <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full bg-[#161a1e] border border-[#474d57] hover:border-[#FCD535] rounded-lg p-3 text-white font-bold text-base outline-none flex justify-between items-center transition shadow-md group">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#2b3139] flex items-center justify-center text-[10px] text-[#FCD535] border border-[#FCD535] group-hover:bg-[#FCD535] group-hover:text-black transition">{symbol.replace('USDT','')[0]}</div>
                        <span className="group-hover:text-[#FCD535] transition">{symbol.replace('USDT','')} / USDT</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`text-base ${changeVal >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{currentPrice.toFixed(currentPrice < 1 ? 6 : 2)}</span>
                        <span className="text-[#848e9c] text-[10px]">▼</span>
                    </div>
                </button>
                {isDropdownOpen && (
                    <div className="absolute top-full left-0 w-full bg-[#1e2329] border border-[#FCD535] rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto custom-scrollbar mt-2">
                        {marketData.map(c => (
                            <div key={c.symbol} onClick={() => { onCoinChange(c.symbol); setIsDropdownOpen(false); }} className="p-3 hover:bg-[#2b3139] cursor-pointer flex justify-between items-center border-b border-[#2b3139] last:border-0 transition">
                                <div className="flex items-center gap-2">
                                    <div className="w-5 h-5 rounded-full bg-[#161a1e] flex items-center justify-center text-[9px] text-[#FCD535] border border-[#474d57]">{c.symbol.replace('USDT','')[0]}</div>
                                    <span className="text-[#eaecef] font-bold text-sm">{c.symbol.replace('USDT','')}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[#eaecef] text-sm font-bold">{c.price.toFixed(c.price < 1 ? 5 : 2)}</span>
                                    <span className={`text-[10px] font-bold ${Number(c.change24h)>=0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{Number(c.change24h)>=0 ? '+' : ''}{Number(c.change24h).toFixed(2)}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
        
        {/* WALLET DISPLAY */}
        {user && (
            <div className="bg-[#161a1e] py-3 px-3 rounded-lg border border-[#2b3139] flex flex-col justify-center items-center cursor-pointer hover:border-[#FCD535] transition shadow-md group" onClick={onOpenWallet}>
                <span className="text-[#848e9c] text-[10px] font-bold uppercase tracking-wider group-hover:text-[#FCD535] transition">Ví Khả Dụng ({marketType === 'SPOT' ? 'Sport' : 'Futures'})</span>
                <span className="text-[#FCD535] text-2xl font-black mt-1 tracking-tighter drop-shadow-md group-hover:scale-105 transition transform">{activeBalance.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                <span className="text-[9px] text-[#848e9c] font-bold mt-0.5">$ USDT</span>
            </div>
        )}
        
        {/* TABS */}
        <div className="flex bg-[#161a1e] rounded-lg p-1 border border-[#2b3139]">
            <button className={`flex-1 py-2 rounded font-black text-xs uppercase tracking-wide transition ${marketType === 'SPOT' ? 'bg-[#2b3139] text-[#FCD535] shadow' : 'text-[#848e9c] hover:text-[#eaecef]'}`} onClick={() => handleTypeChange('SPOT')}>Giao Dịch Sport</button>
            <button className={`flex-1 py-2 rounded font-black text-xs uppercase tracking-wide transition ${marketType === 'FUTURES' ? 'bg-[#2b3139] text-[#FCD535] shadow' : 'text-[#848e9c] hover:text-[#eaecef]'}`} onClick={() => handleTypeChange('FUTURES')}>Giao Dịch Future</button>
        </div>

        {/* LEVERAGE */}
        {marketType === 'FUTURES' && (
            <div className="bg-[#161a1e] p-3 rounded-lg border border-[#2b3139] shadow-inner">
                <div className="flex justify-between mb-2 items-end">
                    <span className="text-[#FCD535] font-bold text-sm tracking-tight">Đòn bẩy</span>
                    <span className="font-black text-[#FCD535] text-lg">{leverage}x</span>
                </div>
                <input type="range" min="1" max="125" step="1" value={leverage} onChange={(e) => setLeverage(parseInt(e.target.value))} className="w-full accent-[#FCD535] h-1.5 bg-[#2b3139] appearance-none rounded-lg cursor-pointer hover:bg-[#363c45] transition"/>
            </div>
        )}

        {/* BUY/SELL BUTTONS */}
        <div className="flex gap-2">
            {marketType === 'SPOT' ? (
                <><button onClick={() => setSide('BUY')} className={`flex-1 py-3 rounded-lg font-black text-sm uppercase tracking-wide transition transform hover:scale-[1.02] shadow ${side === 'BUY' ? 'bg-[#0ECB81] text-white ring-1 ring-[#0ECB81]/50' : 'bg-[#2b3139] text-[#848e9c]'}`}>Mua</button><button onClick={() => setSide('SELL')} className={`flex-1 py-3 rounded-lg font-black text-sm uppercase tracking-wide transition transform hover:scale-[1.02] shadow ${side === 'SELL' ? 'bg-[#F6465D] text-white ring-1 ring-[#F6465D]/50' : 'bg-[#2b3139] text-[#848e9c]'}`}>Bán</button></>
            ) : (
                <><button onClick={() => setSide('LONG')} className={`flex-1 py-3 rounded-lg font-black text-sm uppercase tracking-wide transition transform hover:scale-[1.02] shadow ${side === 'LONG' ? 'bg-[#0ECB81] text-white ring-1 ring-[#0ECB81]/50' : 'bg-[#2b3139] text-[#848e9c]'}`}>Mua/Long</button><button onClick={() => setSide('SHORT')} className={`flex-1 py-3 rounded-lg font-black text-sm uppercase tracking-wide transition transform hover:scale-[1.02] shadow ${side === 'SHORT' ? 'bg-[#F6465D] text-white ring-1 ring-[#F6465D]/50' : 'bg-[#2b3139] text-[#848e9c]'}`}>Bán/Short</button></>
            )}
        </div>

        {/* PRICE & AMOUNT */}
        <div className="flex flex-col gap-3">
            <div className="relative group">
                <span className="absolute left-3 top-2 text-[#848e9c] text-[10px] font-bold uppercase tracking-wider group-hover:text-[#FCD535] transition">Giá Thị Trường</span>
                <input type="text" disabled value={currentPrice} className="w-full bg-[#161a1e] rounded-lg border border-[#2b3139] px-3 pt-6 pb-2 text-right text-[#eaecef] font-black text-base"/>
            </div>
            
            <div className="relative group">
                <div className="flex justify-between items-center mb-1 px-1">
                    <span className="text-[#FCD535] text-base font-bold tracking-tight">Số Lượng</span>
                    <div className="flex bg-[#161a1e] rounded text-[9px] p-0.5 border border-[#474d57]">
                        <button onClick={() => { setInputMode('USDT'); setAmount(''); }} className={`px-2 py-0.5 rounded transition font-bold ${inputMode === 'USDT' ? 'bg-[#FCD535] text-black' : 'text-[#848e9c] hover:text-white'}`}>USDT</button>
                        <button onClick={() => { setInputMode('COIN'); setAmount(''); }} className={`px-2 py-0.5 rounded transition font-bold ${inputMode === 'COIN' ? 'bg-[#FCD535] text-black' : 'text-[#848e9c] hover:text-white'}`}>{symbol.replace('USDT','')}</button>
                    </div>
                </div>
                <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={inputMode === 'USDT' ? `Max: ${maxBuyUSDT.toFixed(0)}` : `Max: ${maxBuyCoin.toFixed(4)}`} className="w-full bg-[#161a1e] rounded-lg border border-[#474d57] focus:border-[#FCD535] outline-none px-3 py-3 text-right text-[#FCD535] placeholder-gray-600 font-black text-lg shadow-inner transition"/>
                <span className="absolute right-3 bottom-2 text-[10px] text-[#848e9c] font-bold opacity-70">{inputMode === 'USDT' ? 'USDT' : symbol.replace('USDT','')}</span>
            </div>
        </div>

        {/* INFO & SUBMIT */}
        <div className="space-y-3 mt-1">
            <div className="flex justify-between items-center bg-[#2b3139]/30 p-2 rounded border border-[#2b3139]">
                <span className="text-[#FCD535] text-xs font-bold tracking-tight">Chi phí (Ký quỹ)</span>
                <span className="text-white font-black text-lg">{marginRequired.toFixed(2)} <span className="text-[10px] font-normal text-[#848e9c]">USDT</span></span>
            </div>
            
            {marketType === 'FUTURES' && amount && (
                <div className="flex justify-between items-center bg-[#F6465D]/10 p-2 rounded border border-[#F6465D]/30">
                    <span className="text-[#F6465D] font-bold text-[10px] uppercase">Giá Thanh Lý (Ước tính)</span>
                    <span className="text-[#F6465D] font-black text-sm">{estimatedLiqPrice.toFixed(4)} $</span>
                </div>
            )}
            
            {user && activeBalance < marginRequired && (
                <div className="text-[#F6465D] text-center cursor-pointer hover:bg-[#F6465D]/10 font-bold border border-[#F6465D] p-2 rounded text-xs transition animate-pulse" onClick={onOpenWallet}>
                    ⚠️ SỐ DƯ KHÔNG ĐỦ. NẠP NGAY &rarr;
                </div>
            )}
        </div>

        {user ? (
            <button onClick={handleOrder} disabled={isExpired || user.isBanned} className={`w-full py-3.5 rounded-lg font-black text-lg text-white transition-all hover:scale-[1.01] shadow-md mt-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider ${(side === 'LONG' || side === 'BUY') ? 'bg-[#0ECB81] hover:bg-[#0bb874] ring-2 ring-[#0ECB81]/20' : 'bg-[#F6465D] hover:bg-[#d9304e] ring-2 ring-[#F6465D]/20'}`}>
                {(isExpired || user.isBanned) ? 'TÀI KHOẢN HẾT HẠN/KHÓA' : (side === 'LONG' ? 'Mở Mua/Long' : side === 'SHORT' ? 'Mở Bán/Short' : side === 'BUY' ? 'Mua Ngay' : 'Bán Ngay')}
            </button>
        ) : (
            <button className="w-full py-3 bg-[#2b3139] text-[#FCD535] rounded-lg font-bold text-base hover:bg-[#363c45] mt-2 border border-[#FCD535] transition uppercase shadow" onClick={onAuthReq}>Đăng nhập hoặc Đăng ký</button>
        )}
      </div>
    </div>
  );
};
export default OrderForm;
