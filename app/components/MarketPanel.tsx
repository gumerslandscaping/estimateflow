'use client'

// Live markets panel (homepage and dashboard).
// Prices and charts come from TradingView's free embeddable widgets (no API key needed).

import { useEffect, useRef, useState } from "react";

const BORDER = "#2a4a2a";
const TEXT = "#e8f5e8";
const MUTED = "#7f9f86";
const NEON = "#3dff8a";
const GOLD = "#f5a623";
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
  { title: "Indexes", symbols: [
    { s: "FOREXCOM:SPXUSD", d: "S&P 500" }, { s: "FOREXCOM:NSXUSD", d: "Nasdaq 100" },
    { s: "FOREXCOM:DJI", d: "Dow 30" }, { s: "AMEX:IWM", d: "Russell 2000 (IWM)" } ] },
  { title: "Your industry", symbols: [
    { s: "NYSE:DE", d: "Deere & Co." }, { s: "NYSE:TTC", d: "Toro" }, { s: "NYSE:SITE", d: "SiteOne Landscape Supply" },
    { s: "NYSE:HD", d: "Home Depot" }, { s: "NYSE:LOW", d: "Lowe's" }, { s: "NYSE:VMC", d: "Vulcan Materials" },
    { s: "NYSE:MLM", d: "Martin Marietta" } ] },
  { title: "Fuel & rates", symbols: [
    { s: "TVC:USOIL", d: "Crude oil" }, { s: "TVC:US10Y", d: "10-year Treasury yield" }, { s: "TVC:GOLD", d: "Gold" } ] },
  { title: "Crypto", symbols: [ { s: "BITSTAMP:BTCUSD", d: "Bitcoin" }, { s: "BITSTAMP:ETHUSD", d: "Ethereum" } ] },
];

