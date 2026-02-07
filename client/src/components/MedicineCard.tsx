import { Medicine, medicineTracking } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Clock, AlertTriangle } from "lucide-react";
import { useLogDose } from "@/hooks/use-tracking";
import { format } from "date-fns";

type MedicineCardProps = {
  medicine: Medicine;
  timeSlot: "morning" | "afternoon" | "night";
  isTaken?: boolean;
  isSkipped?: boolean;
};

export function MedicineCard({ medicine, timeSlot, isTaken, isSkipped }: MedicineCardProps) {
  const logDose = useLogDose();
  const isStockLow = (medicine.totalTablets || 0) <= (medicine.lowStockThreshold || 5);
  const isActionable = !isTaken && !isSkipped;

  const handleAction = (status: "taken" | "missed") => {
    logDose.mutate({
      medicineId: medicine.id,
      status,
      scheduledTime: timeSlot,
      date: format(new Date(), "yyyy-MM-dd"), // Simplified date handling
    });
  };

  return (
    <div className={`
      relative overflow-hidden group rounded-2xl border transition-all duration-300
      ${isTaken 
        ? "bg-green-50/50 border-green-200 dark:bg-green-900/10 dark:border-green-900/50" 
        : isSkipped
        ? "bg-red-50/50 border-red-200 dark:bg-red-900/10 dark:border-red-900/50"
        : "bg-card border-border hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"}
    `}>
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-display font-bold text-lg text-foreground">{medicine.name}</h3>
              <Badge variant="outline" className="text-xs uppercase font-medium bg-background">
                {medicine.type}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground font-medium flex items-center gap-2">
              <Clock className="w-3 h-3" />
              {medicine.dosage} • {timeSlot.charAt(0).toUpperCase() + timeSlot.slice(1)} Dose
            </p>
          </div>
          
          {isStockLow && (
            <div className="flex items-center gap-1 text-orange-500 text-xs font-bold bg-orange-100 dark:bg-orange-900/30 px-2 py-1 rounded-full animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              Low Stock
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="text-xs font-medium text-muted-foreground">
            Stock: <span className={isStockLow ? "text-orange-500" : "text-foreground"}>{medicine.totalTablets}</span> left
          </div>

          <div className="flex gap-2">
            {isActionable ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl h-9 w-9 p-0 border-destructive/30 text-destructive hover:bg-destructive hover:text-white"
                  onClick={() => handleAction("missed")}
                  disabled={logDose.isPending}
                >
                  <X className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  className="rounded-xl px-4 h-9 bg-primary hover:bg-primary/90 text-white shadow-md hover:shadow-lg shadow-primary/20"
                  onClick={() => handleAction("taken")}
                  disabled={logDose.isPending}
                >
                  <Check className="w-4 h-4 mr-1.5" />
                  Take
                </Button>
              </>
            ) : (
              <Badge variant={isTaken ? "default" : "destructive"} className="px-3 py-1 text-sm h-9 rounded-xl">
                {isTaken ? "Taken" : "Skipped"}
              </Badge>
            )}
          </div>
        </div>
      </div>
      
      {/* Decorative progress bar for actionable items */}
      {isActionable && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-primary/10">
          <div className="h-full bg-primary/50 w-0 group-hover:w-full transition-all duration-700 ease-out" />
        </div>
      )}
    </div>
  );
}
