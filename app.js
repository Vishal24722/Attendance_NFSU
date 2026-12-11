/**
 * NFSU Student Attendance Portal Client
 * Supports:
 * - Direct camera scan from projector (opens webpage with ?sid=...&w=...&h=...)
 * - Automatic instant attendance marking if profile is saved
 * - 1-tap first-time roll number registration if profile is not yet saved
 * - Device hardware fingerprint locking (anti-proxy)
 */

const BACKEND_URL = "https://script.google.com/macros/s/AKfycbzRau2SYCTdz-ZVORKM5neTShBJZ9Oh0CUbvA14wYCXb7UIdSTsYM7zYKegX3QCle1o/exec";

// Default fallback roster of 46 NFSU Students (overridden automatically from backend ?action=getRoster)
const DEFAULT_ROSTER = [
  { roll: 1,  eno: "4001", name: "ROHIT GUPTA" },
  { roll: 2,  eno: "4002", name: "VISHAL KUMAR" },
  { roll: 3,  eno: "4003", name: "INDRANIL DEBNATH" },
  { roll: 4,  eno: "4004", name: "HIMUL DAS" },
  { roll: 5,  eno: "4005", name: "DIVYANSHI SHUKLA" },
  { roll: 6,  eno: "4006", name: "SHIVANI KUMARI" },
  { roll: 7,  eno: "4007", name: "SUBHAJIT MONDAL" },
  { roll: 8,  eno: "4008", name: "RISHIRAJ SINGH" },
  { roll: 9,  eno: "4009", name: "BARLA JASHWANTH" },
  { roll: 10, eno: "4010", name: "SATYAM SUNDAR DUTTA" },
  { roll: 11, eno: "4011", name: "ANAS KHALIL" },
  { roll: 12, eno: "4012", name: "BHAVESH SHARMA" },
  { roll: 13, eno: "4013", name: "PULKIT JAIN" },
  { roll: 14, eno: "4014", name: "PARSAPU SATISH KUMAR" },
  { roll: 15, eno: "4015", name: "BHUMIKA DIGAMBAR PATIL" },
  { roll: 16, eno: "4016", name: "RAMRAJE LAXMAN SONVANE" },
  { roll: 17, eno: "4017", name: "YUVRAJ KARAN SINGH" },
  { roll: 18, eno: "4018", name: "TANVI RAJESH JADHAV" },
  // Roll 19 skipped
  { roll: 20, eno: "4020", name: "ANURIMA MAITY" },
  { roll: 21, eno: "4021", name: "TANVI S NAIK" },
  { roll: 22, eno: "4022", name: "NIVEDITA KANWAR" },
  { roll: 23, eno: "4023", name: "RASHIKA MEENA" },
  { roll: 24, eno: "4024", name: "IHA MEENA" },
  { roll: 25, eno: "4025", name: "AARYA SINGH" },
  { roll: 26, eno: "4026", name: "CHHAVI CHHABRA" },
  { roll: 27, eno: "4027", name: "NEHA KASHYAP" },
  { roll: 28, eno: "4028", name: "KHUSHI SAINI" },
  { roll: 29, eno: "4029", name: "NAINA NIXON MIRANDA" },
  { roll: 30, eno: "4030", name: "SHUBHANGI RASTOGI" },
  { roll: 31, eno: "4031", name: "RAJANALA SAI DHANUSH" },
  { roll: 32, eno: "4032", name: "SREEJOYEE GONOPADHYAY" },
  { roll: 33, eno: "4033", name: "ISHA GHOSH" },
  { roll: 34, eno: "4034", name: "PIYUSH ANAND" },
  { roll: 35, eno: "4035", name: "NANDINI RANA" },
  { roll: 36, eno: "4036", name: "VAISHNAVI" },
  { roll: 37, eno: "4037", name: "NANCY" },
  { roll: 38, eno: "4038", name: "KATCHA KIRAN" },
  { roll: 39, eno: "4039", name: "DOLLY KUMARI" },
  { roll: 40, eno: "4040", name: "PRIYANSHU GUPTA" },
  { roll: 41, eno: "4041", name: "ADRIKA SAHA" },
  { roll: 42, eno: "4042", name: "HOPE KADZO MANGI" },
  { roll: 43, eno: "4043", name: "MUNDHIR MAKAME ALI" },
  { roll: 44, eno: "4044", name: "ISHIMWE JEAN D AMOUR" },
  { roll: 45, eno: "4045", name: "THEERTHA SREEKUMAR" },
  { roll: 46, eno: "4046", name: "TANVI RAJENDRA JOG" },
  { roll: 47, eno: "4047", name: "LAVANYA VIVEKANAND BHONSLE" }
];

const ROSTER_CACHE_KEY = "CACHED_ROSTER_JSON";
let ROSTER = loadInitialRoster();
let rosterChangeListenerBound = false;

