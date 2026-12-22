import React from 'react';
import { SenderInfo, RecipientInfo, InvoiceMeta, InvoiceFormData, InvoiceTotals } from '../types/invoice';
import { fmt, formatDate } from '../utils/invoice';
import { t, Lang } from '../utils/translations';
import { VatLine, VatGroup, getVatLines, getVatSum, getVatGroups, vatLabels } from '../utils/vat';
import '../styles/InvoicePreview.scss';

interface HeaderProps {
  sender: SenderInfo;
  meta: InvoiceMeta;
  lang: Lang;
}

const InvoiceHeader: React.FC<HeaderProps> = ({ sender, meta, lang }) => {
  const tr = t[lang];
  return(
  <div className="header">
    <div className="logoArea">
      <div className="companyName">
        <div className="logo-title">Wilena</div>
        <div className="logo-subtitle">apartments</div>
      </div>
      <div className="companySub">{sender.name}</div>
    </div>
    <div className="titleArea">
      <div className="title">{tr.invoice}</div>
      <div className="meta">
        {meta.invoiceNo && <>{tr.invoiceNo}: {meta.invoiceNo}<br /></>}
        {tr.date}: {formatDate(meta.date)}<br />
        {sender.email}
      </div>
    </div>
  </div>
)
};

interface AddressesProps {
  sender: SenderInfo;
  recipient: RecipientInfo;
  lang: Lang;
}

const InvoiceAddresses: React.FC<AddressesProps> = ({ sender, recipient, lang }) => {
  const recipientName =
    recipient.type === 'company'
      ? recipient.company || '—'
      : recipient.name || '—';

  const tr = t[lang];
  return (
    <div className="addresses">
      <div>
        <div className="addrLabel">{tr.from}</div>
        <div className="addrName">{sender.name || '—'}</div>
        <div className="addrDetail">
          {sender.company && <>{sender.company}<br /></>}
          {sender.address && <>{sender.address}<br /></>}
          {sender.city}
        </div>
      </div>
      <div>
        <div className="addrLabel">{tr.to}</div>
        <div className="addrName">{recipientName}</div>
        <div className="addrDetail">
          {recipient.type === 'person' && recipient.company && (
            <>{recipient.company}<br /></>
          )}
          {recipient.address && <>{recipient.address}<br /></>}
          {recipient.city}
        </div>
      </div>
    </div>
  );
};

interface TableProps {
  lines: VatLine[];
  lang: Lang;
}

const InvoiceTable: React.FC<TableProps> = ({ lines, lang }) => {
  const tr = t[lang];
  const vl = vatLabels[lang];
  const sum = getVatSum(lines);

  return (
    <table className="table">
      <thead>
        <tr>
          <th>{tr.pos}</th>
          <th>{tr.description}</th>
          <th>{tr.qty}</th>
          <th>{tr.unit}</th>
          <th className="num">{tr.unitPrice}</th>
          <th className="num">{vl.vatPercent}</th>
          <th className="num">{vl.net}</th>
          <th className="num">{vl.vat}</th>
          <th className="num">{vl.gross}</th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={line.key}>
            <td className="num">{index + 1}</td>
            <td>{line.description}</td>
            <td className="num">{line.qty}</td>
            <td>{line.unit}</td>
            <td className="num">{line.unitPrice.toFixed(2)}</td>
            <td className="num">{line.rate.toFixed(1)}%</td>
            <td className="num">{fmt(line.net)}</td>
            <td className="num">{fmt(line.vat)}</td>
            <td className="num">{fmt(line.gross)}</td>
          </tr>
        ))}
        {lines.length === 0 && (
          <tr>
            <td colSpan={9} className="empty">
              {tr.noItems}
            </td>
          </tr>
        )}
      </tbody>
      {lines.length > 0 && (
        <tfoot>
          <tr className="sumRow">
            <td colSpan={6}>{vl.sum}</td>
            <td className="num">{fmt(sum.net)}</td>
            <td className="num">{fmt(sum.vat)}</td>
            <td className="num">{fmt(sum.gross)}</td>
          </tr>
        </tfoot>
      )}
    </table>
  );
};

