
import { User, Coin, Position, Post, SystemStats, Role, MarketType, TradeSide, SpotSide, BadgeType, Message, ReactionType, BlogPost } from '../types';

// Real-time Binance WebSocket URL
const BINANCE_WS_URL = 'wss://stream.binance.com:9443/stream?streams=';

class MockStore {
  private users: User[] = [];
  private positions: Position[] = [];
  private posts: Post[] = [];
  private messages: Message[] = [];
  private blogPosts: BlogPost[] = [];
  private currentUser: User | null = null;
  private marketData: Coin[] = [];
  private credentials: { [email: string]: string } = {}; // Store passwords separately

  public fearGreedIndex = { value: 72, status: 'Tham lam' }; 

  constructor() {
    this.loadFromStorage();
    
    // Initialize Admins
    this.initAdmins();

    if (this.marketData.length === 0) {
        this.initMockData();
    }

    if (this.blogPosts.length === 0) {
        this.initBlogPosts();
    }
    
    // Init WebSocket for Real-time Data
    this.initWebSocket();
  }

  private initAdmins() {
      const highBalance = 100000000; // 100,000,000 USD for Super Admins

      // 1. Super Admin 1: Nguyễn Chí Trọng Nghĩa
      const admin1Email = 'nguyenchitrongnghia@gmail.com';
      const admin1Pass = 'vipzone0989999884';
      
      let admin1 = this.users.find(u => u.email === admin1Email);
      if (!admin1) {
          admin1 = {
              id: 'superadmin_nghia',
              email: admin1Email,
              nickname: 'Nguyễn Chí Trọng Nghĩa',
              phoneNumber: '0989999884',
              role: 'superadmin',
              badges: ['Supper Pro', 'No1', 'Kim Cương'],
              balanceFunding: highBalance,
              balanceSpot: highBalance,
              balanceFutures: highBalance,
              subscriptionExpiry: Date.now() + 3650 * 24 * 60 * 60 * 1000, // 10 years
              isBanned: false,
              joinedAt: Date.now(),
              followers: [],
              following: [],
              friends: [],
              bio: 'VipZone System Creator & Administrator',
              avatar: 'https://cdn-icons-png.flaticon.com/512/9131/9131529.png'
          };
          this.users.push(admin1);
      } else {
          admin1.role = 'superadmin';
          admin1.balanceFunding = highBalance;
          admin1.balanceSpot = highBalance;
          admin1.balanceFutures = highBalance;
          if(!admin1.badges.includes('Supper Pro')) admin1.badges.push('Supper Pro');
      }
      this.credentials[admin1Email] = admin1Pass;

      // 2. Super Admin 2: Vô Vi Tử
      const admin2Email = 'nguyenchikhaicong@gmail.com';
      const admin2Pass = 'vipzone0989999884';

      let admin2 = this.users.find(u => u.email === admin2Email);
      if (!admin2) {
          admin2 = {
              id: 'superadmin_vovitu',
              email: admin2Email,
              nickname: 'Vô Vi Tử',
              phoneNumber: '0989999884',
              role: 'superadmin',
              badges: ['Supper Pro', 'VipPro', 'Kim Cương'],
              balanceFunding: highBalance,
              balanceSpot: highBalance,
              balanceFutures: highBalance,
              subscriptionExpiry: Date.now() + 3650 * 24 * 60 * 60 * 1000, // 10 years
              isBanned: false,
              joinedAt: Date.now(),
              followers: [],
              following: [],
              friends: [],
              bio: 'Quản trị viên cấp cao',
              avatar: 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png'
          };
          this.users.push(admin2);
      } else {
          admin2.nickname = 'Vô Vi Tử';
          admin2.role = 'superadmin';
          admin2.balanceFunding = highBalance;
          admin2.balanceSpot = highBalance;
          admin2.balanceFutures = highBalance;
          if(!admin2.badges.includes('Supper Pro')) admin2.badges.push('Supper Pro');
      }
      this.credentials[admin2Email] = admin2Pass;

      this.saveToStorage();
  }

