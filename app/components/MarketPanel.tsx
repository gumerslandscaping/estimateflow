'use client'

// Live markets panel for the dashboard.
// Prices and charts come from TradingView's free embeddable widgets (no API key needed).

import { useEffect, useRef, useState } from "react";

const BORDER = "#2a4a2a";
const CARD = "#0b170b";
const TEXT = "#e8f5e8";
const MUTED = "#6b8f6b";
const NEON = "#3dff8a";
const ACCENT = "#f5a623";
const MONO = 'ui-monospace, "SF Mono", "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace';

const TICKER = [
  { proName: "FOREXCOM:SPXUSD", title: "S&P 500" },
  { proName: "FOREXCOM:NSXUSD", title: "Nasdaq 100" },
  { proName: "FOREXCOM:DJI", title: "Dow 30" },
  { proName: "NYSE:DE", title: "Deere" },
  { proName: "NYSE:SITE", title: "SiteOne" },
  { proName: "NYSE:HD", title: "Home Depot" },
  { proName: "NYSE:VMC", title: "Vulcan" },
  { proName: "TVC:USOIL", title: "Crude oil" },
  { proName: "BITSTAMP:BTCUSD", title: "Bitcoin" },
];

const TABS = [
  {
    title: "Indexes",
    symbols: [
      { s: "FOREXCOM:SPXUSD", d: "S&P 500" },
      { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
      { s: "FOREXCOM:DJI", d: "Dow 30" },
      { s: "AMEX:IWM", d: "Russell 2000 (IWM)" },
    ],
  },
  {
    title: "Your industry",
    symbols: [
      { s: "NYSE:DE", d: "Deere & Co." },
      { s: "NYSE:TTC", d: "Toro" },
      { s: "NYSE:SITE", d: "SiteOne Landscape Supply" },
      { s: "NYSE:HD", d: "Home Depot" },
      { s: "NYSE:LOW", d: "Lowe's" },
      { s: "NYSE:VMC", d: "Vulcan Materials" },
      { s: "NYSE:MLM", d: "Martin Marietta" },
    ],
  },
  {
    title: "Fuel & rates",
    symbols: [
      { s: "TVC:USOIL", d: "Crude oil" },
      { s: "TVC:US10Y", d: "10-year Treasury yield" },
      { s: "TVC:GOLD", d: "Gold" },
    ],
  },
  {
    title: "Crypto",
    symbols: [
      { s: "BITSTAMP:BTCUSD", d: "Bitcoin" },
      { s: "BITSTAMP:ETHUSD", d: "Ethereum" },
    ],
  },
];

// Loads one TradingView widget into its own container.
function TVWidget({ src, config, height }: { src: string; config: object; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const json = JSON.stringify(config);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = '<div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div>';
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.type = "text/javascript";
    s.innerHTML = json;
    el.appendChild(s);
    return () => { el.innerHTML = ""; };
  }, [src, json]);
  return <div ref={ref} className="tradingview-widget-container" style={{ height, width: "100%" }} />;
}

export default function MarketPanel() {
  const [open, setOpen] = useState(true);
  const [now, setNow] = useState("");
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    try { if (localStorage.getItem("cf-markets-open") === "0") setOpen(false); } catch {}
    const tick = () => setNow(new Date().toLocaleTimeString("en-US", { hour12: false, timeZone: "America/Chicago" }));
    tick();
    const id = setInterval(tick, 1000);
    const fit = () => setNarrow(window.innerWidth < 640);
    fit();
    window.addEventListener("resize", fit);
    return () => { clearInterval(id); window.removeEventListener("resize", fit); };
  }, []);

  const toggle = () => {
    const v = !open;
    setOpen(v);
    try { localStorage.setItem("cf-markets-open", v ? "1" : "0"); } catch {}
  };

  return (
    <section
      aria-label="Markets"
      style={{
        position: "relative",
        margin: "0 0 20px",
        border: `1px solid ${BORDER}`,
        borderRadius: 12,
        overflow: "hidden",
        background: CARD,
        backgroundImage:
          "linear-gradient(rgba(61,255,138,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(61,255,138,0.05) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        boxShadow: "0 0 0 1px rgba(61,255,138,0.06), 0 0 40px rgba(61,255,138,0.06) inset",
        fontFamily: MONO,
      }}
    >
      <style>{`
        @keyframes cfBlink { 50% { opacity: 0 } }
        @keyframes cfScan { from { transform: translateY(-100%) } to { transform: translateY(400%) } }
        @media (prefers-reduced-motion: reduce) { .cf-anim { animation: none !important } }
      `}</style>

      {/* slow scan line for the terminal look */}
      <div className="cf-anim" aria-hidden style={{
        position: "absolute", left: 0, right: 0, top: 0, height: "30%", pointerEvents: "none",
        background: "linear-gradient(180deg, transparent, rgba(61,255,138,0.05), transparent)",
        animation: "cfScan 6s linear infinite",
      }} />

      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap",
        padding: "10px 14px", borderBottom: `1px solid ${BORDER}`, background: "rgba(0,0,0,0.35)", position: "relative",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <span style={{ color: NEON, fontWeight: 700, fontSize: 14, textShadow: `0 0 8px ${NEON}66` }}>
            &gt; MARKETS<span className="cf-anim" style={{ animation: "cfBlink 1s steps(1) infinite" }}>_</span>
          </span>
          <span style={{ color: MUTED, fontSize: 11 }}>// live feed · TradingView</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ color: TEXT, fontSize: 12, letterSpacing: "0.05em" }}>
            <span style={{ color: MUTED }}>CHI </span>{now}
          </span>
          <button onClick={toggle} style={{
            fontFamily: MONO, fontSize: 11, color: ACCENT, background: "transparent",
            border: `1px solid ${ACCENT}66`, borderRadius: 4, padding: "4px 8px", cursor: "pointer",
          }}>[ {open ? "HIDE" : "SHOW"} ]</button>
        </div>
      </div>

      <div style={{ borderBottom: open ? `1px solid ${BORDER}` : "none", position: "relative" }}>
        <TVWidget
          src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js"
          height={46}
          config={{ symbols: TICKER, showSymbolLogo: true, isTransparent: true, displayMode: "adaptive", colorTheme: "dark", locale: "en" }}
        />
      </div>

      {open && (
        <div style={{ padding: "6px 6px 0", position: "relative" }}>
          <TVWidget
            src="https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js"
            height={narrow ? 520 : 560}
            config={{
              colorTheme: "dark",
              dateRange: "1D",
              showChart: true,
              locale: "en",
              isTransparent: true,
              showSymbolLogo: true,
              showFloatingTooltip: true,
              width: "100%",
              height: narrow ? 520 : 560,
              plotLineColorGrowing: "rgba(61, 255, 138, 1)",
              plotLineColorFalling: "rgba(255, 82, 82, 1)",
              gridLineColor: "rgba(42, 74, 42, 0.4)",
              scaleFontColor: "rgba(107, 143, 107, 1)",
              belowLineFillColorGrowing: "rgba(61, 255, 138, 0.14)",
              belowLineFillColorFalling: "rgba(255, 82, 82, 0.14)",
              belowLineFillColorGrowingBottom: "rgba(61, 255, 138, 0)",
              belowLineFillColorFallingBottom: "rgba(255, 82, 82, 0)",
              symbolActiveColor: "rgba(61, 255, 138, 0.10)",
              tabs: TABS,
            }}
          />
          <div style={{ color: MUTED, fontSize: 10, padding: "6px 8px 10px" }}>
            Prices from TradingView. Some may be delayed. For information only, not investment advice.
          </div>
        </div>
      )}
    </section>
  );
}
