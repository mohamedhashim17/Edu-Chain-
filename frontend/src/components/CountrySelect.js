import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

const COUNTRIES = [
  { code: "US", name: "United States", currency: "USD", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", currency: "GBP", flag: "🇬🇧" },
  { code: "EU", name: "European Union", currency: "EUR", flag: "🇪🇺" },
  { code: "IN", name: "India", currency: "INR", flag: "🇮🇳" },
  { code: "CA", name: "Canada", currency: "CAD", flag: "🇨🇦" },
  { code: "AU", name: "Australia", currency: "AUD", flag: "🇦🇺" },
  { code: "JP", name: "Japan", currency: "JPY", flag: "🇯🇵" },
  { code: "CN", name: "China", currency: "CNY", flag: "🇨🇳" }
];

export const getCurrencySymbol = (currency) => {
  const symbols = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    INR: "₹",
    CAD: "C$",
    AUD: "A$",
    JPY: "¥",
    CNY: "¥"
  };
  return symbols[currency] || "$";
};

export const getCountryByCode = (code) => {
  return COUNTRIES.find(c => c.code === code) || COUNTRIES[0];
};

export default function CountrySelect({ value, onChange, label = "Country" }) {
  const selectedCountry = COUNTRIES.find(c => c.code === value) || COUNTRIES[0];

  return (
    <div className="space-y-2">
      {label && <label className="text-sm font-medium">{label}</label>}
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="h-12">
          <SelectValue>
            <span className="flex items-center gap-2">
              <span className="text-xl">{selectedCountry.flag}</span>
              <span>{selectedCountry.name} ({selectedCountry.currency})</span>
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {COUNTRIES.map((country) => (
            <SelectItem key={country.code} value={country.code}>
              <span className="flex items-center gap-2">
                <span className="text-xl">{country.flag}</span>
                <span>{country.name} ({country.currency})</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export { COUNTRIES };