function loadInitialRoster() {
  try {
    const raw = localStorage.getItem(ROSTER_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return DEFAULT_ROSTER.slice();
}

// DOM Elements
const editProfileBtn = document.getElementById("editProfileBtn");
const profileDisplay = document.getElementById("profileDisplay");
const profileForm = document.getElementById("profileForm");
const inputRoll = document.getElementById("inputRoll");
const inputName = document.getElementById("inputName");
const displayRoll = document.getElementById("displayRoll");
const displayName = document.getElementById("displayName");
const displayFullId = document.getElementById("displayFullId");
const deviceSummary = document.getElementById("deviceSummary");

const scanModeBox = document.getElementById("scanModeBox");
const pinForm = document.getElementById("pinForm");
const pinInput = document.getElementById("pinInput");
const readerWrapper = document.getElementById("reader-wrapper");
const startScanBtn = document.getElementById("startScanBtn");
const stopScanBtn = document.getElementById("stopScanBtn");

const processingBox = document.getElementById("processingBox");
const successBox = document.getElementById("successBox");
const errorBox = document.getElementById("errorBox");

const successDetails = document.getElementById("successDetails");
const successSubject = document.getElementById("successSubject");
const successTime = document.getElementById("successTime");
const scanAgainBtn = document.getElementById("scanAgainBtn");

const errorTitle = document.getElementById("errorTitle");
const errorMessage = document.getElementById("errorMessage");
const retryBtn = document.getElementById("retryBtn");

// Report & Tab Elements
const tabScanBtn = document.getElementById("tabScanBtn");
const tabReportBtn = document.getElementById("tabReportBtn");
const actionContainer = document.getElementById("actionContainer");
const reportContainer = document.getElementById("reportContainer");
const reportLoading = document.getElementById("reportLoading");
const reportNoRoll = document.getElementById("reportNoRoll");
const reportError = document.getElementById("reportError");
const reportErrorText = document.getElementById("reportErrorText");
const retryReportBtn = document.getElementById("retryReportBtn");
const viewReportAfterScanBtn = document.getElementById("viewReportAfterScanBtn");
const reportContent = document.getElementById("reportContent");
const reportTimestamp = document.getElementById("reportTimestamp");
const refreshReportBtn = document.getElementById("refreshReportBtn");
const subjectReportList = document.getElementById("subjectReportList");

let html5QrScanner = null;
let currentDeviceId = null;
let currentHardwareId = null;
let pendingToken = null; // Stores { sid, w, h } if student needs to pick roll first
let pendingPin = null;   // Stores 4-digit PIN if student needs to pick roll first
let activeTab = "scan";

const LOCATION_CACHE_TTL_MS = 45000;
let cachedStudentLocation = null;
let inFlightLocationPromise = null;

function initApp() {
  setupEventListeners();
  try { initRosterDropdown(); } catch (e) { console.error("Roster init error:", e); }
  try { initDeviceFingerprint(); } catch (e) { console.error("Fingerprint init error:", e); }
  try { loadSavedProfile(); } catch (e) { console.error("Profile init error:", e); }
  try { checkForUrlTokens(); } catch (e) { console.error("Token check error:", e); }
  refreshRosterFromBackend();
  try {
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: "geolocation" }).then((status) => {
        if (status && status.state === "granted") {
          warmUpStudentLocation();
        }
      }).catch(() => {});
    }
  } catch (e) {}
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

function formatDefaultEno(rollNum) {
  return String(4000 + (parseInt(rollNum, 10) || 0));
}

function populateRosterDropdownOptions() {
  const prevVal = inputRoll.value;
  inputRoll.innerHTML = '<option value="">Select your roll number...</option>';
  ROSTER.forEach(s => {
    const pad = s.roll < 10 ? "0" + s.roll : s.roll;
    const enoLabel = s.eno || formatDefaultEno(s.roll);
    const opt = document.createElement("option");
    opt.value = s.roll;
    opt.textContent = `Roll #${pad} — ${s.name} (${enoLabel})`;
    inputRoll.appendChild(opt);
  });
  if (prevVal) {
    inputRoll.value = prevVal;
  }
}

function initRosterDropdown() {
  populateRosterDropdownOptions();
  if (!rosterChangeListenerBound) {
    rosterChangeListenerBound = true;
    inputRoll.addEventListener("change", () => {
      const selected = ROSTER.find(s => s.roll === parseInt(inputRoll.value, 10));
      if (selected && !inputName.value) {
        inputName.value = selected.name;
      }
    });
  }
}

