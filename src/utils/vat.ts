import { InvoiceFormData, InvoiceTotals } from '../types/invoice';
import { Lang, t } from './translations';

export const VAT_RATE = 10;

export const TOURIST_TAX_VAT_RATE = 0;

export const vatLabels: Record<
  Lang,
  { vat: string; vatPercent: string; net: string; gross: string; sum: string }
> = {
  de: { vat: 'MwSt.', vatPercent: 'MwSt. %', net: 'Netto', gross: 'Brutto', sum: 'Gesamtbetrag' },
  en: { vat: 'VAT', vatPercent: 'VAT %', net: 'Net', gross: 'Gross', sum: 'Total amount' },
};

export interface VatAmounts {
  net: number;
  vat: number;
  gross: number;
}

export interface VatLine extends VatAmounts {
  key: string;
  description: string;
  qty: string | number;
  unit: string;
  unitPrice: number;
  rate: number;
}

export interface VatGroup extends VatAmounts {
  rate: number;
}

const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
const num = (v: unknown) => parseFloat(String(v || '0')) || 0;

export const splitGross = (value: number, rate: number): VatAmounts => {
  const gross = round2(value);
  const net = round2(gross / (1 + rate / 100));
  return { net, vat: round2(gross - net), gross };
};

const sumAmounts = (items: VatAmounts[]): VatAmounts => ({
  net: round2(items.reduce((s, i) => s + i.net, 0)),
  vat: round2(items.reduce((s, i) => s + i.vat, 0)),
  gross: round2(items.reduce((s, i) => s + i.gross, 0)),
});

export const getVatLines = (
  form: InvoiceFormData,
  totals: InvoiceTotals,
  lang: Lang
): VatLine[] => {
  const { touristTax, extraItems } = form;
  const tr = t[lang];
  const lines: VatLine[] = [];

  if (touristTax.nights && touristTax.persons) {
    lines.push(
      {
        key: 'overnight',
        description: tr.overnight,
        qty: touristTax.nights,
        unit: tr.nights,
        unitPrice: num(touristTax.price),
        rate: VAT_RATE,
        ...splitGross(totals.ubernachtungTotal, VAT_RATE),
      },
      {
        key: 'touristTax',
        description: `${lang === 'de' ? 'Aufenthaltsabgabe' : tr.touristTax} ${touristTax.persons} ${tr.persons}`,
        qty: touristTax.nights,
        unit: tr.nightsPers,
        unitPrice: num(touristTax.pricePerNight),
        rate: TOURIST_TAX_VAT_RATE,
        ...splitGross(totals.touristTaxTotal, TOURIST_TAX_VAT_RATE),
      }
    );
  }

  extraItems
    .filter(i => i.name)
    .forEach(item =>
      lines.push({
        key: `item-${item.id}`,
        description: item.name,
        qty: item.qty,
        unit: tr.pieces,
        unitPrice: num(item.price),
        rate: VAT_RATE,
        ...splitGross(num(item.qty) * num(item.price), VAT_RATE),
      })
    );

  return lines;
};

export const getVatSum = (lines: VatLine[]): VatAmounts => sumAmounts(lines);

export const getVatGroups = (lines: VatLine[], totals: InvoiceTotals): VatGroup[] => {
  const rates = Array.from(new Set(lines.map(l => l.rate))).sort((a, b) => a - b);
  const groups = rates.map(rate => ({
    rate,
    ...sumAmounts(lines.filter(l => l.rate === rate)),
  }));

  if (!(totals.discountVal > 0) || !(totals.subtotal > 0)) return groups;

  const factor = totals.total / totals.subtotal;
  let rest = round2(totals.total);
  return groups.map((g, i) => {
    const gross = i === groups.length - 1 ? rest : round2(g.gross * factor);
    rest = round2(rest - gross);
    return { rate: g.rate, ...splitGross(gross, g.rate) };
  });
};
