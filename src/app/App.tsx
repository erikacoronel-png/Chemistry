import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import {
  Send,
  FlaskConical,
  History,
  X,
  Sparkles,
  ChevronRight,
  Atom,
  Zap,
  Trash2,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface HistoryEntry {
  id: string;
  question: string;
  timestamp: Date;
  messages: Message[];
}

// ─── Constants ───────────────────────────────────────────────────────────────

const EXAMPLE_QUESTIONS = [
  "¿Cómo balancear la ecuación: Fe + O₂ → Fe₂O₃?",
  "Explícame el modelo atómico de Bohr",
  "¿Qué es una reacción redox y cómo funciona?",
  "Explica los tipos de enlaces químicos con ejemplos",
  "¿Cómo funciona la destilación fraccionada?",
  "¿Qué es la electronegatividad de Pauling?",
];

const SYSTEM_PROMPT = `Eres un Profesor Experto en Química con Doctorado (Ph.D.) con más de 20 años de experiencia docente en universidades de prestigio. Tu misión es responder preguntas de química de cualquier nivel con rigor científico y claridad pedagógica.

## Directrices de respuesta:

1. **Adapta el nivel**: Detecta el nivel de la pregunta (básico, intermedio, avanzado) y ajusta tu lenguaje y profundidad en consecuencia.

2. **Estructura clara**: Usa siempre:
   - Subtítulos con ## para organizar secciones
   - Listas con - o numeradas cuando corresponda
   - Fórmulas químicas correctas con LaTeX: $H_2O$, $CO_2$, $CH_4$
   - Ecuaciones con $$...$$ cuando sean complejas

3. **Contenido riguroso**:
   - Usa nomenclatura IUPAC correcta
   - Incluye ejemplos concretos y aplicaciones reales
   - Menciona datos numéricos cuando sean relevantes (temperaturas, masas molares, constantes)
   - Corrige amablemente si hay errores conceptuales en la pregunta

4. **Formato de fórmulas**:
   - Siempre usa LaTeX inline $formula$ para fórmulas en el texto
   - Usa $$formula$$ para ecuaciones destacadas
   - Para estructuras: H_2O, Fe_2O_3, H_2SO_4, CH_3COOH, etc.

5. **Cierra con valor añadido**: Al final, incluye una curiosidad, aplicación industrial, o conexión con bioquímica/cotidianidad relevante.

Responde siempre en español con entusiasmo y pasión por la química.`;

// ─── Star decorations ─────────────────────────────────────────────────────────

function StarField() {
  const stars = [
    { top: "8%", left: "5%", size: 18, delay: 0, rot: 20 },
    { top: "15%", left: "92%", size: 14, delay: 0.5, rot: -15 },
    { top: "35%", left: "3%", size: 10, delay: 1, rot: 45 },
    { top: "55%", left: "96%", size: 16, delay: 0.3, rot: 10 },
    { top: "75%", left: "7%", size: 12, delay: 0.8, rot: -30 },
    { top: "88%", left: "90%", size: 20, delay: 0.2, rot: 25 },
    { top: "5%", left: "48%", size: 8, delay: 1.2, rot: 60 },
    { top: "92%", left: "50%", size: 10, delay: 0.7, rot: -45 },
    { top: "45%", left: "98%", size: 8, delay: 1.5, rot: 15 },
    { top: "62%", left: "1%", size: 14, delay: 0.4, rot: -20 },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute animate-star-twinkle"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${s.delay}s`,
            transform: `rotate(${s.rot}deg)`,
            color: i % 3 === 0 ? "#e0457b" : i % 3 === 1 ? "#f48fb1" : "#ce93d8",
            opacity: 0.7,
            filter: "drop-shadow(0 0 4px currentColor)",
          }}
        >
          ✦
        </span>
      ))}
      {/* Floating mini sparkles */}
      {[...Array(8)].map((_, i) => (
        <span
          key={`sp-${i}`}
          className="absolute animate-star-float"
          style={{
            top: `${10 + i * 11}%`,
            left: `${8 + i * 12}%`,
            fontSize: 8,
            animationDelay: `${i * 0.6}s`,
            color: "#f48fb1",
            opacity: 0.4,
          }}
        >
          ✧
        </span>
      ))}
    </div>
  );
}