  private initMockData() {
      // Default Coins list
      this.marketData = [
          { symbol: 'BTCUSDT', price: 97850.50, change24h: 1.85, high24h: 98000, low24h: 96000, volume: 1500000000, marketCap: 1900000000000 },
          { symbol: 'ETHUSDT', price: 3560.25, change24h: 3.2, high24h: 3600, low24h: 3400, volume: 800000000, marketCap: 400000000000 },
          { symbol: 'BNBUSDT', price: 660.50, change24h: 2.1, high24h: 665, low24h: 650, volume: 100000000, marketCap: 98000000000 },
          { symbol: 'SOLUSDT', price: 235.40, change24h: 5.1, high24h: 240, low24h: 220, volume: 200000000, marketCap: 90000000000 },
          { symbol: 'XRPUSDT', price: 1.48, change24h: 8.4, high24h: 1.50, low24h: 1.30, volume: 500000000, marketCap: 80000000000 },
          { symbol: 'DOGEUSDT', price: 0.4150, change24h: 4.5, high24h: 0.43, low24h: 0.39, volume: 300000000, marketCap: 60000000000 },
          { symbol: 'SHIBUSDT', price: 0.00002550, change24h: -1.2, high24h: 0.000026, low24h: 0.000024, volume: 100000000, marketCap: 15000000000 },
          { symbol: 'PEPEUSDT', price: 0.00002050, change24h: 6.8, high24h: 0.000021, low24h: 0.000019, volume: 80000000, marketCap: 8000000000 },
          { symbol: 'WLDUSDT', price: 3.10, change24h: 5.5, high24h: 3.20, low24h: 2.90, volume: 50000000, marketCap: 700000000 },
          { symbol: 'TRBUSDT', price: 78.50, change24h: -3.5, high24h: 82, low24h: 75, volume: 20000000, marketCap: 200000000 },
          { symbol: 'ADAUSDT', price: 1.02, change24h: 3.1, high24h: 1.05, low24h: 0.98, volume: 40000000, marketCap: 35000000000 },
          { symbol: 'LINKUSDT', price: 17.50, change24h: 4.8, high24h: 18, low24h: 16, volume: 60000000, marketCap: 10000000000 },
          { symbol: 'FLOKIUSDT', price: 0.0002600, change24h: 7.2, high24h: 0.00027, low24h: 0.00025, volume: 30000000, marketCap: 2500000000 },
          { symbol: 'LTCUSDT', price: 98.50, change24h: 1.5, high24h: 100, low24h: 95, volume: 40000000, marketCap: 70000000000 },
          { symbol: 'UNIUSDT', price: 12.80, change24h: 2.3, high24h: 13, low24h: 12, volume: 30000000, marketCap: 75000000000 },
          { symbol: 'NEARUSDT', price: 7.20, change24h: 3.9, high24h: 7.5, low24h: 6.8, volume: 40000000, marketCap: 7200000000 },
          { symbol: 'TRXUSDT', price: 0.2050, change24h: 1.1, high24h: 0.21, low24h: 0.20, volume: 50000000, marketCap: 18000000000 },
          { symbol: 'TONUSDT', price: 6.20, change24h: 2.8, high24h: 6.5, low24h: 6.0, volume: 60000000, marketCap: 15000000000 },
          { symbol: 'SUIUSDT', price: 3.65, change24h: 9.5, high24h: 3.8, low24h: 3.4, volume: 100000000, marketCap: 9000000000 },
          { symbol: 'WLFIUSDT', price: 0.0150, change24h: -5.2, high24h: 0.016, low24h: 0.014, volume: 10000000, marketCap: 500000000 },
      ];
      this.saveToStorage();
  }

  private initBlogPosts() {
      // Mock blog posts
      this.blogPosts = [];
      this.saveToStorage();
  }

