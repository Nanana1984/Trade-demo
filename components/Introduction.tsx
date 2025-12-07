
import React, { useEffect, useRef, useState } from 'react';
import { store } from '../services/mockStore';
import PremiumCard from './PremiumCard';

const Introduction: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [adminAvatar, setAdminAvatar] = useState<string>('https://placehold.co/600x600/161a1e/FCD535?text=Admin+Photo');

    useEffect(() => {
        // 1. Setup Matrix Effect
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;
        
        const fontSize = 14;
        const columns = Math.floor(width / fontSize);
        const drops: number[] = [];

        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100; // Random start positions
        }

        const chars = "VIPZONE010101BTCETHCRYPTO$#@%";

        const draw = () => {
            // Semi-transparent black to create trail effect
            ctx.fillStyle = 'rgba(22, 26, 30, 0.1)'; 
            ctx.fillRect(0, 0, width, height);

            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                
                // Randomly color matrix characters
                // Mostly Green, some Yellow for highlights
                if (Math.random() > 0.90) ctx.fillStyle = '#FCD535'; 
                else ctx.fillStyle = '#0ECB81'; // Matrix Greenish

                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if (drops[i] * fontSize > height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        };

        const interval = setInterval(draw, 50);

        const handleResize = () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        };

        window.addEventListener('resize', handleResize);

        // 2. Fetch Admin Avatar dynamically
        const users = store.getAllUsers();
        const admin = users.find(u => u.email === 'nguyenchitrongnghia@gmail.com');
        if (admin && admin.avatar) {
            setAdminAvatar(admin.avatar);
        }

        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <div className="flex-1 w-full bg-[#161a1e] p-6 overflow-y-auto custom-scrollbar flex justify-center h-full relative">
            <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-40 z-0" />
            
            <div className="max-w-5xl w-full mb-10 h-fit z-10">
                <PremiumCard className="w-full">
                    <div className="p-8 md:p-12 relative overflow-hidden">
                        {/* Decorative Background Elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FCD535] opacity-5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#0ECB81] opacity-5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

                        <div className="relative z-10 pb-10">
                            <h1 className="text-3xl md:text-5xl font-black text-[#FCD535] mb-2 uppercase tracking-wide text-center drop-shadow-lg">
                                Chào Mừng Bạn Đến Với <br/> Vipzone Pro Trade Demo
                            </h1>
                            <div className="h-1 w-32 bg-gradient-to-r from-transparent via-[#FCD535] to-transparent mx-auto mb-12"></div>

                            <div className="space-y-8 text-[#eaecef] text-lg leading-relaxed font-light">
                                <p className="font-bold text-2xl text-center text-white mb-12">
                                    Chào Tất Cả Những Người Anh Em Hữu Duyên Hội Ngộ Tại Đây.
                                </p>

                                {/* Admin Bio Section with Image - Vertically Centered & Balanced */}
                                <div className="flex flex-col md:flex-row gap-10 items-center justify-center bg-[#2b3139]/30 p-8 rounded-2xl border border-[#2b3139]">
                                    {/* Image Container - Left Side */}
                                    <div className="shrink-0 relative group">
                                        <div className="absolute -inset-1 bg-gradient-to-r from-[#FCD535] to-[#0ECB81] rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                                        <div className="w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden border-2 border-[#FCD535] shadow-2xl relative z-10 bg-[#1e2329]">
                                            {/* Dynamic Admin Avatar */}
                                            <img 
                                                src={adminAvatar} 
                                                alt="Admin Nguyễn Chí Trọng Nghĩa" 
                                                className="w-full h-full object-cover transform group-hover:scale-105 transition duration-700" 
                                            />
                                            <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-3 text-center">
                                                <span className="text-[#FCD535] text-xs font-bold uppercase tracking-widest">Admin Founder</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Text Content - Right Side */}
                                    <div className="space-y-6 text-center md:text-left flex-1">
                                        <p className="text-xl">
                                            Tôi là <strong className="text-[#FCD535] text-2xl">Nguyễn Chí Trọng Nghĩa</strong> (sinh năm 1984) <br/>
                                            <span className="text-[#848e9c] text-base font-bold uppercase tracking-wider">Người sáng lập dự án Vipzone Pro Trade Demo</span>
                                        </p>
                                        <p className="text-base text-gray-300">
                                            Hôm nay, tôi muốn chia sẻ với cộng đồng như một người đi trước đã trải qua nhiều thăng trầm của thị trường, với tất cả sự chân thành và trách nhiệm.
                                        </p>
                                        <p className="text-base">
                                            Tôi đã có <strong className="text-white">20 năm tham gia thị trường tài chính</strong>, và <strong className="text-white">15 năm gắn bó với thị trường tiền điện tử</strong>. Trong quãng thời gian đó, tôi chứng kiến biết bao sự thành công vang dội, nhưng cũng rất nhiều nỗi đau, mất mát, thậm chí là những người mất niềm tin chỉ vì thiếu kiến thức hoặc bước vào thị trường quá sớm, quá tự tin.
                                        </p>
                                    </div>
                                </div>

                                {/* Quote Box */}
                                <div className="bg-[#2b3139]/50 border-l-4 border-[#FCD535] p-8 rounded-r-lg my-10 shadow-lg">
                                    <p className="italic text-[#eaecef] text-lg">
                                        Chính những điều ấy khiến tôi luôn day dứt và đặt câu hỏi:<br/>
                                        <span className="text-[#FCD535] font-bold text-xl block mt-3">“Làm sao để cộng đồng Việt Nam có một môi trường học tập thật sự, an toàn, không tốn chi phí, không rủi ro – nhưng đủ thực tế để rèn luyện tư duy giao dịch?”</span>
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                    <div>
                                        <h2 className="text-2xl font-bold text-[#FCD535] mb-4 border-b border-[#2b3139] pb-2 inline-block">
                                            Vì sao tôi tạo nên dự án này?
                                        </h2>
                                        <p className="mb-4">
                                            Tôi không tạo dự án để kêu gọi đầu tư. Cũng không nhằm mục đích kinh doanh hay thu hút dòng tiền.
                                        </p>
                                        <p>
                                            Tôi tạo ra <strong>Vipzone Pro Trade Demo</strong> với mong muốn xây dựng một sân tập mô phỏng chân thực, nơi mọi người có thể học, có thể sai, có thể thử nghiệm chiến lược mà không phải trả giá bằng tiền thật.
                                        </p>
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-[#FCD535] mb-4 border-b border-[#2b3139] pb-2 inline-block">
                                            Tại sao cần mô phỏng?
                                        </h2>
                                        <ul className="list-disc pl-6 space-y-2 text-gray-300">
                                            <li>Khi chưa có kinh nghiệm, thị trường thực sẽ “dạy” bạn bằng học phí rất đắt.</li>
                                            <li>Khi thiếu kiến thức nền tảng, bạn rất dễ bị cuốn vào sóng FOMO, tin đồn và tâm lý đám đông.</li>
                                            <li>Và khi thiếu trải nghiệm thực chiến, bạn sẽ không bao giờ biết được mình yếu ở đâu, thiếu ở đâu.</li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="font-bold text-white mt-8 border border-[#0ECB81]/30 p-6 rounded-xl bg-[#0ECB81]/5 text-center">
                                    <span className="text-[#0ECB81] text-xl block mb-2">Mục tiêu của tôi đơn giản:</span> 
                                    Giúp cộng đồng bước vào thị trường thật với tâm thế vững vàng hơn, bản lĩnh hơn và trách nhiệm hơn với chính đồng tiền của mình.
                                </div>

                                <h2 className="text-2xl font-bold text-[#FCD535] mt-12 mb-4 border-b border-[#2b3139] pb-2 inline-block">
                                    Trách nhiệm của một người đi trước
                                </h2>

                                <p>
                                    Sau 20 năm trong tài chính và 15 năm trong crypto, tôi hiểu một điều: <br/>
                                    <strong className="text-xl">Không phải kiến thức nào cũng cần giữ cho riêng mình.</strong>
                                </p>

                                <p>
                                    Tôi muốn chia sẻ, muốn đóng góp, muốn để lại giá trị thực sự cho cộng đồng – đặc biệt là những bạn trẻ đang bước vào thị trường với nhiều hy vọng nhưng rất thiếu chuẩn bị.
                                </p>

                                <p>
                                    Tôi không dám nói mình là người giỏi nhất. Nhưng tôi tự tin mình là người đã trải qua đủ để nói lời thật lòng.
                                </p>

                                <div className="mt-12 p-8 bg-gradient-to-br from-[#2b3139] to-[#161a1e] rounded-xl border border-[#474d57] flex flex-col items-center shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#FCD535] to-[#0ECB81]"></div>
                                    <p className="font-bold text-[#FCD535] text-2xl mb-8 uppercase tracking-wide">Thông tin liên hệ Admin</p>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
                                        <a href="https://www.facebook.com/nguyenchitrongnghia1484" target="_blank" rel="noreferrer" className="flex items-center gap-4 bg-[#1877F2] hover:bg-[#166fe5] text-white px-6 py-4 rounded-xl font-bold transition justify-center shadow-lg hover:shadow-blue-500/30 group">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="group-hover:scale-110 transition"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                                            <span className="text-lg">Facebook Cá Nhân</span>
                                        </a>

                                        <a href="https://zalo.me/0989999884" target="_blank" rel="noreferrer" className="flex items-center gap-4 bg-[#0068FF] hover:bg-[#0057d9] text-white px-6 py-4 rounded-xl font-bold transition justify-center shadow-lg hover:shadow-blue-500/30 group">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="group-hover:scale-110 transition"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>
                                            <span className="text-lg">Zalo: 0989 999 884</span>
                                        </a>
                                    </div>
                                </div>

                                <div className="mt-16 text-center pb-8 pt-8 border-t border-[#2b3139]">
                                    <p className="font-light text-gray-300 mb-6 italic text-lg">"Cảm ơn bạn đã tin tưởng và đồng hành.<br/>Chúc bạn vững bước trên hành trình nghiên cứu và giao dịch tiền số."</p>
                                    <p className="font-black text-3xl text-[#FCD535] mb-2">Nguyễn Chí Trọng Nghĩa (1984)</p>
                                    <p className="text-sm text-[#848e9c] font-bold uppercase tracking-[0.2em]">Admin – Nhà sáng lập Vipzone Pro Trade Demo</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </PremiumCard>
            </div>
        </div>
    );
};

export default Introduction;
