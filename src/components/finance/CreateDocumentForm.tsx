import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { ZRAInvoiceType } from "@/data/fleetData";

interface CreateDocumentFormProps {
  type: ZRAInvoiceType;
  typeLabel: string;
  prefix: string;
  onClose: () => void;
  onCreate: (data: any) => void;
  format: (n: number) => string;
}

const CreateDocumentForm = ({ type, typeLabel, prefix, onClose, onCreate, format }: CreateDocumentFormProps) => {
  const [counterparty, setCounterparty] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [linkedRef, setLinkedRef] = useState("");
  const [supplierInvNum, setSupplierInvNum] = useState("");
  const [supplierVat, setSupplierVat] = useState("");

  const parsedAmount = parseFloat(amount) || 0;
  const vat = parsedAmount * 0.16;

  return (
    <div className="mb-5 rounded-xl border-2 border-primary/30 bg-card p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Plus size={14} className="text-primary" />
          <h3 className="font-display text-sm font-bold text-foreground">Create {typeLabel}</h3>
          <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-mono font-bold text-muted-foreground">{type}-{prefix}-YYYYMMDD-SEQ</span>
        </div>
        <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{type === "PI" ? "Supplier" : "Customer"}</label>
          <input value={counterparty} onChange={e => setCounterparty(e.target.value)} placeholder={type === "PI" ? "e.g. XYZ Spares Ltd" : "e.g. ABC Mining Ltd"} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Linked Reference</label>
          <input value={linkedRef} onChange={e => setLinkedRef(e.target.value)} placeholder={type === "CN" || type === "DN" ? "e.g. SI-AFR-20260308-001" : type === "PI" ? "e.g. PO-2607" : "e.g. J005"} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Net Amount</label>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="0.00" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
          {parsedAmount > 0 && (
            <p className="mt-1 text-[10px] text-muted-foreground">VAT (16%): {format(vat)} · Total: {format(parsedAmount + vat)}</p>
          )}
        </div>
        <div>
          <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</label>
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Purpose / details" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
        </div>
        {type === "PI" && (
          <>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Supplier Invoice #</label>
              <input value={supplierInvNum} onChange={e => setSupplierInvNum(e.target.value)} placeholder="e.g. MS-INV-2026-0200" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Supplier VAT / TPIN</label>
              <input value={supplierVat} onChange={e => setSupplierVat(e.target.value)} placeholder="e.g. TPIN-1001234567" className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50" />
            </div>
          </>
        )}
      </div>
      <div className="mt-4 flex items-center gap-3">
        <button
          onClick={() => {
            if (!counterparty || !parsedAmount) return;
            onCreate({ counterparty, amount: parsedAmount, description, linkedRef, supplierInvoiceNumber: supplierInvNum || undefined, supplierVatNumber: supplierVat || undefined });
          }}
          disabled={!counterparty || !parsedAmount}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:brightness-110 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Create {typeLabel}
        </button>
        <button onClick={onClose} className="rounded-xl border border-border px-4 py-2.5 text-sm text-muted-foreground hover:bg-muted transition">Cancel</button>
        <p className="text-[10px] text-muted-foreground ml-auto">ZRA ID assigned automatically · Attachments can be added after creation</p>
      </div>
    </div>
  );
};

export default CreateDocumentForm;
