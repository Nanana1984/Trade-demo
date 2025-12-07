
import React, { useEffect, useRef } from 'react';
import PremiumCard from './PremiumCard';

const LegalDisclaimer: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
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
            drops[i] = Math.random() * -100;
        }

        const chars = "VIPZONE010101BTCETHCRYPTO$#@%";

        const draw = () => {
            ctx.fillStyle = 'rgba(22, 26, 30, 0.1)'; 
            ctx.fillRect(0, 0, width, height);

            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                if (Math.random() > 0.90) ctx.fillStyle = '#FCD535'; 
                else ctx.fillStyle = '#0ECB81'; 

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
        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return (
        <div className="flex-1 w-full bg-[#161a1e] p-6 overflow-y-auto custom-scrollbar flex justify-center h-full relative pb-20">
            <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full pointer-events-none opacity-40 z-0" />
            
            <div className="max-w-4xl w-full mb-10 h-fit z-10">
                <PremiumCard className="w-full">
                    <div className="p-8 md:p-12 relative overflow-hidden">
                        {/* Decorative Elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#FCD535] opacity-5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#0ECB81] opacity-5 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none"></div>

                        <div className="relative z-10 space-y-8 text-[#eaecef]">
                            <h1 className="text-3xl md:text-4xl font-black text-[#FCD535] mb-6 uppercase tracking-wide text-center border-b border-[#2b3139] pb-6">
                                Tuyên Bố Miễn Trừ Trách Nhiệm Pháp Lý <br/> <span className="text-[#0ECB81] text-2xl">Vipzone Pro Trade Demo</span>
                            </h1>

                            <p className="text-lg leading-relaxed">
                                <strong>Vipzone Pro Trade Demo</strong> luôn nỗ lực cung cấp môi trường mô phỏng và thông tin tham khảo một cách chính xác, trung thực và hữu ích nhất cho người dùng. Tuy nhiên, chúng tôi không chịu bất kỳ trách nhiệm pháp lý nào đối với các sai sót, thiếu sót hoặc hệ quả phát sinh từ việc sử dụng hệ thống hoặc thông tin trên nền tảng.
                            </p>
                            <p className="font-bold text-[#F6465D]">Xin vui lòng lưu ý các điều khoản sau:</p>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
                                    Không phải lời khuyên đầu tư
                                </h2>
                                <p>Mọi nội dung, dữ liệu, biểu đồ, tín hiệu hoặc mô phỏng trên Vipzone Pro Trade Demo chỉ mang tính chất <strong>đào tạo – nghiên cứu – tham khảo</strong>, không phải:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Lời khuyên đầu tư</li>
                                    <li>Lời khuyến nghị mua/bán</li>
                                    <li>Tư vấn tài chính, pháp lý, forex, chứng khoán hay tiền điện tử</li>
                                </ul>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
                                    Không chịu trách nhiệm cho tổn thất tài chính
                                </h2>
                                <p>Vipzone Pro Trade Demo <strong>không chịu trách nhiệm</strong> cho bất kỳ thiệt hại nào phát sinh (dù trực tiếp hay gián tiếp) liên quan đến:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Việc sử dụng thông tin trên hệ thống</li>
                                    <li>Việc hiểu sai, sử dụng sai mô phỏng giao dịch</li>
                                    <li>Các quyết định đầu tư ở thị trường thật do người dùng tự thực hiện</li>
                                </ul>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
                                    Nền tảng chỉ phục vụ mô phỏng
                                </h2>
                                <p>Vipzone Pro Trade Demo <strong>không phải sàn giao dịch thật</strong>, không thực hiện chức năng:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Lưu ký tài sản</li>
                                    <li>Mua bán tiền điện tử</li>
                                    <li>Trung gian giao dịch</li>
                                    <li>Kêu gọi đầu tư</li>
                                </ul>
                                <div className="bg-[#2b3139] p-4 rounded border-l-4 border-[#0ECB81]">
                                    <p className="font-bold text-[#0ECB81]">Tất cả các lệnh, kết quả và dữ liệu chỉ được mô phỏng để phục vụ học tập và luyện tập.</p>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">4</span>
                                    Người dùng tự chịu trách nhiệm
                                </h2>
                                <p>Người dùng hoàn toàn tự chịu trách nhiệm cho mọi quyết định tài chính của mình ngoài đời thực.</p>
                                <p>Chúng tôi khuyến nghị:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Tham khảo chuyên gia tài chính độc lập</li>
                                    <li>Tuân thủ pháp luật hiện hành của quốc gia nơi bạn sinh sống</li>
                                    <li className="text-[#F6465D] font-bold">Luôn nhận thức rằng thị trường tiền số có rủi ro rất cao</li>
                                </ul>
                            </section>

                            <section className="space-y-4 pt-6 border-t border-[#2b3139]">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">5</span>
                                    Tuân thủ quy định pháp luật Việt Nam
                                </h2>
                                <p>Để tuân thủ Nghị quyết số <strong>05/2025/NQ-CP ngày 9/9/2025</strong> của Chính phủ về thí điểm thị trường tài sản mã hóa tại Việt Nam,</p>
                                <div className="bg-[#2b3139] p-6 rounded-xl border border-[#FCD535] text-center mt-4">
                                    <p className="text-[#eaecef] font-bold">
                                        Vipzone Pro Trade Demo chỉ hoạt động dưới dạng <span className="text-[#FCD535]">mô phỏng phục vụ nghiên cứu & đào tạo</span>, không cung cấp dịch vụ đầu tư hoặc giao dịch tài sản mã hóa thật dưới bất kỳ hình thức nào.
                                    </p>
                                </div>
                            </section>
                        </div>
                    </div>
                </PremiumCard>
            </div>
        </div>
    );
};

export default LegalDisclaimer;
