
import React, { useState } from 'react';
import { store } from '../services/mockStore';
import { User } from '../types';

interface Props {
    onClose: () => void;
    onSuccess: (user: User) => void;
    initialRegister?: boolean;
}

const AuthModal: React.FC<Props> = ({ onClose, onSuccess, initialRegister = false }) => {
    const [isRegister, setIsRegister] = useState(initialRegister);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nickname, setNickname] = useState('');
    const [phone, setPhone] = useState('');
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            let user;
            if (isRegister) {
                if (!phone.trim()) throw new Error("Vui lòng nhập số điện thoại");
                user = store.register(email, password, nickname || email.split('@')[0], phone);
            } else {
                user = store.login(email, password);
            }
            onSuccess(user);
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-[#1e2329] p-8 rounded-xl w-full max-w-md border border-[#2b3139] shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-[#848e9c] hover:text-white text-2xl">&times;</button>
                
                <h2 className="text-2xl font-bold text-[#FCD535] mb-6 text-center">
                    VipZone Pro Trade Demo
                </h2>
                
                <h3 className="text-xl font-bold text-[#eaecef] mb-6 text-center">
                    {isRegister ? 'Tạo Tài Khoản Mới' : 'Đăng Nhập'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {isRegister && (
                        <>
                            <div>
                                <label className="block text-sm text-[#848e9c] mb-1">Tên hiển thị / Biệt danh</label>
                                <input 
                                    className="w-full bg-[#2b3139] border border-[#474d57] rounded p-3 text-white focus:border-[#FCD535] outline-none transition"
                                    value={nickname} onChange={e => setNickname(e.target.value)}
                                    placeholder="Nhập tên hiển thị"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-[#848e9c] mb-1">Số điện thoại (*)</label>
                                <input 
                                    className="w-full bg-[#2b3139] border border-[#474d57] rounded p-3 text-white focus:border-[#FCD535] outline-none transition"
                                    value={phone} onChange={e => setPhone(e.target.value)}
                                    placeholder="098xxxxxxx"
                                />
                            </div>
                         </>
                    )}
                    <div>
                        <label className="block text-sm text-[#848e9c] mb-1">Email</label>
                        <input 
                            type="email" required
                            className="w-full bg-[#2b3139] border border-[#474d57] rounded p-3 text-white focus:border-[#FCD535] outline-none transition"
                            value={email} onChange={e => setEmail(e.target.value)}
                            placeholder="vidu@gmail.com"
                        />
                    </div>
                    <div className="relative">
                        <label className="block text-sm text-[#848e9c] mb-1">Mật khẩu</label>
                        <input 
                            type={showPassword ? "text" : "password"} required
                            className="w-full bg-[#2b3139] border border-[#474d57] rounded p-3 text-white focus:border-[#FCD535] outline-none transition pr-10"
                            value={password} onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                        <button 
                            type="button"
                            className="absolute right-3 top-9 text-[#848e9c] hover:text-[#eaecef]"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                </svg>
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {error && <div className="text-[#F6465D] text-sm text-center bg-[#F6465D]/10 p-2 rounded">{error}</div>}

                    <button className="w-full bg-[#FCD535] text-black font-bold py-3.5 rounded-lg hover:bg-[#e0bc2e] transition shadow-lg">
                        {isRegister ? 'Đăng Ký Ngay' : 'Đăng Nhập'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-[#848e9c]">
                    {isRegister ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
                    <button 
                        onClick={() => setIsRegister(!isRegister)}
                        className="text-[#FCD535] ml-1 hover:underline font-bold"
                    >
                        {isRegister ? 'Đăng nhập' : 'Đăng ký ngay'}
                    </button>
                </div>

                <div className="mt-8 pt-4 border-t border-[#2b3139] text-center">
                    <a href="https://zalo.me/0989999884" target="_blank" rel="noopener noreferrer" className="text-[#FCD535] hover:text-[#e0bc2e] font-bold text-sm">
                        Liên Hệ Admin: 0989999884
                    </a>
                </div>
            </div>
        </div>
    );
};

export default AuthModal;
