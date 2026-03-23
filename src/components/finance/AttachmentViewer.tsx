import { X, Download, ExternalLink, File, Archive, Mail, Image } from "lucide-react";
import type { DocumentAttachment } from "@/data/fleetData";

const ATTACHMENT_ICONS: Record<string, React.ElementType> = {
  pdf: File, zip: Archive, eml: Mail, jpg: Image, png: Image,
};

interface AttachmentViewerProps {
  attachment: DocumentAttachment;
  onClose: () => void;
}

const AttachmentViewer = ({ attachment, onClose }: AttachmentViewerProps) => {
  const Icon = ATTACHMENT_ICONS[attachment.type] || File;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <div className="mx-4 w-full max-w-2xl rounded-2xl border border-border bg-card shadow-2xl overflow-hidden animate-fade-in" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
              <Icon size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">{attachment.name}</p>
              <p className="text-[10px] text-muted-foreground">{attachment.label} · {attachment.size}</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:bg-muted transition"><X size={14} /></button>
        </div>
        <div className="p-8 flex flex-col items-center justify-center min-h-[400px] bg-muted/30">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <Icon size={32} className="text-primary" />
          </div>
          <p className="font-display text-lg font-bold text-foreground mb-1">{attachment.name}</p>
          <p className="text-sm text-muted-foreground mb-4">{attachment.label} · {attachment.type.toUpperCase()} · {attachment.size}</p>
          <div className="rounded-xl border border-border bg-card px-6 py-4 text-center max-w-sm">
            <p className="text-xs text-muted-foreground mb-2">Document preview is a mock. In production, this will display the actual file content.</p>
            <div className="flex items-center justify-center gap-3">
              <button className="rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:brightness-110 transition flex items-center gap-1.5">
                <Download size={12} /> Download
              </button>
              <button className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-muted transition flex items-center gap-1.5">
                <ExternalLink size={12} /> Open Full
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttachmentViewer;
