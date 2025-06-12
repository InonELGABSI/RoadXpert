"use client";

import { useState, useContext } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Volume2, Check } from "lucide-react";
import { AlertsContext } from "@/context/AlertsContext";

const soundOptions = [
  { label: "Text to Speech", value: "speech" },
  { label: "Cheers", value: "sounds/Cheers.mp3" },
  { label: "DinDin", value: "sounds/DinDin.mp3" },
  { label: "Sushi", value: "sounds/Sushi.mp3" },
  { label: "WindowsXP", value: "sounds/WindowsXP.mp3" },
  { label: "Xylophone", value: "sounds/Xylophone.mp3" },
];

export function VoiceModeSelector({ classId }) {
  const { voiceModes, setVoiceMode, getEnglishFromClassId } =
    useContext(AlertsContext);
  const [selected, setSelected] = useState(() => {
    const v = voiceModes[classId] || "speech";
    return soundOptions.find((o) => o.value === v) || soundOptions[0];
  });
  const [isOpen, setIsOpen] = useState(false);

  const play = (value) => {
    if (value === "speech") {
      console.log("Playing sound:", value);
      try {
        const textToSpeak = getEnglishFromClassId(classId) || "Default text"; // Fetch the correct text dynamically
        const utter = new SpeechSynthesisUtterance(textToSpeak);
        utter.onerror = (event) => {
          console.error("Speech synthesis error:", event.error);
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      } catch (error) {
        console.error("Speech synthesis failed:", error);
      }
    } else {
      const audio = new Audio(value);
      audio.play().catch((err) => {
        console.warn("Could not play mp3, fallback beep:", err);
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        osc.type = "sine";
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.5);
      });
    }
  };

  const handleSelect = (option) => {
    console.log("Selected option:", option);
    setSelected(option);
    play(option.value);
  };

  const handleSave = () => {
    setVoiceMode(classId, selected.value);
    setIsOpen(false);
  };

  return (
    <DropdownMenu
      open={isOpen}
      onOpenChange={(next) => next && setIsOpen(true)}
    >
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="justify-between w-full">
          <div className="flex items-center gap-2 text-black">
            <Volume2 className="w-4 h-4 text-muted-foreground" />
            {selected.label}
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64">
        {soundOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            className="flex items-center justify-between cursor-pointer"
            onSelect={(e) => {
              e.preventDefault();
              handleSelect(option);
            }}
          >
            <span>{option.label}</span>
            {selected.value === option.value && <Check className="w-4 h-4" />}
          </DropdownMenuItem>
        ))}

        <div className="my-2 border-t" />
        <div className="px-2 py-1">
          <Button size="sm" className="w-full" onClick={handleSave}>
            שמור
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
