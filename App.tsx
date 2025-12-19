import React, { useState, useEffect } from 'react';
import { UserProfile, NutritionPlan, DailyStats } from './types';
import { generatePlan } from './services/geminiService';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import NutritionPlanView from './components/NutritionPlanView';
import CoachChat from './components/CoachChat';
import { LayoutDashboard, Utensils, MessageSquare, PlusCircle } from 'lucide-react';

// GENERATE DYNAMIC MOCK DATA (Last 7 Days)
const generateMockStats = (): DailyStats[] => {
    const stats: DailyStats[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        stats.push({
            date: d.toISOString().split('T')[0],
            weight: 75 + (Math.random() * 0.8 - 0.2) + (0.15 * (6-i)), // simulate slight gain trend
            sleepHours: 6 + Math.random() * 3,
            recoveryScore: Math.floor(60 + Math.random() * 40),
            adherence: Math.floor(80 + Math.random() * 20)
        });
    }
    return stats;
};

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [activeTab, setActiveTab] = useState<'dash' | 'plan' | 'chat'>('dash');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<DailyStats[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    setStats(generateMockStats());
    try {
        const savedUser = localStorage.getItem('hypertrophy_user');
        const savedPlan = localStorage.getItem('hypertrophy_plan');
        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedPlan) {
            const parsedPlan = JSON.parse(savedPlan);
            if (parsedPlan && parsedPlan.workout) {
                setPlan(parsedPlan);
            }
        }
    } catch (e) {
        console.error("Failed to load local storage:", e);
    }
  }, []);

  const handleOnboardingComplete = async (profile: UserProfile) => {
    setUser(profile);
    localStorage.setItem('hypertrophy_user', JSON.stringify(profile));
    setLoading(true);
    try {
        const generatedPlan = await generatePlan(profile);
        setPlan(generatedPlan);
        localStorage.setItem('hypertrophy_plan', JSON.stringify(generatedPlan));
        setActiveTab('plan'); 
    } catch (e) {
        console.error("Generation error:", e);
        alert("Failed to generate plan. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleRegeneratePlan = async () => {
    if(!user) return;
    setLoading(true);
    try {
        const generatedPlan = await generatePlan(user);
        setPlan(generatedPlan);
        localStorage.setItem('hypertrophy_plan', JSON.stringify(generatedPlan));
    } catch (e) {
        console.error("Regeneration error:", e);
        alert("Refresh failed. Please try again.");
    } finally {
        setLoading(false);
    }
  }

  if (!user) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  if (loading) {
    return (
        <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center text-white space-y-4 z-50">
            <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="animate-pulse text-emerald-400 font-medium">Analyzing biology & designing protocol...</p>
        </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-slate-950 text-slate-100 font-sans flex justify-center overflow-hidden">
      <main className="w-full max-w-md h-full bg-slate-950 relative shadow-2xl flex flex-col">
        
        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar scroll-smooth p-4 pt-8 pb-24">
            {activeTab === 'dash' && <Dashboard user={user} stats={stats} />}
            {activeTab === 'plan' && plan && <NutritionPlanView plan={plan} onRefresh={handleRegeneratePlan} />}
            {activeTab === 'chat' && <CoachChat />}
        </div>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 left-0 w-full bg-slate-900/90 backdrop-blur-md border-t border-slate-800 pb-safe z-10">
            <div className="flex justify-around items-center h-16 px-2">
                <button 
                    onClick={() => setActiveTab('dash')}
                    className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'dash' ? 'text-emerald-400' : 'text-slate-500'}`}
                >
                    <LayoutDashboard className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-medium">Hub</span>
                </button>

                 <div className="relative -top-5">
                    <button 
                        onClick={() => setActiveTab('plan')}
                        className="bg-emerald-500 hover:bg-emerald-400 text-white rounded-full p-4 shadow-lg shadow-emerald-500/30 transition-transform active:scale-95"
                    >
                        <PlusCircle className="w-7 h-7" />
                    </button>
                </div>

                <button 
                    onClick={() => setActiveTab('plan')}
                    className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'plan' ? 'text-emerald-400' : 'text-slate-500'}`}
                >
                    <Utensils className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-medium">Plan</span>
                </button>

                <button 
                    onClick={() => setActiveTab('chat')}
                    className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'chat' ? 'text-emerald-400' : 'text-slate-500'}`}
                >
                    <MessageSquare className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-medium">Coach</span>
                </button>
            </div>
        </nav>
      </main>
    </div>
  );
};

export default App;