async function refreshRosterFromBackend() {
  if (typeof fetch !== "function") return;
  try {
    const resp = await fetch(`${BACKEND_URL}?action=getRoster&_t=${Date.now()}`);
    if (!resp.ok) return;
    const data = await resp.json();
    if (data && data.success && Array.isArray(data.roster) && data.roster.length > 0) {
      ROSTER = data.roster
        .map(s => ({
          roll: parseInt(s.roll, 10),
          eno: s.eno || formatDefaultEno(s.roll),
          fullId: s.fullId || ("25042300" + (s.eno || formatDefaultEno(s.roll))),
          name: String(s.name || ("Student " + s.roll)).trim()
        }))
        .filter(s => !isNaN(s.roll) && s.roll > 0)
        .sort((a, b) => a.roll - b.roll);
      try {
        localStorage.setItem(ROSTER_CACHE_KEY, JSON.stringify(ROSTER));
      } catch (e) {}
      populateRosterDropdownOptions();
      loadSavedProfile();
    }
  } catch (e) {
    // Non-blocking fallback to cached/default roster if offline
  }
}

/**
 * Generates an immutable hardware fingerprint based on physical device characteristics:
 * - WebGL unmasked GPU vendor & renderer
 * - 2D Canvas rendering & antialiasing signature
 * - Physical display geometry & color depth
 * - CPU core count & platform
 * 
 * Stays identical even across Incognito/Private tabs and browser data clearing.
 */
function getHardwareFingerprint() {
  const parts = [];

  const scr = window.screen;
  parts.push(scr ? `${scr.width}x${scr.height}x${scr.colorDepth}` : "scr_na");
  parts.push(`dpr:${window.devicePixelRatio || 1}`);
  parts.push(`cpu:${navigator.hardwareConcurrency || 0}`);
  parts.push(`plat:${navigator.platform || ""}`);
  parts.push(`tz:${Intl.DateTimeFormat().resolvedOptions().timeZone || ""}`);
  parts.push(`lang:${navigator.language || ""}`);

  // WebGL GPU Chipset
  try {
    const glCanvas = document.createElement("canvas");
    const gl = glCanvas.getContext("webgl") || glCanvas.getContext("experimental-webgl");
    if (gl) {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        parts.push(`gpu_v:${gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL)}`);
        parts.push(`gpu_r:${gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)}`);
      }
    }
  } catch (e) {}

  // 2D Canvas Antialiasing Signature
  try {
    const c2d = document.createElement("canvas");
    c2d.width = 240;
    c2d.height = 60;
    const ctx = c2d.getContext("2d");
    if (ctx) {
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#f60";
      ctx.fillRect(125, 1, 62, 20);
      ctx.fillStyle = "#069";
      ctx.font = "14px 'Arial', sans-serif";
      ctx.fillText("NFSU_PROXY_SHIELD_2026", 4, 18);
      ctx.fillStyle = "rgba(102, 204, 0, 0.7)";
      ctx.font = "16px 'Times New Roman', serif";
      ctx.fillText("NFSU_PROXY_SHIELD_2026", 6, 20);
      parts.push(`c2d:${c2d.toDataURL().slice(-60)}`);
    }
  } catch (e) {}

  const rawStr = parts.join("|#|");
  let h1 = 0xdeadbeef, h2 = 0x41c64e6d;
  for (let i = 0; i < rawStr.length; i++) {
    const ch = rawStr.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const finalHash = 4294967296 * (2097151 & h2) + (h1 >>> 0);

  return "HW_" + Math.abs(finalHash).toString(16) + "_" + (scr ? `${scr.width}x${scr.height}` : "0x0");
}

function initDeviceFingerprint() {
  currentHardwareId = getHardwareFingerprint();

  let devId = localStorage.getItem("STUDENT_DEVICE_UUID");
  if (!devId) {
    const randomBytes = crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15);
    devId = `DEV_${randomBytes}`;
    localStorage.setItem("STUDENT_DEVICE_UUID", devId);
  }
  currentDeviceId = `${currentHardwareId}|${devId}`;
  if (deviceSummary) {
    deviceSummary.textContent = "Hardware Locked";
  }
}

function loadSavedProfile() {
  const savedRoll = localStorage.getItem("STUDENT_ROLL");
  const savedName = localStorage.getItem("STUDENT_NAME");

  if (savedRoll && savedName) {
    const rInt = parseInt(savedRoll, 10);
    const item = ROSTER.find(s => s.roll === rInt);
    const eno = item ? item.eno : formatDefaultEno(rInt);
    const fullId = (item && item.fullId) ? item.fullId : `25042300${eno}`;
    displayRoll.textContent = `#${rInt < 10 ? '0' + rInt : rInt}`;
    displayName.textContent = (item && item.name) ? item.name : savedName;
    if (displayFullId) displayFullId.textContent = `E.NO: ${eno} • ${fullId}`;
    inputRoll.value = savedRoll;
    inputName.value = savedName;
    profileDisplay.classList.remove("hidden");
    profileForm.classList.add("hidden");

    if (editProfileBtn) {
      editProfileBtn.textContent = "🔒 Locked";
      editProfileBtn.className = "text-[11px] text-[#5C6078] bg-[#F4F5F8] border border-[#E2E4EC] px-2 py-0.5 rounded font-semibold";
    }
  } else {
    profileDisplay.classList.add("hidden");
    profileForm.classList.remove("hidden");
    if (editProfileBtn) {
      editProfileBtn.textContent = "Setup";
      editProfileBtn.className = "text-xs text-[#322B6A] hover:text-[#251F52] font-semibold";
    }
  }
}

