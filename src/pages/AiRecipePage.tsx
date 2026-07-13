import { Sparkles } from "lucide-react";
import { CARD, BORDER, GOLD } from "../constants/theme";
import ChatThread from "../components/ChatThread";
import { useAiChat } from "../hooks/useAiChat";
import type { AiSettings, LangStrings } from "../types";

interface AiRecipePageProps {
  t: LangStrings;
  aiSettings: AiSettings;
}

export default function AiRecipePage({ t, aiSettings }: AiRecipePageProps) {
  const chat = useAiChat("ain1-chat-recipe", aiSettings, aiSettings.systemPromptRecipe);

  return (
    <div className="px-4 pt-4 pb-24 space-y-4">
      <div className="rounded-2xl p-4" style={{ background: CARD, border: `1px solid ${BORDER}` }}>
        <p className="text-sm font-bold text-stone-100 flex items-center gap-1.5 mb-1">
          <Sparkles size={14} color={GOLD} aria-hidden="true" /> {t.aiTitle}
        </p>
        <p className="text-xs text-stone-500">{t.aiSub}</p>
      </div>

      <ChatThread
        messages={chat.messages}
        loading={chat.loading}
        placeholder="e.g. Chicken Biryani recipe, ya storage tips"
        onSend={chat.send}
        onRegenerate={chat.regenerate}
        onClear={chat.clear}
      />
    </div>
  );
}
