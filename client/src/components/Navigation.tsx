import { Link, useLocation } from "wouter";
import { Home, MessageCircle, BarChart2, Settings, Users, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/coach", label: "AI Coach", icon: MessageCircle },
    { href: "/community", label: "Community", icon: Users },
    { href: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border md:relative md:border-t-0 md:bg-transparent md:w-64 md:h-screen md:flex-shrink-0 md:border-r">
      <div className="flex flex-row md:flex-col h-full md:p-6 justify-between items-center md:items-start">
        
        {/* Logo - Hidden on mobile */}
        <div className="hidden md:block mb-10">
          <h1 className="text-2xl font-bold font-display text-primary flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">🌿</span>
            AICQD
          </h1>
        </div>

        {/* Nav Links */}
        <div className="flex flex-row md:flex-col w-full justify-around md:justify-start gap-1 md:gap-2 p-2 md:p-0">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div 
                  className={cn(
                    "flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-xl transition-all cursor-pointer",
                    isActive 
                      ? "bg-primary/10 text-primary font-semibold shadow-sm" 
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  )}
                >
                  <item.icon className={cn("w-6 h-6 md:w-5 md:h-5", isActive && "fill-current opacity-20")} />
                  <span className="text-[10px] md:text-sm mt-1 md:mt-0">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Logout - Hidden on mobile */}
        <div className="hidden md:block w-full mt-auto pt-6 border-t border-border">
            <button 
                onClick={() => logout()}
                className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
            >
                <LogOut className="w-5 h-5" />
                Sign Out
            </button>
        </div>
      </div>
    </nav>
  );
}
