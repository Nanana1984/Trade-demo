
import React, { useEffect, useRef } from 'react';
import PremiumCard from './PremiumCard';

const PrivacyPolicy: React.FC = () => {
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
                                Chính Sách Bảo Mật Thông Tin <br/> <span className="text-[#0ECB81] text-2xl">Vipzone Pro Trade Demo</span>
                            </h1>

                            <p className="text-lg leading-relaxed">
                                <strong>Vipzone Pro Trade Demo</strong> luôn coi trọng quyền riêng tư và sự an toàn dữ liệu của người dùng. Chúng tôi hiểu rằng thông tin cá nhân mà bạn tin tưởng cung cấp là tài sản quan trọng, và vì vậy Vipzone Pro Trade Demo cam kết nỗ lực tối đa để bảo mật và sử dụng dữ liệu một cách minh bạch, hợp lý và đúng mục đích.
                            </p>
                            <p className="italic text-[#848e9c]">Chính sách này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin của người dùng trong quá trình trải nghiệm nền tảng mô phỏng giao dịch.</p>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
                                    Thu thập thông tin người dùng
                                </h2>
                                <p>Để sử dụng một số tính năng của Vipzone Pro Trade Demo, bạn có thể cần đăng ký tài khoản và cung cấp một số thông tin như:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Email</li>
                                    <li>Họ và tên</li>
                                    <li>Số điện thoại</li>
                                    <li>ID tài khoản hoặc thông tin kỹ thuật phục vụ mô phỏng</li>
                                    <li>Các thông tin tự nguyện khác nhằm tối ưu trải nghiệm</li>
                                </ul>
                                <p>Việc thu thập dữ liệu nhằm giúp chúng tôi:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Quản lý tài khoản mô phỏng</li>
                                    <li>Hỗ trợ người dùng khi cần</li>
                                    <li>Cải thiện hiệu quả hệ thống mô phỏng giao dịch</li>
                                </ul>
                                <p className="text-sm text-[#848e9c]">Bạn hoàn toàn có quyền lựa chọn không cung cấp một số thông tin. Tuy nhiên, điều này có thể khiến bạn không sử dụng được một số tính năng nâng cao của nền tảng.</p>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
                                    Mục đích sử dụng thông tin
                                </h2>
                                <p>Thông tin bạn cung cấp được sử dụng với mục tiêu duy nhất là cải thiện trải nghiệm mô phỏng và chất lượng dịch vụ hỗ trợ cộng đồng, bao gồm:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Gửi thông báo về tính năng mới hoặc cập nhật hệ thống</li>
                                    <li>Cung cấp các công cụ hỗ trợ người dùng trong quá trình mô phỏng giao dịch</li>
                                    <li>Nâng cao chất lượng nền tảng và kỹ năng hỗ trợ</li>
                                    <li>Giải quyết sự cố kỹ thuật, khiếu nại hoặc tranh chấp</li>
                                    <li>Ngăn ngừa các hành vi gian lận, lạm dụng hệ thống hoặc vi phạm pháp luật</li>
                                </ul>
                                <div className="bg-[#2b3139] p-4 rounded border-l-4 border-[#0ECB81]">
                                    <p className="font-bold text-[#0ECB81]">Vipzone Pro Trade Demo không sử dụng thông tin của bạn cho mục đích kinh doanh, môi giới đầu tư hay các hoạt động tài chính thật.</p>
                                </div>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
                                    Chia sẻ thông tin
                                </h2>
                                <p>Vipzone Pro Trade Demo <strong>không bán, không trao đổi, không chia sẻ</strong> thông tin cá nhân cho bất kỳ bên thứ ba nào vì mục đích thương mại.</p>
                                <p>Chúng tôi chỉ chia sẻ thông tin trong các trường hợp đặc biệt sau:</p>
                                <ul className="list-disc pl-6 space-y-2 text-gray-300">
                                    <li>
                                        <strong className="text-[#eaecef]">Tuân thủ yêu cầu của pháp luật:</strong> Chúng tôi sẽ chia sẻ thông tin khi có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm quyền hoặc khi cần thiết để tuân theo pháp luật hiện hành.
                                    </li>
                                    <li>
                                        <strong className="text-[#eaecef]">Bảo vệ quyền lợi của người dùng và hệ thống:</strong> Thông tin có thể được cung cấp nếu chúng tôi tin rằng điều đó giúp bảo vệ quyền, tài sản, sự an toàn của người dùng; Ngăn chặn hành vi gian lận, tấn công, phá hoại hệ thống.
                                    </li>
                                    <li>
                                        <strong className="text-[#eaecef]">Các trường hợp có sự đồng ý rõ ràng:</strong> Trong những trường hợp đặc biệt (ví dụ: hợp tác nghiên cứu công nghệ), chúng tôi sẽ chỉ chia sẻ dữ liệu khi có sự đồng ý trực tiếp từ người dùng.
                                    </li>
                                </ul>
                            </section>

                            <section className="space-y-4">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">4</span>
                                    Bảo mật thông tin người dùng
                                </h2>
                                <p>Để bảo vệ thông tin cá nhân, Vipzone Pro Trade Demo áp dụng nhiều biện pháp bảo mật:</p>
                                <ul className="list-disc pl-6 space-y-1 text-gray-300">
                                    <li>Sử dụng công nghệ mã hóa và tiêu chuẩn bảo mật cao</li>
                                    <li>Bảo vệ dữ liệu trong quá trình truyền tải</li>
                                    <li>Kiểm soát truy cập nội bộ nghiêm ngặt</li>
                                    <li>Không lưu trữ thông tin thanh toán vì hệ thống hoàn toàn không giao dịch tài chính thật</li>
                                </ul>
                                <p className="mt-2 font-bold text-[#F6465D]">Người dùng cũng có trách nhiệm tự bảo vệ tài khoản của mình:</p>
                                <ul className="list-disc pl-6 space-y-1 text-[#F6465D]">
                                    <li>Không chia sẻ mật khẩu</li>
                                    <li>Thoát khỏi hệ thống khi sử dụng trên thiết bị công cộng</li>
                                    <li>Không cung cấp mã OTP hoặc thông tin đăng nhập cho bất kỳ ai</li>
                                </ul>
                            </section>

                            <section className="space-y-4 pt-6 border-t border-[#2b3139]">
                                <h2 className="text-xl font-bold text-[#FCD535] flex items-center gap-2">
                                    <span className="bg-[#FCD535] text-black w-6 h-6 rounded-full flex items-center justify-center text-sm">5</span>
                                    Liên hệ
                                </h2>
                                <p>Chúng tôi luôn tôn trọng ý kiến và quyền lợi của người dùng. Nếu bạn có thắc mắc hoặc góp ý liên quan đến Chính sách Bảo mật, vui lòng liên hệ:</p>
                                
                                <div className="bg-[#2b3139] p-6 rounded-xl border border-[#474d57] text-center">
                                    <p className="font-bold text-lg text-[#FCD535]">Admin: Nguyễn Chí Trọng Nghĩa</p>
                                    <a href="https://zalo.me/0989999884" target="_blank" rel="noreferrer" className="inline-block mt-2 font-bold text-white hover:text-[#0ECB81] transition">
                                        📞 Điện thoại/Zalo: 0989 999 884
                                    </a>
                                    <p className="mt-4 text-sm text-[#848e9c]">Chúng tôi trân trọng mọi phản hồi để hoàn thiện hệ thống phục vụ cộng đồng tốt hơn.</p>
                                </div>
                            </section>
                        </div>
                    </div>
                </PremiumCard>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
