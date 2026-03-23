import { useState } from "react";
import {
  AlertTriangle, Wrench, Clock, CheckCircle,
  CheckSquare, Square, MessageSquare
} from "lucide-react";
import { useRole } from "@/contexts/RoleContext";
import { useCompany } from "@/contexts/CompanyContext";
import { openTasks, jobCards } from "@/data/fleetData";

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const ExitWorkstationModal = ({ open, onClose, onConfirm }: Props) => {
  const [taskComments, setTaskComments] = useState<Record<string, string>>({});
  const [jobComments, setJobComments] = useState<Record<string, string>>({});
  const [exitReason, setExitReason] = useState("");
  const { role } = useRole();
  const { maskTruckId, maskText } = useCompany();

  const activeOpenTasks = openTasks;
  const activeOpenJobs = jobCards.filter(jc => jc.status !== "Completed" && jc.status !== "Cancelled");

  const taskAcknowledged = (id: string) => (taskComments[id] || "").trim().length > 0;
  const jobAcknowledged = (id: string) => (jobComments[id] || "").trim().length > 0;

  const acknowledgedTaskCount = activeOpenTasks.filter(t => taskAcknowledged(t.id)).length;
  const acknowledgedJobCount = activeOpenJobs.filter(j => jobAcknowledged(j.id)).length;
  const totalItems = activeOpenTasks.length + activeOpenJobs.length;
  const totalAcknowledged = acknowledgedTaskCount + acknowledgedJobCount;
  const isDirector = role === "Director";
  const allAcknowledged = isDirector || totalAcknowledged === totalItems;
  const canExit = isDirector ? exitReason.trim().length > 0 : (allAcknowledged && exitReason.trim().length > 0);

  const handleClose = () => {
    setTaskComments({});
    setJobComments({});
    setExitReason("");
    onClose();
  };

  const handleConfirm = () => {
    if (!canExit) return;
    setTaskComments({});
    setJobComments({});
    setExitReason("");
    onConfirm();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm" onClick={handleClose}>
      <div className="mx-4 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={18} className="text-nexuz-amber" />
          <h2 className="font-display text-lg font-bold text-foreground">Exit Workstation</h2>
          <span className="ml-auto rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">{role}</span>
        </div>
        <p className="text-xs text-muted-foreground mb-4">
          {isDirector
            ? "As Director, you may exit without commenting on individual items. Provide an exit reason below."
            : "You must provide a handover comment for every open task and job card before leaving."}
        </p>

        {/* Open Tasks */}
        {activeOpenTasks.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock size={14} className="text-nexuz-amber" />
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Open Tasks ({acknowledgedTaskCount}/{activeOpenTasks.length})</h3>
            </div>
            <div className="space-y-2">
              {activeOpenTasks.map(task => {
                const done = taskAcknowledged(task.id);
                return (
                  <div
                    key={task.id}
                    className={`rounded-lg border px-3 py-2.5 transition-all ${
                      done ? "border-nexuz-green/30 bg-nexuz-green/5" : "border-border bg-background"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {done
                        ? <CheckSquare size={16} className="text-nexuz-green shrink-0" />
                        : <Square size={16} className="text-muted-foreground shrink-0" />
                      }
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-medium ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                          {task.description}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[10px] text-primary">{maskTruckId(task.truck)}</span>
                          <span className={`rounded px-1 py-0.5 text-[9px] font-bold ${
                            task.priority === "Critical" ? "bg-nexuz-red/20 text-nexuz-red" :
                            task.priority === "High" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                            "bg-primary/20 text-primary"
                          }`}>{task.priority}</span>
                        </div>
                      </div>
                      {done && <CheckCircle size={14} className="text-nexuz-green shrink-0" />}
                    </div>
                    <div className="mt-2 flex items-start gap-2">
                      <MessageSquare size={12} className="text-muted-foreground mt-1.5 shrink-0" />
                      <input
                        value={taskComments[task.id] || ""}
                        onChange={e => setTaskComments(prev => ({ ...prev, [task.id]: e.target.value }))}
                        placeholder="Handover comment required..."
                        className="w-full rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Open Job Cards */}
        {activeOpenJobs.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Wrench size={14} className="text-primary" />
              <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Open Job Cards ({acknowledgedJobCount}/{activeOpenJobs.length})</h3>
            </div>
            <div className="space-y-2">
              {activeOpenJobs.map(jc => {
                const done = jobAcknowledged(jc.id);
                const priorityStyle = jc.priority === "Critical" ? "bg-nexuz-red/20 text-nexuz-red" :
                  jc.priority === "High" ? "bg-nexuz-amber/20 text-nexuz-amber" :
                  jc.priority === "Medium" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground";
                return (
                  <div
                    key={jc.id}
                    className={`rounded-lg border px-3 py-2.5 transition-all ${
                      done ? "border-nexuz-green/30 bg-nexuz-green/5" : "border-border bg-background"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {done
                        ? <CheckSquare size={16} className="text-nexuz-green shrink-0" />
                        : <Square size={16} className="text-muted-foreground shrink-0" />
                      }
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-primary">{maskText(jc.id)}</span>
                          <span className={`rounded px-1 py-0.5 text-[9px] font-bold ${priorityStyle}`}>{jc.priority}</span>
                          <span className={`rounded px-1 py-0.5 text-[9px] font-bold ${
                            jc.status === "Open" ? "bg-nexuz-red/15 text-nexuz-red" :
                            jc.status === "In Progress" ? "bg-nexuz-amber/15 text-nexuz-amber" :
                            "bg-nexuz-purple/15 text-nexuz-purple"
                          }`}>{jc.status}</span>
                        </div>
                        <p className={`text-xs mt-0.5 ${done ? "text-muted-foreground line-through" : "text-foreground"}`}>
                          {jc.issue} — {maskTruckId(jc.truckId)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">Assigned: {jc.assignedStaff}</p>
                      </div>
                      {done && <CheckCircle size={14} className="text-nexuz-green shrink-0" />}
                    </div>
                    <div className="mt-2 flex items-start gap-2">
                      <MessageSquare size={12} className="text-muted-foreground mt-1.5 shrink-0" />
                      <input
                        value={jobComments[jc.id] || ""}
                        onChange={e => setJobComments(prev => ({ ...prev, [jc.id]: e.target.value }))}
                        placeholder="Handover comment required..."
                        className="w-full rounded-md border border-border bg-muted/30 px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50 transition"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="mb-4 rounded-lg border border-border bg-muted/30 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Acknowledgment Progress</span>
            <span className={`text-[10px] font-bold ${allAcknowledged ? "text-nexuz-green" : "text-nexuz-amber"}`}>
              {totalAcknowledged} / {totalItems}
            </span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${allAcknowledged ? "bg-nexuz-green" : "bg-nexuz-amber"}`}
              style={{ width: `${(totalAcknowledged / Math.max(totalItems, 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* Reason */}
        <div className="mb-4">
          <label className="mb-1 block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
            Reason for leaving / Handover notes *
          </label>
          <textarea
            value={exitReason}
            onChange={e => setExitReason(e.target.value)}
            placeholder="e.g. End of shift, emergency, handover to next operator..."
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition resize-none"
          />
        </div>

        <div className="flex gap-3">
          <button
            disabled={!canExit}
            onClick={handleConfirm}
            className="flex-1 rounded-xl bg-nexuz-red px-4 py-3 text-sm font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {!allAcknowledged
              ? `Comment on All Items (${totalItems - totalAcknowledged} remaining)`
              : !exitReason.trim()
              ? "Provide Exit Reason"
              : "Confirm Exit"
            }
          </button>
          <button
            onClick={handleClose}
            className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExitWorkstationModal;
