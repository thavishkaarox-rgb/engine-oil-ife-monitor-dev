import React, { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import {
  Wifi, WifiOff, QrCode, Download, Home, Sliders, User, Settings,
  VolumeX, RotateCcw, Trash2, Play, RefreshCw, Eye, EyeOff, Palette,
  MoveUp, MoveDown, LogOut, Camera, KeyRound, CheckCircle2, Globe
} from "lucide-react";
import { auth, db } from "./firebase";
import {
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  onAuthStateChanged
} from "firebase/auth";
import { ref, set, push } from "firebase/database";

const I18N = {
  en: {
    login: "Researcher Login",
    email: "Researcher Gmail",
    password: "Password",
    signIn: "Sign In",
    qrTitle: "Hotspot QR Connect",
    downloadQr: "Download QR (1.25\" Square)",
    manualConnect: "Manual Connect",
    hotspotSsid: "Hotspot SSID (Name)",
    hotspotPass: "Hotspot Password",
    connectEsp: "Connect ESP32 to Hotspot",
    wifiConnectBtn: "Wi-Fi Connect",
    online: "ONLINE",
    offlineLastSaved: "DISCONNECTED (LAST SAVED DATA)",
    sdFiles: "SD Card Log Files",
    refreshFiles: "Refresh Files",
    customizeDash: "Customize Dashboard (Move & Colors)",
    hideGauges: "Hide / Show Gauges",
    alarmVol: "Alarm Volume",
    fullRefresh: "Full System Refresh",
    fullReset: "Full System Reset (Double OK)",
    removeHotspot: "Remove Hotspot (Keep Last Data)",
    editPhoto: "Edit Profile Photo",
    changePass: "Change Password",
    logout: "Logout"
  },
  si: {
    login: "පර්යේෂක පිවිසුම",
    email: "Gmail ලිපිනය",
    password: "මුරපදය",
    signIn: "ඇතුළු වන්න",
    qrTitle: "Hotspot QR සම්බන්ධතාව",
    downloadQr: "QR බාගන්න (1.25\" Square)",
    manualConnect: "අතින් සම්බන්ධ කරන්න",
    hotspotSsid: "Hotspot නම (SSID)",
    hotspotPass: "Hotspot මුරපදය",
    connectEsp: "ESP32 Hotspot වෙත සම්බන්ධ කරන්න",
    wifiConnectBtn: "Wi-Fi Connect",
    online: "ONLINE",
    offlineLastSaved: "විසන්ධි වී ඇත (අවසන් දත්ත පමණි)",
    sdFiles: "SD Card CSV ගොනු",
    refreshFiles: "ගොනු Refresh කරන්න",
    customizeDash: "Dashboard සැකසීම (Move & Colors)",
    hideGauges: "Gauges සඟවන්න / පෙන්වන්න",
    alarmVol: "Alarm ශබ්දය (Volume)",
    fullRefresh: "පද්ධතිය Full Refresh කරන්න",
    fullReset: "Full System Reset (Double OK)",
    removeHotspot: "Hotspot ඉවත් කරන්න",
    editPhoto: "Profile Photo වෙනස් කරන්න",
    changePass: "මුරපදය වෙනස් කරන්න",
    logout: "ඉවත් වන්න"
  },
  ta: {
    login: "ஆய்வாளர் உள்நுழைவு",
    email: "Gmail முகவரி",
    password: "கடவுச்சொல்",
    signIn: "உள்நுழைக",
    qrTitle: "Hotspot QR இணைப்பு",
    downloadQr: "QR பதிவிறக்கம் (1.25\" Square)",
    manualConnect: "கைமுறையாக இணைக்கவும்",
    hotspotSsid: "Hotspot பெயர் (SSID)",
    hotspotPass: "Hotspot கடவுச்சொல்",
    connectEsp: "ESP32 ஐ Hotspot உடன் இணைக்கவும்",
    wifiConnectBtn: "Wi-Fi Connect",
    online: "ONLINE",
    offlineLastSaved: "துண்டிக்கப்பட்டது (கடைசி தரவு மட்டும்)",
    sdFiles: "SD Card CSV கோப்புகள்",
    refreshFiles: "கோப்புகளை புதுப்பி",
    customizeDash: "Dashboard தனிப்பயனாக்கம்",
    hideGauges: "Gauges மறை / காட்டு",
    alarmVol: "அலாரம் ஒலி அளவு",
    fullRefresh: "முழு System Refresh",
    fullReset: "Full System Reset (Double OK)",
    removeHotspot: "Hotspot நீக்கு",
    editPhoto: "Profile Photo மாற்று",
    changePass: "கடவுச்சொல் மாற்று",
    logout: "வெளியேறு"
  }
};

const DEFAULT_GAUGES = [
  { id: "oilTemp", label: "Oil Temperature", unit: "°C", min: 0, max: 200 },
  { id: "airMass", label: "Air Flow Rate", unit: "g/s", min: 0, max: 60 },
  { id: "totalAir", label: "Turn-Air Total", unit: "g", min: 0, max: 200000 },
  { id: "fuelRate", label: "Fuel Rate", unit: "mL/s", min: 0, max: 10 },
  { id: "totalFuel", label: "Turn - Total Fuel", unit: "mL", min: 0, max: 10000 },
  { id: "remTime", label: "Time Remaining", unit: "s", min: 0, max: 36000 },
  { id: "totalIndex", label: "Final Index", unit: "", min: 0, max: 100000 },
  { id: "turnIndex", label: "Turn - Index", unit: "", min: 0, max: 20000 }
];

const INITIAL_TELEMETRY = {
  online: false,
  date: "2026-12-07",
  clock: "14:32:00",
  oilTemp: 0,
  mafVolt: 0,
  airMass: 0,
  fuelRate: 0,
  totalAir: 67208.55,
  totalFuel: 3168.45,
  turnIndex: 3256.93,
  totalIndex: 30756.81,
  runSecs: 18000,
  remSecs: 0,
  targetHours: 5,
  currentTurn: 6,
  viewedTurn: 6,
  viewingHistory: false,
  running: false,
  calGain: 0.1289,
  airFuelRatio: 21.2118,
  restVolt: 0.70,
  holeCm: 3.70,
  activeSsid: "None",
  activeIp: "192.168.4.1",
  rssi: -58
};

export default function App() {
  const [lang, setLang] = useState("en");
  const t = I18N[lang];

  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("login");
  const [activeTab, setActiveTab] = useState("home");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [hotspotSsid, setHotspotSsid] = useState("");
  const [hotspotPass, setHotspotPass] = useState("");
  const [showManual, setShowManual] = useState(false);
  const qrCanvasRef = useRef(null);

  const [espBaseUrl, setEspBaseUrl] = useState(
    localStorage.getItem("esp_base_url") || "http://192.168.4.1"
  );
  const [telemetry, setTelemetry] = useState(() => {
    const saved = localStorage.getItem("last_dashboard_snapshot");
    return saved ? JSON.parse(saved) : INITIAL_TELEMETRY;
  });
  const [hotspotRemoved, setHotspotRemoved] = useState(
    localStorage.getItem("hotspot_removed") === "true"
  );
  const [sdFiles, setSdFiles] = useState([]);

  const [calGainInput, setCalGainInput] = useState("0.1289");
  const [calRestVInput, setCalRestVInput] = useState("0.70");
  const [calRatioInput, setCalRatioInput] = useState("21.2118");
  const [calHoleInput, setCalHoleInput] = useState("3.70");

  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("researcher_photo") || ""
  );
  const [newPass, setNewPass] = useState("");
  const [profileMsg, setProfileMsg] = useState("");

  const [gaugeOrder, setGaugeOrder] = useState(() => {
    const saved = localStorage.getItem("gauge_order");
    return saved ? JSON.parse(saved) : DEFAULT_GAUGES.map((g) => g.id);
  });
  const [hiddenGauges, setHiddenGauges] = useState(() => {
    const saved = localStorage.getItem("hidden_gauges");
    return saved ? JSON.parse(saved) : [];
  });
  const [accentColor, setAccentColor] = useState(
    localStorage.getItem("dash_accent") || "#38bdf8"
  );
  const [alarmVolume, setAlarmVolume] = useState(
    Number(localStorage.getItem("alarm_volume") || 80)
  );
  const [resetConfirmStep, setResetConfirmStep] = useState(0);
  const [refreshConfirmStep, setRefreshConfirmStep] = useState(0);
  const [statusBanner, setStatusBanner] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u && screen === "login") {
        setScreen("qr");
      }
    });
    return () => unsub();
  }, [screen]);

  useEffect(() => {
    if (!user || hotspotRemoved) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${espBaseUrl}/api/status`, {
          cache: "no-store",
          signal: AbortSignal.timeout(900)
        });
        if (!res.ok) throw new Error("HTTP error");
        const data = await res.json();
        const merged = { ...data, online: true };
        setTelemetry(merged);
        localStorage.setItem("last_dashboard_snapshot", JSON.stringify(merged));

        if (user) {
          set(ref(db, `research_logs/${user.uid}/latest`), {
            ...merged,
            updatedBy: user.email,
            clientTs: Date.now()
          }).catch(() => {});
        }
      } catch {
        setTelemetry((prev) => ({ ...prev, online: false }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [user, espBaseUrl, hotspotRemoved]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setScreen("qr");
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const downloadQR125Inch = () => {
    const canvas = qrCanvasRef.current?.querySelector("canvas");
    if (!canvas) return;
    const targetPx = 375;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = targetPx;
    outCanvas.height = targetPx;
    const ctx = outCanvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetPx, targetPx);
    ctx.drawImage(canvas, 0, 0, targetPx, targetPx);

    const link = document.createElement("a");
    link.download = "Engine_Oil_Hotspot_QR_1.25in.png";
    link.href = outCanvas.toDataURL("image/png");
    link.click();
  };

  const connectHotspotToESP = async () => {
    if (!hotspotSsid.trim()) return;
    setHotspotRemoved(false);
    localStorage.setItem("hotspot_removed", "false");
    setStatusBanner("Connecting ESP32 to Hotspot...");

    try {
      const form = new URLSearchParams();
      form.append("ssid", hotspotSsid.trim());
      form.append("pass", hotspotPass);
      await fetch(`${espBaseUrl}/api/hotspot/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form.toString()
      });
      setScreen("main");
      setActiveTab("home");
      setStatusBanner(`Connected via Hotspot: ${hotspotSsid}`);
    } catch {
      setScreen("main");
      setActiveTab("home");
      setStatusBanner("Sent Hotspot config; awaiting ESP32 link...");
    }
  };

  const sendCommand = async (path, params = {}) => {
    try {
      const body = new URLSearchParams(params).toString();
      await fetch(`${espBaseUrl}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
      });
      if (user) {
        push(ref(db, `research_logs/${user.uid}/commands`), {
          path,
          params,
          by: user.email,
          ts: Date.now()
        }).catch(() => {});
      }
    } catch {
      setStatusBanner("ESP32 command queued / unreachable");
    }
  };

  const fetchSdFiles = async () => {
    try {
      const res = await fetch(`${espBaseUrl}/api/sd/files`);
      const json = await res.json();
      setSdFiles(json.files || []);
    } catch {
      setStatusBanner("Could not read SD card file list");
    }
  };

  const handleRemoveHotspot = async () => {
    await sendCommand("/api/hotspot/remove");
    localStorage.setItem("last_dashboard_snapshot", JSON.stringify({ ...telemetry, online: false }));
    setHotspotRemoved(true);
    localStorage.setItem("hotspot_removed", "true");
    setTelemetry((prev) => ({ ...prev, online: false, activeSsid: "Removed" }));
    setActiveTab("home");
    setStatusBanner("Hotspot removed. Showing last saved dashboard snapshot.");
  };

  const moveGauge = (id, dir) => {
    const idx = gaugeOrder.indexOf(id);
    if (idx < 0) return;
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= gaugeOrder.length) return;
    const copy = [...gaugeOrder];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    setGaugeOrder(copy);
    localStorage.setItem("gauge_order", JSON.stringify(copy));
  };

  const toggleHideGauge = (id) => {
    const next = hiddenGauges.includes(id)
      ? hiddenGauges.filter((x) => x !== id)
      : [...hiddenGauges, id];
    setHiddenGauges(next);
    localStorage.setItem("hidden_gauges", JSON.stringify(next));
  };

  const formatDuration = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  };

  const renderGaugeValue = (id) => {
    switch (id) {
      case "oilTemp": return `${Number(telemetry.oilTemp).toFixed(1)} °C`;
      case "airMass": return `${Number(telemetry.airMass).toFixed(2)} g/s`;
      case "totalAir": return `${Number(telemetry.totalAir).toFixed(1)} g`;
      case "fuelRate": return `${Number(telemetry.fuelRate).toFixed(2)} mL/s`;
      case "totalFuel": return `${Number(telemetry.totalFuel).toFixed(1)} mL`;
      case "remTime": return formatDuration(telemetry.remSecs || 0);
      case "totalIndex": return Number(telemetry.totalIndex).toFixed(2);
      case "turnIndex": return Number(telemetry.turnIndex).toFixed(2);
      default: return "0";
    }
  };

  const signalBars = telemetry.rssi > -60 ? 4 : telemetry.rssi > -70 ? 3 : telemetry.rssi > -80 ? 2 : 1;

  const TopBrandHeader = ({ rightExtra = null }) => (
    <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 sticky top-0 z-20">
      <div>
        <div className="text-sm font-bold text-white tracking-tight">
          Engine Oil Ife monitor - Dev
        </div>
        <div className="text-[11px] text-slate-400">Version 1.0</div>
      </div>
      <div className="flex items-center gap-2">
        {rightExtra}
        <button
          onClick={() => setLang(lang === "en" ? "si" : lang === "si" ? "ta" : "en")}
          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-sky-300 border border-slate-700"
        >
          <Globe className="w-3.5 h-3.5" />
          {lang.toUpperCase()}
        </button>
      </div>
    </div>
  );

  if (!user || screen === "login") {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between">
        <TopBrandHeader />
        <div className="max-w-md w-full mx-auto p-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h1 className="text-xl font-bold mb-1">{t.login}</h1>
            <p className="text-xs text-slate-400 mb-5">Firebase Research Group Authentication (3 Members)</p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs text-slate-300 block mb-1">{t.email}</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="text-xs text-slate-300 block mb-1">{t.password}</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-sky-400"
                />
              </div>
              {authError && <div className="text-xs text-rose-400">{authError}</div>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
              >
                {t.signIn}
              </button>
            </form>
          </div>
        </div>
        <div className="text-center py-3 text-xs text-slate-500 border-t border-slate-900">
          Version 1.0 • Engine Oil Ife monitor - Dev
        </div>
      </div>
    );
  }

  if (screen === "qr") {
    const qrPayload = JSON.stringify({
      type: "ESP32_HOTSPOT_PROVISION",
      ssid: hotspotSsid.trim(),
      pass: hotspotPass,
      espUrl: espBaseUrl
    });

    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col">
        <TopBrandHeader
          rightExtra={
            <button
              onClick={() => setScreen("main")}
              className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs text-slate-200 border border-slate-700"
            >
              Dashboard →
            </button>
          }
        />
        <div className="max-w-md w-full mx-auto p-5 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-sky-400 font-semibold">
              <QrCode className="w-5 h-5" />
              <span>{t.qrTitle}</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <input
                type="text"
                value={hotspotSsid}
                onChange={(e) => setHotspotSsid(e.target.value)}
                placeholder={t.hotspotSsid}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
              />
              <input
                type="password"
                value={hotspotPass}
                onChange={(e) => setHotspotPass(e.target.value)}
                placeholder={t.hotspotPass}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
              />
            </div>

            <div className="flex flex-col items-center justify-center bg-white p-4 rounded-2xl" ref={qrCanvasRef}>
              <QRCodeCanvas value={qrPayload || "WIFI:T:WPA;S:Hotspot;P:12345678;;"} size={176} />
              <span className="text-[11px] text-slate-700 mt-2 font-medium">
                Scan with Phone / Provisioner (1.25&quot; Box Label)
              </span>
            </div>

            <button
              onClick={downloadQR125Inch}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
            >
              <Download className="w-4 h-4" />
              {t.downloadQr}
            </button>

            <button
              onClick={() => setShowManual(!showManual)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700"
            >
              {t.manualConnect}
            </button>

            {showManual && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <input
                  type="text"
                  value={espBaseUrl}
                  onChange={(e) => {
                    setEspBaseUrl(e.target.value);
                    localStorage.setItem("esp_base_url", e.target.value);
                  }}
                  placeholder="http://192.168.4.1"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs"
                />
                <input
                  type="text"
                  value={hotspotSsid}
                  onChange={(e) => setHotspotSsid(e.target.value)}
                  placeholder={t.hotspotSsid}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs"
                />
                <input
                  type="password"
                  value={hotspotPass}
                  onChange={(e) => setHotspotPass(e.target.value)}
                  placeholder={t.hotspotPass}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs"
                />
                <button
                  onClick={connectHotspotToESP}
                  className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs"
                >
                  {t.connectEsp}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-20">
      <TopBrandHeader
        rightExtra={
          <button
            onClick={() => setScreen("qr")}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-medium"
          >
            <Wifi className="w-3.5 h-3.5" />
            {t.wifiConnectBtn}
          </button>
        }
      />

      <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          {telemetry.online ? (
            <Wifi className="w-4 h-4 text-emerald-400" />
          ) : (
            <WifiOff className="w-4 h-4 text-amber-400" />
          )}
          <span className="font-medium text-slate-200">
            Hotspot: {telemetry.activeSsid || "None"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-300">
          <span>Strength: {telemetry.rssi} dBm</span>
          <span className="text-emerald-400 font-mono">{"▮".repeat(signalBars)}</span>
        </div>
      </div>

      {statusBanner && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-xs text-sky-200 flex justify-between items-center">
          <span>{statusBanner}</span>
          <button onClick={() => setStatusBanner("")} className="text-sky-400 ml-2">✕</button>
        </div>
      )}

      {activeTab === "home" && (
        <div className="max-w-xl w-full mx-auto p-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div className="text-base font-bold">Engine Oil Monitoring System</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Date: <span className="text-slate-200">{telemetry.date}</span> • Time:{" "}
                <span className="text-slate-200">{telemetry.clock}</span>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                telemetry.online
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-amber-500/20 text-amber-300 border border-amber-500/40"
              }`}
            >
              {telemetry.online ? t.online : t.offlineLastSaved}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {gaugeOrder
              .filter((id) => !hiddenGauges.includes(id))
              .map((id) => {
                const meta = DEFAULT_GAUGES.find((g) => g.id === id);
                return (
                  <div
                    key={id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5"
                    style={{ borderTopColor: accentColor, borderTopWidth: "3px" }}
                  >
                    <div className="text-[11px] text-slate-400">{meta?.label}</div>
                    <div className="text-lg font-bold mt-1" style={{ color: accentColor }}>
                      {renderGaugeValue(id)}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Turn T{telemetry.viewedTurn} / Current T{telemetry.currentTurn} ({telemetry.targetHours}H Target)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => sendCommand("/api/view", { turn: Math.max(1, telemetry.viewedTurn - 1) })}
                  className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs"
                >
                  &lt;
                </button>
                <span className="text-xs font-semibold">T{telemetry.viewedTurn}</span>
                <button
                  onClick={() => sendCommand("/api/view", { turn: telemetry.viewedTurn + 1 })}
                  className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs"
                >
                  &gt;
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => sendCommand("/api/newturn")}
                className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold"
              >
                <Play className="w-3.5 h-3.5" />
                New Turn
              </button>
              <button
                onClick={() => sendCommand("/api/delete")}
                className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Del Turn
              </button>
              <button
                onClick={() => sendCommand("/api/mute")}
                className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold"
              >
                <VolumeX className="w-3.5 h-3.5" />
                Mute
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{t.sdFiles}</span>
              <button
                onClick={fetchSdFiles}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs border border-slate-700"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t.refreshFiles}
              </button>
            </div>
            {sdFiles.length === 0 ? (
              <p className="text-xs text-slate-400">
                Tap &quot;{t.refreshFiles}&quot; to list CSV files stored on ESP32 SD Card.
              </p>
            ) : (
              <div className="space-y-2">
                {sdFiles.map((f) => (
                  <a
                    key={f.name}
                    href={`${espBaseUrl}/api/csv/download?file=${encodeURIComponent(f.name)}`}
                    download
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500 text-xs"
                  >
                    <span className="font-mono text-sky-300">{f.name}</span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Download className="w-3.5 h-3.5" />
                      {(f.size / 1024).toFixed(1)} KB
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "calibration" && (
        <div className="max-w-xl w-full mx-auto p-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h2 className="text-base font-bold">Sensor 1: MAF Air-Flow & Calibration Gain</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                value={calGainInput}
                onChange={(e) => setCalGainInput(e.target.value)}
                placeholder="Cal Gain"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700"
              />
              <input
                type="text"
                value={calRestVInput}
                onChange={(e) => setCalRestVInput(e.target.value)}
                placeholder="Rest Voltage (V)"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700"
              />
            </div>
            <button
              onClick={() => {
                sendCommand("/api/calibrate", { sensor: 1, val1: calGainInput, val2: calRestVInput });
                setStatusBanner("Sensor 1 Calibration refreshed & saved to ESP32 NVS");
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-xs"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Sensor 1 Calibration
            </button>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1 text-slate-300">
              <div>Live MAF Voltage: <span className="text-sky-300 font-mono">{Number(telemetry.mafVolt).toFixed(3)} V</span></div>
              <div>Live Air Mass Rate: <span className="text-sky-300 font-mono">{Number(telemetry.airMass).toFixed(2)} g/s</span></div>
              <div>Active Gain: <span className="font-mono">{Number(telemetry.calGain).toFixed(4)}</span> | Rest V: <span className="font-mono">{Number(telemetry.restVolt).toFixed(2)} V</span></div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <h2 className="text-base font-bold">Sensor 2: MAX6675 Oil Temp & Fuel Ratio</h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <input
                type="text"
                value={calRatioInput}
                onChange={(e) => setCalRatioInput(e.target.value)}
                placeholder="Air/Fuel Ratio (g/mL)"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700"
              />
              <input
                type="text"
                value={calHoleInput}
                onChange={(e) => setCalHoleInput(e.target.value)}
                placeholder="Orifice Hole (cm)"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700"
              />
            </div>
            <button
              onClick={() => {
                sendCommand("/api/calibrate", { sensor: 2, val1: calRatioInput, val2: calHoleInput });
                setStatusBanner("Sensor 2 Calibration refreshed & saved to ESP32 NVS");
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-xs"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Sensor 2 Calibration
            </button>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1 text-slate-300">
              <div>Live Oil Temp: <span className="text-emerald-300 font-mono">{Number(telemetry.oilTemp).toFixed(1)} °C</span></div>
              <div>Live Fuel Rate: <span className="text-emerald-300 font-mono">{Number(telemetry.fuelRate).toFixed(2)} mL/s</span></div>
              <div>Air/Fuel Ratio: <span className="font-mono">{Number(telemetry.airFuelRatio).toFixed(4)} g/mL</span> | Hole: <span className="font-mono">{Number(telemetry.holeCm).toFixed(2)} cm</span></div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <div className="max-w-xl w-full mx-auto p-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div>
                <div className="font-bold text-base">{user.email}</div>
                <div className="text-xs text-slate-400">Research Team Member • App Version 1.0</div>
              </div>
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium cursor-pointer border border-slate-700">
              <Camera className="w-4 h-4 text-sky-400" />
              {t.editPhoto}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    setProfilePhoto(reader.result);
                    localStorage.setItem("researcher_photo", reader.result);
                    setProfileMsg("Profile photo updated!");
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <label className="text-xs text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                {t.changePass}
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs"
                />
                <button
                  onClick={async () => {
                    if (!auth.currentUser || newPass.length < 6) return;
                    try {
                      await updatePassword(auth.currentUser, newPass);
                      setNewPass("");
                      setProfileMsg("Password changed successfully!");
                    } catch (err) {
                      setProfileMsg(err.message);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-sky-500 text-slate-950 font-semibold text-xs"
                >
                  Save
                </button>
              </div>
            </div>

            {profileMsg && <div className="text-xs text-emerald-400">{profileMsg}</div>}

            <button
              onClick={() => signOut(auth)}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold"
            >
              <LogOut className="w-4 h-4" />
              {t.logout}
            </button>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div className="max-w-xl w-full mx-auto p-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-sky-400" />
                {t.customizeDash}
              </span>
              <input
                type="color"
                value={accentColor}
                onChange={(e) => {
                  setAccentColor(e.target.value);
                  localStorage.setItem("dash_accent", e.target.value);
                }}
                className="w-8 h-8 rounded cursor-pointer bg-transparent border-0"
              />
            </div>
            <div className="space-y-1.5">
              {gaugeOrder.map((id) => {
                const meta = DEFAULT_GAUGES.find((g) => g.id === id);
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  >
                    <span>{meta?.label}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => moveGauge(id, -1)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveGauge(id, 1)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="text-sm font-bold">{t.hideGauges}</div>
            <div className="grid grid-cols-2 gap-2">
              {DEFAULT_GAUGES.map((g) => {
                const isHidden = hiddenGauges.includes(g.id);
                return (
                  <button
                    key={g.id}
                    onClick={() => toggleHideGauge(g.id)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs border ${
                      isHidden
                        ? "bg-slate-950 text-slate-500 border-slate-800"
                        : "bg-slate-800/70 text-slate-200 border-slate-700"
                    }`}
                  >
                    <span className="truncate">{g.label}</span>
                    {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5 text-sky-400" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span>{t.alarmVol}</span>
              <span className="text-sky-400">{alarmVolume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={alarmVolume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setAlarmVolume(v);
                localStorage.setItem("alarm_volume", String(v));
              }}
              className="w-full accent-sky-400"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="text-sm font-bold">{t.fullRefresh}</div>
            {refreshConfirmStep === 0 ? (
              <button
                onClick={() => setRefreshConfirmStep(1)}
                className="w-full py-2.5 rounded-xl bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-semibold"
              >
                OK (1/2) — Prepare Full Refresh
              </button>
            ) : (
              <button
                onClick={async () => {
                  await sendCommand("/api/refresh");
                  setRefreshConfirmStep(0);
                  setStatusBanner("Full System Refresh executed!");
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-sky-500 text-slate-950 text-xs font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                OK (2/2) — Confirm Full Refresh
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-rose-900/50 rounded-2xl p-4 space-y-2">
            <div className="text-sm font-bold text-rose-400">{t.fullReset}</div>
            {resetConfirmStep === 0 ? (
              <button
                onClick={() => setResetConfirmStep(1)}
                className="w-full py-2.5 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/40 text-xs font-semibold"
              >
                OK (1/2) — Arm Full Reset
              </button>
            ) : (
              <button
                onClick={async () => {
                  await sendCommand("/api/fullreset");
                  setResetConfirmStep(0);
                  setStatusBanner("Full System Reset sent to ESP32!");
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                <RotateCcw className="w-4 h-4" />
                OK (2/2) — Confirm Full Reset
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
            <button
              onClick={handleRemoveHotspot}
              className="w-full py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold"
            >
              {t.removeHotspot}
            </button>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 grid grid-cols-4 py-2 z-30">
        <button
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === "home" ? "text-sky-400" : "text-slate-400"
          }`}
        >
          <Home className="w-4 h-4" />
          Home
        </button>
        <button
          onClick={() => setActiveTab("calibration")}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === "calibration" ? "text-sky-400" : "text-slate-400"
          }`}
        >
          <Sliders className="w-4 h-4" />
          Calibration
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === "profile" ? "text-sky-400" : "text-slate-400"
          }`}
        >
          <User className="w-4 h-4" />
          Profile
        </button>
        <button
          onClick={() => setActiveTab("settings")}
          className={`flex flex-col items-center gap-1 text-[11px] font-medium ${
            activeTab === "settings" ? "text-sky-400" : "text-slate-400"
          }`}
        >
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </nav>
    </div>
  );
}