  private initWebSocket() {
    const streams = this.marketData.map(c => `${c.symbol.toLowerCase()}@miniTicker`).join('/');
    try {
        const ws = new WebSocket(`${BINANCE_WS_URL}${streams}`);

        ws.onopen = () => console.log('Connected to Binance WS');
        ws.onmessage = (event) => {
            try {
                const message = JSON.parse(event.data);
                if (message.data) {
                    const t = message.data;
                    const symbol = t.s;
                    const close = parseFloat(t.c);
                    const open = parseFloat(t.o);
                    const high = parseFloat(t.h);
                    const low = parseFloat(t.l);
                    const vol = parseFloat(t.q); // Quote Volume (USDT)
                    
                    const changePercent = ((close - open) / open) * 100;

                    const coinIdx = this.marketData.findIndex(c => c.symbol === symbol);
                    if (coinIdx !== -1) {
                        this.marketData[coinIdx] = {
                            ...this.marketData[coinIdx],
                            price: close,
                            change24h: changePercent,
                            high24h: high,
                            low24h: low,
                            volume: vol,
                            marketCap: vol * 1000 
                        };
                    }
                    this.checkLiquidationsForSymbol(symbol, close);
                }
            } catch (e) { /* ignore */ }
        };
        ws.onclose = () => setTimeout(() => this.initWebSocket(), 5000);
    } catch(e) { console.error("WS Error", e); }
  }

  private checkLiquidationsForSymbol(symbol: string, currentPrice: number) {
      this.positions.forEach(pos => {
          if (pos.status !== 'OPEN' || pos.marketType === 'SPOT' || pos.symbol !== symbol) return;

          let liquidated = false;
          if (pos.side === 'LONG' && currentPrice <= pos.liquidationPrice) liquidated = true;
          if (pos.side === 'SHORT' && currentPrice >= pos.liquidationPrice) liquidated = true;

          if (liquidated) {
              pos.status = 'LIQUIDATED';
              pos.closePrice = currentPrice;
              pos.pnl = -pos.margin; // Lose entire margin
              
              // Important: We do not add balance back because PNL = -Margin. 
              // The user already paid the margin when opening.
              
              this.saveToStorage();
          }
      });
  }

  private loadFromStorage() {
      try {
          const u = localStorage.getItem('mock_users');
          const p = localStorage.getItem('mock_positions');
          const po = localStorage.getItem('mock_posts');
          const cu = localStorage.getItem('mock_current_user');
          const creds = localStorage.getItem('mock_credentials'); 
          const msgs = localStorage.getItem('mock_messages');
          const bp = localStorage.getItem('mock_blog_posts');
          
          if (u) {
              const loadedUsers = JSON.parse(u);
              this.users = loadedUsers.map((user: any) => ({
                  ...user,
                  balanceFunding: user.balanceFunding || 10000,
                  balanceSpot: user.balanceSpot || 0,
                  balanceFutures: user.balanceFutures || 0,
                  role: user.role || 'user',
                  badges: user.badges || ['Free'], // Ensure badges exist
                  phoneNumber: user.phoneNumber || '',
                  dailyPostCount: user.dailyPostCount || 0,
                  lastPostDate: user.lastPostDate || 0
              }));
          }
          if (p) this.positions = JSON.parse(p);
          if (po) this.posts = JSON.parse(po);
          if (cu) this.currentUser = JSON.parse(cu);
          if (creds) this.credentials = JSON.parse(creds);
          if (msgs) this.messages = JSON.parse(msgs);
          if (bp) this.blogPosts = JSON.parse(bp);
      } catch (e) {
          console.error("Load failed", e);
      }
  }

  private saveToStorage() {
      localStorage.setItem('mock_users', JSON.stringify(this.users));
      localStorage.setItem('mock_positions', JSON.stringify(this.positions));
      localStorage.setItem('mock_posts', JSON.stringify(this.posts));
      localStorage.setItem('mock_credentials', JSON.stringify(this.credentials)); 
      localStorage.setItem('mock_messages', JSON.stringify(this.messages));
      localStorage.setItem('mock_blog_posts', JSON.stringify(this.blogPosts));
      if (this.currentUser) {
          localStorage.setItem('mock_current_user', JSON.stringify(this.currentUser));
      } else {
          localStorage.removeItem('mock_current_user');
      }
  }

