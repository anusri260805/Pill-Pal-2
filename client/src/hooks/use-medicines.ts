import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type Medicine } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useMedicines() {
  return useQuery({
    queryKey: [api.medicines.list.path],
    queryFn: async () => {
      const res = await fetch(api.medicines.list.path);
      if (!res.ok) throw new Error("Failed to fetch medicines");
      return api.medicines.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateMedicine() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.medicines.create.input>) => {
      const res = await fetch(api.medicines.create.path, {
        method: api.medicines.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add medicine");
      return api.medicines.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicines.list.path] });
      toast({ title: "Medicine Added", description: "Successfully added to your schedule." });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  });
}

export function useDeleteMedicine() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.medicines.delete.path, { id });
      const res = await fetch(url, { method: api.medicines.delete.method });
      if (!res.ok) throw new Error("Failed to delete medicine");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicines.list.path] });
      toast({ title: "Deleted", description: "Medicine removed from schedule." });
    },
  });
}

export function useUpdateMedicine() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & z.infer<typeof api.medicines.update.input>) => {
      const url = buildUrl(api.medicines.update.path, { id });
      const res = await fetch(url, {
        method: api.medicines.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update medicine");
      return api.medicines.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.medicines.list.path] });
      toast({ title: "Updated", description: "Medicine details updated." });
    },
  });
}
