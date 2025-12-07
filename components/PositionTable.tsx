import React, { useState, useEffect } from 'react';
import { Position, Coin } from '../types';
import { store } from '../services/mockStore';

interface Props {
    positions: Position[];
    currentPrices: Coin[];
}

const PositionTable: React.FC<Props> = ({ positions, currentPrices }) => {
  const activePositions = positions.filter(p => p.status === 'OPEN');
  const history = positions.filter(p => p.status !== 'OPEN');
  const [view, setView] = useState<'POSITIONS' | 'HISTORY'>('POSITIONS');
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
      const interval = setInterval(() => setCurrentTime(Date.now()), 1000);
      return () => clearInterval(interval);
  }, []);

  const formatDuration = (start: number) => {
      const diff = currentTime - start;
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours}h ${minutes}p`;
  };

  return (
    <div className="w-full text-xs">
        <div className="flex border-b border-[#2b3139] px-4 bg-[#1e2329] sticky top-0 z-10">
            <button 
                className={`py-3 px-4 font-bold border-b-2 transition ${view === 'POSITIONS' ? 'text-[#FCD535] border-[#FCD535]' : 'text-[#848e9c] border-transparent hover:text-[#eaecef]'}`}
                onClick={() => setView('POSITIONS')}
            >
                Vị thế ({activePositions.length})
            </button>
            <button 
                className={`py-3 px-4 font-bold border-b-2 transition ${view === 'HISTORY' ? 'text-[#FCD535] border-[#FCD535]' : 'text-[#848e9c] border-transparent hover:text-[#eaecef]'}`}
                onClick={() => setView('HISTORY')}
            >
                Lịch sử lệnh
            </button>
        </div>

        <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
                <thead className="text-[#848e9c] bg-[#161a1e]">
                    <tr>
                        <th className="p-3">Cặp Coin</th>
                        <th className="p-3">Giờ vào</th>
                        <th className="p-3">Giữ lệnh</th>
                        <th className="p-3">Giá vào lệnh</th>
                        <th className="p-3">Giá đánh dấu</th>
                        {view === 'POSITIONS' && <th className="p-3">Giá thanh lý</th>}
                        <th className="p-3">Ký quỹ (Margin)</th>
                        <th className="p-3">PNL (USDT)</th>
                        <th className="p-3">ROE (%)</th>
                        {view === 'POSITIONS' ? <th className="p-3 text-right">Thao tác</th> : <th className="p-3">Trạng thái</th>}
                    </tr>
                </thead>
                <tbody>
                    {(view === 'POSITIONS' ? activePositions : history).map(pos => {
                        const coin = currentPrices.find(c => c.symbol === pos.symbol) || { price: pos.entryPrice };
                        const direction = (pos.side === 'LONG' || pos.side === 'BUY') ? 1 : -1;
                        
                        let pnl = 0;
                        if(pos.status === 'OPEN') {
                            pnl = (coin.price - pos.entryPrice) * pos.amount * direction;
                        } else {
                            pnl = pos.pnl || 0;
                        }

                        const roe = pos.margin > 0 ? (pnl / pos.margin) * 100 : 0;
                        const isWin = pnl >= 0;

                        // Translate status
                        let statusText = pos.status;
                        if (pos.status === 'CLOSED') statusText = 'Đã chốt';
                        if (pos.status === 'LIQUIDATED') statusText = 'Đã thanh lý';
                        if (pos.status === 'OPEN') statusText = 'Đang mở';

                        // Translate Side
                        const sideText = pos.side === 'LONG' ? 'Mua/Long' : pos.side === 'SHORT' ? 'Bán/Short' : pos.side === 'BUY' ? 'Mua' : 'Bán';

                        return (
                            <tr key={pos.id} className="border-b border-[#2b3139] hover:bg-[#2b3139]">
                                <td className="p-3">
                                    <div className="flex items-center gap-1">
                                        <span className="font-bold text-white">{pos.symbol.replace('USDT','')}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[10px] bg-[#474d57] text-[#eaecef] font-medium`}>{pos.leverage}x</span>
                                        <span className={`text-[10px] font-bold ${direction === 1 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                            {sideText}
                                        </span>
                                    </div>
                                </td>
                                <td className="p-3 text-[#848e9c]">
                                    {new Date(pos.timestamp).toLocaleTimeString('vi-VN', {hour:'2-digit', minute:'2-digit'})}
                                </td>
                                <td className="p-3 text-[#eaecef]">
                                    {pos.status === 'OPEN' ? formatDuration(pos.timestamp) : '-'}
                                </td>
                                <td className="p-3 text-[#eaecef]">{pos.entryPrice.toFixed(4)}</td>
                                <td className="p-3 text-[#eaecef]">{pos.status === 'OPEN' ? coin.price.toFixed(4) : pos.closePrice?.toFixed(4)}</td>
                                {view === 'POSITIONS' && (
                                    <td className="p-3 text-[#F6465D] font-medium">{pos.marketType === 'FUTURES' ? pos.liquidationPrice.toFixed(4) : '-'}</td>
                                )}
                                <td className="p-3 text-[#eaecef]">{pos.margin.toFixed(2)}</td>
                                <td className={`p-3 font-bold ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                    {pnl.toFixed(2)}
                                </td>
                                <td className={`p-3 ${isWin ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                    {roe.toFixed(2)}%
                                </td>
                                <td className="p-3 text-right">
                                    {pos.status === 'OPEN' ? (
                                        <button 
                                            onClick={() => store.closePosition(pos.id)}
                                            className="bg-[#2b3139] border border-[#FCD535] text-[#FCD535] hover:bg-[#FCD535] hover:text-black px-3 py-1 rounded text-xs font-bold transition"
                                        >
                                            Chốt
                                        </button>
                                    ) : (
                                        <span className={`font-medium ${pos.status === 'LIQUIDATED' ? 'text-[#F6465D]' : 'text-[#848e9c]'}`}>
                                            {statusText}
                                        </span>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                    {((view === 'POSITIONS' && activePositions.length === 0) || (view === 'HISTORY' && history.length === 0)) && (
                        <tr>
                            <td colSpan={10} className="text-center py-10 text-[#474d57] italic">Chưa có dữ liệu</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
};

export default PositionTable;