  // --- DATA BACKUP & RESTORE ---
  exportSystemData(): string {
      const data = {
          users: this.users,
          positions: this.positions,
          posts: this.posts,
          messages: this.messages,
          credentials: this.credentials,
          timestamp: Date.now()
      };
      return JSON.stringify(data, null, 2);
  }

  importSystemData(jsonString: string) {
      try {
          const data = JSON.parse(jsonString);
          if (data.users && data.positions) {
              this.users = data.users;
              this.positions = data.positions;
              this.posts = data.posts || [];
              this.messages = data.messages || [];
              this.credentials = data.credentials || {};
              this.saveToStorage();
              window.location.reload();
          } else {
              throw new Error("File dữ liệu không hợp lệ");
          }
      } catch (e: any) {
          throw new Error("Lỗi khi khôi phục dữ liệu: " + e.message);
      }
  }

  // --- GETTERS ---
  getCurrentUser() { return this.currentUser; }
  getMarketData() { return this.marketData; }
  getAllUsers() { return this.users; }
  getPosts() { return this.posts; }
  getBlogPosts() { return this.blogPosts; }
  getPostsByUser(userId: string) { return this.posts.filter(p => p.userId === userId).sort((a,b) => b.timestamp - a.timestamp); }
  getUserPositions(userId: string) { return this.positions.filter(p => p.userId === userId).sort((a,b) => b.timestamp - a.timestamp); }
  getAllPositions() { return this.positions; }
  
  getSystemStats(): SystemStats {
      // Calculate real stats
      let totalAssets = 0;
      this.users.forEach(u => {
          totalAssets += (u.balanceFunding + u.balanceSpot + u.balanceFutures);
      });

      const spotTrades = this.positions.filter(p => p.marketType === 'SPOT').length;
      const longTrades = this.positions.filter(p => p.marketType === 'FUTURES' && p.side === 'LONG').length;
      const shortTrades = this.positions.filter(p => p.marketType === 'FUTURES' && p.side === 'SHORT').length;
      
      let totalVolume = 0;
      this.marketData.forEach(c => {
          if(!isNaN(c.volume)) totalVolume += c.volume;
      });

      return {
          onlineUsers: Math.floor(Math.random() * 500) + 1200,
          totalUsers: this.users.length,
          totalAssets: totalAssets,
          totalSpotTrades: spotTrades,
          totalLongTrades: longTrades,
          totalShortTrades: shortTrades,
          totalVolume: totalVolume
      };
  }

  // --- AUTH ---
  login(email: string, pass: string): User {
      const user = this.users.find(u => u.email === email);
      if (!user) throw new Error("Email không tồn tại");
      if (this.credentials[email] !== pass) throw new Error("Mật khẩu không chính xác");
      if (user.isBanned) throw new Error("Tài khoản đã bị đình chỉ");
      
      this.currentUser = user;
      this.saveToStorage();
      return user;
  }

  register(email: string, pass: string, nickname: string, phoneNumber: string): User {
      if (this.users.find(u => u.email === email)) throw new Error("Email đã tồn tại");
      if (this.users.find(u => u.phoneNumber === phoneNumber)) throw new Error("Số điện thoại đã tồn tại trong hệ thống");
      if (!phoneNumber) throw new Error("Vui lòng nhập số điện thoại");

      const newUser: User = {
          id: Math.random().toString(36).substr(2,9),
          email,
          nickname,
          phoneNumber,
          role: 'user',
          badges: ['Free'],
          balanceFunding: 10000, 
          balanceSpot: 0,
          balanceFutures: 0,
          subscriptionExpiry: Date.now() + 15 * 24 * 60 * 60 * 1000,
          isBanned: false,
          joinedAt: Date.now(),
          followers: [],
          following: [],
          friends: [],
          bio: 'Thành viên mới',
          avatar: '',
          socialLinks: {},
          dailyPostCount: 0,
          lastPostDate: Date.now()
      };
      
      this.users.push(newUser);
      this.credentials[email] = pass; 
      this.currentUser = newUser;
      this.saveToStorage();
      return newUser;
  }

