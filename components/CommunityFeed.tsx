
import React, { useState, useEffect, useRef } from 'react';
import { User, Post, Coin, BadgeType, ReactionType } from '../types';
import { store } from '../services/mockStore';
import MatrixBackground from './MatrixBackground';
import PremiumCard from './PremiumCard';

interface Props {
    symbol: string;
    user: User | null;
    onViewProfile?: (u: User) => void;
    onSelectCoin?: (symbol: string) => void;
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

// Helper to extract YouTube ID
const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const LinkPreview: React.FC<{url: string, small?: boolean}> = ({ url, small = false }) => {
    let domain = '';
    try { domain = new URL(url).hostname; } catch(e) { domain = url; }
    
    // Check for YouTube
    const youtubeId = getYoutubeId(url);
    if (youtubeId && !small) {
        return (
            <div className="mt-3 mb-3 rounded-xl overflow-hidden border border-[#2b3139] bg-black shadow-lg">
                <iframe 
                    width="100%" 
                    height="315" 
                    src={`https://www.youtube.com/embed/${youtubeId}`} 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    allowFullScreen
                ></iframe>
                <div className="p-2 bg-[#1e2329] text-xs text-[#848e9c] flex items-center gap-2">
                    <span className="text-[#FCD535]">▶</span> Đang phát từ YouTube
                </div>
            </div>
        );
    }

    // Check for direct Image
    const isImage = url.match(/\.(jpeg|jpg|gif|png|webp)($|\?)/i) != null;
    
    return (
        <a href={url} target="_blank" rel="noopener noreferrer" className={`block mt-2 mb-2 bg-[#1e2329] border border-[#2b3139] rounded-xl overflow-hidden hover:border-[#FCD535] transition group ${small ? 'max-w-xs' : ''}`}>
            {!small && (
            <div className="h-32 bg-[#0b0e11] flex items-center justify-center text-gray-500 relative overflow-hidden">
                 {isImage ? (
                     <img src={url} className="w-full h-full object-cover" alt="preview" /> 
                 ) : (
                     <div className="flex flex-col items-center justify-center opacity-40 group-hover:opacity-60 transition">
                         <span className="text-4xl mb-2">🌐</span>
                         <span className="text-xs uppercase font-bold tracking-widest">{domain}</span>
                     </div>
                 )}
            </div>
            )}
            <div className="p-3 bg-[#2b3139]">
                <div className="text-[#FCD535] text-xs uppercase font-bold mb-1 flex items-center gap-1">
                    {!small && <span>🔗</span>} {domain}
                </div>
                <div className={`text-[#eaecef] font-medium truncate ${small ? 'text-xs' : 'text-sm'} group-hover:text-[#FCD535] transition`}>{url}</div>
            </div>
        </a>
    );
};

const ReactionPicker: React.FC<{onSelect: (type: ReactionType) => void}> = ({onSelect}) => (
    <div className="absolute bottom-full mb-2 bg-[#2b3139] border border-[#474d57] rounded-full p-2 flex gap-2 shadow-xl z-50 animate-bounce-in">
        <button onClick={() => onSelect('LIKE')} className="hover:scale-125 transition text-lg">👍</button>
        <button onClick={() => onSelect('LOVE')} className="hover:scale-125 transition text-lg">❤️</button>
        <button onClick={() => onSelect('HAHA')} className="hover:scale-125 transition text-lg">😂</button>
        <button onClick={() => onSelect('WOW')} className="hover:scale-125 transition text-lg">😮</button>
        <button onClick={() => onSelect('SAD')} className="hover:scale-125 transition text-lg">😢</button>
        <button onClick={() => onSelect('ANGRY')} className="hover:scale-125 transition text-lg">😡</button>
    </div>
);

const CommunityFeed: React.FC<Props> = ({ symbol, user, onViewProfile, onSelectCoin }) => {
    const [posts, setPosts] = useState<Post[]>(store.getPosts());
    const [input, setInput] = useState('');
    const [marketData, setMarketData] = useState<Coin[]>(store.getMarketData() as Coin[]);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [viewMode, setViewMode] = useState<'FEED' | 'HOT' | 'MEMBERS' | 'MESSAGES'>('FEED');
    
    const [uploadedImage, setUploadedImage] = useState<string>('');
    const [prediction, setPrediction] = useState<'BULLISH' | 'BEARISH' | undefined>(undefined);
    const [predictionCoin, setPredictionCoin] = useState<string>(symbol); 
    const [detectedLink, setDetectedLink] = useState<string | null>(null);
    
    const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
    const [commentInput, setCommentInput] = useState('');
    const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null); 
    
