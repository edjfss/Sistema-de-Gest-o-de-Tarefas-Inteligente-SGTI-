const priorityStyles: Record<string, string> = {
  LOW: "bg-green-100 text-green-800",
  MEDIUM: "bg-yellow-100 text-yellow-800",
  HIGH: "bg-red-100 text-red-800",
};

const priorityLabels: Record<string, string> = {
  LOW: "Baixa",
  MEDIUM: "Média",
  HIGH: "Alta",
};

export function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${priorityStyles[priority] || priorityStyles.MEDIUM}`}
    >
      {priorityLabels[priority] || priority}
    </span>
  );
}

const statusStyles: Record<string, string> = {
  PENDING: "bg-gray-100 text-gray-800",
  IN_PROGRESS: "bg-blue-100 text-blue-800",
  DONE: "bg-emerald-100 text-emerald-800",
};

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  IN_PROGRESS: "Em andamento",
  DONE: "Concluída",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[status] || statusStyles.PENDING}`}
    >
      {statusLabels[status] || status}
    </span>
  );
}
