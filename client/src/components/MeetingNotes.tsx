import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ScrollText, X, Save, Loader2 } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { usePresentation } from "@/context/PresentationContext";

export function MeetingNotes() {
    const [isOpen, setIsOpen] = useState(false);
    const [note, setNote] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    // We generally show this even in Sim Mode, or maybe hiding it in Presentation Mode is better?
    // The wishlist said "While I'm presenting, I want a floating Notepad". So it MUST be visible in presentation mode.
    // We can use the context to maybe adjust position if needed, but for now it's independent.

    const handleSave = () => {
        if (!note.trim()) return;

        setIsSaving(true);
        // Simulate API call
        setTimeout(() => {
            setIsSaving(false);
            toast({
                title: "Note Saved to CRM",
                description: "Meeting notes have been logged to the client record.",
                duration: 3000,
            });
            setNote(""); // clear or keep? Usually keep for adding more. Let's keep.
            setIsOpen(false);
        }, 1000);
    };

    if (!isOpen) {
        return (
            <Button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full shadow-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-transform hover:scale-105"
                title="Quick Meeting Note"
            >
                <ScrollText className="size-6" />
            </Button>
        );
    }

    return (
        <div className="fixed bottom-24 right-6 z-40 w-80 md:w-96 animate-in slide-in-from-bottom-5 fade-in duration-300">
            <Card className="shadow-2xl border-indigo-100">
                <CardHeader className="bg-indigo-50/50 pb-3 pt-4 px-4 flex flex-row items-center justify-between border-b">
                    <CardTitle className="text-sm font-bold text-indigo-900 flex items-center gap-2">
                        <ScrollText className="size-4" />
                        Meeting Notes
                    </CardTitle>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setIsOpen(false)}>
                        <X className="size-4" />
                    </Button>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                    <Textarea
                        placeholder="Type quick notes here... (e.g. 'Client wants to retire in 2030')"
                        className="min-h-[150px] resize-none focus-visible:ring-indigo-500"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end">
                        <Button
                            size="sm"
                            onClick={handleSave}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white"
                            disabled={isSaving}
                        >
                            {isSaving ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Save className="size-4 mr-2" />}
                            Save to CRM
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
