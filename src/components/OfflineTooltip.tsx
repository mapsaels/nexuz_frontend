import { useOffline } from "@/hooks/useOffline";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface OfflineTooltipProps {
  children: React.ReactNode;
  action?: string;
}

const OfflineTooltip = ({ children, action = "This action" }: OfflineTooltipProps) => {
  const { isOffline } = useOffline();

  if (!isOffline) return <>{children}</>;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="opacity-50 pointer-events-none cursor-not-allowed">
          {children}
        </div>
      </TooltipTrigger>
      <TooltipContent>
        <p className="text-xs">{action} is unavailable while offline.</p>
      </TooltipContent>
    </Tooltip>
  );
};

export default OfflineTooltip;