function setupEventListeners() {
  editProfileBtn.addEventListener("click", () => {
    const savedRoll = localStorage.getItem("STUDENT_ROLL");
    if (savedRoll) {
      alert(`🔒 Device Locked to Roll #${savedRoll} (${localStorage.getItem("STUDENT_NAME")})\n\nTo prevent proxy attendance, device re-registration is locked. If you changed your mobile phone, please contact the CR to reset your binding.`);
      return;
    }
    profileDisplay.classList.toggle("hidden");
    profileForm.classList.toggle("hidden");
  });

  profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const roll = inputRoll.value.trim();
    const name = inputName.value.trim();

    if (!roll) {
      alert("Please select your Roll Number.");
      return;
    }

    const studentObj = ROSTER.find(s => s.roll === parseInt(roll, 10));
    const finalName = name || (studentObj ? studentObj.name : `Student ${roll}`);

    localStorage.setItem("STUDENT_ROLL", roll);
    localStorage.setItem("STUDENT_NAME", finalName);
    loadSavedProfile();

    // If student just scanned a projector QR code or entered PIN and had to fill profile first, submit now!
    if (pendingToken) {
      submitAttendancePayload(pendingToken.sid, pendingToken.w, pendingToken.h);
      pendingToken = null;
    } else if (pendingPin) {
      submitPinAttendance(pendingPin);
      pendingPin = null;
    } else if (activeTab === "report") {
      loadStudentReport();
    }
  });

  if (pinInput) {
    pinInput.addEventListener("focus", () => {
      warmUpStudentLocation();
    });
    pinInput.addEventListener("input", () => {
      pinInput.value = pinInput.value.replace(/\D/g, "").slice(0, 4);
    });
  }

  if (pinForm) {
    pinForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const pin = pinInput ? pinInput.value.replace(/\D/g, "") : "";
      if (pin.length !== 4) {
        alert("Please enter the 4-digit Class PIN shown on the board.");
        return;
      }
      const savedRoll = localStorage.getItem("STUDENT_ROLL");
      if (!savedRoll) {
        pendingPin = pin;
        profileDisplay.classList.add("hidden");
        profileForm.classList.remove("hidden");
        alert("Welcome! Please select your Roll Number once to register your phone.");
        return;
      }
      submitPinAttendance(pin);
    });
  }

  startScanBtn.addEventListener("click", () => {
    warmUpStudentLocation();
    startCameraScanner();
  });
  stopScanBtn.addEventListener("click", stopCameraScanner);
  if (scanAgainBtn) {
    scanAgainBtn.addEventListener("click", resetToScanner);
  }
  retryBtn.addEventListener("click", resetToScanner);

  if (tabScanBtn && tabReportBtn) {
    tabScanBtn.addEventListener("click", () => switchTab("scan"));
    tabReportBtn.addEventListener("click", () => switchTab("report"));
  }
  if (refreshReportBtn) {
    refreshReportBtn.addEventListener("click", () => loadStudentReport());
  }
  if (retryReportBtn) {
    retryReportBtn.addEventListener("click", () => loadStudentReport());
  }
  if (viewReportAfterScanBtn) {
    viewReportAfterScanBtn.addEventListener("click", () => switchTab("report"));
  }
}

/**
 * Automatically handle URL when student scans QR code using phone camera
 * Supports: ?sid=...&w=...&h=... or ?s=...&w=...&h=... or ?tab=report
 */
function checkForUrlTokens() {
  const params = new URLSearchParams(window.location.search);
  const sid = params.get("sid") || params.get("s");
  const w = params.get("w");
  const h = params.get("h") || params.get("hash");
  const tab = params.get("tab");

  if (sid && w && h) {
    window.history.replaceState({}, document.title, window.location.pathname);
    const savedRoll = localStorage.getItem("STUDENT_ROLL");

    if (savedRoll) {
      // Student already set up: Submit to server (server enforces single-device lock & reflects CR removals)
      submitAttendancePayload(sid, w, h);
    } else {
      // First time: Prompt to select roll number
      pendingToken = { sid, w, h };
      profileDisplay.classList.add("hidden");
      profileForm.classList.remove("hidden");
      alert("Welcome! Please select your Roll Number once to register your phone.");
    }
  } else if (tab === "report") {
    switchTab("report");
  }
}

