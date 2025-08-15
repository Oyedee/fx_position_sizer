import { FxCalculator } from "@/components/fx-calculator";

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <div className="w-full max-w-6xl space-y-6">
        <header className="text-center">
          <h1 className="font-headline text-3xl font-bold tracking-tight text-primary sm:text-4xl md:text-5xl">
            FX Position Sizer
          </h1>
          <p className="mt-3 text-lg text-muted-foreground md:text-xl">
            Calculate your trade size with precision. Manage your risk effectively.
          </p>
        </header>
        
        <FxCalculator />

        <footer className="text-center text-sm text-muted-foreground">
          <p>
            Disclaimer: Calculations are based on simplified mock exchange rates. For live trading, please use figures from your broker.
          </p>
        </footer>
      </div>
    </main>
  );
}
