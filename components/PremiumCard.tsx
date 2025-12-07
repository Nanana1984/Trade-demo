
import React from 'react';

interface Props {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

const PremiumCard: React.FC<Props> = ({ children, className = "", onClick }) => {
    return (
        <div onClick={onClick} className={`relative group ${className}`}>
            {/* Gradient Glow Effect */}
            <div className="absolute -inset-[1px] bg-gradient-to-r from-[#FCD535] to-[#0ECB81] rounded-xl blur opacity-20 group-hover:opacity-60 transition duration-500 pointer-events-none"></div>
            
            {/* Main Container with Yellow Border */}
            <div className="relative min-h-full bg-[#1e2329] border border-[#FCD535] rounded-xl shadow-2xl overflow-hidden z-10">
                {children}
            </div>
        </div>
    );
};

export default PremiumCard;