    const [conversations, setConversations] = useState<any[]>([]);
    const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
    const [messages, setMessages] = useState<any[]>([]);
    const [msgInput, setMsgInput] = useState('');
    const [searchUserQuery, setSearchUserQuery] = useState('');
    const [searchUserResults, setSearchUserResults] = useState<User[]>([]);
    const msgEndRef = useRef<HTMLDivElement>(null);
    
    const [memberSearchQuery, setMemberSearchQuery] = useState('');

    const fearGreed = store.fearGreedIndex;

    useEffect(() => {
        const interval = setInterval(() => {
            setPosts(store.getPosts());
            setMarketData(store.getMarketData() as Coin[]);
            setAllUsers(store.getAllUsers());
            
            if (user) {
                setConversations(store.getConversations());
                if (activeChatUser) {
                    setMessages(store.getMessages(activeChatUser.id));
                }
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [user, activeChatUser]);

    useEffect(() => {
        msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        const match = input.match(/(https?:\/\/[^\s]+)/g);
        if (match && match[0] !== detectedLink) {
            setDetectedLink(match[0]);
        } else if (!match) {
            setDetectedLink(null);
        }
    }, [input]);

    useEffect(() => {
        if (searchUserQuery.trim()) {
            const results = store.getAllUsers().filter(u => 
                u.nickname.toLowerCase().includes(searchUserQuery.toLowerCase()) || 
                u.email.toLowerCase().includes(searchUserQuery.toLowerCase())
            );
            setSearchUserResults(results);
        } else {
            setSearchUserResults([]);
        }
    }, [searchUserQuery]);

    const checkAccess = () => {
        if (!user) { alert("Vui lòng đăng nhập"); return false; }
        if (user.isBanned || user.subscriptionExpiry < Date.now()) {
            alert("TÀI KHOẢN ĐÃ HẾT HẠN HOẶC BỊ ĐÌNH CHỈ.\n\nVui lòng liên hệ Super Admin: Nguyễn Chí Trọng Nghĩa (0989.999.884) để gia hạn.\nHoặc nhắn tin Zalo: 0989999884");
            return false;
        }
        return true;
    }

    const handlePost = () => {
        if(!checkAccess()) return;
        if(!input.trim() && !uploadedImage) return;
        try {
            store.addPost(input, uploadedImage || undefined, prediction, prediction ? predictionCoin : undefined);
            setInput(''); setUploadedImage(''); setPrediction(undefined); setPosts(store.getPosts());
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) { const reader = new FileReader(); reader.onloadend = () => setUploadedImage(reader.result as string); reader.readAsDataURL(file); }
    };

    const handleReaction = (postId: string, type: ReactionType) => { if (!user) return alert("Vui lòng đăng nhập"); store.togglePostReaction(postId, type); setShowReactionPicker(null); };
    const handleCommentLike = (postId: string, commentId: string) => { if (!user) return alert("Vui lòng đăng nhập"); store.toggleCommentLike(postId, commentId); };
    const handleFollow = (targetId: string) => { if (!user) return alert("Vui lòng đăng nhập"); store.toggleFollow(targetId); };
    const handleSubmitComment = (postId: string) => { if(!checkAccess()) return; if (!commentInput.trim()) return; store.addComment(postId, commentInput); setCommentInput(''); setPosts(store.getPosts()); };
    const getAvatar = (u: {avatar?: string, nickname: string}) => u.avatar ? <img src={u.avatar} alt="avt" className="w-full h-full object-cover"/> : <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center font-bold text-white text-xs">{u.nickname.substring(0,2).toUpperCase()}</div>;
    const formatPrice = (price: number) => price.toFixed(price < 1 ? 6 : 2);
    const extractUrl = (text: string) => { const match = text.match(/(https?:\/\/[^\s]+)/g); return match ? match[0] : null; }

    const handleProfileClick = (uid: string) => {
        if(onViewProfile) {
            const target = store.getAllUsers().find(u => u.id === uid);
            if(target) onViewProfile(target);
        }
    }

    const handleSendMessage = () => {
        if (!checkAccess()) return;
        if (!activeChatUser || !msgInput.trim()) return;
        store.sendMessage(activeChatUser.id, msgInput);
        setMsgInput('');
        setMessages(store.getMessages(activeChatUser.id));
    }
    
    const toggleMsgReaction = (msgId: string) => {
        if(!checkAccess()) return;
        store.toggleMessageReaction(msgId);
        if(activeChatUser) setMessages(store.getMessages(activeChatUser.id));
    }

    const startChat = (targetUser: User) => {
        setActiveChatUser(targetUser);
        setViewMode('MESSAGES');
        setSearchUserQuery('');
    }

    const displayPosts = viewMode === 'HOT' 
        ? [...posts].sort((a,b) => ((b.likes?.length || 0) + (b.reactionsList?.length || 0) * 2 + b.comments.length * 3) - ((a.likes?.length || 0) + (a.reactionsList?.length || 0) * 2 + a.comments.length * 3))
        : posts;
    
    const displayMembers = allUsers.filter(u => 
        u.nickname.toLowerCase().includes(memberSearchQuery.toLowerCase()) || 
        u.email.toLowerCase().includes(memberSearchQuery.toLowerCase())
    );

    const trendingCoins = [...marketData].sort((a,b) => Math.abs(b.change24h) - Math.abs(a.change24h)).slice(0, 5);

    const getReactionIcon = (type: ReactionType) => {
        switch(type) {
            case 'LIKE': return '👍';
            case 'LOVE': return '❤️';
            case 'HAHA': return '😂';
            case 'WOW': return '😮';
            case 'SAD': return '😢';
            case 'ANGRY': return '😡';
            default: return '👍';
        }
    }

    return (
        <div className="flex bg-[#0b0e11] w-full justify-center text-[#eaecef] font-sans h-full overflow-hidden relative">
            {/* BACKGROUND MATRIX EFFECT */}
            <MatrixBackground className="absolute inset-0 z-0" opacity={0.15} />

            {/* LEFT SIDEBAR */}
            <div className="hidden xl:flex w-72 flex-col p-6 sticky top-0 h-full border-r border-[#2b3139] bg-[#161a1e] relative z-10">
                <div className="relative z-10 h-full flex flex-col overflow-y-auto custom-scrollbar space-y-6">
                    <PremiumCard className="p-4">
                        <div className="flex items-center gap-3 mb-6 px-2">
                            <span className="text-[#FCD535] text-3xl">▣</span>
                            <span className="font-bold text-xl tracking-tight">Vipzone Square</span>
                        </div>
                        <nav className="space-y-2">
                            <MenuItem 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>} 
                                label="Trang chủ" active={viewMode === 'FEED'} onClick={() => setViewMode('FEED')} 
                            />
                            <MenuItem 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" /></svg>} 
                                label="Chủ đề nóng" active={viewMode === 'HOT'} onClick={() => setViewMode('HOT')} 
                            />
                            <MenuItem 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" /></svg>} 
                                label="Tin nhắn" active={viewMode === 'MESSAGES'} onClick={() => { if(!user) return alert("Cần đăng nhập"); setViewMode('MESSAGES'); }} 
                            />
                            <MenuItem 
                                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>} 
                                label="Thành viên" active={viewMode === 'MEMBERS'} onClick={() => setViewMode('MEMBERS')} badge={allUsers.length} 
                            />
                        </nav>
                    </PremiumCard>

                    <PremiumCard className="p-4">
                       <h3 className="font-bold text-[#eaecef] mb-3 flex items-center gap-2">
                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-[#FCD535]"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                           Tâm lý thị trường
                       </h3>
                       <div className="flex items-center justify-between">
                          <span className="text-4xl font-black text-[#0ECB81]">{fearGreed.value}</span>
                          <span className="bg-[#0ECB81]/20 text-[#0ECB81] px-2 py-1 rounded text-xs font-bold uppercase">{fearGreed.status}</span>
                       </div>
                       <div className="w-full bg-gray-700 h-2 rounded-full mt-2 relative overflow-hidden">
                          <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-500 w-full opacity-30"></div>
                          <div className="bg-[#0ECB81] h-2 rounded-full absolute top-0 left-0 transition-all duration-1000" style={{width: `${fearGreed.value}%`}}></div>
                       </div>
                    </PremiumCard>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 max-w-[680px] border-r border-[#2b3139] h-full overflow-hidden bg-[#0b0e11] flex flex-col relative z-20">
                
                {/* --- FEED VIEW --- */}
                {(viewMode === 'FEED' || viewMode === 'HOT') && (
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    <div className="sticky top-0 bg-[#0b0e11]/90 backdrop-blur-md z-30 border-b border-[#2b3139] px-6 pt-4 flex gap-8 text-sm font-bold">
                        <button onClick={() => setViewMode('FEED')} className={`pb-4 transition ${viewMode === 'FEED' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c]'}`}>Đề xuất</button>
                        <button onClick={() => setViewMode('HOT')} className={`pb-4 transition ${viewMode === 'HOT' ? 'text-[#FCD535] border-b-2 border-[#FCD535]' : 'text-[#848e9c]'}`}>Chủ đề nóng</button>
                    </div>

                    {user && (
                        <div className="p-4 border-b border-[#2b3139] bg-[#1e2329]/50">
                            <PremiumCard className="p-4">
                                <div className="flex gap-4">
                                    <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 border border-[#2b3139] shadow-sm">{getAvatar(user)}</div>
                                    <div className="flex-1">
                                        <textarea 
                                            value={input} onChange={(e) => setInput(e.target.value)} 
                                            placeholder="Điều gì đang diễn ra? (Dán link YouTube để xem ngay)" 
                                            className="w-full bg-transparent text-[#eaecef] placeholder-[#5e6673] outline-none text-base resize-none min-h-[60px] mb-2"
                                        />
                                        {detectedLink && (
                                            <div className="mb-2">
                                                <LinkPreview url={detectedLink} />
                                            </div>
                                        )}
                                        {uploadedImage && (
                                            <div className="relative mb-4 max-h-80 w-fit group">
                                                <img src={uploadedImage} className="rounded-xl max-h-64 object-cover border border-[#2b3139]" />
                                                <button onClick={() => setUploadedImage('')} className="absolute top-2 right-2 bg-black/70 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">×</button>
                                            </div>
                                        )}
                                        {prediction && (
                                            <div className="mb-3 p-3 bg-[#0b0e11] rounded-lg border border-[#2b3139] flex items-center justify-between shadow-inner">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xs text-[#848e9c] font-bold uppercase">Dự đoán:</span>
                                                    <select value={predictionCoin} onChange={(e) => setPredictionCoin(e.target.value)} className="bg-[#2b3139] text-[#FCD535] font-bold border border-[#474d57] rounded px-2 py-1 outline-none text-xs cursor-pointer hover:border-[#FCD535]">
                                                        {marketData.map(c => (<option key={c.symbol} value={c.symbol}>{c.symbol.replace('USDT','')} (${c.price.toFixed(2)})</option>))}
                                                    </select>
                                                </div>
                                                <div className="flex bg-[#2b3139] rounded p-0.5">
                                                    <button onClick={() => setPrediction('BULLISH')} className={`px-3 py-1 text-xs font-bold rounded ${prediction === 'BULLISH' ? 'bg-[#0ECB81] text-white shadow' : 'text-[#848e9c]'}`}>Tăng ↗</button>
                                                    <button onClick={() => setPrediction('BEARISH')} className={`px-3 py-1 text-xs font-bold rounded ${prediction === 'BEARISH' ? 'bg-[#F6465D] text-white shadow' : 'text-[#848e9c]'}`}>Giảm ↘</button>
                                                </div>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#2b3139]/50">
                                            <div className="flex gap-4 text-[#FCD535] text-xl items-center">
                                                <label className="cursor-pointer hover:bg-[#2b3139] p-2 rounded-full transition" title="Ảnh">
                                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>
                                                </label>
                                                <span title="Dự đoán giá" onClick={() => setPrediction(prediction ? undefined : 'BULLISH')} className={`cursor-pointer hover:bg-[#2b3139] p-2 rounded-full transition ${prediction ? "text-[#FCD535]" : "text-[#FCD535]/70"}`}>
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>
                                                </span>
                                            </div>
                                            <button onClick={handlePost} disabled={!input.trim() && !uploadedImage} className="bg-[#FCD535] text-black font-bold px-6 py-2 rounded-full text-sm hover:bg-[#e0bc2e] transition disabled:opacity-50 shadow-lg shadow-[#FCD535]/20">Đăng bài</button>
                                        </div>
                                    </div>
                                </div>
                            </PremiumCard>
                        </div>
                    )}
                    
                    <div className="divide-y divide-[#2b3139] pb-10">
                        {displayPosts.map(post => {
                            const author = store.getAllUsers().find(u => u.id === post.userId) || { nickname: post.nickname, avatar: post.avatar, id: post.userId, badges: post.badges };
                            const postUrl = extractUrl(post.content);
                            const topReaction = post.reactionsList && post.reactionsList.length > 0 ? getReactionIcon(post.reactionsList[0].type) : null;
                            const totalReactions = post.reactionsList?.length || 0;
                            const isReacted = user && post.reactionsList?.some(r => r.userId === user.id);

                            let predictionResult = null;
                            if (post.prediction && post.predictionSymbol && post.predictionEntryPrice) {
                                const coin = marketData.find(c => c.symbol === post.predictionSymbol);
                                if (coin) { const pnl = ((coin.price - post.predictionEntryPrice) / post.predictionEntryPrice) * 100; predictionResult = { pnl, correct: (post.prediction === 'BULLISH' && pnl > 0) || (post.prediction === 'BEARISH' && pnl < 0), price: coin.price }; }
                            }
                            return (
                                <div key={post.id} className="p-5 hover:bg-[#1e2329]/30 transition duration-200">
                                    <div className="flex gap-4">
                                        <div className="w-11 h-11 rounded-full overflow-hidden cursor-pointer border border-[#2b3139] shrink-0" onClick={() => handleProfileClick(post.userId)}>{getAvatar(author)}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-[#eaecef] text-base cursor-pointer hover:underline truncate" onClick={() => handleProfileClick(post.userId)}>{author.nickname}</span>
                                                        {post.badges?.map(b => <span key={b} className={`text-[9px] px-1.5 py-0.5 rounded border font-bold uppercase tracking-wider ${getBadgeStyle(b)}`}>{b}</span>)}
                                                    </div>
                                                    <span className="text-[#848e9c] text-xs mt-0.5">{new Date(post.timestamp).toLocaleDateString('vi-VN')} • 👁️ {post.views}</span>
                                                </div>
                                                {(!user || (user.id !== author.id && !(user as User).following.includes(author.id))) && (<button onClick={() => handleFollow(author.id)} className="text-[#FCD535] text-xs font-bold border border-[#FCD535] px-3 py-1 rounded-full hover:bg-[#FCD535] hover:text-black transition">+ Theo dõi</button>)}
                                            </div>
                                            
                                            <div className="mt-3 text-[#eaecef] text-[15px] leading-relaxed whitespace-pre-wrap">{post.content}</div>
                                            
                                            {postUrl && <LinkPreview url={postUrl} />}

                                            {post.prediction && predictionResult && (
                                                <div className="mt-3 bg-[#161a1e] border border-[#2b3139] rounded-xl p-3 flex items-center justify-between shadow-sm">
                                                    <div className="flex items-center gap-4">
                                                        <div className="flex flex-col">
                                                            <span className="text-[#848e9c] text-xs font-bold uppercase">Dự đoán {post.predictionSymbol?.replace('USDT','')}</span>
                                                            <div className={`font-black text-base flex items-center gap-1 ${post.prediction === 'BULLISH' ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>
                                                                {post.prediction === 'BULLISH' ? 'BULLISH ↗' : 'BEARISH ↘'}
                                                            </div>
                                                        </div>
                                                        <div className="h-8 w-[1px] bg-[#2b3139]"></div>
                                                        <div className="flex flex-col">
                                                            <span className="text-[#848e9c] text-xs">Giá vào</span>
                                                            <span className="text-[#eaecef] text-sm font-medium">{post.predictionEntryPrice?.toFixed(4)}</span>
                                                        </div>
                                                    </div>
                                                    <div className={`px-3 py-1.5 rounded-lg text-sm font-bold border ${predictionResult.correct ? 'bg-[#0ECB81]/10 text-[#0ECB81] border-[#0ECB81]/30' : 'bg-[#F6465D]/10 text-[#F6465D] border-[#F6465D]/30'}`}>
                                                        {predictionResult.pnl > 0 ? '+' : ''}{predictionResult.pnl.toFixed(2)}%
                                                    </div>
                                                </div>
                                            )}

                                            {post.image && <div className="mt-3 rounded-xl overflow-hidden border border-[#2b3139]"><img src={post.image} alt="content" className="w-full max-h-[500px] object-cover" /></div>}
                                            
                                            <div className="flex items-center gap-8 mt-4 pt-3 border-t border-[#2b3139]/50 text-[#848e9c] text-sm relative">
                                                <div className="relative group/reaction">
                                                    <button onClick={() => setShowReactionPicker(showReactionPicker === post.id ? null : post.id)} className={`flex items-center gap-2 transition hover:text-[#F6465D] ${isReacted ? 'text-[#F6465D]' : ''}`}>
                                                        <span className="text-lg">{topReaction || '👍'}</span>
                                                        <span className={isReacted ? 'font-bold' : ''}>{totalReactions || 0}</span>
                                                    </button>
                                                    {showReactionPicker === post.id && <ReactionPicker onSelect={(type) => handleReaction(post.id, type)} />}
                                                </div>
                                                <button onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)} className="flex items-center gap-2 hover:text-[#FCD535] transition group">
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 group-hover:scale-110 transition"><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" /></svg>
                                                    <span>{post.comments?.length || 0}</span>
                                                </button>
                                            </div>

                                            {activeCommentPostId === post.id && (
                                                <div className="mt-4 bg-[#161a1e] rounded-xl p-4 border border-[#2b3139]">
                                                    <div className="max-h-60 overflow-y-auto mb-4 space-y-4 custom-scrollbar">
                                                        {post.comments.length === 0 && <div className="text-[#848e9c] text-xs text-center italic py-2">Hãy là người đầu tiên bình luận</div>}
                                                        {post.comments.map(c => {
                                                            const cUrl = extractUrl(c.content);
                                                            return (
                                                            <div key={c.id} className="flex gap-3">
                                                                <div className="font-bold text-[#FCD535] text-xs whitespace-nowrap cursor-pointer hover:underline" onClick={() => handleProfileClick(c.userId)}>{c.nickname}</div>
                                                                <div className="flex-1">
                                                                    <div className="text-[#eaecef] text-sm bg-[#2b3139] px-3 py-2 rounded-br-xl rounded-tr-xl rounded-bl-xl border border-[#474d57]/30">
                                                                        {c.content}
                                                                        {cUrl && <LinkPreview url={cUrl} small />}
                                                                    </div>
                                                                    <div className="flex gap-3 mt-1 ml-1 text-[10px] text-[#848e9c] font-bold">
                                                                        <button onClick={() => handleCommentLike(post.id, c.id)} className="hover:text-[#F6465D]">
                                                                            ❤️ ({c.likes?.length||0})
                                                                        </button>
                                                                        <span>{new Date(c.timestamp).toLocaleTimeString()}</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            )
                                                        })}
                                                    </div>
                                                    <div className="flex gap-2 relative">
                                                        <input 
                                                            value={commentInput} 
                                                            onChange={e => setCommentInput(e.target.value)} 
                                                            placeholder="Viết bình luận (có thể dán link)..." 
                                                            className="flex-1 bg-[#2b3139] border border-[#474d57] rounded-full px-4 py-2.5 text-sm text-[#eaecef] outline-none focus:border-[#FCD535] transition" 
                                                            onKeyDown={e => e.key === 'Enter' && handleSubmitComment(post.id)} 
                                                        />
                                                        <button onClick={() => handleSubmitComment(post.id)} className="absolute right-1 top-1 bottom-1 bg-[#FCD535] text-black text-xs font-bold px-4 rounded-full hover:bg-[#e0bc2e]">Gửi</button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
                )}

                {/* --- MEMBERS VIEW --- */}
                {viewMode === 'MEMBERS' && (
                    <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                        <div className="flex justify-between items-center mb-6 border-b border-[#2b3139] pb-4">
                            <h2 className="text-2xl font-bold text-[#eaecef]">Thành viên hệ thống</h2>
                            <div className="relative">
                                <input 
                                    placeholder="Tìm thành viên..." 
                                    value={memberSearchQuery}
                                    onChange={(e) => setMemberSearchQuery(e.target.value)}
                                    className="bg-[#1e2329] border border-[#474d57] rounded-full px-4 py-2 text-sm focus:border-[#FCD535] outline-none pl-10"
                                />
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-2.5 text-[#848e9c]"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
                            </div>
                        </div>
                        <div className="flex flex-col gap-4">
                            {displayMembers.map(creator => (
                                <PremiumCard key={creator.id} className="cursor-pointer" onClick={() => handleProfileClick(creator.id)}>
                                    <div className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#2b3139] group-hover:border-[#FCD535] transition">{getAvatar(creator)}</div>
                                            <div>
                                                <div className="font-bold text-[#eaecef] flex items-center gap-1">{creator.nickname}{creator.badges?.map(b=><span key={b} className={`text-[9px] px-1 rounded border ${getBadgeStyle(b)}`}>{b}</span>)}</div>
                                                <div className="text-xs text-[#848e9c] mt-1">{creator.role === 'superadmin' ? '🔥 SUPER ADMIN' : creator.role === 'admin' ? '🛡️ ADMIN' : `${creator.followers.length} người theo dõi`}</div>
                                                <div className="flex gap-2 mt-2">
                                                    <button onClick={(e) => { e.stopPropagation(); startChat(creator); }} className="text-xs bg-[#2b3139] border border-[#474d57] px-2 py-1 rounded hover:bg-[#474d57]">💬 Nhắn tin</button>
                                                </div>
                                            </div>
                                        </div>
                                        <button onClick={(e) => { e.stopPropagation(); handleFollow(creator.id); }} className="text-xs font-bold px-4 py-2 rounded-full bg-[#FCD535] text-black hover:bg-[#e0bc2e] shadow-lg shadow-[#FCD535]/20">+ Follow</button>
                                    </div>
                                </PremiumCard>
                            ))}
                        </div>
                    </div>
                )}

                {/* --- MESSAGES VIEW --- */}
                {viewMode === 'MESSAGES' && user && (
                    <div className="flex h-full max-h-full">
                        {/* Chat Sidebar */}
                        <div className="w-1/3 min-w-[200px] border-r border-[#2b3139] bg-[#161a1e] flex flex-col">
                            <div className="p-4 border-b border-[#2b3139]">
                                <h3 className="font-bold text-lg mb-4">Tin nhắn</h3>
                                <div className="relative">
                                    <input 
                                        placeholder="Tìm người dùng..." 
                                        className="w-full bg-[#2b3139] border border-[#474d57] rounded px-3 py-2 text-sm outline-none focus:border-[#FCD535]"
                                        value={searchUserQuery}
                                        onChange={(e) => setSearchUserQuery(e.target.value)}
                                    />
                                    {searchUserResults.length > 0 && (
                                        <div className="absolute top-full left-0 w-full bg-[#2b3139] border border-[#474d57] z-50 max-h-48 overflow-y-auto custom-scrollbar">
                                            {searchUserResults.map(u => (
                                                <div key={u.id} className="p-2 hover:bg-[#363c45] cursor-pointer flex items-center gap-2" onClick={() => startChat(u)}>
                                                    <div className="w-6 h-6 rounded-full overflow-hidden">{getAvatar(u)}</div>
                                                    <span className="text-sm font-bold">{u.nickname}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {conversations.map((c: any) => (
                                    <div key={c.user.id} onClick={() => setActiveChatUser(c.user)} className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-[#2b3139] transition ${activeChatUser?.id === c.user.id ? 'bg-[#2b3139] border-r-2 border-[#FCD535]' : ''}`}>
                                        <div className="w-10 h-10 rounded-full overflow-hidden">{getAvatar(c.user)}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-sm truncate">{c.user.nickname}</div>
                                            <div className="text-xs text-[#848e9c] truncate">{c.lastMessage?.content}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {/* Chat Window */}
                        <div className="flex-1 flex flex-col bg-[#0b0e11] overflow-hidden">
                            {activeChatUser ? (
                                <>
                                    <div className="p-4 border-b border-[#2b3139] flex items-center gap-3 bg-[#1e2329] shrink-0">
                                        <div className="w-8 h-8 rounded-full overflow-hidden">{getAvatar(activeChatUser)}</div>
                                        <span className="font-bold">{activeChatUser.nickname}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar pb-6">
                                        {messages.map((m: any) => {
                                            const isMine = m.senderId === user.id;
                                            const url = extractUrl(m.content);
                                            const hasReaction = m.reactions && m.reactions.length > 0;
                                            
                                            return (
                                                <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} group`}>
                                                    <div className="flex items-end gap-2 max-w-[70%]">
                                                         {!isMine && <button onClick={() => toggleMsgReaction(m.id)} className="opacity-0 group-hover:opacity-100 transition text-xs">❤️</button>}
                                                         <div className={`px-4 py-2 rounded-xl text-sm break-words relative ${isMine ? 'bg-[#FCD535] text-black rounded-tr-none' : 'bg-[#2b3139] text-[#eaecef] rounded-tl-none'}`}>
                                                             {m.content}
                                                             {url && <div className="mt-1"><LinkPreview url={url} small /></div>}
                                                             {hasReaction && <div className="absolute -bottom-2 right-0 bg-[#2b3139] border border-[#474d57] rounded-full px-1 text-[10px] shadow">❤️ {m.reactions.length}</div>}
                                                         </div>
                                                         {isMine && <button onClick={() => toggleMsgReaction(m.id)} className="opacity-0 group-hover:opacity-100 transition text-xs">❤️</button>}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                        <div ref={msgEndRef} />
                                    </div>
                                    <div className="p-4 border-t border-[#2b3139] flex gap-2 shrink-0 bg-[#0b0e11] pb-6">
                                        <input 
                                            value={msgInput} 
                                            onChange={e => setMsgInput(e.target.value)} 
                                            placeholder="Nhập tin nhắn..." 
                                            className="flex-1 bg-[#2b3139] border border-[#474d57] rounded-full px-4 py-2 outline-none focus:border-[#FCD535]"
                                            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                                        />
                                        <button onClick={handleSendMessage} className="bg-[#FCD535] text-black font-bold px-4 py-2 rounded-full hover:bg-[#e0bc2e]">Gửi</button>
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center text-[#848e9c] italic">Chọn một cuộc hội thoại để bắt đầu</div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="hidden lg:flex w-80 flex-col p-6 sticky top-0 h-full gap-6 overflow-hidden border-l border-[#2b3139] bg-[#161a1e] relative z-10">
                <div className="relative z-10 h-full flex flex-col">
                    <PremiumCard className="flex flex-col h-full rounded-xl">
                        <div className="p-4 border-b border-[#2b3139] shrink-0">
                             <h3 className="font-bold text-[#eaecef] text-base">Thị trường ({marketData.length})</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {marketData.map(coin => { 
                                const change = Number(coin.change24h || 0); 
                                return (
                                    <div key={coin.symbol} onClick={() => onSelectCoin && onSelectCoin(coin.symbol)} className="flex justify-between items-center cursor-pointer hover:bg-[#2b3139] rounded p-2 group transition">
                                        <div className="flex items-center gap-3">
                                            <div className="w-7 h-7 rounded-full bg-[#2b3139] border border-[#474d57] flex items-center justify-center text-[10px] text-[#FCD535] font-bold group-hover:border-[#FCD535] transition">
                                                {coin.symbol.replace('USDT','')[0]}
                                            </div>
                                            <span className="text-sm font-bold text-[#eaecef] group-hover:text-[#FCD535] transition">{coin.symbol.replace('USDT','')}</span>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-sm font-medium text-[#eaecef]">${formatPrice(coin.price)}</span>
                                            <span className={`text-xs font-bold ${change >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'}`}>{change >= 0 ? '+' : ''}{change.toFixed(2)}%</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </PremiumCard>
                </div>
            </div>
        </div>
    );
};

const MenuItem: React.FC<{icon: React.ReactNode, label: string, active?: boolean, badge?: number, onClick?: () => void}> = ({icon, label, active, badge, onClick}) => (
    <div onClick={onClick} className={`flex items-center gap-4 px-4 py-3.5 rounded-xl cursor-pointer transition font-medium ${active ? 'bg-[#2b3139] text-[#eaecef] border-l-4 border-[#FCD535]' : 'text-[#848e9c] hover:bg-[#1e2329] hover:text-[#eaecef]'}`}>
        <span className="text-xl">{icon}</span>
        <span className="text-base flex-1">{label}</span>
        {badge && <span className="bg-[#FCD535] text-black text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">{badge}</span>}
    </div>
);

export default CommunityFeed;
