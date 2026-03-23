import { X, Shield, CheckCircle, Clock, FileText, QrCode, Paperclip, Eye, ExternalLink, Download, File, Archive, Mail, Image } from "lucide-react";
import type { ZRAInvoice, ZRAInvoiceStatus, DocumentAttachment } from "@/data/fleetData";
import { useToast } from "@/hooks/use-toast";

const STATUS_STYLES: Record<ZRAInvoiceStatus, { bg: string; text: string }> = {
  Draft: { bg: "bg-muted", text: "text-muted-foreground" },
  Submitted: { bg: "bg-nexuz-amber/15 border-nexuz-amber/20", text: "text-nexuz-amber" },
  Validated: { bg: "bg-nexuz-green/15 border-nexuz-green/20", text: "text-nexuz-green" },
  Cancelled: { bg: "bg-nexuz-red/15 border-nexuz-red/20", text: "text-nexuz-red" },
};

const ATTACHMENT_ICONS: Record<string, React.ElementType> = {
  pdf: File, zip: Archive, eml: Mail, jpg: Image, png: Image,
};

interface InvoiceDetailPanelProps {
  invoice: ZRAInvoice;
  onClose: () => void;
  onSubmitZRA: (inv: ZRAInvoice) => void;
  onViewAttachment: (att: DocumentAttachment) => void;
  onClickRef: (ref: string) => void;
  format: (n: number) => string;
  maskTruckId: (id: string) => string;
}

const InvoiceDetailPanel = ({ invoice, onClose, onSubmitZRA, onViewAttachment, onClickRef, format, maskTruckId }: InvoiceDetailPanelProps) => {
  const ss = STATUS_STYLES[invoice.status];
  const isRefClickable = invoice.linkedRef.startsWith("SI-") || invoice.linkedRef.startsWith("PI-") || invoice.linkedRef.startsWith("CN-") || invoice.linkedRef.startsWith("DN-");

  return (
    <>
      <div className="fixed inset-0 z-50 lg:hidden flex items-end justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
        <div className="w-full max-h-[90vh] overflow-y-auto rounded-t-2xl border border-border bg-card shadow-2xl p-5 animate-fade-in" onClick={e => e.stopPropagation()}>
          <InvoiceDetailContent invoice={invoice} ss={ss} isRefClickable={isRefClickable} onClose={onClose} onSubmitZRA={onSubmitZRA} onViewAttachment={onViewAttachment} onClickRef={onClickRef} format={format} maskTruckId={maskTruckId} />
        </div>
      </div>
      <div className="hidden lg:block fixed right-0 top-0 bottom-0 z-50 w-[480px] border-l border-border bg-card shadow-2xl overflow-y-auto animate-fade-in">
        <div className="p-6">
          <InvoiceDetailContent invoice={invoice} ss={ss} isRefClickable={isRefClickable} onClose={onClose} onSubmitZRA={onSubmitZRA} onViewAttachment={onViewAttachment} onClickRef={onClickRef} format={format} maskTruckId={maskTruckId} />
        </div>
      </div>
      <div className="hidden lg:block fixed inset-0 z-40 bg-background/40 backdrop-blur-sm" onClick={onClose} />
    </>
  );
};