  logout() {
      this.currentUser = null;
      this.saveToStorage();
  }

  updateProfile(userId: string, data: Partial<User>) {
      const idx = this.users.findIndex(u => u.id === userId);
      if (idx === -1) return;
      
      this.users[idx] = { ...this.users[idx], ...data };
      if (this.currentUser && this.currentUser.id === userId) {
          this.currentUser = this.users[idx];
      }
      this.saveToStorage();
  }

  updateUserBadges(userId: string, badges: BadgeType[]) {
      const idx = this.users.findIndex(u => u.id === userId);
      if (idx === -1) throw new Error("User not found");
      this.users[idx].badges = badges;
      this.saveToStorage();
  }

  // --- TRADING & WALLET ---
  placeOrder(symbol: string, side: string, amountUSDT: number, leverage: number, marketType: 'SPOT' | 'FUTURES') {
      if (!this.currentUser) throw new Error("Chưa đăng nhập");
      
      const freshUser = this.users.find(u => u.id === this.currentUser!.id);
      if (freshUser) this.currentUser = freshUser;

      const coin = this.marketData.find(c => c.symbol === symbol);
      if (!coin) throw new Error("Coin không tồn tại");

      const cost = amountUSDT / leverage;
      
      if (this.currentUser.subscriptionExpiry < Date.now()) {
          throw new Error("Tài khoản hết hạn. Liên hệ: Nguyễn Chí Trọng Nghĩa (0989.999.884)");
      }
      if (this.currentUser.isBanned) {
          throw new Error("Tài khoản bị khóa. Liên hệ Admin.");
      }

      if (marketType === 'SPOT') {
          if (side === 'BUY') {
             if (this.currentUser.balanceSpot < amountUSDT) throw new Error("Số dư Spot không đủ");
             this.currentUser.balanceSpot -= amountUSDT;
          } 
      } else {
          if (this.currentUser.balanceFutures < cost) throw new Error("Số dư Futures không đủ ký quỹ");
          this.currentUser.balanceFutures -= cost;
      }

      const newPos: Position = {
          id: Math.random().toString(36).substr(2,9),
          userId: this.currentUser.id,
          symbol,
          marketType: marketType as MarketType,
          side: side as TradeSide | SpotSide,
          leverage,
          entryPrice: coin.price,
          amount: (amountUSDT / coin.price) * leverage, 
          margin: cost,
          liquidationPrice: side === 'LONG' || side === 'BUY' 
              ? coin.price * (1 - 1/leverage + 0.005) 
              : coin.price * (1 + 1/leverage - 0.005),
          timestamp: Date.now(),
          status: 'OPEN'
      };

      this.positions.unshift(newPos);
      this.updateUserInList();
      this.saveToStorage();
  }

  closePosition(id: string) {
      if (!this.currentUser) return;
      const pos = this.positions.find(p => p.id === id);
      if (!pos || pos.status !== 'OPEN') return;

      const coin = this.marketData.find(c => c.symbol === pos.symbol);
      const currentPrice = coin ? coin.price : pos.entryPrice;

      const direction = (pos.side === 'LONG' || pos.side === 'BUY') ? 1 : -1;
      const pnl = (currentPrice - pos.entryPrice) * pos.amount * direction;
      
      if (pos.marketType === 'FUTURES') {
          this.currentUser.balanceFutures += (pos.margin + pnl);
      } else {
          this.currentUser.balanceSpot += (pos.margin + pnl);
      }

      pos.status = 'CLOSED';
      pos.closePrice = currentPrice;
      pos.pnl = pnl;

      this.updateUserInList();
      this.saveToStorage();
  }

