import { useUserSettings, useUpdateUserSettings } from "@/hooks/use-user-settings";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSettingsSchema } from "@shared/schema";
import { z } from "zod";
import { Save, Loader2, DollarSign, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const schema = insertUserSettingsSchema.pick({
    costPerPod: true,
    puffsPerPod: true,
    currency: true,
}).extend({
    // Handle form input as string, convert to number for API
    costPerPod: z.coerce.number().min(0),
    puffsPerPod: z.coerce.number().min(1),
});

type FormValues = z.infer<typeof schema>;

export default function Settings() {
  const { data: settings, isLoading } = useUserSettings();
  const { mutate: updateSettings, isPending } = useUpdateUserSettings();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      costPerPod: 500,
      puffsPerPod: 300,
      currency: "USD",
    },
  });

  // Load existing settings into form
  useEffect(() => {
    if (settings) {
      form.reset({
        costPerPod: settings.costPerPod || 500,
        puffsPerPod: settings.puffsPerPod || 300,
        currency: settings.currency || "USD",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: FormValues) => {
    updateSettings(data, {
        onSuccess: () => {
            toast({
                title: "Settings Saved",
                description: "Your preferences have been updated.",
            });
        }
    });
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-display">Settings</h1>
        <p className="text-muted-foreground">Configure your tracking preferences</p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-border">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Cost Tracking
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Cost per Pod/Pack (Cents)</label>
                        <input
                            {...form.register("costPerPod")}
                            type="number"
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                        <p className="text-xs text-muted-foreground">Enter 1500 for $15.00</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Average Puffs per Pod/Pack</label>
                        <input
                            {...form.register("puffsPerPod")}
                            type="number"
                            className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                        />
                    </div>
                </div>
            </div>

            <hr className="border-slate-100" />

            <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Quit Date
                </h3>
                <div className="p-4 bg-secondary/30 rounded-xl text-sm text-slate-600">
                    Your quit date is automatically set to the day you created your account.
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={isPending}
                    className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-primary/25 transition-all flex items-center gap-2 disabled:opacity-70"
                >
                    {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    Save Changes
                </button>
            </div>
        </form>
      </div>
    </div>
  );
}
