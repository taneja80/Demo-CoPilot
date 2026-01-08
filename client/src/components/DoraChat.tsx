import { useState } from "react";
import { Send, UploadCloud, BookOpen, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Message {
    role: "user" | "dora";
    content: string;
    sources?: string[];
}

export interface DoraChatProps {
    isOpen?: boolean;
    onClose?: () => void;
    embedded?: boolean;
}

export function DoraChat({ isOpen, onClose, embedded = false }: DoraChatProps) {
    const [query, setQuery] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "dora",
            content: "Hello! I am DORA, your Document Research Assistant. I can answer questions from our internal research hub. What would you like to know today?",
        },
    ]);
    const { toast } = useToast();

    const mutation = useMutation({
        mutationFn: async (userQuery: string) => {
            const res = await apiRequest("POST", "/api/dora/chat", { query: userQuery });
            return await res.json();
        },
        onSuccess: (data) => {
            setMessages((prev) => [
                ...prev,
                { role: "dora", content: data.answer, sources: data.sources },
            ]);
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to reach DORA. Please try again.",
                variant: "destructive",
            });
            setMessages((prev) => [
                ...prev,
                { role: "dora", content: "I'm sorry, I encountered an error connecting to the research database." },
            ]);
        },
    });

    const handleSend = () => {
        if (!query.trim()) return;

        const userMsg: Message = { role: "user", content: query };
        setMessages((prev) => [...prev, userMsg]);
        mutation.mutate(query);
        setQuery("");
    };

    if (!isOpen && !embedded) return null;

    const Container = embedded ? "div" : "div";
    const containerClass = embedded
        ? "flex flex-col h-full bg-background"
        : "fixed bottom-6 right-6 z-50 w-[400px] shadow-2xl animate-in slide-in-from-bottom-10 duration-300";

    const cardClass = embedded
        ? "flex flex-col h-full border-0 bg-background"
        : "flex flex-col h-[600px] border-primary/20 bg-background/95 backdrop-blur-sm";

    return (
        <Container className={containerClass}>
            <Card className={cardClass}>
                {/* Header - Hidden in embedded or simplified */}
                {!embedded && (
                    <div className="flex items-center justify-between p-4 border-b bg-primary text-primary-foreground rounded-t-lg">
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-white/20 flex items-center justify-center">
                                <BookOpen className="size-4" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-sm">DORA Assistant</h3>
                                <p className="text-xs text-primary-foreground/80">Research & Insights</p>
                            </div>
                        </div>
                        <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-white/20" onClick={onClose}>
                            <X className="size-4" />
                        </Button>
                    </div>
                )}

                {/* Chat Area */}
                <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                            >
                                <Avatar className="size-8 mt-1">
                                    {msg.role === "dora" ? (
                                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">AI</AvatarFallback>
                                    ) : (
                                        <AvatarFallback>JD</AvatarFallback>
                                    )}
                                </Avatar>
                                <div
                                    className={`rounded-lg p-3 text-sm max-w-[85%] ${msg.role === "user"
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-foreground border border-border"
                                        }`}
                                >
                                    <p className="whitespace-pre-wrap">{msg.content}</p>
                                    {msg.sources && (
                                        <div className="mt-2 pt-2 border-t border-border/20 text-xs opacity-90">
                                            <div className="font-semibold mb-1 flex items-center gap-1">
                                                <UploadCloud className="size-3" /> Sources:
                                            </div>
                                            <ul className="list-disc pl-4 space-y-0.5">
                                                {msg.sources.map((src, i) => (
                                                    <li key={i}>{src}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {mutation.isPending && (
                            <div className="flex gap-3">
                                <Avatar className="size-8 mt-1">
                                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">AI</AvatarFallback>
                                </Avatar>
                                <div className="bg-muted rounded-lg p-3 max-w-[80%] flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2 className="size-4 animate-spin" />
                                    Analyzing research hub...
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                {/* Input Area */}
                <div className="p-4 border-t bg-muted/20">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Ask about funds, markets, or policies..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSend()}
                            className="bg-background"
                        />
                        <Button size="icon" onClick={handleSend} disabled={mutation.isPending || !query.trim()}>
                            <Send className="size-4" />
                        </Button>
                    </div>
                    <div className="mt-2 text-[10px] text-center text-muted-foreground">
                        DORA researches across all connected internal documents (PDFs, PPTs).
                    </div>
                </div>
            </Card>
        </Container>
    );
}