const InvoiceDetailContent = ({ invoice, ss, isRefClickable, onClose, onSubmitZRA, onViewAttachment, onClickRef, format, maskTruckId }: {
  invoice: ZRAInvoice;
  ss: { bg: string; text: string };
  isRefClickable: boolean;
  onClose: () => void;
  onSubmitZRA: (inv: ZRAInvoice) => void;
  onViewAttachment: (att: DocumentAttachment) => void;
  onClickRef: (ref: string) => void;
  format: (n: number) => string;
  maskTruckId: (id: string) => string;
}) => {
  const { toast } = useToast();

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield size={14} className="text-nexuz-green" />
            <h2 className="font-display text-lg font-bold text-foreground">{invoice.invoiceNumber}</h2>
          </div>
          <p className="text-xs text-muted-foreground">{invoice.counterparty} · {invoice.description}</p>
        </div>
        <button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
      </div>

      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border ${ss.bg} ${ss.text}`}>
          {invoice.status === "Validated" && <CheckCircle size={10} />}
          {invoice.status === "Submitted" && <Clock size={10} />}
          {invoice.status}
        </span>
        <span className="rounded bg-muted px-2 py-0.5 text-[10px] font-bold text-foreground">{invoice.type}</span>
        {invoice.truckId && (
          <span className="font-mono text-[10px] text-muted-foreground bg-muted rounded px-1.5 py-0.5">{maskTruckId(invoice.truckId)}</span>
        )}
        {invoice.type === "SI" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-nexuz-green/10 border border-nexuz-green/20 px-2 py-0.5 text-[10px] font-bold text-nexuz-green">
            <Paperclip size={8} /> POD attached
          </span>
        )}
      </div>

      <div className="rounded-xl bg-muted/50 p-4 space-y-2.5 border border-border mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Net Amount</span>
          <span className="font-mono font-bold text-foreground">{format(invoice.amount)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">VAT ({invoice.vatRate}%)</span>
          <span className="font-mono font-bold text-nexuz-amber">{format(invoice.vat)}</span>
        </div>
        <div className="flex justify-between text-sm border-t border-border pt-2.5">
          <span className="font-medium text-foreground">Total (incl. VAT)</span>
          <span className="font-mono text-lg font-bold text-primary">{format(invoice.totalWithVat)}</span>
        </div>
      </div>

      {invoice.type === "PI" && (invoice.supplierInvoiceNumber || invoice.supplierVatNumber) && (
        <div className="rounded-xl border border-border bg-muted/30 p-4 mb-4">
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2">Supplier Details</h4>
          <div className="grid grid-cols-2 gap-3">
            {invoice.supplierInvoiceNumber && (
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">Supplier Invoice #</p>
                <p className="font-mono text-sm font-bold text-foreground">{invoice.supplierInvoiceNumber}</p>
              </div>
            )}
            {invoice.supplierVatNumber && (
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">VAT / TPIN</p>
                <p className="font-mono text-sm font-bold text-foreground">{invoice.supplierVatNumber}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-nexuz-green/30 bg-nexuz-green/5 p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Shield size={14} className="text-nexuz-green" />
          <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">ZRA Smart Invoice</h4>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">ZRA Invoice ID</p>
            <p className="font-mono text-sm font-bold text-foreground">{invoice.zraInvoiceId}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">QR Reference</p>
            <div className="flex items-center gap-1">
              <QrCode size={12} className="text-nexuz-green" />
              <p className="font-mono text-sm font-bold text-foreground">{invoice.zraQrRef}</p>
            </div>
          </div>
        </div>
      </div>

      {invoice.attachments.length > 0 && (
        <div className="rounded-xl border border-border bg-muted/30 p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Paperclip size={14} className="text-primary" />
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Attachments ({invoice.attachments.length})</h4>
          </div>
          <div className="space-y-2">
            {invoice.attachments.map((att, idx) => {
              const Icon = ATTACHMENT_ICONS[att.type] || File;
              return (
                <button key={idx} onClick={() => onViewAttachment(att)} className="w-full flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-left transition hover:border-primary/30 hover:bg-primary/5 group">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10"><Icon size={14} className="text-primary" /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">{att.name}</p>
                    <p className="text-[10px] text-muted-foreground">{att.label} · {att.size}</p>
                  </div>
                  <Eye size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-muted/30 p-4 mb-4">
        <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">Audit Trail</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-nexuz-green" />
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">Created</p>
              <p className="text-[10px] text-muted-foreground">{invoice.createdAt}</p>
            </div>
          </div>
          {invoice.submittedAt && (
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-nexuz-amber" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">Submitted to ZRA</p>
                <p className="text-[10px] text-muted-foreground">{invoice.submittedAt}</p>
              </div>
            </div>
          )}
          {invoice.validatedAt && (
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-nexuz-green" />
              <div className="flex-1">
                <p className="text-xs font-medium text-foreground">Validated by ZRA</p>
                <p className="text-[10px] text-muted-foreground">{invoice.validatedAt}</p>
              </div>
            </div>
          )}
          {!invoice.submittedAt && (
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
              <p className="text-[10px] text-muted-foreground italic">Awaiting submission</p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-muted/30 p-4 mb-4">
        <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2">Linked Reference</h4>
        <div className="flex items-center justify-between">
          <div>
            {isRefClickable ? (
              <button onClick={() => onClickRef(invoice.linkedRef)} className="text-sm font-medium text-primary flex items-center gap-1.5 hover:underline transition">
                <ExternalLink size={12} />{invoice.linkedRef}
              </button>
            ) : (
              <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                <ExternalLink size={12} className="text-primary" />{invoice.linkedRef}
              </p>
            )}
            <p className="text-[10px] text-muted-foreground">{invoice.linkedRefType}</p>
          </div>
          {invoice.route && (
            <span className="text-[10px] text-muted-foreground bg-muted rounded px-2 py-0.5">{invoice.route}</span>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        {invoice.status === "Draft" && (
          <button onClick={() => { onSubmitZRA(invoice); onClose(); }} className="flex-1 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110">
            Submit to ZRA
          </button>
        )}
        <button onClick={() => { toast({ title: "PDF Generated", description: `${invoice.invoiceNumber} exported as PDF with ZRA QR code.` }); }} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition flex items-center gap-1.5">
          <Download size={14} /> PDF
        </button>
        <button onClick={onClose} className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition">Close</button>
      </div>
    </>
  );
};

export default InvoiceDetailPanel;
