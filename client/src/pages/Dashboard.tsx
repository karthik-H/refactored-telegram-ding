import { usePuffStats, useTrackPuff } from "@/hooks/use-puffs";
import { useAchievements } from "@/hooks/use-achievements";
import { useAuth } from "@/hooks/use-auth";
import { BluetoothConnection } from "@/components/BluetoothConnection";
import { Plus, Wind, TrendingUp, DollarSign, Award } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading } = usePuffStats();
  const { data: achievements } = useAchievements();
  const { mutate: trackPuff, isPending: isTracking } = useTrackPuff();

  // Mock data for chart if not provided by backend properly yet
  const chartData = [
    { name: 'Mon', puffs: 12 },
    { name: 'Tue', puffs: 15 },
    { name: 'Wed', puffs: 8 },
    { name: 'Thu', puffs: 10 },
    { name: 'Fri', puffs: 5 },
    { name: 'Sat', puffs: 7 },
    { name: 'Sun', puffs: 4 },
  ];

  if (isLoading) {
    return (
        <div className="flex h-full items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 md:pb-0">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Welcome back, <span className="text-primary">{user?.firstName || "Friend"}</span>
          </h1>
          <p className="text-muted-foreground mt-1">Keep up the great work on your journey.</p>
        </div>
        <div className="flex items-center gap-3">
            <BluetoothConnection />
            <button
                onClick={() => trackPuff({ count: 1 })}
                disabled={isTracking}
                className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-full shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2 font-medium"
            >
                <Plus className="w-5 h-5" />
                Log Puff
            </button>
        </div>
      </header>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Stat Cards */}
        <motion.div variants={item} className="bg-white rounded-3xl p-6 shadow-sm border border-border relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wind className="w-24 h-24 text-primary" />
            </div>
            <div className="relative z-10">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Today's Puffs</p>
                <h3 className="text-4xl font-bold text-foreground mt-2">{stats?.today || 0}</h3>
                <div className="mt-4 flex items-center gap-2 text-sm text-green-600 bg-green-50 w-fit px-2 py-1 rounded-lg">
                    <TrendingUp className="w-4 h-4" />
                    <span>-12% from yesterday</span>
                </div>
            </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-3xl p-6 shadow-sm border border-border relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <DollarSign className="w-24 h-24 text-green-500" />
            </div>
            <div className="relative z-10">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Money Saved</p>
                <h3 className="text-4xl font-bold text-foreground mt-2">${stats?.moneySaved || 0}</h3>
                <p className="mt-4 text-sm text-muted-foreground">Based on your pack cost</p>
            </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-3xl p-6 shadow-sm border border-border relative overflow-hidden group hover:shadow-md transition-shadow">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Award className="w-24 h-24 text-orange-400" />
            </div>
            <div className="relative z-10">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Puffs</p>
                <h3 className="text-4xl font-bold text-foreground mt-2">{stats?.total || 0}</h3>
                <p className="mt-4 text-sm text-muted-foreground">Since you started tracking</p>
            </div>
        </motion.div>
      </motion.div>

      {/* Main Chart Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-3xl p-8 shadow-sm border border-border"
      >
        <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold">Weekly Activity</h2>
            <select className="bg-secondary/30 border-none rounded-lg px-3 py-1 text-sm font-medium text-muted-foreground focus:ring-0 cursor-pointer">
                <option>Last 7 Days</option>
                <option>Last 30 Days</option>
            </select>
        </div>
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                    <defs>
                        <linearGradient id="colorPuffs" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                        dy={10}
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))' }}
                    />
                    <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 2, strokeDasharray: '4 4' }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="puffs" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorPuffs)" 
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Achievements Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <h2 className="text-xl font-bold mb-4">Your Achievements</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {achievements?.length ? achievements.map((ach) => (
                <div key={ach.id} className="bg-white p-4 rounded-2xl border border-border flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center text-2xl mb-3">
                        🏆
                    </div>
                    <h4 className="font-semibold text-sm">{ach.type.replace(/_/g, " ")}</h4>
                    <p className="text-xs text-muted-foreground mt-1">Unlocked {format(new Date(ach.unlockedAt), 'MMM d')}</p>
                </div>
            )) : (
                <div className="col-span-full bg-slate-50 rounded-2xl p-8 text-center border border-dashed border-slate-200">
                    <p className="text-muted-foreground">Keep tracking to unlock your first badge!</p>
                </div>
            )}
        </div>
      </motion.div>
    </div>
  );
}
