import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Pill, 
  Stethoscope, 
  Phone, 
  LogOut, 
  Menu,
  Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/medicines", label: "Medicines", icon: Pill },
    { href: "/doctors", label: "Doctors", icon: Stethoscope },
    { href: "/contacts", label: "Emergency", icon: Phone },
  ];

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2 text-primary">
          <Activity className="h-6 w-6" />
          <span className="font-display font-bold text-xl">MedRemind</span>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[80%] max-w-[300px] p-0">
             <div className="flex flex-col h-full bg-card p-6">
               <div className="flex items-center gap-2 mb-8 text-primary">
                <Activity className="h-8 w-8" />
                <span className="font-display font-bold text-2xl">MedRemind</span>
              </div>
              <nav className="flex flex-col gap-2 flex-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location === item.href;
                  return (
                    <Link key={item.href} href={item.href} className={`
                      flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-lg
                      ${isActive 
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"}
                    `}>
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t pt-4 mt-4">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {user?.username.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="font-medium truncate">{user?.username}</span>
                  </div>
                </div>
                <Button 
                  variant="destructive" 
                  className="w-full justify-start gap-3 rounded-xl"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </Button>
              </div>
             </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col fixed inset-y-0 z-50 bg-card border-r shadow-xl shadow-black/5">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 text-primary mb-8">
            <Activity className="h-8 w-8" />
            <span className="font-display font-bold text-2xl">MedRemind</span>
          </div>
        </div>

        <nav className="flex flex-col gap-2 px-4 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`
                flex items-center gap-3 px-6 py-4 rounded-xl transition-all font-medium text-lg
                ${isActive 
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 translate-x-1" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground hover:translate-x-1"}
              `}>
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-muted/50 rounded-2xl p-4 mb-4 border border-border/50">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-md">
                {user?.username.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">Logged in as</span>
                <span className="text-sm text-muted-foreground truncate max-w-[120px]">{user?.username}</span>
              </div>
            </div>
          </div>
          <Button 
            variant="outline" 
            className="w-full gap-2 border-destructive/20 text-destructive hover:bg-destructive hover:text-destructive-foreground hover:border-transparent transition-colors"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 min-h-screen bg-background/50 relative">
        {/* Background decorative elements */}
        <div className="fixed top-0 left-0 w-full h-96 bg-gradient-to-b from-primary/5 to-transparent -z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