function startCameraScanner() {
  const roll = localStorage.getItem("STUDENT_ROLL");
  if (!roll) {
    alert("Please select your Roll Number first.");
    profileDisplay.classList.add("hidden");
    profileForm.classList.remove("hidden");
    return;
  }

  scanModeBox.classList.remove("hidden");
  readerWrapper.classList.remove("hidden");
  startScanBtn.classList.add("hidden");
  stopScanBtn.classList.remove("hidden");

  html5QrScanner = new Html5Qrcode("reader");
  const config = { fps: 15, qrbox: { width: 240, height: 240 } };

  html5QrScanner.start(
    { facingMode: "environment" },
    config,
    onQrCodeScanned,
    () => {}
  ).catch(err => {
    alert("Camera permission denied.");
    stopCameraScanner();
  });
}

function stopCameraScanner() {
  if (html5QrScanner) {
    html5QrScanner.stop().then(() => {
      html5QrScanner.clear();
      html5QrScanner = null;
    }).catch(console.error);
  }
  readerWrapper.classList.add("hidden");
  startScanBtn.classList.remove("hidden");
  stopScanBtn.classList.add("hidden");
}

function onQrCodeScanned(decodedText) {
  stopCameraScanner();
  try {
    let sid, w, h;
    if (decodedText.includes("sid=") || decodedText.includes("s=")) {
      const url = new URL(decodedText);
      sid = url.searchParams.get("sid") || url.searchParams.get("s");
      w = url.searchParams.get("w");
      h = url.searchParams.get("h") || url.searchParams.get("hash");
    } else if (decodedText.startsWith("{")) {
      const obj = JSON.parse(decodedText);
      sid = obj.sid || obj.s;
      w = obj.w;
      h = obj.h || obj.hash;
    }

    if (!sid || !w || !h) {
      showError("Invalid Code", "Scanned QR code is not a valid attendance token.");
      return;
    }

    submitAttendancePayload(sid, w, h);
  } catch (e) {
    showError("Parse Failed", "Unable to read token: " + e.message);
  }
}

async function submitAttendancePayload(sessionId, windowVal, hashVal) {
  await sendMarkAttendanceRequest({
    sessionId: sessionId,
    window: windowVal,
    hash: hashVal
  }, sessionId);
}

async function submitPinAttendance(pin) {
  await sendMarkAttendanceRequest({
    pin: pin
  }, null);
}

function fetchFreshStudentLocation(timeoutMs = 4500) {
  return new Promise((resolve) => {
    if (!navigator || !navigator.geolocation) {
      resolve({ locationStatus: "unavailable" });
      return;
    }
    let settled = false;
    const done = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };
    const timer = setTimeout(() => done({ locationStatus: "timeout" }), timeoutMs);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer);
        done({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy || 0),
          locationStatus: "ok"
        });
      },
      (err) => {
        clearTimeout(timer);
        done({
          locationStatus: err && err.code === 1 ? "denied" : "unavailable"
        });
      },
      { enableHighAccuracy: true, timeout: Math.max(1000, timeoutMs - 500), maximumAge: 10000 }
    );
  });
}

function warmUpStudentLocation() {
  if (cachedStudentLocation && (Date.now() - cachedStudentLocation.timestamp) < LOCATION_CACHE_TTL_MS) {
    return Promise.resolve(cachedStudentLocation.value);
  }
  if (inFlightLocationPromise) {
    return inFlightLocationPromise;
  }
  inFlightLocationPromise = fetchFreshStudentLocation(4500).then((res) => {
    if (res && res.locationStatus === "ok") {
      cachedStudentLocation = { value: res, timestamp: Date.now() };
    }
    inFlightLocationPromise = null;
    return res;
  }).catch(() => {
    inFlightLocationPromise = null;
    return { locationStatus: "unavailable" };
  });
  return inFlightLocationPromise;
}

function getStudentLocation() {
  return warmUpStudentLocation();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options, maxRetries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);
      const text = await response.text();
      // Only parse valid JSON (Google busy/throttle responses return HTML or 429/503)
      if (!response.ok && response.status !== 400) {
        throw new Error(`HTTP ${response.status}`);
      }
      return JSON.parse(text);
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries) {
        const backoffMs = 700 * (attempt + 1) + Math.floor(Math.random() * 500);
        await sleep(backoffMs);
      }
    }
  }
  throw lastErr;
}

