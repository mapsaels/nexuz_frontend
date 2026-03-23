import { WifiOff } from "lucide-react";
import { useOffline } from "@/hooks/useOffline";

const OfflineBanner = () => {
  const { isOffline } = useOffline();

  if (!isOffline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] flex items-center justify-center gap-2 bg-destructive py-2 px-4" role="alert">
      <WifiOff size={14} className="text-destructive-foreground shrink-0" />
      <span className="text-xs font-bold text-destructive-foreground">
        You're offline — Dashboard is read-only. Some actions are restricted until connection is restored.
      </span>
    </div>
  );
};

export default OfflineBanner;
