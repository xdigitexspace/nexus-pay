import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Building2, Store, Star, Trash2, Loader2, Info,
  CopyIcon, CheckIcon, Landmark, BadgeCheck, ChevronDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "") + "/../api";

const channelSchema = z.object({
  channelType:   z.enum(["till", "bank_account"]),
  channelName:   z.string().min(2, "Channel label is required"),
  accountNumber: z.string().min(4, "Account number is too short").max(50),
  accountName:   z.string().min(2, "Account / business name is required"),
  bankName:      z.string().min(2, "Bank name is required").optional().or(z.literal("")),
  bankCode:      z.string().optional(),
  isDefault:     z.boolean().optional(),
});

type ChannelForm = z.infer<typeof channelSchema>;

interface Channel {
  id: number; channelId: number; channelType: "till" | "bank_account";
  channelName: string; accountNumber: string; accountName: string;
  bankName?: string; bankCode?: string; isDefault: boolean; isActive: boolean; createdAt: string;
}

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("token") ?? ""}` });

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button onClick={copy} className="ml-1 text-muted-foreground hover:text-primary transition-colors">
      {copied ? <CheckIcon className="w-3.5 h-3.5 text-green-500" /> : <CopyIcon className="w-3.5 h-3.5" />}
    </button>
  );
}

export default function Channels() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data: channels = [], isLoading } = useQuery<Channel[]>({
    queryKey: ["channels"],
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/channels`, { headers: authHeader() });
      if (!r.ok) throw new Error("Failed to load channels");
      return r.json();
    },
  });

  const addMutation = useMutation({
    mutationFn: async (values: ChannelForm) => {
      const r = await fetch(`${API_BASE}/channels`, {
        method: "POST",
        headers: { ...authHeader(), "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!r.ok) { const e = await r.json(); throw new Error(e.message ?? "Failed"); }
      return r.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["channels"] }); setIsAddOpen(false); form.reset(); toast({ title: "Channel added" }); },
    onError: (e: Error) => toast({ title: "Failed", description: e.message, variant: "destructive" }),
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`${API_BASE}/channels/${id}/default`, { method: "POST", headers: authHeader() });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["channels"] }); toast({ title: "Default channel updated" }); },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`${API_BASE}/channels/${id}`, { method: "DELETE", headers: authHeader() });
      if (!r.ok) throw new Error("Failed");
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["channels"] }); setDeleteId(null); toast({ title: "Channel removed" }); },
  });

  const form = useForm<ChannelForm>({
    resolver: zodResolver(channelSchema),
    defaultValues: { channelType: "till", channelName: "", accountNumber: "", accountName: "", bankName: "", bankCode: "" },
  });
  const watchType = form.watch("channelType");

  return (
    <div className="space-y-5 px-1 sm:px-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Settlement Channels</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Add a Till or Bank Account. Reference by <code className="bg-muted px-1 rounded text-xs">channel_id</code> in your API calls.
          </p>
        </div>
        <Button onClick={() => setIsAddOpen(true)} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> Add Channel
        </Button>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3 text-blue-800 text-sm">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-blue-500" />
        <div>
          <p className="font-semibold mb-1">How channels work</p>
          <p>Each channel has a unique <strong>Channel ID</strong>. Pass <code className="bg-blue-100 px-1 rounded text-xs">channel_id</code> in your STK Push request to route funds to that channel. Omit it to use the default channel. Funds go <em>directly</em> to your Till or Bank — nothing passes through NexusPay.</p>
        </div>
      </div>

      {/* Channel list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : channels.length === 0 ? (
        <Card className="border-dashed bg-gray-50/50">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Landmark className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No channels yet</h3>
            <p className="text-sm text-muted-foreground max-w-sm mt-1 mb-4">
              Add a Till or Bank Account to start receiving payments.
            </p>
            <Button onClick={() => setIsAddOpen(true)}>Add First Channel</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {channels.map((ch) => (
            <Card key={ch.id} className={`relative transition-all ${ch.isDefault ? "border-primary ring-1 ring-primary" : ""}`}>
              {ch.isDefault && (
                <div className="absolute -top-3 -right-3 bg-primary text-white p-1.5 rounded-full shadow-sm">
                  <Star className="w-4 h-4 fill-current" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary shrink-0">
                    {ch.channelType === "till" ? <Store className="w-5 h-5" /> : <Building2 className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <CardTitle className="text-base truncate">{ch.channelName}</CardTitle>
                    <CardDescription className="uppercase text-xs tracking-wider font-semibold mt-0.5">
                      {ch.channelType === "till" ? "Buy Goods Till" : "Bank Account"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Channel ID badge — key for API usage */}
                <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-md px-3 py-2">
                  <BadgeCheck className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs text-muted-foreground">Channel ID</span>
                  <span className="font-mono font-bold text-primary ml-auto">{ch.channelId}</span>
                  <CopyButton value={String(ch.channelId)} />
                </div>

                <div className="bg-muted/50 rounded-md px-3 py-2 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Account Number</span>
                    <div className="flex items-center font-mono text-sm font-medium">
                      {ch.accountNumber}
                      <CopyButton value={ch.accountNumber} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Account Name</span>
                    <span className="text-sm">{ch.accountName}</span>
                  </div>
                  {ch.channelType === "bank_account" && ch.bankName && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">Bank</span>
                      <span className="text-sm">{ch.bankName}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {!ch.isDefault && (
                    <Button variant="outline" size="sm" className="flex-1 text-xs"
                      onClick={() => setDefaultMutation.mutate(ch.id)}
                      disabled={setDefaultMutation.isPending}>
                      Set Default
                    </Button>
                  )}
                  <Button variant="ghost" size="sm"
                    className={`text-destructive hover:bg-destructive/10 hover:text-destructive text-xs ${ch.isDefault ? "w-full" : ""}`}
                    onClick={() => setDeleteId(ch.id)}>
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Channel Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="w-[95vw] max-w-md rounded-xl">
          <DialogHeader>
            <DialogTitle>Add Settlement Channel</DialogTitle>
            <DialogDescription>Add a Till Number or Bank Account where funds will settle.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((v) => addMutation.mutate(v))} className="space-y-4">
              <FormField control={form.control} name="channelType" render={({ field }) => (
                <FormItem>
                  <FormLabel>Channel Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="till"><span className="flex items-center gap-2"><Store className="w-4 h-4" /> Buy Goods Till Number</span></SelectItem>
                      <SelectItem value="bank_account"><span className="flex items-center gap-2"><Building2 className="w-4 h-4" /> Bank Account</span></SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="channelName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Channel Label</FormLabel>
                  <FormControl><Input placeholder="e.g. Main Branch, HQ Till" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="accountNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>{watchType === "till" ? "Till Number" : "Account Number"}</FormLabel>
                  <FormControl><Input placeholder={watchType === "till" ? "e.g. 123456" : "e.g. 0123456789"} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="accountName" render={({ field }) => (
                <FormItem>
                  <FormLabel>{watchType === "till" ? "Business Name" : "Account Holder Name"}</FormLabel>
                  <FormControl><Input placeholder="e.g. Acme Ltd" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {watchType === "bank_account" && (
                <>
                  <FormField control={form.control} name="bankName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Name</FormLabel>
                      <FormControl><Input placeholder="e.g. Equity Bank, KCB, Cooperative" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="bankCode" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Code <span className="text-muted-foreground text-xs">(optional)</span></FormLabel>
                      <FormControl><Input placeholder="e.g. 063" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </>
              )}
              <DialogFooter className="gap-2">
                <Button variant="outline" type="button" onClick={() => setIsAddOpen(false)} className="flex-1 sm:flex-none">Cancel</Button>
                <Button type="submit" disabled={addMutation.isPending} className="flex-1 sm:flex-none">
                  {addMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Add Channel
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent className="w-[95vw] max-w-md rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Channel?</AlertDialogTitle>
            <AlertDialogDescription>
              This channel will be removed. Existing transactions won't be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="flex-1 sm:flex-none">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); deleteMutation.mutate(deleteId!); }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 flex-1 sm:flex-none"
              disabled={deleteMutation.isPending}>
              {deleteMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