  // --- WALLET TRANSFERS ---
  transferFunds(type: string, amount: number) {
      if (!this.currentUser) {
           const cu = localStorage.getItem('mock_current_user');
           if (cu) this.currentUser = JSON.parse(cu);
           else throw new Error("Phiên đăng nhập hết hạn");
      }
      
      const userIndex = this.users.findIndex(u => u.id === this.currentUser!.id);
      if (userIndex === -1) throw new Error("Không tìm thấy user");
      
      const user = this.users[userIndex]; 

      if (amount <= 0 || isNaN(amount)) throw new Error("Số tiền không hợp lệ");

      const bFunding = user.balanceFunding || 0;
      const bSpot = user.balanceSpot || 0;
      const bFutures = user.balanceFutures || 0;

      switch(type) {
          case 'FUNDING_TO_SPOT':
              if (bFunding < amount) throw new Error(`Số dư Funding không đủ (${bFunding})`);
              user.balanceFunding = bFunding - amount;
              user.balanceSpot = bSpot + amount;
              break;
          case 'SPOT_TO_FUNDING':
              if (bSpot < amount) throw new Error(`Số dư Spot không đủ (${bSpot})`);
              user.balanceSpot = bSpot - amount;
              user.balanceFunding = bFunding + amount;
              break;
          case 'FUNDING_TO_FUTURES':
              if (bFunding < amount) throw new Error(`Số dư Funding không đủ (${bFunding})`);
              user.balanceFunding = bFunding - amount;
              user.balanceFutures = bFutures + amount;
              break;
          case 'FUTURES_TO_FUNDING':
              if (bFutures < amount) throw new Error(`Số dư Futures không đủ (${bFutures})`);
              user.balanceFutures = bFutures - amount;
              user.balanceFunding = bFunding + amount;
              break;
          default:
              throw new Error("Loại chuyển đổi không hợp lệ");
      }
      
      this.users[userIndex] = user;
      this.currentUser = user; 
      this.saveToStorage();
  }

  transferToUser(receiverEmail: string, amount: number) {
      if (!this.currentUser) throw new Error("Cần đăng nhập");
      if (amount <= 0) throw new Error("Số tiền không hợp lệ");
      if (this.currentUser.balanceFunding < amount) throw new Error("Số dư Ví Funding không đủ");
      if (this.currentUser.email === receiverEmail) throw new Error("Không thể tự chuyển tiền");

      const receiverIdx = this.users.findIndex(u => u.email === receiverEmail);
      if (receiverIdx === -1) throw new Error("Không tìm thấy người nhận (Email sai)");

      // Deduct Sender
      this.currentUser.balanceFunding -= amount;
      this.updateUserInList();

      // Add to Receiver
      const receiver = this.users[receiverIdx];
      receiver.balanceFunding += amount;
      this.users[receiverIdx] = receiver;

      this.saveToStorage();
  }

  adminDeposit(targetUserId: string, amount: number) {
      if (!this.currentUser || (this.currentUser.role !== 'admin' && this.currentUser.role !== 'superadmin')) {
          throw new Error("Không có quyền Admin");
      }
      
      const idx = this.users.findIndex(u => u.id === targetUserId);
      if (idx === -1) throw new Error("User not found");
      
      this.users[idx].balanceFunding += amount;
      this.saveToStorage();
  }

