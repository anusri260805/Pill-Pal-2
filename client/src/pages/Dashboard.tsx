import { useMedicines } from "@/hooks/use-medicines";
import { useTracking } from "@/hooks/use-tracking";
import { useAuth } from "@/hooks/use-auth";
import { MedicineCard } from "@/components/MedicineCard";
import { AddMedicineDialog } from "@/components/AddMedicineDialog";
import { VoiceAssistant } from "@/components/VoiceAssistant";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Sun, Moon, CloudSun, AlertCircle } from "lucide-react";

function ScheduleSection({ 
  title, 
  icon: Icon, 
  medicines, 
  tracking, 
  timeSlot,
  bgColor,
  textColor
}: any) {
  if (!medicines || medicines.length === 0) return null;

  const todayStr = format(new Date(), "yyyy-MM-dd");

  return (
    <section className="mb-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-xl ${bgColor} ${textColor}`}>
          <Icon className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-display font-bold text-foreground">{title}</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines.map((med: any) => {
          const log = tracking?.find((t: any) => 
            t.medicineId === med.id && 
            t.date === todayStr && 
            t.scheduledTime === timeSlot
          );
          
          return (
            <MedicineCard 
              key={med.id} 
              medicine={med} 
              timeSlot={timeSlot}
              isTaken={log?.status === 'taken'}
              isSkipped={log?.status === 'missed'}
            />
          );
        })}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: medicines, isLoading: medsLoading } = useMedicines();
  const { data: tracking, isLoading: trackLoading } = useTracking();

  if (medsLoading || trackLoading) {
    return (
      <div className="space-y-8">
        <div className="h-48 rounded-3xl bg-muted/20 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </div>
    );
  }

  const morningMeds = medicines?.filter(m => m.morning) || [];
  const afternoonMeds = medicines?.filter(m => m.afternoon) || [];
  const nightMeds = medicines?.filter(m => m.night) || [];
  const totalMeds = morningMeds.length + afternoonMeds.length + nightMeds.length;

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-blue-600 text-white shadow-xl shadow-primary/25 p-8 md:p-12">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Sun className="w-64 h-64" />
        </div>
        
        <div className="relative z-10">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-5xl font-display font-bold mb-4">
                Hello, {user?.username}
              </h1>
              <p className="text-blue-100 text-lg md:text-xl max-w-xl">
                Your health is your priority. Here's your medication schedule for today, {format(new Date(), "EEEE, MMMM do")}.
              </p>
            </div>
            <div className="hidden md:block">
              <VoiceAssistant />
            </div>
          </div>
          
          <div className="mt-8 flex flex-wrap gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 min-w-[140px]">
              <span className="block text-3xl font-bold">{totalMeds}</span>
              <span className="text-blue-200 text-sm font-medium">Scheduled Today</span>
            </div>
             {/* Add Medicine Dialog Trigger */}
             <div className="flex items-center">
               <div className="md:hidden">
                 <AddMedicineDialog />
               </div>
             </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center md:hidden">
        <h2 className="text-xl font-bold text-muted-foreground">Today's Schedule</h2>
        <VoiceAssistant />
      </div>

      {totalMeds === 0 ? (
        <div className="text-center py-12 bg-card rounded-3xl border border-dashed border-border">
          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold mb-2">No Medicines Scheduled</h3>
          <p className="text-muted-foreground mb-6">Add your medicines to get started with tracking.</p>
          <AddMedicineDialog />
        </div>
      ) : (
        <div className="space-y-2">
          <ScheduleSection 
            title="Morning" 
            icon={Sun} 
            medicines={morningMeds} 
            tracking={tracking} 
            timeSlot="morning"
            bgColor="bg-orange-100 dark:bg-orange-900/30"
            textColor="text-orange-600 dark:text-orange-400"
          />
          
          <ScheduleSection 
            title="Afternoon" 
            icon={CloudSun} 
            medicines={afternoonMeds} 
            tracking={tracking} 
            timeSlot="afternoon"
            bgColor="bg-blue-100 dark:bg-blue-900/30"
            textColor="text-blue-600 dark:text-blue-400"
          />
          
          <ScheduleSection 
            title="Night" 
            icon={Moon} 
            medicines={nightMeds} 
            tracking={tracking} 
            timeSlot="night"
            bgColor="bg-indigo-100 dark:bg-indigo-900/30"
            textColor="text-indigo-600 dark:text-indigo-400"
          />
        </div>
      )}

      {/* Quick floating action button for mobile */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <AddMedicineDialog />
      </div>
    </div>
  );
}
