import { useDoctors, useCreateDoctor } from "@/hooks/use-doctors";
import { insertDoctorSchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Phone, Building2, User } from "lucide-react";
import { useState } from "react";

function AddDoctorDialog() {
  const [open, setOpen] = useState(false);
  const createDoctor = useCreateDoctor();
  
  const form = useForm<z.infer<typeof insertDoctorSchema>>({
    resolver: zodResolver(insertDoctorSchema),
    defaultValues: {
      name: "",
      hospital: "",
      contact: "",
      prescriptionImage: "",
    },
  });

  const onSubmit = (values: z.infer<typeof insertDoctorSchema>) => {
    createDoctor.mutate(values, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4 mr-2" />
          Add Doctor
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Doctor Profile</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Doctor Name</FormLabel>
                  <FormControl><Input {...field} className="rounded-xl" /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="hospital"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Hospital/Clinic</FormLabel>
                  <FormControl><Input {...field} className="rounded-xl" /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Number</FormLabel>
                  <FormControl><Input {...field} className="rounded-xl" /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full rounded-xl" disabled={createDoctor.isPending}>
              Save Doctor
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default function DoctorsPage() {
  const { data: doctors, isLoading } = useDoctors();

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-display font-bold">My Doctors</h1>
        <AddDoctorDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors?.map((doc) => (
          <Card key={doc.id} className="rounded-2xl border-border/50 hover:shadow-lg transition-all">
            <CardContent className="p-6">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <User className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{doc.name}</h3>
                  <p className="text-sm text-muted-foreground">General Physician</p>
                </div>
              </div>

              <div className="space-y-3">
                {doc.hospital && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Building2 className="w-4 h-4" />
                    <span className="text-sm font-medium text-foreground">{doc.hospital}</span>
                  </div>
                )}
                {doc.contact && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm font-medium text-foreground">{doc.contact}</span>
                  </div>
                )}
              </div>

              <Button variant="outline" className="w-full mt-6 rounded-xl border-primary/20 text-primary hover:bg-primary hover:text-white">
                View Prescriptions
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
