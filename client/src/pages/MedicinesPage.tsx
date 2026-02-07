import { useMedicines, useDeleteMedicine } from "@/hooks/use-medicines";
import { AddMedicineDialog } from "@/components/AddMedicineDialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, AlertTriangle, Pill } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function MedicinesPage() {
  const { data: medicines, isLoading } = useMedicines();
  const deleteMedicine = useDeleteMedicine();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Medicine Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage your prescriptions and stock levels.</p>
        </div>
        <AddMedicineDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines?.map((med) => {
          const isLowStock = (med.totalTablets || 0) <= (med.lowStockThreshold || 5);
          
          return (
            <Card key={med.id} className="rounded-2xl border-border/50 hover:border-primary/50 transition-all hover:shadow-lg group">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-primary/10 p-3 rounded-xl text-primary">
                    <Pill className="w-6 h-6" />
                  </div>
                  <Badge variant="outline">{med.type}</Badge>
                </div>
                
                <h3 className="text-xl font-bold mb-1">{med.name}</h3>
                <p className="text-muted-foreground text-sm font-medium mb-4">{med.dosage}</p>
                
                <div className="space-y-3 bg-muted/30 p-4 rounded-xl mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Schedule:</span>
                    <div className="flex gap-1 font-medium">
                      {med.morning && <span className="text-orange-500">M</span>}
                      {med.afternoon && <span className="text-blue-500">A</span>}
                      {med.night && <span className="text-indigo-500">N</span>}
                    </div>
                  </div>
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-muted-foreground">Stock:</span>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold ${isLowStock ? "text-destructive" : ""}`}>
                        {med.totalTablets} left
                      </span>
                      {isLowStock && <AlertTriangle className="w-4 h-4 text-destructive animate-pulse" />}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="hover:bg-destructive/10 hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will delete {med.name} from your schedule and tracking history.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteMedicine.mutate(med.id)}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
