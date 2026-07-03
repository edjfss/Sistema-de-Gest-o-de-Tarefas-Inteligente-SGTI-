import { PriorityBadge } from "@/app/components/Badges";

export interface AiSuggestion {
  priority: string;
  category: string;
  summary: string;
  justification: string;
}

export default function AiSuggestionCard({ suggestion }: { suggestion: AiSuggestion }) {
  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-blue-900">Sugestão da IA</h3>
        <PriorityBadge priority={suggestion.priority} />
      </div>

      <dl className="space-y-2 text-sm">
        <div>
          <dt className="font-medium text-gray-700">Categoria</dt>
          <dd className="text-gray-600">{suggestion.category}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-700">Resumo</dt>
          <dd className="text-gray-600">{suggestion.summary}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-700">Justificativa</dt>
          <dd className="text-gray-600">{suggestion.justification}</dd>
        </div>
      </dl>
    </div>
  );
}