async function sendMarkAttendanceRequest(extraFields, fallbackSessionId) {
  const roll = localStorage.getItem("STUDENT_ROLL");
  const name = localStorage.getItem("STUDENT_NAME") || `Roll ${roll}`;

  if (!roll) {
    showError("Roll Required", "Please configure your Roll Number in your profile first.");
    return;
  }

  showProcessing();

  // Random sub-second jitter (0-1200ms) smooths simultaneous 46-student bursts
  const jitterPromise = sleep(Math.floor(Math.random() * 1200));
  const [loc] = await Promise.all([getStudentLocation(), jitterPromise]);

  const payload = Object.assign({
    action: "markAttendance",
    rollNumber: roll,
    studentName: name,
    deviceId: currentDeviceId,
    hardwareId: currentHardwareId
  }, loc, extraFields);

  try {
    const result = await fetchWithRetry(BACKEND_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    }, 2);

    if (result.success) {
      if (navigator.vibrate) navigator.vibrate([80, 40, 80]);
      if (pinInput) pinInput.value = "";
      if (!result.sessionId && fallbackSessionId) result.sessionId = fallbackSessionId;
      showSuccess(result);
    } else {
      if (navigator.vibrate) navigator.vibrate([250]);
      showError(
        result.error.includes("PROXY") || result.error.includes("MISMATCH") ? "Proxy Blocked" : "Verification Failed",
        result.error
      );
    }
  } catch (err) {
    showError("Connection Failed", "Server is busy or unreachable. Please tap Retry.");
  }
}

function showProcessing() {
  scanModeBox.classList.add("hidden");
  successBox.classList.add("hidden");
  errorBox.classList.add("hidden");
  processingBox.classList.remove("hidden");
}

function showSuccess(data) {
  processingBox.classList.add("hidden");
  scanModeBox.classList.add("hidden");
  errorBox.classList.add("hidden");
  successBox.classList.remove("hidden");

  // Lock this session on device storage to prevent re-scanning for other students
  if (data.sessionId) {
    localStorage.setItem("ATTENDANCE_COMPLETED_" + data.sessionId, data.rollNumber);
    sessionStorage.setItem("ATTENDANCE_COMPLETED_" + data.sessionId, data.rollNumber);
  }

  const rInt = parseInt(data.rollNumber, 10);
  const studentObj = ROSTER.find(s => s.roll === rInt);
  const eno = studentObj ? studentObj.eno : ("40" + (rInt < 10 ? "0" + rInt : rInt));

  successDetails.textContent = `Roll #${data.rollNumber < 10 ? '0' + data.rollNumber : data.rollNumber} • ${data.studentName} (E.NO: ${eno})`;
  successSubject.textContent = data.subject || "Active Lecture";
  successTime.textContent = data.timestamp || new Date().toLocaleTimeString();

  // Keep Done button active so if the CR removes attendance and asks student to re-mark, they can
  if (scanAgainBtn) {
    scanAgainBtn.textContent = "Back to Scanner / PIN";
    scanAgainBtn.disabled = false;
    scanAgainBtn.classList.remove("opacity-50", "pointer-events-none");
  }
}

function showError(title, msg) {
  processingBox.classList.add("hidden");
  scanModeBox.classList.add("hidden");
  successBox.classList.add("hidden");
  errorBox.classList.remove("hidden");

  errorTitle.textContent = title;
  errorMessage.textContent = msg;
}

function resetToScanner() {
  processingBox.classList.add("hidden");
  successBox.classList.add("hidden");
  errorBox.classList.add("hidden");
  scanModeBox.classList.remove("hidden");
}

// -------------------------------------------------------------
// Live Multi-Subject Attendance Report
// -------------------------------------------------------------

function switchTab(tab) {
  activeTab = tab;
  if (tab === "report") {
    stopCameraScanner();
    actionContainer.classList.add("hidden");
    reportContainer.classList.remove("hidden");

    tabReportBtn.className = "py-2 px-3 rounded-lg text-xs font-semibold transition bg-white text-[#322B6A] shadow-xs border border-[#D8DCE8]/70";
    tabScanBtn.className = "py-2 px-3 rounded-lg text-xs font-semibold transition text-[#5C6078] hover:text-[#322B6A]";

    loadStudentReport();
  } else {
    reportContainer.classList.add("hidden");
    actionContainer.classList.remove("hidden");

    tabScanBtn.className = "py-2 px-3 rounded-lg text-xs font-semibold transition bg-white text-[#322B6A] shadow-xs border border-[#D8DCE8]/70";
    tabReportBtn.className = "py-2 px-3 rounded-lg text-xs font-semibold transition text-[#5C6078] hover:text-[#322B6A]";
  }
}