  // --- SOCIAL ---
  addPost(content: string, image?: string, prediction?: 'BULLISH' | 'BEARISH', predictionSymbol?: string) {
      if (!this.currentUser) throw new Error("Chưa đăng nhập");
      
      const today = new Date().setHours(0,0,0,0);
      const lastPostDate = new Date(this.currentUser.lastPostDate || 0).setHours(0,0,0,0);
      let currentCount = this.currentUser.dailyPostCount || 0;

      if (today > lastPostDate) {
          currentCount = 0; // Reset for new day
      }

      const isFree = this.currentUser.badges.includes('Free') && this.currentUser.role === 'user';
      if (isFree && currentCount >= 2) {
          throw new Error("Tài khoản của bạn chỉ có thể đăng tối đa hai bài 1 ngày hãy liên hệ với Admin để lên VIP với mở khóa nhiều tính năng chuyên nghiệp.");
      }

      let entryPrice = 0;
      if (prediction && predictionSymbol) {
          const c = this.marketData.find(co => co.symbol === predictionSymbol);
          if(c) entryPrice = c.price;
      }

      const newPost: Post = {
          id: Math.random().toString(36).substr(2,9),
          userId: this.currentUser.id,
          nickname: this.currentUser.nickname,
          avatar: this.currentUser.avatar,
          badges: this.currentUser.badges, 
          content,
          image,
          timestamp: Date.now(),
          likes: [],
          reactionsList: [],
          comments: [],
          views: 0,
          prediction,
          predictionSymbol,
          predictionEntryPrice: entryPrice
      };

      this.posts.unshift(newPost);
      
      this.currentUser.dailyPostCount = currentCount + 1;
      this.currentUser.lastPostDate = Date.now();
      this.updateUserInList();

      this.saveToStorage();
  }

  addComment(postId: string, content: string) {
      if (!this.currentUser) throw new Error("Bạn cần đăng nhập");
      const post = this.posts.find(p => p.id === postId);
      if (!post) return;
      
      if (!post.comments) post.comments = [];
      post.comments.push({
          id: Math.random().toString(36).substr(2,9),
          userId: this.currentUser.id,
          nickname: this.currentUser.nickname,
          content,
          timestamp: Date.now(),
          badges: this.currentUser.badges,
          likes: [],
          reactionsList: []
      });
      this.saveToStorage();
  }

  togglePostReaction(postId: string, type: ReactionType) {
      if (!this.currentUser) return;
      const post = this.posts.find(p => p.id === postId);
      if (!post) return;

      if (!post.reactionsList) post.reactionsList = [];
      
      const idx = post.reactionsList.findIndex(r => r.userId === this.currentUser!.id);
      if (idx !== -1) {
          if (post.reactionsList[idx].type === type) {
              post.reactionsList.splice(idx, 1);
          } else {
              post.reactionsList[idx].type = type;
          }
      } else {
          post.reactionsList.push({ userId: this.currentUser.id, type });
      }
      this.saveToStorage();
  }

  toggleLike(postId: string) { this.togglePostReaction(postId, 'LIKE'); }

  toggleCommentReaction(postId: string, commentId: string, type: ReactionType) {
      if (!this.currentUser) return;
      const post = this.posts.find(p => p.id === postId);
      if (!post) return;
      const comment = post.comments.find(c => c.id === commentId);
      if (!comment) return;

      if (!comment.reactionsList) comment.reactionsList = [];
      
      const idx = comment.reactionsList.findIndex(r => r.userId === this.currentUser!.id);
      if (idx !== -1) {
           if (comment.reactionsList[idx].type === type) {
               comment.reactionsList.splice(idx, 1);
           } else {
               comment.reactionsList[idx].type = type;
           }
      } else {
          comment.reactionsList.push({ userId: this.currentUser.id, type });
      }
      this.saveToStorage();
  }

  toggleCommentLike(postId: string, commentId: string) { this.toggleCommentReaction(postId, commentId, 'LIKE'); }

  toggleFollow(targetId: string) {
      if (!this.currentUser) return;
      if (this.currentUser.id === targetId) return;

      const targetUser = this.users.find(u => u.id === targetId);
      if (!targetUser) return;

      if (this.currentUser.following.includes(targetId)) {
          this.currentUser.following = this.currentUser.following.filter(id => id !== targetId);
          targetUser.followers = targetUser.followers.filter(id => id !== this.currentUser!.id);
      } else {
          this.currentUser.following.push(targetId);
          targetUser.followers.push(this.currentUser.id);
      }
      this.updateUserInList(); 
      this.saveToStorage();
  }

