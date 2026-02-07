import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type Tracking } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useTracking() {
  return useQuery({
    queryKey: [api.tracking.list.path],
    queryFn: async () => {
      const res = await fetch(api.tracking.list.path);
      if (!res.ok) throw new Error("Failed to fetch tracking history");
      return api.tracking.list.responses[200].parse(await res.json());
    },
  });
}

export function useLogDose() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.tracking.log.input>) => {
      const res = await fetch(api.tracking.log.path, {
        method: api.tracking.log.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to log dose");
      return api.tracking.log.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.tracking.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.medicines.list.path] }); // To update stock
      
      const status = variables.status;
      if (status === 'taken') {
        toast({ title: "Dose Taken", description: "Great job staying on track!" });
      } else if (status === 'missed') {
        toast({ title: "Dose Skipped", description: "Recorded as skipped.", variant: "destructive" });
      }
    },
  });
}
