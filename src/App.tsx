import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Search as SearchIcon, 
  MessageSquare, 
  User as UserIcon, 
  PlusCircle, 
  ChevronRight, 
  MapPin, 
  Clock, 
  Send,
  Loader2,
  Tractor,
  LayoutDashboard,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Machine, RentalRequest, User as UserType } from './types';
import { LocalDb } from './store/localDb';
import { PriceCalculator } from './utils/priceCalculator';
import { geminiService } from './services/geminiService';

// --- UTILS ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- COMPONENTS ---

const BottomNav = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'search', icon: SearchIcon, label: 'Search' },
    { id: 'chat', icon: MessageSquare, label: 'AI Chat' },
    { id: 'profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <div className="bottom-nav">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex flex-col items-center gap-1 transition-colors",
            activeTab === tab.id ? "text-agri-green" : "text-gray-400"
          )}
        >
          <tab.icon size={20} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
          <span className="text-[10px] font-medium">{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

const Header = ({ title, showBack, onBack }: { title: string, showBack?: boolean, onBack?: () => void }) => (
  <div className="sticky top-0 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center gap-4 z-40 border-b border-gray-50">
    {showBack && (
      <button onClick={onBack} className="p-1 hover:bg-gray-100 rounded-lg">
        <ChevronRight className="rotate-180" size={24} />
      </button>
    )}
    <h1 className="text-xl font-bold text-gray-800">{title}</h1>
  </div>
);

// --- SCREENS ---

const DashboardScreen = ({ onNavigate }: { onNavigate: (route: string, params?: any) => void }) => {
  const machines = LocalDb.getMachines();
  const requests = LocalDb.getRequests();

  return (
    <div className="flex-1 overflow-y-auto pb-24">
      <div className="px-6 py-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-gray-500 text-sm">Namaskara!</p>
            <h2 className="text-2xl font-bold">Farmer Dashboard</h2>
          </div>
          <div className="w-10 h-10 bg-agri-green/10 rounded-full flex items-center justify-center">
            <Tractor className="text-agri-green" size={20} />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-agri-green p-4 rounded-2xl text-white">
            <LayoutDashboard size={20} className="mb-2 opacity-80" />
            <p className="text-3xl font-bold">{machines.length}</p>
            <p className="text-xs opacity-80">Total Machines</p>
          </div>
          <div className="bg-orange-500 p-4 rounded-2xl text-white">
            <Clock size={20} className="mb-2 opacity-80" />
            <p className="text-3xl font-bold">{requests.filter(r => r.status === 'Pending').length}</p>
            <p className="text-xs opacity-80">Active Requests</p>
          </div>
        </div>

        {/* Quick Actions */}
        <section className="mb-8">
          <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            <button 
              onClick={() => onNavigate('add')}
              className="flex-shrink-0 w-32 h-32 bg-white border border-gray-100 rounded-2xl flex flex-col items-center justify-center gap-2 shadow-sm"
            >
              <PlusCircle className="text-agri-green" size={28} />
              <span className="text-sm font-medium">Add Machine</span>
            </button>
            <button className="flex-shrink-0 w-32 h-32 bg-white border border-gray-100 rounded-2xl flex flex-col items-center justify-center gap-2 shadow-sm">
              <AlertCircle className="text-blue-500" size={28} />
              <span className="text-sm font-medium">Help center</span>
            </button>
          </div>
        </section>

        {/* Featured */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold">Nearby Machinery</h3>
            <button onClick={() => onNavigate('search')} className="text-agri-green text-sm font-medium">View All</button>
          </div>
          <div className="space-y-4">
            {machines.slice(0, 3).map(m => (
              <div 
                key={m.id} 
                onClick={() => onNavigate('details', m)}
                className="card p-4 flex gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center">
                  <Tractor className="text-agri-green" size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-800">{m.name}</h4>
                  <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
                    <MapPin size={12} />
                    {m.location}
                  </div>
                  <div className="mt-2 flex justify-between items-center">
                    <div className="flex gap-2">
                       <span className="text-agri-green font-bold">₹{m.pricePerHour}/hr</span>
                       {PriceCalculator.getPriceInsight(m.pricePerHour, 600) === 'Low' && (
                         <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 rounded flex items-center font-bold">BEST PRICE</span>
                       )}
                    </div>
                    <div className="bg-agri-green/10 text-agri-green text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      {m.condition}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const SearchScreen = ({ onNavigate }: { onNavigate: (route: string, params?: any) => void }) => {
  const [query, setQuery] = useState('');
  const allMachines = LocalDb.getMachines();
  const filtered = allMachines.filter(m => m.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Search Equipment" />
      <div className="px-6 py-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="What are you looking for?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-gray-100 border-none rounded-xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-agri-green transition-all"
          />
        </div>
        <div className="flex gap-2 mt-4 overflow-x-auto pb-1 no-scrollbar">
          {['Tractor', 'Harvester', 'Tiller', 'Drill'].map(type => (
            <button key={type} className="px-4 py-1.5 bg-gray-100 rounded-full text-xs font-medium text-gray-600 whitespace-nowrap">
              {type}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 pb-24">
        {filtered.map(m => (
          <div key={m.id} onClick={() => onNavigate('details', m)} className="card p-4 flex gap-4">
             <div className="w-16 h-16 bg-gray-50 rounded-xl flex items-center justify-center">
                <Tractor className="text-agri-green" size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-800">{m.name}</h4>
                <p className="text-xs text-gray-500 mb-1">{m.type}</p>
                <div className="flex justify-between items-center">
                  <span className="text-agri-green font-bold">₹{m.pricePerHour}/hr</span>
                  <button className="bg-agri-green text-white text-[10px] px-3 py-1 rounded-lg font-bold">BOOK</button>
                </div>
              </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <SearchIcon size={48} className="mx-auto mb-4 opacity-20" />
            <p>No machines found matching your search</p>
          </div>
        )}
      </div>
    </div>
  );
};

const MachineDetailsScreen = ({ machine, onBack, onBook }: { machine: Machine, onBack: () => void, onBook: () => void }) => {
  const [hours, setHours] = useState(5);
  const total = PriceCalculator.calculateTotalPrice(machine.pricePerHour, hours);

  return (
    <div className="flex-1 flex flex-col bg-white">
      <Header title="Details" showBack onBack={onBack} />
      <div className="flex-1 overflow-y-auto pb-32">
        <div className="h-64 bg-gray-100 flex items-center justify-center relative">
          <Tractor size={120} className="text-agri-green/20" />
          <div className="absolute bottom-4 right-6 bg-white/90 backdrop-blur px-3 py-1 rounded-full shadow-sm text-xs font-bold text-agri-green">
            AVAILABLE
          </div>
        </div>
        <div className="px-6 py-6">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-2xl font-bold">{machine.name}</h2>
            <div className="text-right">
              <p className="text-2xl font-bold text-agri-green">₹{machine.pricePerHour}</p>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest">per hour</p>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-6 leading-relaxed">{machine.description}</p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Owner</p>
              <p className="font-bold text-sm">{machine.ownerName}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-2xl">
              <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Condition</p>
              <p className="font-bold text-sm">{machine.condition}</p>
            </div>
          </div>

          <div className="bg-agri-green/5 p-6 rounded-3xl border border-agri-green/10">
            <h3 className="font-bold mb-4">Calculate Rental</h3>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-500">Rental Duration</span>
              <span className="font-bold">{hours} Hours</span>
            </div>
            <input
              type="range"
              min="1"
              max="48"
              value={hours}
              onChange={(e) => setHours(parseInt(e.target.value))}
              className="w-full accent-agri-green h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mb-6"
            />
            <div className="flex justify-between items-center pt-4 border-t border-agri-green/20">
              <span className="font-bold">Total Price</span>
              <span className="text-2xl font-bold text-agri-green">₹{total}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-6 bg-white border-t border-gray-100 z-50">
        <button 
          onClick={onBook}
          className="w-full bg-agri-green text-white py-4 rounded-2xl font-bold shadow-lg shadow-agri-green/20"
        >
          SEND RENTAL REQUEST
        </button>
      </div>
    </div>
  );
};

const AddMachineScreen = ({ onBack, onSuccess }: { onBack: () => void, onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'Tractor',
    price: '',
    location: '',
    condition: 'Excellent',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    LocalDb.addMachine({
      id: Date.now().toString(),
      name: formData.name,
      type: formData.type,
      pricePerHour: parseFloat(formData.price),
      location: formData.location,
      condition: formData.condition,
      description: formData.description,
      ownerName: 'You',
      availability: true
    });
    onSuccess();
  };

  return (
    <div className="flex-1 flex flex-col bg-white">
      <Header title="List Machinery" showBack onBack={onBack} />
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 pb-24 space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Machine Name</label>
          <input
            required
            type="text"
            className="w-full bg-gray-100 rounded-xl p-4 border-none"
            placeholder="e.g. Mahindra Tractor 575"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Machine Type</label>
          <select 
            className="w-full bg-gray-100 rounded-xl p-4 border-none"
            value={formData.type}
            onChange={e => setFormData({...formData, type: e.target.value})}
          >
            <option>Tractor</option>
            <option>Harvester</option>
            <option>Tiller</option>
            <option>Other</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Price/hr (₹)</label>
            <input
              required
              type="number"
              className="w-full bg-gray-100 rounded-xl p-4 border-none"
              placeholder="500"
              value={formData.price}
              onChange={e => setFormData({...formData, price: e.target.value})}
            />
          </div>
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Location</label>
            <input
              required
              type="text"
              className="w-full bg-gray-100 rounded-xl p-4 border-none"
              placeholder="Mysore"
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Condition</label>
          <select 
            className="w-full bg-gray-100 rounded-xl p-4 border-none"
            value={formData.condition}
            onChange={e => setFormData({...formData, condition: e.target.value})}
          >
            <option>New</option>
            <option>Excellent</option>
            <option>Good</option>
            <option>Maintained</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">Description</label>
          <textarea
            className="w-full bg-gray-100 rounded-xl p-4 border-none h-32"
            placeholder="Tell farmers about your machine..."
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
          />
        </div>
        <button type="submit" className="w-full bg-agri-green text-white py-4 rounded-2xl font-bold shadow-lg shadow-agri-green/20">
          List Machinery
        </button>
      </form>
    </div>
  );
};

const ChatScreen = () => {
  const [messages, setMessages] = useState<{id: number, text: string, sender: 'user' | 'ai'}[]>([
    { id: 1, text: "Namaskara! I am your Agri AI assistant. How can I help you today?", sender: 'ai' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { id: Date.now(), text: input, sender: 'user' as const };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const aiResponse = await geminiService.getChatResponse(input);
    setMessages(prev => [...prev, { id: Date.now() + 1, text: aiResponse, sender: 'ai' as const }]);
    setIsTyping(false);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50">
      <Header title="Agri AI Chat" />
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((m) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={m.id}
            className={cn(
              "max-w-[85%] p-4 rounded-2xl shadow-sm",
              m.sender === 'user' ? "ml-auto bg-agri-green text-white rounded-br-none" : "mr-auto bg-white text-gray-800 rounded-bl-none"
            )}
          >
            <p className="text-sm leading-relaxed">{m.text}</p>
          </motion.div>
        ))}
        {isTyping && (
           <div className="flex items-center gap-2 text-gray-400 text-xs px-2">
             <Loader2 size={12} className="animate-spin" />
             AI is thinking...
           </div>
        )}
      </div>
      <div className="p-4 bg-white border-t border-gray-100 flex gap-2 pb-24 items-center">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && handleSend()}
          placeholder="Ask about crops, tools..."
          className="flex-1 bg-gray-100 border-none rounded-xl py-3 px-4 focus:ring-1 focus:ring-agri-green"
        />
        <button onClick={handleSend} className="bg-agri-green text-white p-3 rounded-xl disabled:opacity-50" disabled={!input}>
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

const ProfileScreen = () => {
  const [lang, setLang] = useState('English');

  return (
    <div className="flex-1 bg-white overflow-y-auto pb-24">
      <Header title="My Profile" />
      <div className="px-6 py-8 flex flex-col items-center">
        <div className="w-24 h-24 bg-agri-green/10 rounded-full flex items-center justify-center mb-4 border-4 border-white shadow-lg">
          <UserIcon className="text-agri-green" size={48} />
        </div>
        <h2 className="text-xl font-bold">Farmer Name</h2>
        <p className="text-gray-500">+91 9876543210</p>
        <div className="mt-2 bg-agri-green/10 text-agri-green text-[10px] px-3 py-1 rounded-full font-bold uppercase">
          Farmer Account
        </div>

        <div className="w-full mt-12 space-y-6">
          <section>
            <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-widest">Settings</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                    <AlertCircle size={18} />
                  </div>
                  <span className="font-medium">Language</span>
                </div>
                <select 
                  value={lang} 
                  onChange={e => setLang(e.target.value)}
                  className="bg-transparent border-none text-agri-green font-bold text-sm"
                >
                  <option>English</option>
                  <option>Kannada</option>
                  <option>Hindi</option>
                </select>
              </div>
            </div>
          </section>

          <button className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-bold">
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [subRoute, setSubRoute] = useState<{ id: string, params?: any }>({ id: 'dashboard' });
  const [showNotification, setShowNotification] = useState<string | null>(null);

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => setShowNotification(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  const handleNavigate = (route: string, params?: any) => {
    if (route === 'details') {
      setSubRoute({ id: 'details', params });
    } else if (route === 'add') {
      setSubRoute({ id: 'add' });
    } else {
      setActiveTab(route);
      setSubRoute({ id: 'dashboard' });
    }
  };

  const currentView = () => {
    if (subRoute.id === 'details') {
      return (
        <MachineDetailsScreen 
          machine={subRoute.params} 
          onBack={() => setSubRoute({ id: 'dashboard' })} 
          onBook={() => {
            LocalDb.addRequest({
              id: Date.now().toString(),
              machineId: subRoute.params.id,
              userId: 'user-1',
              durationHours: 5,
              totalPrice: subRoute.params.pricePerHour * 5,
              status: 'Pending',
              requestDate: Date.now()
            });
            setShowNotification("Rental Request Sent Successfully!");
            setSubRoute({ id: 'dashboard' });
          }}
        />
      );
    }
    if (subRoute.id === 'add') {
      return (
        <AddMachineScreen 
          onBack={() => setSubRoute({ id: 'dashboard' })} 
          onSuccess={() => {
            setShowNotification("Machine Added Successfully!");
            setSubRoute({ id: 'dashboard' });
          }}
        />
      );
    }

    switch (activeTab) {
      case 'home': return <DashboardScreen onNavigate={handleNavigate} />;
      case 'search': return <SearchScreen onNavigate={handleNavigate} />;
      case 'chat': return <ChatScreen />;
      case 'profile': return <ProfileScreen />;
      default: return <DashboardScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="mobile-container">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab + (subRoute.id !== 'dashboard' ? subRoute.id : '')}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex-1 flex flex-col h-full overflow-hidden"
        >
          {currentView()}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showNotification && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-6 right-6 bg-agri-green text-white p-4 rounded-2xl shadow-xl flex items-center gap-3 z-[60]"
          >
            <CheckCircle2 size={24} />
            <span className="font-bold">{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {(subRoute.id === 'dashboard') && (
        <BottomNav activeTab={activeTab} onTabChange={handleNavigate} />
      )}
    </div>
  );
}
