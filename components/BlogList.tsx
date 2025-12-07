
import React, { useState, useEffect } from 'react';
import { store } from '../services/mockStore';
import { BlogPost } from '../types';

const BlogList: React.FC = () => {
    const [posts, setPosts] = useState<BlogPost[]>([]);

    useEffect(() => {
        setPosts(store.getBlogPosts());
        // Simulating auto-update logic could go here
    }, []);

    return (
        <div className="flex-1 bg-[#161a1e] p-6 overflow-y-auto">
            <h1 className="text-3xl font-bold text-[#FCD535] mb-8">Tin Tức Crypto Toàn Cầu</h1>
            <div className="max-w-4xl mx-auto space-y-6">
                {posts.map(post => (
                    <div key={post.id} className="bg-[#1e2329] border border-[#2b3139] rounded-xl overflow-hidden hover:border-[#FCD535] transition group cursor-pointer">
                        <div className="flex flex-col md:flex-row">
                            <div className="md:w-64 h-48 md:h-auto relative overflow-hidden">
                                <img src={post.imageUrl} alt={post.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                            </div>
                            <div className="p-6 flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-[#FCD535] text-xs font-bold bg-[#FCD535]/10 px-2 py-1 rounded">{post.source}</span>
                                        <span className="text-[#848e9c] text-xs">{new Date(post.timestamp).toLocaleString()}</span>
                                    </div>
                                    <h2 className="text-xl font-bold text-[#eaecef] mb-3 group-hover:text-[#FCD535] transition">{post.title}</h2>
                                    <p className="text-[#848e9c] text-sm line-clamp-2">{post.summary}</p>
                                </div>
                                <div className="mt-4 flex items-center justify-between border-t border-[#2b3139] pt-4">
                                     <span className="text-[#eaecef] text-sm font-bold">Đọc ngay &rarr;</span>
                                     <span className="text-[#848e9c] text-xs">👁️ {post.views.toLocaleString()} lượt xem</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BlogList;