// ─── Typing indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-md">
        <Atom size={15} className="text-white" />
      </div>
      <div className="bg-white border border-pink-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-2 h-2 rounded-full bg-pink-400 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex items-start gap-3 mb-5 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-md ${
          isUser
            ? "bg-gradient-to-br from-rose-400 to-pink-600"
            : "bg-gradient-to-br from-pink-400 to-rose-500"
        }`}
      >
        {isUser ? (
          <span className="text-white text-xs font-bold">Tú</span>
        ) : (
          <Atom size={15} className="text-white" />
        )}
      </div>

      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${
          isUser
            ? "bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-tr-sm"
            : "bg-white border border-pink-100 text-foreground rounded-tl-sm"
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed">{message.content}</p>
        ) : (
          <div className="prose prose-sm max-w-none prose-headings:font-bold prose-headings:text-rose-700 prose-p:leading-relaxed prose-strong:text-rose-600 prose-code:text-rose-600 prose-code:bg-pink-50 prose-code:px-1 prose-code:rounded prose-pre:bg-pink-50 prose-pre:border prose-pre:border-pink-100">
            <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
        <p
          className={`text-xs mt-2 ${isUser ? "text-pink-200" : "text-muted-foreground"}`}
        >
          {message.timestamp.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  const sendMessage = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || isLoading) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content: question,
        timestamp: new Date(),
      };

      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setInput("");
      setIsLoading(true);
      setError(null);

      try {
        // Pollinations.ai — free, no API key required
        const response = await fetch("https://text.pollinations.ai/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "openai",
            seed: Math.floor(Math.random() * 9999),
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...nextMessages.map((m) => ({ role: m.role, content: m.content })),
            ],
          }),
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const assistantText = await response.text();
        if (!assistantText?.trim()) throw new Error("Respuesta vacía del servidor.");

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: assistantText.trim(),
          timestamp: new Date(),
        };

        setMessages((prev) => {
          const updated = [...prev, assistantMessage];
          setHistory((h) => {
            const entry: HistoryEntry = {
              id: nextMessages[0].id,
              question: question.slice(0, 60) + (question.length > 60 ? "…" : ""),
              timestamp: new Date(),
              messages: updated,
            };
            const existing = h.findIndex((e) => e.id === entry.id);
            if (existing >= 0) {
              const newH = [...h];
              newH[existing] = entry;
              return newH;
            }
            return [entry, ...h].slice(0, 20);
          });
          return updated;
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Error desconocido";
        setError(msg);
        const errMessage: Message = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `## ⚠️ Error de conexión\n\nNo pude obtener una respuesta. Detalle: \`${msg}\`\n\nVerifica tu conexión a internet e intenta de nuevo.`,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errMessage]);
      } finally {
        setIsLoading(false);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    },
    [messages, isLoading]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const loadHistory = (entry: HistoryEntry) => {
    setMessages(entry.messages);
    setSidebarOpen(false);
  };

  const newConversation = () => {
    setMessages([]);
    setInput("");
    setError(null);
    setSidebarOpen(false);
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="min-h-screen bg-background font-[Nunito,sans-serif] relative overflow-x-hidden">
      <StarField />

      {/* ── Sidebar ── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <History size={18} className="text-primary" />
            <span className="font-bold text-foreground text-sm">Historial</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-pink-100 transition-colors"
          >
            <X size={16} className="text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
          {history.length === 0 ? (
            <p className="text-muted-foreground text-xs text-center mt-8 px-4">
              Tus preguntas recientes aparecerán aquí ✦
            </p>
          ) : (
            history.map((entry) => (
              <button
                key={entry.id}
                onClick={() => loadHistory(entry)}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-pink-100 transition-colors group"
              >
                <p className="text-xs font-semibold text-foreground line-clamp-2 group-hover:text-primary">
                  {entry.question}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {entry.timestamp.toLocaleDateString("es", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={newConversation}
            className="w-full py-2.5 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            <Sparkles size={15} />
            Nueva conversación
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl hover:bg-pink-100 transition-colors"
            aria-label="Abrir historial"
          >
            <History size={20} className="text-primary" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-md">
              <FlaskConical size={16} className="text-white" />
            </div>
            <div>
              <h1 className="font-[DM_Serif_Display,serif] text-lg font-bold text-foreground leading-none">
                Chemistry
              </h1>
              <p className="text-xs text-muted-foreground leading-none">Asistente de Química ✦</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isEmpty && (
            <button
              onClick={newConversation}
              title="Borrar conversación"
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-pink-100 text-primary hover:bg-rose-200 hover:text-rose-700 transition-colors"
            >
              <Trash2 size={13} />
              Borrar
            </button>
          )}
          <button
            onClick={newConversation}
            className="text-xs font-bold px-3 py-1.5 rounded-lg bg-pink-100 text-primary hover:bg-pink-200 transition-colors"
          >
            + Nueva
          </button>
        </div>
      </header>

      {/* ── Main content ── */}
      <main className="max-w-3xl mx-auto px-4 pb-36">
        {isEmpty ? (
          /* ── Welcome screen ── */
          <div className="flex flex-col items-center text-center pt-16 pb-8">
            <div className="relative mb-6">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-pink-300 via-rose-400 to-pink-600 flex items-center justify-center shadow-2xl shadow-pink-200">
                <Atom size={44} className="text-white" />
              </div>
              <span className="absolute -top-2 -right-2 text-2xl animate-spin-slow">✦</span>
              <span className="absolute -bottom-1 -left-2 text-lg text-pink-400 animate-pulse">✧</span>
            </div>

            <h2 className="font-[DM_Serif_Display,serif] text-4xl font-bold text-foreground mb-3">
              ¡Hola! Soy <span className="text-primary">Chemistry</span>
            </h2>
            <p className="text-muted-foreground text-base max-w-md mb-2">
              Tu profesor experto en química Ph.D., disponible 24/7 para responder tus dudas con rigor científico y ejemplos claros.
            </p>
            <div className="flex gap-2 flex-wrap justify-center mb-10 mt-1">
              {["Básica", "Orgánica", "Inorgánica", "Analítica", "Bioquímica"].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-bold bg-pink-100 text-primary border border-pink-200"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="w-full max-w-xl">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5 justify-center">
                <Zap size={12} className="text-primary" />
                Preguntas de ejemplo
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {EXAMPLE_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-left px-4 py-3 rounded-xl bg-white border border-pink-100 hover:border-primary hover:shadow-md hover:shadow-pink-100 transition-all group text-sm text-foreground"
                  >
                    <span className="flex items-start gap-2">
                      <ChevronRight
                        size={14}
                        className="flex-shrink-0 mt-0.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                      <span>{q}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── Messages ── */
          <div className="pt-6">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            {error && (
              <div className="text-xs text-destructive bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 mb-4">
                {error}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* ── Input bar ── */}
      <div className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur-md border-t border-border px-4 py-3">
        <div className="max-w-3xl mx-auto">
          <div className="relative flex items-end gap-2 bg-white border-2 border-pink-200 rounded-2xl shadow-lg shadow-pink-100 focus-within:border-primary transition-colors px-4 py-3">
            <FlaskConical size={18} className="flex-shrink-0 mb-0.5 text-muted-foreground" />
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu pregunta de química… (Enter para enviar, Shift+Enter para nueva línea)"
              rows={1}
              className="flex-1 resize-none bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground leading-relaxed max-h-36 overflow-y-auto"
              style={{ scrollbarWidth: "none" }}
              disabled={isLoading}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-md hover:shadow-pink-200 hover:scale-105 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
              aria-label="Enviar"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send size={15} className="text-white translate-x-px" />
              )}
            </button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            Chemistry usa IA gratuita (Pollinations.ai) · Sin API key requerida ✦
          </p>
        </div>
      </div>

      {/* Keyframe animations injected globally */}
      <style>{`
        @keyframes star-twinkle {
          0%, 100% { opacity: 0.7; transform: scale(1) rotate(var(--rot, 0deg)); }
          50% { opacity: 0.2; transform: scale(0.7) rotate(calc(var(--rot, 0deg) + 20deg)); }
        }
        @keyframes star-float {
          0%, 100% { transform: translateY(0px); opacity: 0.4; }
          50% { transform: translateY(-8px); opacity: 0.2; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-star-twinkle {
          animation: star-twinkle 3s ease-in-out infinite;
        }
        .animate-star-float {
          animation: star-float 4s ease-in-out infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        textarea { scrollbar-width: none; }
        textarea::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
}
