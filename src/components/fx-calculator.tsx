"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  CandlestickChart,
  WalletCards,
  Landmark,
  TrendingDown,
  TrendingUp,
  MoveHorizontal,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ACCOUNT_CURRENCIES,
  CURRENCY_PAIRS,
  calculatePositionSize,
  getCurrencySymbol,
} from "@/lib/forex";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  accountBalance: z.coerce
    .number({ invalid_type_error: "Must be a number" })
    .positive({ message: "Must be positive" }),
  riskPercentage: z.coerce
    .number()
    .min(0.1, "Min 0.1%")
    .max(100, "Max 100%"),
  rewardPercentage: z.coerce
    .number()
    .min(0.1, "Min 0.1%")
    .max(500, "Max 500%"),
  stopLoss: z.coerce
    .number()
    .positive({ message: "Must be positive" }),
  currencyPair: z.string().min(1, "Required"),
  accountCurrency: z.string().min(1, "Required"),
});

type FormValues = z.infer<typeof formSchema>;

interface CalculationResult {
  lotSize: number;
  riskAmount: number;
  valuePerPip: number;
}

export function FxCalculator() {
  const [results, setResults] = useState<CalculationResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      accountBalance: 6000,
      riskPercentage: 0.5,
      rewardPercentage: 1,
      stopLoss: 20,
      currencyPair: "EUR/USD",
      accountCurrency: "USD",
    },
    mode: "onChange",
  });

  const watchedValues = form.watch();

  useEffect(() => {
    const performCalculation = async () => {
      const isValid = await form.trigger();
      if (isValid) {
        setIsCalculating(true);
        try {
          const result = calculatePositionSize(watchedValues);
          setResults(result);
        } catch (error) {
          setResults(null);
          toast({
            variant: "destructive",
            title: "Calculation Error",
            description:
              error instanceof Error ? error.message : "An unknown error occurred.",
          });
        } finally {
          // Simulate calculation time for visual feedback
          setTimeout(() => setIsCalculating(false), 300);
        }
      } else {
        setResults(null);
      }
    };
    performCalculation();
  }, [JSON.stringify(watchedValues), form.trigger, toast]);

  const currencySymbol = getCurrencySymbol(watchedValues.accountCurrency);

  const renderResultItem = (
    label: string,
    value: string | number | undefined,
    dataTestId: string
  ) => (
    <div className="flex items-baseline justify-between">
      <p className="text-muted-foreground">{label}</p>
      {isCalculating ? (
        <Skeleton className="h-6 w-24" />
      ) : (
        <p className="text-lg font-semibold text-primary" data-testid={dataTestId}>
          {value}
        </p>
      )}
    </div>
  );

  return (
    <Card className="w-full shadow-lg">
      <CardContent className="p-4 md:p-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-12">
          {/* Input Form Column */}
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">Parameters</h2>
            <Form {...form}>
              <form className="space-y-6">
                <FormField
                  control={form.control}
                  name="accountBalance"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Balance</FormLabel>
                      <div className="relative">
                        <WalletCards className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          {...field}
                          type="number"
                          placeholder="e.g., 10000"
                          className="pl-10"
                        />
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="accountCurrency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Currency</FormLabel>
                      <div className="relative">
                        <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="pl-10">
                              <SelectValue placeholder="Select currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {ACCOUNT_CURRENCIES.map((currency) => (
                              <SelectItem key={currency} value={currency}>
                                {currency}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="riskPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Risk Percentage (%)</FormLabel>
                      <div className="relative">
                        <TrendingDown className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          {...field}
                          type="number"
                          placeholder="e.g., 1"
                          className="pl-10"
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <Slider
                        value={[field.value]}
                        onValueChange={(values) => field.onChange(values[0])}
                        min={0.1} max={5} step={0.1}
                        className="mt-3"
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="rewardPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reward Percentage (%)</FormLabel>
                      <div className="relative">
                        <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                          {...field}
                          type="number"
                          placeholder="e.g., 2"
                          className="pl-10"
                           onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <Slider
                        value={[field.value]}
                        onValueChange={(values) => field.onChange(values[0])}
                        min={0.1} max={10} step={0.1}
                        className="mt-3"
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="stopLoss"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stop Loss (pips)</FormLabel>
                        <div className="relative">
                          <MoveHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Input
                            {...field}
                            type="number"
                            placeholder="e.g., 20"
                            className="pl-10"
                          />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="currencyPair"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency Pair</FormLabel>
                        <div className="relative">
                          <CandlestickChart className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="pl-10">
                                <SelectValue placeholder="Select pair" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CURRENCY_PAIRS.map((pair) => (
                                <SelectItem key={pair} value={pair}>
                                  {pair}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </form>
            </Form>
          </div>

          {/* Results Column */}
          <div className="space-y-6 rounded-lg bg-secondary/40 p-6">
            <h2 className="text-2xl font-semibold">Position Details</h2>
            {results ? (
              <div className="space-y-5">
                {renderResultItem("Risk Amount", `${currencySymbol}${results.riskAmount.toFixed(2)}`, "risk-amount")}
                {renderResultItem(
                  "Potential Profit",
                  `${currencySymbol}${(results.riskAmount * (watchedValues.rewardPercentage / watchedValues.riskPercentage)).toFixed(2)}`,
                  "potential-profit"
                )}
                {renderResultItem("Risk/Reward Ratio", `1 : ${(watchedValues.rewardPercentage / watchedValues.riskPercentage).toFixed(1)}`, "risk-reward-ratio")}
                {renderResultItem("Value per Pip", `${currencySymbol}${results.valuePerPip.toFixed(2)}`, "value-per-pip")}
                <div className="!mt-8 flex items-baseline justify-between rounded-lg border border-primary/50 bg-primary/10 p-4">
                  <p className="text-lg font-bold text-primary">Lot Size</p>
                   {isCalculating ? (
                      <Skeleton className="h-8 w-28" />
                    ) : (
                      <p className="text-3xl font-bold text-primary" data-testid="lot-size">
                        {results.lotSize.toFixed(2)}
                      </p>
                    )}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/50 bg-background/50 p-8 text-center text-muted-foreground">
                  <p><Info className="mr-2 inline-block h-4 w-4"/>Enter valid parameters to see position details.</p>
                </div>
                 {renderResultItem("Risk Amount", "...", "risk-amount")}
                 {renderResultItem("Potential Profit", "...", "potential-profit")}
                 {renderResultItem("Risk/Reward Ratio", "...", "risk-reward-ratio")}
                 {renderResultItem("Value per Pip", "...", "value-per-pip")}
                 <div className="!mt-8 flex items-baseline justify-between rounded-lg border border-primary/50 bg-primary/10 p-4">
                   <p className="text-lg font-bold text-primary">Lot Size</p>
                   <Skeleton className="h-8 w-28" />
                 </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