async function loadStudentReport() {
  const savedRoll = localStorage.getItem("STUDENT_ROLL");
  if (!savedRoll) {
    reportLoading.classList.add("hidden");
    reportError.classList.add("hidden");
    reportContent.classList.add("hidden");
    reportNoRoll.classList.remove("hidden");
    profileDisplay.classList.add("hidden");
    profileForm.classList.remove("hidden");
    return;
  }

  reportNoRoll.classList.add("hidden");
  reportError.classList.add("hidden");
  reportContent.classList.add("hidden");
  reportLoading.classList.remove("hidden");

  try {
    const rInt = parseInt(savedRoll, 10);
    const rosterItem = ROSTER.find(s => s.roll === rInt);
    const eno = rosterItem ? rosterItem.eno : ("40" + (rInt < 10 ? "0" + rInt : rInt));

    const url = `${BACKEND_URL}?action=getStudentReport&rollNumber=${encodeURIComponent(rInt)}&eno=${encodeURIComponent(eno)}&_t=${Date.now()}`;
    const response = await fetch(url, { method: "GET", redirect: "follow" });
    const data = await response.json();

    reportLoading.classList.add("hidden");

    if (!data.success) {
      reportErrorText.textContent = data.error || "Unable to fetch attendance report.";
      reportError.classList.remove("hidden");
      return;
    }

    renderStudentReport(data);
    reportContent.classList.remove("hidden");
  } catch (err) {
    reportLoading.classList.add("hidden");
    reportErrorText.textContent = "Network error while loading live attendance from Google Sheets. Please check connection and try again.";
    reportError.classList.remove("hidden");
  }
}

function getAttendanceGuidance(present, total) {
  if (total === 0) {
    return {
      isGood: true,
      badge: "No Classes",
      message: "No lectures conducted yet."
    };
  }

  // Exact check for minimum 80% criteria: present / total >= 0.80  <=>  5 * present >= 4 * total
  if (5 * present >= 4 * total) {
    const canMiss = Math.floor((5 * present - 4 * total) / 4);
    if (canMiss > 0) {
      return {
        isGood: true,
        badge: "Safe ≥ 80%",
        message: `Can miss ${canMiss} class${canMiss > 1 ? "es" : ""} and stay at or above 80%`
      };
    }
    return {
      isGood: true,
      badge: "Borderline 80%",
      message: "Cannot miss the next class — right at the 80% minimum"
    };
  }

  const needed = Math.max(1, 4 * total - 5 * present);
  return {
    isGood: false,
    badge: "Below 80%",
    message: `Need to attend next ${needed} class${needed > 1 ? "es" : ""} consecutively to reach 80%`
  };
}