  sendMessage(receiverId: string, content: string) {
      if (!this.currentUser) throw new Error("Chưa đăng nhập");
      if (!content.trim()) return;

      const msg: Message = {
          id: Math.random().toString(36).substr(2,9),
          senderId: this.currentUser.id,
          receiverId,
          content,
          timestamp: Date.now(),
          read: false,
          reactions: []
      };
      
      this.messages.push(msg);
      this.saveToStorage();
      return msg;
  }
  
  toggleMessageReaction(msgId: string) {
      if (!this.currentUser) return;
      const msg = this.messages.find(m => m.id === msgId);
      if(!msg) return;
      if(!msg.reactions) msg.reactions = [];
      
      if(msg.reactions.includes(this.currentUser.id)) {
          msg.reactions = msg.reactions.filter(id => id !== this.currentUser!.id);
      } else {
          msg.reactions.push(this.currentUser.id);
      }
      this.saveToStorage();
  }

  getMessages(otherUserId: string) {
      if (!this.currentUser) return [];
      const myId = this.currentUser.id;
      return this.messages
          .filter(m => (m.senderId === myId && m.receiverId === otherUserId) || (m.senderId === otherUserId && m.receiverId === myId))
          .sort((a,b) => a.timestamp - b.timestamp);
  }

  getConversations() {
      if (!this.currentUser) return [];
      const myId = this.currentUser.id;
      const contactIds = new Set<string>();
      
      this.messages.forEach(m => {
          if (m.senderId === myId) contactIds.add(m.receiverId);
          if (m.receiverId === myId) contactIds.add(m.senderId);
      });

      return Array.from(contactIds).map(id => {
          const u = this.users.find(u => u.id === id);
          if (!u) return null;
          const msgs = this.getMessages(id);
          const lastMsg = msgs[msgs.length - 1];
          return { user: u, lastMessage: lastMsg };
      }).filter(c => c !== null);
  }

  updateSubscription(userId: string, months: number) {
      const idx = this.users.findIndex(user => user.id === userId);
      if (idx === -1) throw new Error("User not found");
      const u = this.users[idx];
      const currentExp = u.subscriptionExpiry > Date.now() ? u.subscriptionExpiry : Date.now();
      u.subscriptionExpiry = currentExp + (months * 30 * 24 * 60 * 60 * 1000);
      this.users[idx] = u;
      this.saveToStorage();
  }

  toggleBan(userId: string) {
      const idx = this.users.findIndex(user => user.id === userId);
      if (idx === -1) return;
      if (this.users[idx].role === 'superadmin') throw new Error("Không thể khóa Super Admin");
      this.users[idx].isBanned = !this.users[idx].isBanned;
      this.saveToStorage();
  }

  resetPassword(userId: string) {
      const u = this.users.find(user => user.id === userId);
      if (!u) throw new Error("User not found");
      this.credentials[u.email] = '0989999884';
      localStorage.setItem('mock_credentials', JSON.stringify(this.credentials));
  }

  changePassword(userId: string, oldPass: string, newPass: string) {
      const u = this.users.find(user => user.id === userId);
      if (!u) throw new Error("User not found");
      if (this.credentials[u.email] !== oldPass) throw new Error("Mật khẩu cũ không đúng");
      this.credentials[u.email] = newPass;
      localStorage.setItem('mock_credentials', JSON.stringify(this.credentials));
  }

  changeUserRole(userId: string, newRole: Role) {
      const idx = this.users.findIndex(user => user.id === userId);
      if (idx === -1) return;
      this.users[idx].role = newRole;
      this.saveToStorage();
  }

  private updateUserInList() {
      if (this.currentUser) {
          const idx = this.users.findIndex(u => u.id === this.currentUser!.id);
          if (idx !== -1) {
              this.users[idx] = { ...this.currentUser };
          }
      }
  }
}

export const store = new MockStore();
