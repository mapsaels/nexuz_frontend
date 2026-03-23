import { useState } from "react";
import { Search, Plus, MoreHorizontal, Eye, Edit, Ban, X, CheckCircle, Loader2, Trash2, UserCheck, UserX, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, type PendingUser, type ClientCompany } from "@/lib/api";

const statusColors: Record<string, string> = {
  active: "bg-nexuz-green/10 text-nexuz-green border-nexuz-green/20",
  suspended: "bg-destructive/10 text-destructive border-destructive/20",
  trial: "bg-nexuz-amber/10 text-nexuz-amber border-nexuz-amber/20",
};

const emptyForm = {
  name: "",
  country: "Zambia",
  fleet_size: 0,
  active_users: 0,
  drivers: 0,
  plan: "Tier 1",
  tracking_tier: "None",
  tracking_devices: 0,
  status: "active",
  billing_status: "current",
  contact_email: "",
  contact_phone: "",
  fleet_prefix: "NXZ",
};

const AdminClients = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<ClientCompany | null>(null);
  const [actionMenu, setActionMenu] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState<ClientCompany | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [activeTab, setActiveTab] = useState<"companies" | "pending" | "approved">("companies");

  const { data: pendingUsers = [] } = useQuery({
    queryKey: ["pending_users"],
    queryFn: () => api.admin.listPendingUsers(),
  });

  const { data: approvedUsers = [] } = useQuery({
    queryKey: ["approved_users"],
    queryFn: () => api.admin.listApprovedUsers(),
  });

  const approveMutation = useMutation({
    mutationFn: (userId: string) => api.admin.approveUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending_users"] });
      queryClient.invalidateQueries({ queryKey: ["approved_users"] });
      toast.success("User approved");
    },
    onError: (e: any) => toast.error("Failed to approve: " + e.message),
  });

  const rejectMutation = useMutation({
    mutationFn: (userId: string) => api.admin.rejectUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pending_users"] });
      toast.success("User rejected");
    },
    onError: (e: any) => toast.error("Failed to reject: " + e.message),
  });

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ["client_companies"],
    queryFn: () => api.admin.listCompanies(),
  });

  const addMutation = useMutation({
    mutationFn: () => api.admin.createCompany({ ...form, contact_email: form.contact_email || null, contact_phone: form.contact_phone || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client_companies"] });
      toast.success("Company added successfully");
      setShowAddModal(false);
      setForm(emptyForm);
    },
    onError: (e: any) => toast.error("Failed to add company: " + e.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<typeof emptyForm> }) => api.admin.updateCompany(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client_companies"] });
      toast.success("Company updated");
      setEditingCompany(null);
      setSelectedCompany(null);
    },
    onError: (e: any) => toast.error("Failed to update: " + e.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.admin.deleteCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["client_companies"] });
      toast.success("Company deleted");
      setSelectedCompany(null);
      setActionMenu(null);
    },
    onError: (e: any) => toast.error("Failed to delete: " + e.message),
  });

  const toggleStatus = (company: ClientCompany) => {
    const newStatus = company.status === "suspended" ? "active" : "suspended";
    updateMutation.mutate({ id: company.id, data: { status: newStatus } });
    setActionMenu(null);
  };

  const handleDelete = (company: ClientCompany) => {
    if (window.confirm(`Are you sure you want to permanently delete "${company.name}"? This cannot be undone.`)) {
      deleteMutation.mutate(company.id);
    }
  };

  const filtered = companies.filter(
    (c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.country.toLowerCase().includes(search.toLowerCase())
  );

  const openEdit = (company: ClientCompany) => {
    setEditingCompany(company);
    setForm({
      name: company.name,
      country: company.country,
      fleet_size: company.fleet_size,
      active_users: company.active_users,
      drivers: company.drivers,
      plan: company.plan,
      tracking_tier: company.tracking_tier,
      tracking_devices: company.tracking_devices,
      status: company.status,
      billing_status: company.billing_status,
      contact_email: company.contact_email || "",
      contact_phone: company.contact_phone || "",
      fleet_prefix: company.fleet_prefix,
    });
    setActionMenu(null);
  };

  const openAdd = () => {
    setForm(emptyForm);
    setShowAddModal(true);
  };

  const handleSubmit = () => {
    if (!form.name.trim()) return toast.error("Company name is required");
    if (editingCompany) {
      updateMutation.mutate({ id: editingCompany.id, data: form });
    } else {
      addMutation.mutate();
    }
  };

  const isModalOpen = showAddModal || !!editingCompany;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Client Companies</h1>
          <p className="text-sm text-muted-foreground mt-1">{companies.length} companies on platform</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110 transition shadow-lg shadow-primary/20">
          <Plus size={16} /> Add Company
        </button>
      </div>

      <div className="flex gap-1 rounded-xl border border-border bg-muted/30 p-1 w-fit flex-wrap">
        <button onClick={() => setActiveTab("companies")} className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${activeTab === "companies" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          Companies ({companies.length})
        </button>
        <button onClick={() => setActiveTab("pending")} className={`rounded-lg px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${activeTab === "pending" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          <Clock size={12} /> Pending {pendingUsers.length > 0 && <span className="ml-1 rounded-full bg-nexuz-amber/20 text-nexuz-amber px-1.5 py-0.5 text-[10px] font-bold">{pendingUsers.length}</span>}
        </button>
        <button onClick={() => setActiveTab("approved")} className={`rounded-lg px-4 py-2 text-xs font-semibold transition flex items-center gap-1.5 ${activeTab === "approved" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
          <UserCheck size={12} /> Approved ({approvedUsers.length})
        </button>
      </div>

      {activeTab === "pending" && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {pendingUsers.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle size={24} className="mx-auto text-nexuz-green/40 mb-2" />
              <p className="text-muted-foreground text-sm">No pending approvals</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">User</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Company</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden md:table-cell">Registered</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map((pu: PendingUser) => (
                    <tr key={pu.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{pu.user_name || pu.email || "-"}</p>
                        {pu.email && pu.user_name && <p className="text-[10px] text-muted-foreground">{pu.email}</p>}
                        {!pu.email && <p className="text-[10px] text-muted-foreground">{pu.user_id.slice(0, 8)}...</p>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{pu.company_name || "Not set"}</td>
                      <td className="px-4 py-3 text-center text-muted-foreground text-xs hidden md:table-cell">{new Date(pu.created_at || "").toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => approveMutation.mutate(pu.user_id)} disabled={approveMutation.isPending} className="flex items-center gap-1 rounded-lg bg-nexuz-green/10 px-3 py-1.5 text-xs font-semibold text-nexuz-green hover:bg-nexuz-green/20 transition">
                            <UserCheck size={12} /> Approve
                          </button>
                          <button onClick={() => rejectMutation.mutate(pu.user_id)} disabled={rejectMutation.isPending} className="flex items-center gap-1 rounded-lg bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 transition">
                            <UserX size={12} /> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "approved" && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {approvedUsers.length === 0 ? (
            <div className="text-center py-16">
              <CheckCircle size={24} className="mx-auto text-nexuz-green/40 mb-2" />
              <p className="text-muted-foreground text-sm">No approved users yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">User</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Company</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden md:table-cell">Onboarded</th>
                    <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden md:table-cell">Approved</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedUsers.map((au: PendingUser) => (
                    <tr key={au.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{au.user_name || au.email || "-"}</p>
                        {au.email && au.user_name && <p className="text-[10px] text-muted-foreground">{au.email}</p>}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{au.company_name || "Not set"}</td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${au.is_onboarded ? "bg-nexuz-green/10 text-nexuz-green border-nexuz-green/20" : "bg-nexuz-amber/10 text-nexuz-amber border-nexuz-amber/20"}`}>
                          {au.is_onboarded ? "Yes" : "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-muted-foreground text-xs hidden md:table-cell">{new Date(au.created_at || "").toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "companies" && (
        <>
          <div className="relative max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search companies..." className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30" />
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 size={24} className="animate-spin text-primary" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-muted-foreground text-sm">{search ? "No companies match your search" : "No companies yet - click \"Add Company\" to get started"}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Company</th>
                      <th className="px-4 py-3 text-left font-semibold text-muted-foreground hidden md:table-cell">Country</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden lg:table-cell">Fleet</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden lg:table-cell">Users</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden md:table-cell">Plan</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Status</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground hidden lg:table-cell">Joined</th>
                      <th className="px-4 py-3 text-center font-semibold text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((company) => (
                      <tr key={company.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition cursor-pointer" onClick={() => setSelectedCompany(company)}>
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground">{company.name}</p>
                          {company.contact_email && <p className="text-[10px] text-muted-foreground">{company.contact_email}</p>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{company.country}</td>
                        <td className="px-4 py-3 text-center text-foreground hidden lg:table-cell">{company.fleet_size}</td>
                        <td className="px-4 py-3 text-center text-foreground hidden lg:table-cell">{company.active_users}</td>
                        <td className="px-4 py-3 text-center hidden md:table-cell"><span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">{company.plan}</span></td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusColors[company.status] || ""}`}>{company.status}</span>
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground text-xs hidden lg:table-cell">{new Date(company.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-center">
                          <div className="relative">
                            <button onClick={(e) => { e.stopPropagation(); setActionMenu(actionMenu === company.id ? null : company.id); }} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted transition">
                              <MoreHorizontal size={16} />
                            </button>
                            {actionMenu === company.id && (
                              <div className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-border bg-card p-1 shadow-2xl z-50 animate-fade-in">
                                <button onClick={(e) => { e.stopPropagation(); setSelectedCompany(company); setActionMenu(null); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-muted transition"><Eye size={12} /> View Details</button>
                                <button onClick={(e) => { e.stopPropagation(); openEdit(company); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-muted transition"><Edit size={12} /> Edit Company</button>
                                <button onClick={(e) => { e.stopPropagation(); toggleStatus(company); }} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs transition ${company.status === "suspended" ? "text-nexuz-green hover:bg-nexuz-green/10" : "text-destructive hover:bg-destructive/10"}`}>
                                  {company.status === "suspended" ? <><CheckCircle size={12} /> Reactivate</> : <><Ban size={12} /> Suspend</>}
                                </button>
                                <button onClick={(e) => { e.stopPropagation(); handleDelete(company); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-destructive hover:bg-destructive/10 transition">
                                  <Trash2 size={12} /> Delete Company
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => { setShowAddModal(false); setEditingCompany(null); }} />
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-lg font-bold text-foreground">{editingCompany ? "Edit Company" : "Add New Company"}</h2>
              <button onClick={() => { setShowAddModal(false); setEditingCompany(null); }} className="rounded-lg p-2 text-muted-foreground hover:bg-muted"><X size={16} /></button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Company Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Country</label>
                  <input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Fleet Prefix</label>
                  <input value={form.fleet_prefix} onChange={(e) => setForm({ ...form, fleet_prefix: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Fleet Size</label>
                  <input type="number" value={form.fleet_size} onChange={(e) => setForm({ ...form, fleet_size: +e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Active Users</label>
                  <input type="number" value={form.active_users} onChange={(e) => setForm({ ...form, active_users: +e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Drivers</label>
                  <input type="number" value={form.drivers} onChange={(e) => setForm({ ...form, drivers: +e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Platform Plan</label>
                  <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none">
                    <option>Tier 1</option>
                    <option>Tier 2</option>
                    <option>Tier 3</option>
                    <option>Tier 4</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none">
                    <option value="active">Active</option>
                    <option value="trial">Trial</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Tracking Tier</label>
                  <select value={form.tracking_tier} onChange={(e) => setForm({ ...form, tracking_tier: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none">
                    <option>None</option>
                    <option>Tier 1</option>
                    <option>Tier 2</option>
                    <option>Tier 3</option>
                    <option>Tier 4</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Tracking Devices</label>
                  <input type="number" value={form.tracking_devices} onChange={(e) => setForm({ ...form, tracking_devices: +e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Contact Email</label>
                  <input type="email" value={form.contact_email} onChange={(e) => setForm({ ...form, contact_email: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground mb-1 block">Contact Phone</label>
                  <input value={form.contact_phone} onChange={(e) => setForm({ ...form, contact_phone: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground mb-1 block">Billing Status</label>
                <select value={form.billing_status} onChange={(e) => setForm({ ...form, billing_status: e.target.value })} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-primary/30 focus:outline-none">
                  <option value="current">Current</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowAddModal(false); setEditingCompany(null); }} className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted transition">Cancel</button>
              <button onClick={handleSubmit} disabled={addMutation.isPending || updateMutation.isPending} className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:brightness-110 transition disabled:opacity-50">
                {(addMutation.isPending || updateMutation.isPending) ? <Loader2 size={16} className="animate-spin mx-auto" /> : editingCompany ? "Save Changes" : "Add Company"}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedCompany && !editingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={() => setSelectedCompany(null)} />
          <div className="relative h-full w-full max-w-md border-l border-border bg-card p-6 overflow-y-auto animate-slide-in-right">
            <button onClick={() => setSelectedCompany(null)} className="absolute right-4 top-4 rounded-lg p-2 text-muted-foreground hover:bg-muted"><X size={16} /></button>
            <h2 className="font-display text-xl font-bold text-foreground mb-1">{selectedCompany.name}</h2>
            <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusColors[selectedCompany.status]}`}>{selectedCompany.status}</span>

            <div className="mt-6 space-y-4">
              {[
                ["Country", selectedCompany.country],
                ["Fleet Size", `${selectedCompany.fleet_size} trucks`],
                ["Active Users", selectedCompany.active_users],
                ["Platform Plan", selectedCompany.plan],
                ["Tracking Tier", selectedCompany.tracking_tier],
                ["Tracking Devices", selectedCompany.tracking_devices],
                ["Drivers", selectedCompany.drivers],
                ["Billing Status", selectedCompany.billing_status],
                ["Contact Email", selectedCompany.contact_email || "-"],
                ["Contact Phone", selectedCompany.contact_phone || "-"],
                ["Fleet Prefix", selectedCompany.fleet_prefix],
                ["Joined", new Date(selectedCompany.created_at).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex items-center justify-between border-b border-border pb-3">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-semibold text-foreground">{value}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={() => openEdit(selectedCompany)} className="flex-1 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:brightness-110 transition">Edit</button>
              <button onClick={() => toggleStatus(selectedCompany)} className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition ${selectedCompany.status === "suspended" ? "bg-nexuz-green/10 text-nexuz-green hover:bg-nexuz-green/20" : "bg-destructive/10 text-destructive hover:bg-destructive/20"}`}>
                {selectedCompany.status === "suspended" ? "Reactivate" : "Suspend"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClients;