function renderStudentReport(data) {
  reportTimestamp.textContent = `Live sync from Google Sheets • ${data.generatedAt || new Date().toLocaleTimeString()}`;

  // Sync saved display name if updated on Google Sheet
  if (data.student && data.student.name) {
    displayName.textContent = data.student.name;
    localStorage.setItem("STUDENT_NAME", data.student.name);
  }

  subjectReportList.innerHTML = "";
  const subjects = data.subjects || [];

  if (subjects.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "bg-white border border-[#E2E4EC] rounded-xl p-5 text-center text-xs text-[#5C6078]";
    emptyEl.textContent = "No subject sheets found yet.";
    subjectReportList.appendChild(emptyEl);
    return;
  }

  subjects.forEach((subj) => {
    const exactPct = subj.totalClasses > 0 ? (subj.presentCount / subj.totalClasses) * 100 : 100;
    const sPct = subj.percentage;
    const guidance = getAttendanceGuidance(subj.presentCount, subj.totalClasses);
    const sGood = guidance.isGood;

    const card = document.createElement("div");
    card.className = `bg-white border border-[#E2E4EC] border-l-4 ${sGood ? "border-l-[#15803D]" : "border-l-[#C02222]"} rounded-xl p-4 shadow-[0_1px_3px_rgba(50,43,106,0.05)] transition hover:border-[#322B6A]/40 cursor-pointer`;

    // Header row: Subject name + Status badge + Big Percentage
    const topRow = document.createElement("div");
    topRow.className = "flex items-start justify-between mb-3";

    const leftInfo = document.createElement("div");
    const title = document.createElement("h4");
    title.className = "text-sm font-bold text-[#181A2A]";
    title.textContent = subj.subject;

    const statusBadge = document.createElement("span");
    statusBadge.className = sGood
      ? "inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]"
      : "inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FEE2E2] text-[#C02222] border border-[#FCA5A5]";
    statusBadge.textContent = guidance.badge;

    leftInfo.appendChild(title);
    leftInfo.appendChild(statusBadge);

    const rightPct = document.createElement("div");
    rightPct.className = "text-right tabular-nums";
    const pctNum = document.createElement("span");
    pctNum.className = `text-2xl font-bold ${sGood ? "text-[#15803D]" : "text-[#C02222]"}`;
    pctNum.textContent = `${sPct}%`;
    const exactSub = document.createElement("p");
    exactSub.className = "text-[10px] text-[#5C6078]";
    exactSub.textContent = subj.totalClasses > 0 ? `${exactPct.toFixed(1)}% exact` : "No data";
    rightPct.appendChild(pctNum);
    rightPct.appendChild(exactSub);

    topRow.appendChild(leftInfo);
    topRow.appendChild(rightPct);
    card.appendChild(topRow);

    // 3-Column Detailed Counts Grid (Present / Absent / Conducted)
    const statsGrid = document.createElement("div");
    statsGrid.className = "grid grid-cols-3 gap-2 mb-3";

    const statItems = [
      { label: "Present", val: subj.presentCount, cls: "text-[#15803D]" },
      { label: "Absent", val: subj.absentCount, cls: "text-[#C02222]" },
      { label: "Conducted", val: subj.totalClasses, cls: "text-[#322B6A]" }
    ];
    statItems.forEach((st) => {
      const box = document.createElement("div");
      box.className = "bg-[#F8F9FC] border border-[#E2E4EC] rounded-lg py-2 px-1 text-center tabular-nums";
      const lbl = document.createElement("p");
      lbl.className = "text-[10px] text-[#5C6078] uppercase font-semibold";
      lbl.textContent = st.label;
      const num = document.createElement("p");
      num.className = `text-sm font-bold ${st.cls}`;
      num.textContent = st.val;
      box.appendChild(lbl);
      box.appendChild(num);
      statsGrid.appendChild(box);
    });
    card.appendChild(statsGrid);

    // Progress Bar with 80% threshold marker
    const barTrack = document.createElement("div");
    barTrack.className = "relative w-full h-2 bg-[#EAEBF2] rounded-full overflow-hidden mb-3";
    const barFill = document.createElement("div");
    barFill.className = `h-full rounded-full ${sGood ? "bg-[#15803D]" : "bg-[#C02222]"}`;
    barFill.style.width = `${Math.min(100, Math.max(0, exactPct))}%`;
    const thresholdMarker = document.createElement("div");
    thresholdMarker.className = "absolute top-0 bottom-0 w-0.5 bg-[#322B6A]";
    thresholdMarker.style.left = "80%";
    thresholdMarker.title = "80% Minimum";
    barTrack.appendChild(barFill);
    barTrack.appendChild(thresholdMarker);
    card.appendChild(barTrack);

    // Clear 80% Margin Guidance Box
    const guideBox = document.createElement("div");
    guideBox.className = sGood
      ? "rounded-lg px-3 py-2 bg-[#F0FDF4] border border-[#BBF7D0] text-[11px] font-semibold text-[#166534] mb-2.5"
      : "rounded-lg px-3 py-2 bg-[#FEF2F2] border border-[#FECACA] text-[11px] font-semibold text-[#991B1B] mb-2.5";
    guideBox.textContent = guidance.message;
    card.appendChild(guideBox);

    // Footer row: Expandable Date Log Toggle
    const metaRow = document.createElement("div");
    metaRow.className = "flex items-center justify-between text-[11px] pt-1 border-t border-[#F0F1F6]";

    const lastDateInfo = document.createElement("span");
    lastDateInfo.className = "text-[#5C6078]";
    if (subj.records && subj.records.length > 0) {
      const latest = subj.records[subj.records.length - 1];
      lastDateInfo.textContent = `Last: ${latest.date} (${latest.status === 1 ? "Present" : "Absent"})`;
    } else {
      lastDateInfo.textContent = "No lectures recorded";
    }

    const toggleLabel = document.createElement("span");
    toggleLabel.className = "text-[#322B6A] font-semibold ml-2 shrink-0";
    toggleLabel.textContent = subj.records && subj.records.length > 0 ? `All Dates (${subj.records.length}) ▾` : "";

    metaRow.appendChild(lastDateInfo);
    metaRow.appendChild(toggleLabel);
    card.appendChild(metaRow);

    // Expandable Date Log (hidden initially)
    if (subj.records && subj.records.length > 0) {
      const datesWrap = document.createElement("div");
      datesWrap.className = "hidden mt-3 pt-3 border-t border-[#E2E4EC] grid grid-cols-2 gap-1.5";

      const recentFirst = [...subj.records].reverse();
      recentFirst.forEach((rec) => {
        const pill = document.createElement("div");
        const isP = rec.status === 1;
        pill.className = isP
          ? "flex items-center justify-between px-2.5 py-1.5 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] text-[11px]"
          : "flex items-center justify-between px-2.5 py-1.5 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-[11px]";

        const dateSpan = document.createElement("span");
        dateSpan.className = "text-[#181A2A] font-medium truncate mr-1 tabular-nums";
        dateSpan.textContent = rec.date;

        const statSpan = document.createElement("span");
        statSpan.className = isP ? "font-bold text-[#15803D]" : "font-bold text-[#C02222]";
        statSpan.textContent = isP ? "P" : "A";

        pill.appendChild(dateSpan);
        pill.appendChild(statSpan);
        datesWrap.appendChild(pill);
      });

      card.appendChild(datesWrap);

      card.addEventListener("click", () => {
        const isHidden = datesWrap.classList.contains("hidden");
        datesWrap.classList.toggle("hidden");
        toggleLabel.textContent = isHidden
          ? `Hide Dates ▴`
          : `All Dates (${subj.records.length}) ▾`;
      });
    }

    subjectReportList.appendChild(card);
  });
}
