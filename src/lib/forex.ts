export const CURRENCY_PAIRS = [
  "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD", "USD/CAD", "NZD/USD",
  "EUR/GBP", "EUR/JPY", "GBP/JPY", "AUD/JPY", "EUR/AUD", "GBP/CHF"
];

export const ACCOUNT_CURRENCIES = ["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD"];

// In a real app, these would be fetched from a live data API.
// These are mock rates relative to USD.
const MOCK_RATES_TO_USD: { [key: string]: number } = {
  USD: 1.0,
  EUR: 1.08, // 1 EUR = 1.08 USD
  GBP: 1.27,
  JPY: 1 / 157,
  CHF: 1.12,
  AUD: 0.66,
  CAD: 0.73,
};

const getRate = (from: string, to: string): number => {
  const fromRateInUsd = MOCK_RATES_TO_USD[from];
  const toRateInUsd = MOCK_RATES_TO_USD[to];
  
  if (!fromRateInUsd || !toRateInUsd) {
    throw new Error(`Cannot find conversion rate for ${from} to ${to}.`);
  }
  
  return fromRateInUsd / toRateInUsd;
};

interface CalculationParams {
  accountBalance: number;
  riskPercentage: number;
  stopLoss: number;
  currencyPair: string;
  accountCurrency: string;
}

export function calculatePositionSize({
  accountBalance,
  riskPercentage,
  stopLoss,
  currencyPair,
  accountCurrency,
}: CalculationParams) {
  if (accountBalance <= 0 || riskPercentage <= 0 || stopLoss <= 0) {
    return null;
  }
  
  const riskAmountInAccountCurrency = accountBalance * (riskPercentage / 100);

  const [_, quoteCurrency] = currencyPair.split('/');
  
  const isJpyPair = quoteCurrency === 'JPY';
  const pipDecimalPosition = isJpyPair ? 0.01 : 0.0001;
  const unitsPerLot = 100000;
  
  // The value of a single pip for a standard lot, expressed in the quote currency.
  // For EUR/USD, this is 10 USD. For USD/JPY, this is 1000 JPY.
  const pipValuePerLotInQuoteCurrency = pipDecimalPosition * unitsPerLot;

  const quoteToAccountRate = getRate(quoteCurrency, accountCurrency);

  // The value of a single pip for a standard lot, converted to the account currency.
  const pipValuePerLotInAccountCurrency = pipValuePerLotInQuoteCurrency * quoteToAccountRate;
  
  if (pipValuePerLotInAccountCurrency <= 0) return null;

  // The amount of money risked per pip for the final position size
  const valuePerPip = riskAmountInAccountCurrency / stopLoss;

  // Lot Size = (Value per Pip for our Position) / (Value per Pip for a Standard Lot)
  const lotSize = valuePerPip / pipValuePerLotInAccountCurrency;
  
  return {
    lotSize,
    riskAmount: riskAmountInAccountCurrency,
    valuePerPip,
  };
}

export function getCurrencySymbol(currency: string): string {
    const symbols: { [key: string]: string } = {
        USD: "$",
        EUR: "€",
        GBP: "£",
        JPY: "¥",
        CHF: "Fr",
        AUD: "A$",
        CAD: "C$",
    };
    return symbols[currency] || "$";
}
