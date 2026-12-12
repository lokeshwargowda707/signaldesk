import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  MessageCircleQuestion,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "../api/signaldeskApi";
import { useAuth } from "../context/AuthContext";
import { useSignalDesk } from "../context/SignalDeskContext";
import { MARKET_GUIDE_TERMS } from "../data/marketGuideData";
import { formatINR, formatSignedPct, getNseMarketStatus } from "../utils/formatters";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  actionLabel?: string;
  actionPath?: string;
  actionSymbol?: string;
}

const QUICK_PROMPTS = [
  "How does this website work?",
  "Top gainer & loser today",
  "Explain P/E Ratio & Beta",
  "NSE trading hours & T+1",
  "Why was my paper trade blocked?",
  "Check my portfolio balance",
];

export default function AiChatbot() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { companies, selectedSymbol, tickerQuotes, selectSymbol } = useSignalDesk();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      sender: "bot",
      text: `Hi ${user?.name || "Investor"}! I'm the SignalDesk AI Assistant. Ask me about any of the 12 NSE stocks, how to use features like Stock Comparison or Market Shock, or any stock market term & SEBI norm.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const marketStatus = useMemo(() => getNseMarketStatus(), []);

  const pushMessages = (next: ChatMessage[]) => {
    setMessages((prev) => [...prev, ...next]);
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 30);
  };

  const resolveBotAnswer = async (rawQuery: string): Promise<ChatMessage> => {
    const q = rawQuery.trim();
    const lower = q.toLowerCase();

    // 1. Portfolio / balance / holdings query
    if (
      /\b(portfolio|balance|cash|invested|holdings|equity|my stock|recent trade)\b/.test(lower)
    ) {
      try {
        const p = await api.getPortfolio("default");
        const posSummary =
          p.positions.length > 0
            ? p.positions
                .map((pos) => `${pos.symbol}: ${pos.shares} sh (${pos.weightPct.toFixed(1)}%)`)
                .join(", ")
            : "No active stock holdings yet.";
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: `Your Paper Portfolio stands at ${formatINR(p.totalEquity)} total equity (Cash: ${formatINR(p.cash, 0)} / ${p.cashPct.toFixed(1)}%, Invested: ${formatINR(p.investedValue, 0)}, Return: ${formatSignedPct(p.totalReturnPct)}). Holdings: ${posSummary}`,
          actionLabel: "Open Portfolio Desk",
          actionPath: "/portfolio",
        };
      } catch {
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "Your paper portfolio starts with ₹10,00,000 simulated capital and enforces a 20% single-stock cap, 35% sector cap, 10% cash reserve, and 10% drawdown halt.",
          actionLabel: "Open Portfolio Desk",
          actionPath: "/portfolio",
        };
      }
    }

    // 2. Trade blocked / 422 risk guardrails query
    if (
      /\b(block|blocked|422|limit|why.*trade|guardrail|risk rule|cannot buy|can't buy)\b/.test(
        lower
      )
    ) {
      return {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: "Paper BUY orders are automatically blocked (HTTP 422) if they breach any of 4 risk guardrails: (1) >20% weight in one stock, (2) >35% weight in one sector, (3) <10% cash buffer remaining, or (4) >=10% portfolio drawdown from peak. Lower your share quantity or diversify into another sector.",
        actionLabel: "Manage Orders in Portfolio",
        actionPath: "/portfolio",
      };
    }

    // 3. Top gainer / loser / movers query
    if (/\b(gainer|loser|mover|best|worst|top stock|today|summary|all price)\b/.test(lower)) {
      const quoted = companies
        .map((c) => ({
          symbol: c.symbol,
          price: tickerQuotes[c.symbol]?.price,
          changePct: tickerQuotes[c.symbol]?.changePct,
        }))
        .filter((item) => item.price !== undefined && item.changePct !== undefined);

      if (quoted.length > 0) {
        const sorted = [...quoted].sort(
          (a, b) => (b.changePct ?? 0) - (a.changePct ?? 0)
        );
        const top = sorted[0];
        const bottom = sorted[sorted.length - 1];
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: `Across ${quoted.length} synced NSE stocks (${marketStatus.label}): Top Gainer is ${top.symbol} at ${formatINR(top.price)} (${formatSignedPct(top.changePct)}), while weakest mover is ${bottom.symbol} at ${formatINR(bottom.price)} (${formatSignedPct(bottom.changePct)}).`,
          actionLabel: `Inspect ${top.symbol}`,
          actionPath: "/",
          actionSymbol: top.symbol,
        };
      }
    }

    // 4. Specific NSE ticker price / lookup
    const matchedCompany = companies.find(
      (c) =>
        lower.includes(c.symbol.toLowerCase()) ||
        lower.includes(c.name.toLowerCase().split(" ")[0])
    );
    if (matchedCompany) {
      const qQuote = tickerQuotes[matchedCompany.symbol];
      const priceText = qQuote?.price
        ? `Live synced close is ${formatINR(qQuote.price)} (${formatSignedPct(qQuote.changePct)} today).`
        : "Syncing latest NSE price now.";
      return {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: `${matchedCompany.symbol} (${matchedCompany.name}) trades on ${matchedCompany.exchange} in the ${matchedCompany.sector} sector. ${priceText} You can compare it against a peer or run a 3-agent AI forecast.`,
        actionLabel: `Switch to ${matchedCompany.symbol}`,
        actionPath: "/",
        actionSymbol: matchedCompany.symbol,
      };
    }

    // 5. Website navigation / how-to queries
    if (
      /\b(website|site|signaldesk|how.*work|feature|compare|comparison|pdf|guide|debate|shock|weekly|otp|password|profile)\b/.test(
        lower
      )
    ) {
      if (lower.includes("compar")) {
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "Use Stock Comparison in the Main Menu to benchmark any two NSE stocks (e.g., TCS vs INFY) on Base-0% Cumulative Return Flow, Alpha vs NIFTY 50, Volatility, Max Drawdown, and Return/Vol Ratio.",
          actionLabel: "Open Stock Comparison",
          actionPath: "/compare",
        };
      }
      if (lower.includes("pdf") || lower.includes("download") || lower.includes("guide")) {
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "Visit Market Guide in the Main Menu to search 32 stock market terms, NSE hours, and SEBI norms—and click Download PDF to save NSE-Stock-Market-Guide.pdf (or Download .MD for Markdown).",
          actionLabel: "Open Market Guide",
          actionPath: "/guide",
        };
      }
      if (lower.includes("shock") || lower.includes("debate") || lower.includes("agent")) {
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "In Agent Debate, BullAnalyst, BearAnalyst, and MacroForensicAnalyst debate verified evidence before Chief Judge issues a probability verdict. Use Live Market Shock Simulator to inject RBI rate hikes, fake rumours, or prompt injections and compare Before vs After.",
          actionLabel: "Open Agent Debate",
          actionPath: "/debate/latest",
        };
      }
      if (lower.includes("otp") || lower.includes("password") || lower.includes("profile")) {
        return {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: "Open Profile in the Main Menu to edit your investor details, verify your email via 6-digit OTP, generate a 14-char strong password, and review your Recent Stocks Invested.",
          actionLabel: "Open My Profile",
          actionPath: "/profile",
        };
      }
      return {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: `SignalDesk auto-syncs 12 NIFTY 50 stocks (${selectedSymbol} is currently active). Navigate via Main Menu: Dashboard (live KPIs & chart), Stock Comparison (pair flow), Weekly Results (OHLC bars), Agent Debate (3-AI verdict & shock test), Portfolio & Feed (risk-checked trades & news scanner), Market Guide (32 terms + PDF), and Profile (OTP & holdings).`,
        actionLabel: "Go to Dashboard",
        actionPath: "/",
      };
    }

    // 6. Search across all 32 Market Guide terms
    const words = lower
      .replace(/[^a-z0-9/+%\s-]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !["what", "is", "the", "and", "how", "explain", "mean", "about", "tell", "me"].includes(w));

    let bestMatch = null as (typeof MARKET_GUIDE_TERMS)[number] | null;
    let bestScore = 0;

    for (const item of MARKET_GUIDE_TERMS) {
      const haystack = `${item.term} ${item.shortTag} ${item.meaning} ${item.usage} ${item.normsAndConditions}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (item.term.toLowerCase().includes(w)) score += 4;
        else if (haystack.includes(w)) score += 1;
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }

    if (bestMatch && bestScore >= 2) {
      return {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: `${bestMatch.term}: ${bestMatch.meaning} Usage: ${bestMatch.usage} Norms: ${bestMatch.normsAndConditions}`,
        actionLabel: "Browse Market Guide",
        actionPath: "/guide",
      };
    }

    // 7. Helpful fallback
    return {
      id: `bot-${Date.now()}`,
      sender: "bot",
      text: `I can help with live NSE quotes (e.g. "RELIANCE price" or "top gainer"), website guides (e.g. "How does Stock Comparison work?"), or market terms like P/E Ratio, OHLC, Beta, Alpha, T+1 settlement, Stop-Loss, and Portfolio Risk Caps.`,
      actionLabel: "Explore 32 Terms in Guide",
      actionPath: "/guide",
    };
  };

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || busy) return;

    if (!promptText) setInput("");
    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text,
    };
    pushMessages([userMsg]);
    setBusy(true);

    try {
      const reply = await resolveBotAnswer(text);
      pushMessages([reply]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="SignalDesk AI Assistant"
          className="sd-card w-[390px] max-w-[calc(100vw-2rem)] h-[540px] max-h-[78vh] flex flex-col overflow-hidden shadow-2xl border-[#84CC16]/60 bg-white/95"
        >
          {/* Header */}
          <div className="bg-[#042E43] text-white px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[11px] bg-[#A3E635] text-[#062111] flex items-center justify-center shadow-sm">
                <Bot size={19} aria-hidden="true" />
              </div>
              <div>
                <div className="text-sm font-extrabold flex items-center gap-1.5">
                  <span>SignalDesk AI</span>
                  <Sparkles size={12} className="text-[#A3E635]" aria-hidden="true" />
                </div>
                <div className="text-[11px] text-sky-200">
                  Website, Live NSE &amp; Market Guide Helper
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Chatbot"
              className="p-1.5 rounded-lg text-sky-200 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 flex flex-col gap-3 bg-[#F4F8FC]/70"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-[16px] px-3.5 py-2.5 text-xs leading-relaxed shadow-sm ${
                    msg.sender === "user"
                      ? "bg-[#042E43] text-white font-medium rounded-br-sm"
                      : "bg-white border border-[#DCE8F2] text-[var(--text-primary)] rounded-bl-sm"
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actionLabel && msg.actionPath && (
                    <button
                      type="button"
                      onClick={() => {
                        if (msg.actionSymbol) {
                          selectSymbol(msg.actionSymbol);
                        }
                        navigate(msg.actionPath!);
                      }}
                      className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ECFCCB] hover:bg-[#D9F99D] border border-[#BEF264] text-[#3F6212] text-[11px] font-extrabold cursor-pointer"
                    >
                      <span>{msg.actionLabel}</span>
                      <ArrowRight size={11} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="text-[11px] font-semibold text-[#0E7490] px-2">
                Thinking...
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-white/90 border-t border-slate-200/70 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#ECFCCB] border border-slate-200 hover:border-[#BEF264] text-[10.5px] font-semibold text-[#042E43] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about stocks, P/E, OTP, or website..."
              aria-label="Ask SignalDesk AI Chatbot"
              className="flex-1 bg-[#F4F8FC] border border-[#DCE8F2] focus:border-[#65A30D] rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="sd-btn-primary w-9 h-9 min-h-[36px] rounded-full flex items-center justify-center shrink-0"
            >
              <Send size={14} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Toggle SignalDesk AI Assistant"
        className="rounded-full bg-[#042E43] hover:bg-[#063B54] text-white pl-3 pr-4 py-2.5 inline-flex items-center gap-2.5 shadow-[0_14px_30px_-8px_rgba(4,46,67,0.55)] border border-[#A3E635]/45 cursor-pointer transition-transform hover:scale-[1.02]"
      >
        <span className="w-8 h-8 rounded-full bg-[#A3E635] text-[#062111] flex items-center justify-center">
          <MessageCircleQuestion size={18} aria-hidden="true" />
        </span>
        <div className="text-left">
          <div className="text-xs font-extrabold leading-none">Ask AI Assistant</div>
          <div className="text-[10px] text-lime-200 font-semibold mt-0.5">
            Market &amp; Site Help
          </div>
        </div>
      </button>
    </div>
  );
}