const QUICK = ["AAPL", "NVDA", "TSLA", "DE", "HD", "SITE", "SPY"];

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
  const [query, setQuery] = useState("");
  const [symbol, setSymbol] = useState("");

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

  // Only letters, numbers and the few symbols tickers use, e.g. BRK.B or NASDAQ:AAPL
  const lookUp = (raw: string) => {
    const s = raw.trim().toUpperCase().replace(/[^A-Z0-9:.!\-]/g, "").slice(0, 24);
    if (!s) return;
    setSymbol(s);
    setQuery(s);
    if (!open) toggle();
  };

  const chartH = narrow ? 460 : 540;

  return (
    <section
      aria-label="Markets"
      style={{
        position: "relative",
        margin: "0 0 20px",
        borderRadius: 18,
        padding: 1,
        background: `linear-gradient(135deg, ${GOLD}88, ${BORDER} 35%, ${BORDER} 65%, ${NEON}55)`,
        boxShadow: "0 30px 80px rgba(0,0,0,0.45), 0 0 60px rgba(61,255,138,0.05)",
      }}
    >
      <style>{`
        @keyframes cfPulse { 0% { box-shadow: 0 0 0 0 rgba(61,255,138,.6) } 70% { box-shadow: 0 0 0 8px rgba(61,255,138,0) } 100% { box-shadow: 0 0 0 0 rgba(61,255,138,0) } }
        @keyframes cfScan { from { transform: translateY(-100%) } to { transform: translateY(500%) } }
        @media (prefers-reduced-motion: reduce) { .cf-anim { animation: none !important } }
        .cf-chip:hover { border-color: ${GOLD} !important; color: ${GOLD} !important }
        .cf-search:focus { outline: none; border-color: ${GOLD} !important; box-shadow: 0 0 0 3px rgba(245,166,35,.15) }
      `}</style>

      <div style={{
        position: "relative", overflow: "hidden", borderRadius: 17,
        background: "radial-gradient(120% 80% at 100% 0%, #10261a 0%, #08130c 55%, #050c07 100%)",
      }}>
        {/* faint grid and a slow scan line */}
        <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(61,255,138,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(61,255,138,0.04) 1px, transparent 1px)",
          backgroundSize: "28px 28px" }} />
        <div className="cf-anim" aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, height: "25%", pointerEvents: "none",
          background: "linear-gradient(180deg, transparent, rgba(61,255,138,0.04), transparent)", animation: "cfScan 7s linear infinite" }} />

        {/* header */}
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap",
          padding: "16px 20px", borderBottom: `1px solid rgba(245,166,35,0.18)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: TEXT, letterSpacing: "-0.01em" }}>Markets</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 11, color: NEON,
              border: `1px solid ${NEON}44`, background: "rgba(61,255,138,0.07)", borderRadius: 999, padding: "3px 10px" }}>
              <span className="cf-anim" style={{ width: 7, height: 7, borderRadius: "50%", background: NEON, animation: "cfPulse 1.8s infinite" }} />
              LIVE
            </span>
            <span style={{ fontFamily: MONO, fontSize: 11, color: MUTED }}>// powered by TradingView</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: MONO, color: TEXT, fontSize: 13, letterSpacing: "0.06em" }}>
              <span style={{ color: MUTED }}>CHICAGO </span>{now}
            </span>
            <button onClick={toggle} style={{ fontFamily: MONO, fontSize: 11, color: GOLD, background: "transparent",
              border: `1px solid ${GOLD}66`, borderRadius: 6, padding: "5px 10px", cursor: "pointer" }}>{open ? "HIDE" : "SHOW"}</button>
          </div>
        </div>

        {/* ticker tape */}
        <div style={{ position: "relative", borderBottom: `1px solid ${BORDER}`, background: "rgba(0,0,0,0.25)" }}>
          <TVWidget src="https://s3.tradingview.com/external-embedding/embed-widget-ticker-tape.js" height={46}
            config={{ symbols: TICKER, showSymbolLogo: true, isTransparent: true, displayMode: "adaptive", colorTheme: "dark", locale: "en" }} />
        </div>

        {open && (
          <div style={{ position: "relative", padding: "16px 16px 0" }}>
            {/* stock search */}
            <form onSubmit={e => { e.preventDefault(); lookUp(query); }} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 10 }}>
              <div style={{ position: "relative", flex: "1 1 260px", minWidth: 0 }}>
                <span aria-hidden style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: MUTED, fontFamily: MONO, fontSize: 14 }}>$</span>
                <input className="cf-search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search a stock"
                  placeholder="Search any stock: AAPL, TSLA, DE, HD…" autoCapitalize="characters" autoComplete="off" spellCheck={false}
                  style={{ width: "100%", minHeight: 46, padding: "0 14px 0 30px", borderRadius: 10, border: `1px solid ${BORDER}`,
                    background: "rgba(0,0,0,0.35)", color: TEXT, fontFamily: MONO, fontSize: 16, letterSpacing: "0.04em" }} />
              </div>
              <button type="submit" style={{ minHeight: 46, padding: "0 22px", borderRadius: 10, border: 0, cursor: "pointer",
                background: `linear-gradient(135deg, ${GOLD}, #ffd166)`, color: "#000", fontWeight: 800, fontSize: 14 }}>Search</button>
              {symbol && (
                <button type="button" onClick={() => { setSymbol(""); setQuery(""); }} style={{ minHeight: 46, padding: "0 16px", borderRadius: 10,
                  cursor: "pointer", background: "transparent", color: MUTED, border: `1px solid ${BORDER}`, fontSize: 14 }}>← Market overview</button>
              )}
            </form>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
              {QUICK.map(t => (
                <button key={t} className="cf-chip" onClick={() => lookUp(t)} style={{ fontFamily: MONO, fontSize: 12, cursor: "pointer",
                  color: symbol === t ? GOLD : MUTED, background: "rgba(0,0,0,0.25)", border: `1px solid ${symbol === t ? GOLD : BORDER}`,
                  borderRadius: 999, padding: "5px 12px" }}>{t}</button>
              ))}
            </div>

            {symbol ? (
              <div>
                <TVWidget src="https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js" height={narrow ? 210 : 170}
                  config={{ symbol, width: "100%", locale: "en", colorTheme: "dark", isTransparent: true }} />
                <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${BORDER}`, marginTop: 6 }}>
                  <TVWidget src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js" height={chartH}
                    config={{ symbol, autosize: true, interval: "D", timezone: "America/Chicago", theme: "dark", style: "1", locale: "en",
                      allow_symbol_change: true, calendar: false, backgroundColor: "rgba(6,14,9,1)", gridColor: "rgba(42,74,42,0.35)",
                      hide_volume: false, support_host: "https://www.tradingview.com" }} />
                </div>
              </div>
            ) : (
              <TVWidget src="https://s3.tradingview.com/external-embedding/embed-widget-market-overview.js" height={narrow ? 520 : 560}
                config={{
                  colorTheme: "dark", dateRange: "1D", showChart: true, locale: "en", isTransparent: true, showSymbolLogo: true,
                  showFloatingTooltip: true, width: "100%", height: narrow ? 520 : 560,
                  plotLineColorGrowing: "rgba(61, 255, 138, 1)", plotLineColorFalling: "rgba(255, 82, 82, 1)",
                  gridLineColor: "rgba(42, 74, 42, 0.4)", scaleFontColor: "rgba(127, 159, 134, 1)",
                  belowLineFillColorGrowing: "rgba(61, 255, 138, 0.14)", belowLineFillColorFalling: "rgba(255, 82, 82, 0.14)",
                  belowLineFillColorGrowingBottom: "rgba(61, 255, 138, 0)", belowLineFillColorFallingBottom: "rgba(255, 82, 82, 0)",
                  symbolActiveColor: "rgba(245, 166, 35, 0.10)", tabs: TABS,
                }} />
            )}
            <div style={{ color: MUTED, fontSize: 11, padding: "8px 4px 14px", fontFamily: MONO }}>
              Prices from TradingView. Some may be delayed. For information only, not investment advice.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
