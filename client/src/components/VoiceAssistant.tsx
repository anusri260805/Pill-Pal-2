import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMedicines } from "@/hooks/use-medicines";
import { useTracking } from "@/hooks/use-tracking";
import { format } from "date-fns";

export function VoiceAssistant() {
  const { toast } = useToast();
  const { data: medicines } = useMedicines();
  const { data: tracking } = useTracking();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const getMorningMeds = () => medicines?.filter(m => m.morning) || [];
  const getAfternoonMeds = () => medicines?.filter(m => m.afternoon) || [];
  const getNightMeds = () => medicines?.filter(m => m.night) || [];

  const handleSpeak = () => {
    if (!medicines) return;
    
    setIsSpeaking(true);
    const synth = window.speechSynthesis;
    const now = new Date();
    const hour = now.getHours();
    
    let timeSlot = "morning";
    let medsToTake = getMorningMeds();
    
    if (hour >= 12 && hour < 18) {
      timeSlot = "afternoon";
      medsToTake = getAfternoonMeds();
    } else if (hour >= 18) {
      timeSlot = "night";
      medsToTake = getNightMeds();
    }

    // Filter out already taken meds for today
    const todayStr = format(now, "yyyy-MM-dd");
    const pendingMeds = medsToTake.filter(m => {
      const isLogged = tracking?.some(t => 
        t.medicineId === m.id && 
        t.date === todayStr && 
        t.scheduledTime === timeSlot
      );
      return !isLogged;
    });

    let text = "";
    if (pendingMeds.length === 0) {
      text = `Good ${timeSlot}. You have no pending medicines for now. Great job!`;
    } else {
      const medNames = pendingMeds.map(m => m.name).join(", ");
      text = `Good ${timeSlot}. It is time to take your ${medNames}.`;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1;
    
    utterance.onend = () => setIsSpeaking(false);
    synth.speak(utterance);
    
    toast({
      title: "Voice Assistant",
      description: text,
    });
  };

  return (
    <Button 
      variant="outline" 
      size="icon" 
      className={`
        rounded-full h-12 w-12 border-2 
        ${isSpeaking ? "bg-primary text-white border-primary animate-pulse" : "border-primary/20 text-primary hover:bg-primary/10"}
      `}
      onClick={handleSpeak}
      title="Read my schedule"
    >
      <Mic className="h-6 w-6" />
    </Button>
  );
}
