import type { UISchema } from "./types";

/**
 * Startup Operations Workspace schema
 * A realistic control-center dashboard for a growing B2B SaaS startup.
 */
export const sampleSchema: UISchema = {
  id: "startup-ops-v1",
  title: "Startup Operations",
  description: "Live view of revenue, team execution, pipeline health, and product delivery.",

  layout: [
    // ── Row 1: KPI Cards ──────────────────────────────────────────────────
    {
      id: "row-kpis",
      cols: 4,
      components: [
        {
          id: "kpi-mrr",
          type: "card",
          span: 1,
          title: "Monthly Recurring Revenue",
          metrics: [{ label: "MRR", value: "$94,200", badge: { label: "+18% MoM", variant: "success" } }],
        },
        {
          id: "kpi-runway",
          type: "card",
          span: 1,
          title: "Cash Runway",
          metrics: [{ label: "Months left", value: "14 mo", badge: { label: "Healthy", variant: "success" } }],
        },
        {
          id: "kpi-burn",
          type: "card",
          span: 1,
          title: "Monthly Burn",
          metrics: [{ label: "Burn rate", value: "$38,500", badge: { label: "+4% vs last", variant: "warning" } }],
        },
        {
          id: "kpi-churn",
          type: "card",
          span: 1,
          title: "Churn Rate",
          metrics: [{ label: "Monthly", value: "1.8%", badge: { label: "Below target", variant: "success" } }],
        },
      ],
    },

    // ── Row 2: Charts ─────────────────────────────────────────────────────
    {
      id: "row-charts",
      cols: 2,
      components: [
        {
          id: "chart-mrr-growth",
          type: "chart",
          span: 1,
          title: "MRR Growth",
          description: "Monthly recurring revenue — last 7 months",
          kind: "area",
          dataKey: "mrr",
          nameKey: "month",
          color: "#6366F1",
          height: 230,
          data: [
            { month: "Oct", mrr: 61000 },
            { month: "Nov", mrr: 67500 },
            { month: "Dec", mrr: 71000 },
            { month: "Jan", mrr: 76800 },
            { month: "Feb", mrr: 82400 },
            { month: "Mar", mrr: 88100 },
            { month: "Apr", mrr: 94200 },
          ],
        },
        {
          id: "chart-velocity",
          type: "chart",
          span: 1,
          title: "Engineering Velocity",
          description: "Story points shipped per sprint",
          kind: "bar",
          dataKey: "points",
          nameKey: "sprint",
          color: "#10B981",
          height: 230,
          data: [
            { sprint: "S-1", points: 42 },
            { sprint: "S-2", points: 38 },
            { sprint: "S-3", points: 55 },
            { sprint: "S-4", points: 47 },
            { sprint: "S-5", points: 61 },
            { sprint: "S-6", points: 58 },
            { sprint: "S-7", points: 64 },
          ],
        },
      ],
    },

    // ── Row 3: Initiative Table + Workflow Panel ───────────────────────────
    {
      id: "row-ops",
      cols: 3,
      components: [
        {
          id: "table-initiatives",
          type: "table",
          span: 2,
          title: "Active Initiatives",
          description: "Company-wide projects tracked across all departments",
          columns: [
            { key: "name",    header: "Initiative",  width: "34%" },
            { key: "team",    header: "Team" },
            { key: "owner",   header: "Owner" },
            { key: "due",     header: "Due" },
            {
              key: "status",
              header: "Status",
              badge: true,
              badgeVariantMap: {
                "On track":   "success",
                "At risk":    "warning",
                "Delayed":    "danger",
                "Completed":  "info",
                "Planning":   "muted",
              },
            },
          ],
          rows: [
            { name: "SOC 2 Type II Certification", team: "Security",   owner: "Priya M.",   due: "Jun 30",  status: "On track" },
            { name: "Mobile App v2.0 Launch",       team: "Product",    owner: "Alex T.",    due: "May 28",  status: "At risk" },
            { name: "EU Data Residency",            team: "Infra",      owner: "Sam K.",     due: "Jul 15",  status: "Planning" },
            { name: "Partner API v3",               team: "Platform",   owner: "Jess L.",    due: "May 20",  status: "On track" },
            { name: "Support Ticket Automation",    team: "CX",         owner: "Chris W.",   due: "May 15",  status: "On track" },
            { name: "Series A Fundraise Deck",      team: "Finance",    owner: "Dana R.",    due: "Jun 1",   status: "Delayed" },
          ],
        },
        {
          id: "workflow-launch",
          type: "workflow-panel",
          span: 1,
          title: "Mobile App Launch",
          steps: [
            { id: "w1", label: "Feature freeze",       status: "completed",  description: "Completed Apr 29" },
            { id: "w2", label: "Internal QA pass",     status: "completed",  description: "Zero P0 bugs remaining" },
            { id: "w3", label: "Beta user testing",    status: "active",     description: "32 beta users enrolled…" },
            { id: "w4", label: "App Store review",     status: "pending" },
            { id: "w5", label: "Public launch",        status: "pending" },
          ],
        },
      ],
    },

    // ── Row 4: Timeline + Form ─────────────────────────────────────────────
    {
      id: "row-details",
      cols: 2,
      components: [
        {
          id: "timeline-ops",
          type: "status-timeline",
          span: 1,
          title: "Recent Events",
          events: [
            { id: "ev1", label: "Series A pitch deck shared with Lead VC", timestamp: "Today, 9:14 AM",   badge: { label: "Finance", variant: "info" } },
            { id: "ev2", label: "Mobile QA cycle completed — 0 blockers",  timestamp: "Today, 8:02 AM",   badge: { label: "Product", variant: "success" }, description: "All regression tests passed." },
            { id: "ev3", label: "Burn rate alert — 4% over monthly budget", timestamp: "Yesterday, 5:30 PM", badge: { label: "Warning", variant: "warning" }, description: "Infrastructure costs increased in Apr." },
            { id: "ev4", label: "Partner API v3 spec published",           timestamp: "Yesterday, 11:00 AM", badge: { label: "Platform", variant: "info" } },
            { id: "ev5", label: "SOC 2 evidence collection started",       timestamp: "May 6, 10:00 AM",   badge: { label: "Security", variant: "muted" } },
          ],
        },
        {
          id: "form-initiative",
          type: "form",
          span: 1,
          title: "Add Initiative",
          description: "Create a new company-wide project",
          submitLabel: "Create Initiative",
          fields: [
            { key: "name",     label: "Initiative name",   kind: "text",     placeholder: "e.g. Series B Preparation",   required: true },
            { key: "team",     label: "Department",         kind: "select",   options: ["Product", "Engineering", "Finance", "Marketing", "CX", "Security", "Infra"], required: true },
            { key: "owner",    label: "Owner",              kind: "text",     placeholder: "Full name" },
            { key: "due",      label: "Target date",        kind: "text",     placeholder: "e.g. Jun 30, 2025" },
            { key: "notes",    label: "Description",        kind: "textarea", placeholder: "What is this initiative trying to achieve?" },
          ],
        },
      ],
    },

    // ── Row 5: Quick actions ──────────────────────────────────────────────
    {
      id: "row-actions",
      cols: 4,
      components: [
        { id: "btn-export",  type: "action-button", span: 1, label: "Export Board",    variant: "secondary" },
        { id: "btn-invite",  type: "action-button", span: 1, label: "Invite Member",   variant: "secondary" },
        { id: "btn-report",  type: "action-button", span: 1, label: "Weekly Report",   variant: "ghost" },
        { id: "btn-meeting", type: "action-button", span: 1, label: "Schedule Sync",   variant: "primary" },
      ],
    },
  ],
};
