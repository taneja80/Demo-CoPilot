import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { insertGoalSchema, type InsertGoal } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";
import { useMarket } from "@/contexts/MarketContext";

export default function AddGoalDialog({ clientId }: { clientId: number }) {
    const { market } = useMarket();
    const [open, setOpen] = useState(false);
    const queryClient = useQueryClient();

    const form = useForm<InsertGoal>({
        resolver: zodResolver(insertGoalSchema),
        defaultValues: {
            clientId,
            name: "",
            targetAmount: "0",
            currentAmount: "0",
            targetDate: new Date().toISOString(),
            // @ts-ignore - type mismatch in schema definition vs form
            type: "retirement",
            priority: "medium",
            status: "on-track"
        }
    });

    const createGoalMutation = useMutation({
        mutationFn: api.createGoal,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['goals', clientId] });
            setOpen(false);
            form.reset();
            toast({
                title: "Goal Created",
                description: "Your new financial goal has been successfully added.",
            });
        },
        onError: (error) => {
            toast({
                title: "Error",
                description: "Failed to create goal. Please try again.",
                variant: "destructive"
            });
        }
    });

    const onSubmit = (data: InsertGoal) => {
        // Ensure numbers are strings for checks but handled correctly by schema? 
        // Schema expects decimal strings or numbers? Zod schema in shared/schema.ts usually handles coercion if set up, 
        // or we need to ensure we pass what matches `insertGoalSchema`.
        // The form passes strings from Input.
        createGoalMutation.mutate({
            ...data,
            clientId,
            targetAmount: data.targetAmount.toString(),
            currentAmount: data.currentAmount.toString()
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Goal
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Add New Financial Goal</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Goal Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g. Dream House" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select goal type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="retirement">Retirement</SelectItem>
                                            <SelectItem value="property">Real Estate / Property</SelectItem>
                                            <SelectItem value="education">Education</SelectItem>
                                            <SelectItem value="business">Business Capital</SelectItem>
                                            <SelectItem value="medical">Medical Emergency Fund</SelectItem>
                                            <SelectItem value="wedding">Wedding / Family Events</SelectItem>
                                            <SelectItem value="hajj">Hajj / Pilgrimage</SelectItem>
                                            <SelectItem value="vehicle">Vehicle Purchase</SelectItem>
                                            <SelectItem value="home_renovation">Home Renovation</SelectItem>
                                            <SelectItem value="migration">Migration / Relocation</SelectItem>
                                            <SelectItem value="family_support">Family Support / Remittance</SelectItem>
                                            <SelectItem value="travel">Travel / Vacation</SelectItem>
                                            <SelectItem value="emergency">Emergency Fund</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="targetAmount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Target Amount ({market.currency.symbol})</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="currentAmount"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Current Savings ({market.currency.symbol})</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="targetDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Target Date</FormLabel>
                                    <FormControl>
                                        <Input type="date"
                                            value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''}
                                            onChange={(e) => field.onChange(new Date(e.target.value).toISOString())}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="priority"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Priority</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select priority" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="high">High</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="low">Low</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button type="submit" className="w-full" disabled={createGoalMutation.isPending}>
                            {createGoalMutation.isPending ? "Creating..." : "Create Goal"}
                        </Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