// ─── VAT summary ──────────────────────────────────────────────────────────────

interface VatSummaryProps {
  groups: VatGroup[];
  lang: Lang;
}

const InvoiceVatSummary: React.FC<VatSummaryProps> = ({ groups, lang }) => {
  const vl = vatLabels[lang];
  if (groups.length === 0) return null;

  return (
    <table className="vatSummary">
      <tbody>
        {groups.map(g => (
          <tr key={g.rate}>
            <td>{vl.vat} {g.rate}%</td>
            <td className="num">{fmt(g.vat)}</td>
            <td>{vl.net}:</td>
            <td className="num">{fmt(g.net)}</td>
            <td>{vl.gross}:</td>
            <td className="num">{fmt(g.gross)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

// ─── Totals ───────────────────────────────────────────────────────────────────

interface TotalsProps {
  totals: InvoiceTotals;
  discount: string;
  lang: Lang
}

const InvoiceTotalsBlock: React.FC<TotalsProps> = ({ totals, discount, lang }) => {
  const tr = t[lang];
  return(
  <div className="totalsWrap">
    <div className="totalsInner">
      {totals.discountVal > 0 && (
        <>
          <div className="totalRow">
            <span>{tr.subtotal}</span>
            <span>{fmt(totals.subtotal)}</span>
          </div>
          <div className={`totalRow discount`}>
            <span>{tr.discount} ({discount}%)</span>
            <span>−{fmt(totals.discountVal)}</span>
          </div>
        </>
      )}
      <div className={`totalRow final`}>
        <span>{tr.grandTotal}</span>
        <span>{fmt(totals.total)}</span>
      </div>
    </div>
  </div>
)
};

interface BankInfoProps {
  sender: SenderInfo;
}

const InvoiceBankInfo: React.FC<BankInfoProps> = ({ sender }) => {
  return(

  <div className="bank">
    <strong>{sender.company}</strong><br />
    <strong>{sender.name}</strong><br />
    {sender.bank}<br />
    IBAN: {sender.iban}<br />
    BIC: {sender.bic}
  </div>

)
};

// ─── Footer ───────────────────────────────────────────────────────────────────

interface FooterProps {
  sender: SenderInfo;
}

const InvoiceFooter: React.FC<FooterProps> = ({ sender }) => (

  <div className="footer">
    <div className="footerItem">
      <span className="dot" />
      {sender.phone}
    </div>
    <div className="footerItem">
      <span className="dot" />
      {sender.email}
    </div>
    <div className="footerItem">
      <span className="dot" />
      {sender.address}, {sender.city}
    </div>
  </div>

);

// ─── InvoicePreview (export) ──────────────────────────────────────────────────

interface Props {
  form: InvoiceFormData;
  totals: InvoiceTotals;
}

export const InvoicePreview: React.FC<Props> = ({ form, totals }) => {
  const lang: Lang = (form.meta.language ?? 'de') as Lang;
  const lines = getVatLines(form, totals, lang);
  const vatGroups = getVatGroups(lines, totals);
  return(
  <div className="invoice">
    <InvoiceHeader sender={form.sender} meta={form.meta}  lang={lang}/>
    <div className="body">
      <InvoiceAddresses sender={form.sender} recipient={form.recipient} lang={lang} />
      <div className="divider" />
      <InvoiceTable lines={lines} lang={lang} />
      <InvoiceTotalsBlock totals={totals} discount={form.discount} lang={lang} />
      <InvoiceBankInfo sender={form.sender} />
      <InvoiceVatSummary groups={vatGroups} lang={lang} />
    </div>
    <InvoiceFooter sender={form.sender} />
  </div>
)};
