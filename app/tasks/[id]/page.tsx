"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { apiFetch } from "@/app/lib/api";
import { PriorityBadge, StatusBadge } from "@/app/components/Badges";
import Spinner from "@/app/components/Spinner";
import AiSuggestionCard, { AiSuggestion } from "@/app/components/AiSuggestionCard";

interface AiLog {
  id: string;
  prompt: string;
  response: string;
  model: string;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  category: string | null;
  createdAt: string;
  updatedAt: string;
  aiLogs: AiLog[];
}

export default function TaskDetailPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const taskId = params.id;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("PENDING");
  const [priority, setPriority] = useState("MEDIUM");
  const [saving, setSaving] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/api/tasks/${taskId}`);
      setTask(data.task);
      setTitle(data.task.title);
      setDescription(data.task.description || "");
      setStatus(data.task.status);
      setPriority(data.task.priority);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar tarefa");
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    loadTask();
  }, [authLoading, user, router, loadTask]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const data = await apiFetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        body: JSON.stringify({ title, description, status, priority }),
      });
      setTask((prev) => (prev ? { ...prev, ...data.task } : prev));
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar tarefa");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Tem certeza que deseja remover esta tarefa?")) return;
    try {
      await apiFetch(`/api/tasks/${taskId}`, { method: "DELETE" });
      router.push("/tasks");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao remover tarefa");
    }
  }

  async function handleAiSuggest() {
    setAiLoading(true);
    setAiError("");
    setAiSuggestion(null);
    try {
      const data = await apiFetch(`/api/tasks/${taskId}/ai-suggest`, {
        method: "POST",
      });
      setAiSuggestion(data);
      await loadTask();
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Não foi possível obter a sugestão da IA agora. Tente novamente em instantes."
      );
    } finally {
      setAiLoading(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner label="Carregando tarefa..." />
      </div>
    );
  }

  if (error && !task) {
    return <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  }

  if (!task) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/tasks" className="text-sm text-blue-600 hover:underline">
        ← Voltar para tarefas
      </Link>

      <div className="mt-4 rounded-lg border border-gray-200 bg-white p-6">
        {!editing ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl font-bold">{task.title}</h1>
              <div className="flex shrink-0 gap-2">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </div>
            </div>

            {task.description && <p className="mt-3 text-gray-700">{task.description}</p>}

            {task.category && (
              <p className="mt-2 text-sm text-gray-500">Categoria: {task.category}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => setEditing(true)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
              >
                Editar
              </button>
              <button
                onClick={handleDelete}
                className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                Excluir
              </button>
              <button
                onClick={handleAiSuggest}
                disabled={aiLoading}
                className="ml-auto rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
              >
                {aiLoading ? "Consultando IA..." : "✨ Sugerir com IA"}
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Título</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Descrição</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-gray-300 px-3 py-2"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  <option value="PENDING">Pendente</option>
                  <option value="IN_PROGRESS">Em andamento</option>
                  <option value="DONE">Concluída</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-sm font-medium">Prioridade</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  <option value="LOW">Baixa</option>
                  <option value="MEDIUM">Média</option>
                  <option value="HIGH">Alta</option>
                </select>
              </div>
            </div>

            {error && (
              <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar alterações"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>

      {aiLoading && (
        <div className="mt-4">
          <Spinner label="A IA está analisando sua tarefa..." />
        </div>
      )}

      {aiError && !aiLoading && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{aiError}</p>
      )}

      {aiSuggestion && !aiLoading && (
        <div className="mt-4">
          <AiSuggestionCard suggestion={aiSuggestion} />
        </div>
      )}

      {task.aiLogs.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-gray-700">Histórico de chamadas à IA</h2>
          <ul className="space-y-2">
            {task.aiLogs.map((log) => (
              <li
                key={log.id}
                className="rounded-md border border-gray-200 bg-gray-50 p-3 text-xs"
              >
                <div className="mb-1 flex justify-between text-gray-500">
                  <span>{log.model}</span>
                  <span>{new Date(log.createdAt).toLocaleString("pt-BR")}</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-gray-700">{log.response}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
