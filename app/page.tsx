"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Download } from "lucide-react";
import { toast } from "sonner";

interface GeneratedCard {
  id: string;
  url: string;
  prompt: string;
}

export default function SkoolCard() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [generating, setGenerating] = useState(false);
  const [cards, setCards] = useState<GeneratedCard[]>([]);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    const trimmed = url.trim();
    if (!trimmed) {
      toast.error("Please enter a Skool URL");
      return;
    }
    if (!trimmed.includes("skool.com")) {
      toast.error("Please enter a valid Skool group URL (e.g. skool.com/sauce)");
      return;
    }

    setGenerating(true);
    setCards([]);
    setError("");

    let normalizedUrl = trimmed;
    if (!normalizedUrl.startsWith("http://") && !normalizedUrl.startsWith("https://")) {
      normalizedUrl = "https://" + normalizedUrl;
    }

    try {
      // 1. Auto-extract group info (graceful fallback)
      let group = {
        name: "Your Skool Group",
        description: "A growing community on Skool",
        memberCount: "1k+ members",
      };

      try {
        const extractRes = await fetch("/api/extract-skool", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: normalizedUrl }),
        });
        if (extractRes.ok) {
          const data = await extractRes.json();
          group = {
            name: data.name || group.name,
            description: data.description || group.description,
            memberCount: data.memberCount || group.memberCount,
          };
        }
      } catch {
        // Silent fallback to generic — still generates great cards
      }

      // 2. Silently capture lead
      fetch("/api/save-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalizedUrl, email: email.trim() || null }),
      }).catch(() => {});

      // 3. Generate all 4 style variations in parallel
      const styles = ["luxury", "emerald", "light", "dramatic"] as const;

      const results = await Promise.all(
        styles.map(async (style) => {
          const res = await fetch("/api/generate-card", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ group, url: normalizedUrl, style }),
          });
          const json = await res.json();
          if (json.error) throw new Error(json.error);
          return json.cards || [];
        })
      );

      const allCards: GeneratedCard[] = results.flat().filter(Boolean);
      
      if (allCards.length === 0) {
        throw new Error("No cards were generated");
      }

      setCards(allCards);
      toast.success(`Generated ${allCards.length} premium cards with Grok Imagine`);
    } catch (err: any) {
      console.error(err);
      const msg = err?.message || "Failed to generate cards";
      setError(msg);

      if (msg.includes("NO_IMAGE_ACCESS") || msg.includes("access") || msg.includes("403")) {
        toast.error("Your xAI key doesn't have Grok Imagine access yet. See terminal for details.", { duration: 6000 });
      } else {
        toast.error("Generation failed. Please try again.");
      }
    } finally {
      setGenerating(false);
    }
  };

  const downloadCard = (card: GeneratedCard, index: number) => {
    const link = document.createElement("a");
    link.href = card.url;
    link.download = `skool-card-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Card downloaded");
  };

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-[#1c1c1c]">
      {/* Skool-style header */}
      <header className="border-b border-[#e5e4df] bg-white sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[28px] font-bold tracking-[-1px] text-[#0066ff]">skool</span>
              <span className="text-[22px] text-gray-400">↗</span>
            </div>
            <span className="ml-1 text-sm font-medium text-gray-500">Card</span>
          </div>

          <a
            href="/admin"
            className="px-5 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            LOG IN
          </a>
        </div>
      </header>

      {/* Hero + Simple Form */}
      <div className="max-w-[780px] mx-auto px-6 pt-16 pb-12 text-center">
        <h1 className="text-[56px] md:text-[66px] font-semibold tracking-[-3.2px] leading-[0.92] mb-5 text-[#1c1c1c]">
          Make your Skool<br />community look elite.
        </h1>
        <p className="text-[20px] text-[#5f5f5f] mb-10 tracking-[-0.2px]">
          Paste any Skool group URL. We instantly create 4 beautiful cards using Grok Imagine.
        </p>

        <div className="max-w-[520px] mx-auto space-y-3">
          <input
            type="text"
            placeholder="skool.com/your-community"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !generating && handleGenerate()}
            className="w-full h-14 px-6 text-[17px] rounded-2xl border border-[#e5e4df] bg-white focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15 outline-none"
          />
          <input
            type="email"
            placeholder="Email (optional — for future styles & updates)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-5 text-[15px] rounded-xl border border-[#e5e4df] bg-white focus:border-[#0066ff] outline-none"
          />
          <Button
            onClick={handleGenerate}
            disabled={generating || !url.trim()}
            className="skool-button w-full h-[58px] text-[17px] font-semibold mt-1"
          >
            {generating ? (
              <>Generating 4 cards with Grok Imagine… <Loader2 className="ml-2 h-4 w-4 animate-spin" /></>
            ) : (
              "Generate 4 Cards"
            )}
          </Button>
          <p className="text-xs text-[#8a8a8a] pt-1">Free • No signup required • We save the URL for future updates</p>
        </div>
      </div>

      {/* Generated Cards — 2x2 Grid */}
      {cards.length > 0 && (
        <div className="max-w-5xl mx-auto px-6 pb-20">
          <div className="flex items-end justify-between mb-6">
            <div>
              <div className="uppercase tracking-[2px] text-[11px] font-semibold text-[#0066ff]">PICK YOUR FAVORITE</div>
              <div className="text-[32px] font-semibold tracking-[-1.2px] mt-1">Your 4 cards are ready</div>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setCards([]);
                setUrl("");
                setError("");
              }}
              className="border-[#e5e4df] hover:bg-white"
            >
              Start over
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cards.map((card, index) => (
              <div
                key={card.id}
                className="group bg-white border border-[#e5e4df] rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="bg-[#f8f7f4]">
                  <img
                    src={card.url}
                    alt={`Skool card style ${index + 1}`}
                    className="w-full aspect-[1084/576] object-cover"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-4 border-t border-[#e5e4df]">
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold tracking-[1.5px] text-[#0066ff]">STYLE {index + 1}</div>
                    <div className="text-sm text-[#5f5f5f] mt-0.5 line-clamp-1 pr-2">
                      {card.prompt?.split(/[.,]/)[0]?.slice(0, 72) || "Premium Skool card"}…
                    </div>
                  </div>
                  <Button
                    onClick={() => downloadCard(card, index)}
                    className="shrink-0 gap-2 bg-[#1c1c1c] hover:bg-black text-white rounded-xl px-5 h-10"
                  >
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-[#8a8a8a] mt-8">
            Generated for <span className="font-mono text-[#1c1c1c]">{url}</span>. We saved this URL so we can email you when new card styles drop.
          </p>
        </div>
      )}

      {/* Error display */}
      {error && cards.length === 0 && (
        <div className="max-w-md mx-auto px-6 pb-16">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error.includes("NO_IMAGE_ACCESS") || error.includes("access")
              ? "Your xAI API key doesn't have Grok Imagine / image generation access yet. Check the terminal logs for the exact error and request access from xAI support (team ID in the logs)."
              : error}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-[#e5e4df] py-8 text-center text-xs text-[#8a8a8a]">
        Built for Skool creators who want their communities to look premium.
      </div>
    </div>
  );
}
