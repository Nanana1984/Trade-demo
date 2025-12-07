
import React, { useEffect, useRef } from 'react';

interface Props {
    className?: string;
    opacity?: number;
}

const MatrixBackground: React.FC<Props> = ({ className = "absolute inset-0 z-0", opacity = 0.15 }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
        let height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
        
        const fontSize = 14;
        const columns = Math.floor(width / fontSize);
        const drops: number[] = [];

        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100;
        }

        const chars = "VIPZONE010101BTCETHCRYPTO$#@%";

        const draw = () => {
            ctx.fillStyle = `rgba(22, 26, 30, 0.1)`; 
            ctx.fillRect(0, 0, width, height);

            ctx.font = `${fontSize}px monospace`;

            for (let i = 0; i < drops.length; i++) {
                const text = chars[Math.floor(Math.random() * chars.length)];
                
                // Randomly color matrix characters: Yellow and Green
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
            if (canvas.parentElement) {
                width = canvas.width = canvas.parentElement.clientWidth;
                height = canvas.height = canvas.parentElement.clientHeight;
            }
        };

        window.addEventListener('resize', handleResize);

        return () => {
            clearInterval(interval);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    return <canvas ref={canvasRef} className={`${className} pointer-events-none`} style={{ opacity }} />;
};

export default MatrixBackground;
