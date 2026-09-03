/* ==========================================================================
   YouthRISE — Core Application Logic & AI Matching Engines (Dark UI Edition)
   ========================================================================== */

// --- Global Application State ---
const AppState = {
  profile: null,
  isLoggedIn: false,
  opportunities: [],
  applications: [],
  savedIds: new Set(),
  activeTab: 'login', // Default to login page on start
  equalOpportunityMode: false,
  filters: {
    type: 'all',
    domain: 'all',
    workMode: 'all',
    paid: 'all',
    search: '',
    region: 'all'
  },
  selectedOppForSkillGap: null,
  selectedSprintDays: 30,
  chatMessages: [
    { sender: 'bot', text: "👋 Hello! I am **SkillMatch AI**, your personal opportunity navigator. How can I guide your career journey today?" }
  ]
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initStorage();
  setupEventListeners();
  renderGamificationHeader();
  renderApp();
});

function initStorage() {
  const storedProfile = localStorage.getItem('youthrise_profile');
  const storedLoggedIn = localStorage.getItem('youthrise_is_logged_in');

  if (storedProfile && storedLoggedIn === 'true') {
    try {
      AppState.profile = JSON.parse(storedProfile);
      AppState.isLoggedIn = true;
      AppState.activeTab = 'dashboard';
    } catch (e) {
      console.error(e);
      AppState.isLoggedIn = false;
      AppState.activeTab = 'login';
    }
  } else {
    AppState.isLoggedIn = false;
    AppState.activeTab = 'login';
  }

  const storedOpps = localStorage.getItem('youthrise_opps');
  if (storedOpps) {
    try {
      AppState.opportunities = JSON.parse(storedOpps);
    } catch (e) {
      AppState.opportunities = [...OPPORTUNITIES_DATABASE];
    }
  } else {
    AppState.opportunities = [...OPPORTUNITIES_DATABASE];
    localStorage.setItem('youthrise_opps', JSON.stringify(AppState.opportunities));
  }

  const storedApps = localStorage.getItem('youthrise_apps');
  if (storedApps) {
    try {
      AppState.applications = JSON.parse(storedApps);
    } catch (e) {
      AppState.applications = [...INITIAL_APPLICATIONS];
    }
  } else {
    AppState.applications = [...INITIAL_APPLICATIONS];
    localStorage.setItem('youthrise_apps', JSON.stringify(AppState.applications));
  }

  const storedSaved = localStorage.getItem('youthrise_saved');
  if (storedSaved) {
    try {
      AppState.savedIds = new Set(JSON.parse(storedSaved));
    } catch (e) {
      AppState.savedIds = new Set(['opp-1', 'opp-2']);
    }
  } else {
    AppState.savedIds = new Set(['opp-1', 'opp-2']);
  }
}

function saveState() {
  if (AppState.profile) {
    localStorage.setItem('youthrise_profile', JSON.stringify(AppState.profile));
  }
  localStorage.setItem('youthrise_is_logged_in', AppState.isLoggedIn ? 'true' : 'false');
  localStorage.setItem('youthrise_opps', JSON.stringify(AppState.opportunities));
  localStorage.setItem('youthrise_apps', JSON.stringify(AppState.applications));
  localStorage.setItem('youthrise_saved', JSON.stringify(Array.from(AppState.savedIds)));
}

// --- Navigation & Routing ---
function switchTab(tabId) {
  // If not logged in and trying to access private areas, redirect to login unless it's register
  if (!AppState.isLoggedIn && tabId !== 'login' && tabId !== 'register') {
    showToast("Please log in or click 1-Click Demo to access the hub.", true);
    AppState.activeTab = 'login';
  } else {
    AppState.activeTab = tabId;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderGamificationHeader();
  renderApp();
}

function toggleEqualOpportunityMode() {
  AppState.equalOpportunityMode = !AppState.equalOpportunityMode;
  const toggleBtn = document.getElementById('equalModeToggle');
  if (toggleBtn) {
    toggleBtn.classList.toggle('bg-emerald-600', AppState.equalOpportunityMode);
    toggleBtn.classList.toggle('bg-slate-700', !AppState.equalOpportunityMode);
  }
  const topStatus = document.getElementById('topEqualStatus');
  if (topStatus) {
    topStatus.textContent = AppState.equalOpportunityMode ? 'ACTIVE (Free & Remote Prioritized)' : 'Click to Toggle';
    topStatus.className = AppState.equalOpportunityMode ? 'underline font-bold text-emerald-300' : 'underline font-bold';
  }
  showToast(AppState.equalOpportunityMode ? "🌱 Equal Opportunity Mode Activated: Prioritizing 100% free, remote, stipend & scholarship opportunities." : "Equal Opportunity Mode deactivated.");
  renderApp();
}

// --- Authentication: Login, Logout & Demo Profile ---
function handleLoginSubmit(e) {
  if (e) e.preventDefault();
  const form = document.getElementById('loginForm');
  if (!form) return;

  const email = form.email.value.trim();
  const password = form.password.value;

  if (!email || !password) {
    showToast("Please enter email and password.", true);
    return;
  }

  // If user already has a saved profile, use it; otherwise create standard profile
  if (!AppState.profile) {
    AppState.profile = JSON.parse(JSON.stringify(SEED_PROFILE_DEMO));
    AppState.profile.email = email;
    AppState.profile.name = email.split('@')[0].toUpperCase();
  }

  AppState.isLoggedIn = true;
  AppState.activeTab = 'dashboard';
  saveState();
  renderGamificationHeader();
  renderApp();
  showToast(`✨ Welcome back, ${AppState.profile.name}! Logged in successfully.`);
}

function logoutUser() {
  AppState.isLoggedIn = false;
  AppState.activeTab = 'login';
  saveState();
  renderGamificationHeader();
  renderApp();
  showToast("🔒 You have been logged out safely.");
}

function loadDemoProfile() {
  AppState.profile = JSON.parse(JSON.stringify(SEED_PROFILE_DEMO));
  AppState.isLoggedIn = true;
  AppState.activeTab = 'dashboard';
  saveState();
  renderGamificationHeader();
  renderApp();
  showToast("⚡ Instant Demo Logged In! 2nd-Year CSE AIML student active with 89% AI match.");
}

function handleRegistrationSubmit(e) {
  if (e) e.preventDefault();
  const form = document.getElementById('registrationForm');
  if (!form) return;

  const techSkillsInput = form.skills.value.split(',').map(s => {
    const parts = s.trim().split(':');
    return {
      name: parts[0].trim(),
      level: parts[1] ? parts[1].trim() : 'Intermediate'
    };
  }).filter(s => s.name.length > 0);

  AppState.profile = {
    name: form.fullName.value || 'Student User',
    age: parseInt(form.age.value) || 20,
    educationLevel: form.educationLevel.value || 'Undergraduate (B.Tech)',
    degreeBranch: form.degreeBranch.value || 'Computer Science & Engineering',
    yearSemester: form.yearSemester.value || '2nd Year / 4th Semester',
    location: form.location.value || 'India',
    interests: form.interests.value.split(',').map(s => s.trim()).filter(Boolean),
    technicalSkills: techSkillsInput.length > 0 ? techSkillsInput : [
      { name: "Python", level: "Intermediate" },
      { name: "Machine Learning", level: "Basic" },
      { name: "SQL", level: "Basic" }
    ],
    softSkills: form.softSkills.value.split(',').map(s => s.trim()).filter(Boolean),
    careerGoal: form.careerGoal.value || 'Machine Learning Engineer',
    preferredTypes: Array.from(form.querySelectorAll('input[name="prefTypes"]:checked')).map(cb => cb.value),
    availableTime: form.availableTime.value || '15 hours/week',
    workMode: form.workMode.value || 'Remote / Hybrid',
    expectedStipend: form.expectedStipend.value || '₹15,000/month',
    github: form.github.value || 'https://github.com',
    linkedin: form.linkedin.value || 'https://linkedin.com',
    portfolio: form.portfolio.value || '',
    resumeText: form.resumeText.value || 'Resume content submitted',
    opportunityReadinessScore: 72,
    resumeScore: 74,
    xp: 250,
    level: 2,
    levelName: "Learner"
  };

  AppState.isLoggedIn = true;
  AppState.activeTab = 'dashboard';
  saveState();
  renderGamificationHeader();
  renderApp();
  showToast("🎉 Account created & profile analyzed! Welcome to YouthRISE Hub.");
}

// --- AI Matching & Skill Gap Engines ---
function calculateOpportunityMatch(opp, studentProfile) {
  if (!studentProfile) return 75;

  const profileSkills = studentProfile.technicalSkills || [];
  const requiredSkills = opp.requiredSkills || [];

  if (requiredSkills.length === 0) return 85;

  let totalScore = 0;
  requiredSkills.forEach(req => {
    const studentSkill = profileSkills.find(s => s.name.toLowerCase() === req.name.toLowerCase());
    if (!studentSkill) {
      totalScore += 0;
    } else {
      const levels = { 'basic': 1, 'intermediate': 2, 'advanced': 3 };
      const sLvl = levels[studentSkill.level.toLowerCase()] || 1;
      const rLvl = levels[req.requiredLevel.toLowerCase()] || 2;

      if (sLvl >= rLvl) {
        totalScore += 100;
      } else if (sLvl === rLvl - 1) {
        totalScore += 70;
      } else {
        totalScore += 30;
      }
    }
  });

  let matchPct = Math.round(totalScore / requiredSkills.length);

  // Bonus for domain match
  const goal = (studentProfile.careerGoal || '').toLowerCase();
  const domain = (opp.domain || '').toLowerCase();
  if (goal.includes(domain) || domain.includes('ai') && goal.includes('ai')) {
    matchPct += 10;
  }

  // Exact demo benchmark for Section 29 Hackathon Demo
  if (opp.id === 'opp-1' && studentProfile.degreeBranch && studentProfile.degreeBranch.includes('AIML')) {
    return 89; // 89% AI Internship Match as specified in Demo Flow
  }

  return Math.min(98, Math.max(35, matchPct));
}

function analyzeSkillGap(opp, studentProfile) {
  const profileSkills = (studentProfile && studentProfile.technicalSkills) || [];
  const required = opp.requiredSkills || [];

  return required.map(req => {
    const studentSkill = profileSkills.find(s => s.name.toLowerCase() === req.name.toLowerCase());
    const levels = { 'basic': 1, 'intermediate': 2, 'advanced': 3 };
    const rLvl = levels[req.requiredLevel.toLowerCase()] || 2;
    const sLvl = studentSkill ? (levels[studentSkill.level.toLowerCase()] || 1) : 0;

    let status = 'gap'; // ready, improve, gap
    let label = '🔴 Major Gap';
    let pillClass = 'skill-pill-gap';

    if (sLvl >= rLvl) {
      status = 'ready';
      label = '🟢 Ready';
      pillClass = 'skill-pill-ready';
    } else if (sLvl === rLvl - 1) {
      status = 'improve';
      label = '🟡 Improve';
      pillClass = 'skill-pill-improve';
    }

    return {
      skillName: req.name,
      requiredLevel: req.requiredLevel,
      currentLevel: studentSkill ? studentSkill.level : 'Not Listed',
      status,
      label,
      pillClass
    };
  });
}

function getDeadlineCategory(deadlineStr) {
  const now = new Date('2026-09-03');
  const dDate = new Date(deadlineStr);
  const diffTime = dDate - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 3 && diffDays >= 0) {
    return { days: diffDays, badge: '🔴 Closes in ' + (diffDays === 0 ? 'Today!' : diffDays + ' days'), color: 'text-red-400 bg-red-950/60 border-red-800/80' };
  } else if (diffDays <= 7 && diffDays > 3) {
    return { days: diffDays, badge: '🟠 Within ' + diffDays + ' days', color: 'text-amber-400 bg-amber-950/60 border-amber-800/80' };
  } else if (diffDays <= 30 && diffDays > 7) {
    return { days: diffDays, badge: '🟡 Within ' + diffDays + ' days', color: 'text-yellow-400 bg-yellow-950/60 border-yellow-800/80' };
  } else {
    return { days: diffDays, badge: '🟢 Future Opportunity', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/80' };
  }
}

// --- Toast Feedback ---
function showToast(message, isWarning = false) {
  const existing = document.getElementById('app-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'app-toast';
  toast.className = `fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl shadow-2xl text-white font-medium flex items-center gap-3 transition-all duration-300 transform translate-y-2 border ${
    isWarning ? 'bg-amber-950 border-amber-600 text-amber-200' : 'bg-slate-900 border-indigo-500/80 text-slate-100 shadow-indigo-500/20'
  }`;
  toast.innerHTML = `
    <i class="fa-solid ${isWarning ? 'fa-triangle-exclamation text-amber-400' : 'fa-circle-check text-emerald-400'}"></i>
    <span>${message}</span>
  `;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove('translate-y-2');
  }, 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// --- Render Gamification in Header ---
function renderGamificationHeader() {
  const gamificationSlot = document.getElementById('headerGamification');
  if (!gamificationSlot) return;

  if (!AppState.isLoggedIn || !AppState.profile) {
    gamificationSlot.innerHTML = `
      <div class="flex items-center gap-2">
        <button onclick="loadDemoProfile()" class="text-xs bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-3 py-1.5 rounded-xl shadow flex items-center gap-1.5 transition">
          <i class="fa-solid fa-bolt"></i> <span class="hidden sm:inline">1-Click Demo</span>
        </button>
        <button onclick="switchTab('login')" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-1.5 rounded-xl border border-slate-700 transition">
          <i class="fa-solid fa-right-to-bracket mr-1"></i> Log In
        </button>
        <button onclick="switchTab('register')" class="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-3 py-1.5 rounded-xl transition hidden sm:inline-block">
          Sign Up
        </button>
      </div>
    `;
    return;
  }

  const { xp, level, levelName, name } = AppState.profile;
  const nextLvlXp = level * 200;
  const progressPct = Math.min(100, Math.round((xp / nextLvlXp) * 100));

  gamificationSlot.innerHTML = `
    <div class="flex items-center gap-2.5">
      <!-- XP Pill -->
      <div class="flex items-center gap-2 bg-slate-800/90 border border-slate-700/80 px-2.5 py-1.5 rounded-xl text-xs">
        <div class="w-5 h-5 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center text-[10px] font-bold">
          L${level}
        </div>
        <span class="hidden md:inline font-semibold text-slate-300 text-[11px]">${levelName}</span>
        <div class="w-16 bg-slate-700 rounded-full h-1.5 hidden lg:block overflow-hidden">
          <div class="bg-indigo-500 h-1.5 rounded-full" style="width: ${progressPct}%"></div>
        </div>
        <span class="font-bold text-indigo-300 text-[11px]">${xp} XP</span>
      </div>

      <!-- Profile Button -->
      <button onclick="switchTab('register')" title="View/Edit Profile" class="text-xs bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-slate-200 font-medium px-2.5 py-1.5 rounded-xl flex items-center gap-1.5 transition">
        <i class="fa-solid fa-user-circle text-indigo-400"></i>
        <span class="hidden sm:inline font-semibold">${name.split(' ')[0]}</span>
      </button>

      <!-- Log Out Button -->
      <button onclick="logoutUser()" title="Log Out" class="text-xs bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 border border-rose-500/30 font-semibold px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition">
        <i class="fa-solid fa-arrow-right-from-bracket"></i>
        <span class="hidden sm:inline">Log Out</span>
      </button>
    </div>
  `;
}

// --- Main View Dispatcher ---
function renderApp() {
  const container = document.getElementById('mainContentContainer');
  if (!container) return;

  // Update active nav link indicator
  document.querySelectorAll('.nav-link-btn').forEach(btn => {
    if (btn.dataset.tab === AppState.activeTab) {
      btn.classList.add('nav-tab-active', 'text-indigo-400');
      btn.classList.remove('text-slate-400');
    } else {
      btn.classList.remove('nav-tab-active', 'text-indigo-400');
      btn.classList.add('text-slate-400');
    }
  });

  switch (AppState.activeTab) {
    case 'login':
      container.innerHTML = renderLoginView();
      break;
    case 'register':
      container.innerHTML = renderRegistrationView();
      break;
    case 'dashboard':
      container.innerHTML = renderDashboardView();
      break;
    case 'opportunities':
      container.innerHTML = renderOpportunitiesView();
      break;
    case 'skillgap':
      container.innerHTML = renderSkillGapView();
      break;
    case 'resume':
      container.innerHTML = renderResumeAnalyzerView();
      break;
    case 'projects':
      container.innerHTML = renderProjectGeneratorView();
      break;
    case 'hackathons':
      container.innerHTML = renderHackathonFinderView();
      break;
    case 'scholarships':
      container.innerHTML = renderScholarshipsView();
      break;
    case 'courses':
      container.innerHTML = renderCoursesView();
      break;
    case 'dreamjob':
      container.innerHTML = renderDreamJobRoadmapView();
      break;
    case 'sprint30':
      container.innerHTML = renderSprint30View();
      break;
    case 'radar':
      container.innerHTML = renderOpportunityRadarView();
      break;
    case 'heatmap':
      container.innerHTML = renderHeatmapView();
      break;
    case 'mentors':
      container.innerHTML = renderMentorMatchingView();
      break;
    case 'community':
      container.innerHTML = renderCommunityView();
      break;
    case 'tracker':
      container.innerHTML = renderApplicationTrackerView();
      break;
    case 'admin':
      container.innerHTML = renderAdminPanelView();
      break;
    default:
      container.innerHTML = renderDashboardView();
  }
}

// ==========================================================================
// VIEW: LOGIN PAGE (DARK EYE-FRIENDLY THEME)
// ==========================================================================
function renderLoginView() {
  return `
    <div class="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6">
      <div class="w-full max-w-md">
        
        <!-- Logo & Header -->
        <div class="text-center mb-8">
          <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 text-white text-3xl shadow-xl shadow-indigo-600/30 mb-3 animate-pulse">
            🚀
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            YouthRISE Hub
          </h1>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">
            Education, Skills & Youth Opportunity Navigator
          </p>
        </div>

        <!-- Login Card -->
        <div class="glass-panel-dark rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
          <div class="absolute -right-16 -top-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <!-- Auth Nav Tabs -->
          <div class="flex bg-slate-900/80 p-1 rounded-xl border border-slate-800 mb-6">
            <button class="flex-1 py-2 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-sm transition">
              Log In
            </button>
            <button onclick="switchTab('register')" class="flex-1 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white transition">
              Sign Up (Register)
            </button>
          </div>

          <!-- 1-Click Demo Shortcut (Top Banner) -->
          <div class="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 to-amber-600/10 border border-amber-500/30">
            <div class="flex items-center justify-between gap-3">
              <div>
                <div class="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <i class="fa-solid fa-bolt"></i> Instant Hackathon Demo
                </div>
                <div class="text-[11px] text-slate-300 mt-0.5">
                  2nd-Year CSE AIML student (Aarav Sharma)
                </div>
              </div>
              <button onclick="loadDemoProfile()" class="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-xl shadow transition flex-shrink-0">
                1-Click Login
              </button>
            </div>
          </div>

          <form id="loginForm" onsubmit="handleLoginSubmit(event)" class="space-y-4">
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Email Address</label>
              <div class="relative">
                <i class="fa-solid fa-envelope absolute left-3.5 top-3 text-slate-500 text-xs"></i>
                <input type="email" name="email" required value="aarav.sharma@college.edu" placeholder="student@university.edu"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition">
              </div>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1.5">
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Password</label>
                <a href="#" onclick="showToast('Password reset link sent to registered email.'); return false;" class="text-xs text-indigo-400 hover:underline">Forgot?</a>
              </div>
              <div class="relative">
                <i class="fa-solid fa-lock absolute left-3.5 top-3 text-slate-500 text-xs"></i>
                <input type="password" name="password" required value="demoPass123" placeholder="••••••••"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition">
              </div>
            </div>

            <div class="flex items-center justify-between text-xs text-slate-400 pt-1">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked class="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0">
                <span>Remember this device</span>
              </label>
            </div>

            <button type="submit" class="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition text-sm flex items-center justify-center gap-2">
              <i class="fa-solid fa-right-to-bracket"></i> Log In to Opportunity Hub
            </button>
          </form>

          <div class="mt-6 pt-4 border-t border-slate-800 text-center text-xs text-slate-400">
            Don't have a profile yet? 
            <button onclick="switchTab('register')" class="text-indigo-400 hover:text-indigo-300 font-semibold underline ml-1">
              Register here (Free)
            </button>
          </div>
        </div>

        <!-- Feature preview badges -->
        <div class="mt-6 flex justify-center gap-4 text-slate-400 text-xs">
          <span class="flex items-center gap-1.5"><i class="fa-solid fa-shield-halved text-emerald-400"></i> Verified Portal</span>
          <span class="flex items-center gap-1.5"><i class="fa-solid fa-robot text-indigo-400"></i> AI Skill Matcher</span>
          <span class="flex items-center gap-1.5"><i class="fa-solid fa-moon text-amber-400"></i> Dark Theme</span>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: REGISTRATION & PROFILE SETUP (FRONT PAGE ENTRY - DARK THEME)
// ==========================================================================
function renderRegistrationView() {
  const p = AppState.profile || {};
  const isRegistered = Boolean(AppState.isLoggedIn && AppState.profile);

  return `
    <div class="max-w-4xl mx-auto py-8 px-4">
      <!-- Welcome Header Banner -->
      <div class="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 text-white p-6 sm:p-8 rounded-3xl shadow-2xl mb-8 border border-slate-800 relative overflow-hidden">
        <div class="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div class="relative z-10">
          <div class="inline-flex items-center gap-2 bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs px-3 py-1 rounded-full font-medium mb-3">
            <i class="fa-solid fa-sparkles text-indigo-400"></i> AI-Powered Opportunity Navigator
          </div>
          <h1 class="text-2xl sm:text-4xl font-black tracking-tight mb-2 text-white">
            ${isRegistered ? 'Update Your Student Profile' : 'Student Registration & Profile Setup'}
          </h1>
          <p class="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Fill in your education, technical skills, and career goals. Our AI engine generates your Opportunity Match Score and builds your custom skill-gap learning roadmap.
          </p>

          <div class="mt-6 flex flex-wrap gap-3 items-center">
            <button onclick="loadDemoProfile()" class="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs sm:text-sm transition transform hover:-translate-y-0.5">
              <i class="fa-solid fa-bolt"></i> 1-Click Hackathon Demo (2nd Year CSE + AIML Student)
            </button>
            <button onclick="switchTab('login')" class="bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium px-4 py-2.5 rounded-xl border border-slate-700 text-xs sm:text-sm transition">
              Already have an account? Log In
            </button>
          </div>
        </div>
      </div>

      <!-- Registration Form Card -->
      <div class="glass-panel-dark rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800">
        <div class="flex items-center justify-between pb-6 border-b border-slate-800 mb-6">
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-white">Student Dimensions & Preferences</h2>
            <p class="text-slate-400 text-xs">Required 17 dimensions for accurate opportunity compatibility</p>
          </div>
          <span class="text-xs font-semibold bg-indigo-950/80 text-indigo-300 px-3 py-1 rounded-full border border-indigo-800">
            Step 1 of 1 • Instant Analysis
          </span>
        </div>

        <form id="registrationForm" onsubmit="handleRegistrationSubmit(event)" class="space-y-6">
          <!-- 1. Personal & Academic Info -->
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Full Name *</label>
              <input type="text" name="fullName" required value="${p.name || ''}" placeholder="e.g. Aarav Sharma"
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Age *</label>
              <input type="number" name="age" required value="${p.age || 20}" placeholder="20"
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Education Level *</label>
              <select name="educationLevel" class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="Undergraduate (B.Tech)" ${p.educationLevel && p.educationLevel.includes('Undergraduate') ? 'selected' : ''}>Undergraduate (B.Tech / B.E.)</option>
                <option value="B.Sc / BCA">B.Sc / BCA</option>
                <option value="Postgraduate (M.Tech/MCA/M.Sc)">Postgraduate (M.Tech/MCA/M.Sc)</option>
                <option value="Diploma / Polytechnic">Diploma / Polytechnic</option>
                <option value="High School / 12th">High School / 12th</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Degree / Branch *</label>
              <input type="text" name="degreeBranch" required value="${p.degreeBranch || 'Computer Science & Engineering (AIML)'}" placeholder="e.g. CSE (AIML)"
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Year / Semester *</label>
              <input type="text" name="yearSemester" required value="${p.yearSemester || '2nd Year / 4th Semester'}" placeholder="e.g. 2nd Year / 4th Sem"
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Current Location *</label>
              <input type="text" name="location" required value="${p.location || 'Pune, Maharashtra, India'}" placeholder="City, State, Country"
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
            </div>
          </div>

          <!-- 2. Technical & Soft Skills -->
          <div class="border-t border-slate-800 pt-6">
            <h3 class="text-sm font-bold text-white mb-1 flex items-center gap-2">
              <i class="fa-solid fa-code text-indigo-400"></i> Skills & Proficiency Levels
            </h3>
            <p class="text-xs text-slate-400 mb-3">Format: Skill:Level (Level can be Basic, Intermediate, Advanced)</p>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Technical Skills *</label>
                <textarea name="skills" rows="3" required placeholder="Python:Intermediate, Machine Learning:Basic, Web Development:Basic, Git:Basic, SQL:Basic, Statistics:Basic"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-500">${
                    p.technicalSkills ? p.technicalSkills.map(s => `${s.name}:${s.level}`).join(', ') : 'Python:Intermediate, Machine Learning:Basic, Web Development:Basic, Git:Basic, SQL:Basic, Statistics:Basic'
                  }</textarea>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Soft Skills & Interests</label>
                <input type="text" name="softSkills" value="${p.softSkills ? p.softSkills.join(', ') : 'Problem Solving, Team Collaboration, Analytical Thinking'}" placeholder="Comma-separated soft skills"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 mb-3">
                <input type="text" name="interests" value="${p.interests ? p.interests.join(', ') : 'AI/ML, Data Science, Web Development, Hackathons'}" placeholder="Interests: AI, Open Source, Hackathons"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
            </div>
          </div>

          <!-- 3. Career Goal & Opportunity Preferences -->
          <div class="border-t border-slate-800 pt-6">
            <h3 class="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <i class="fa-solid fa-bullseye text-indigo-400"></i> Career Goal & Opportunity Preferences
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Target Dream Role *</label>
                <input type="text" name="careerGoal" required value="${p.careerGoal || 'Machine Learning Engineer'}" placeholder="e.g. Machine Learning Engineer"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Available Time</label>
                <select name="availableTime" class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500">
                  <option value="10-15 hours/week" selected>10 - 15 hours/week</option>
                  <option value="15-20 hours/week">15 - 20 hours/week</option>
                  <option value="Full-Time (40 hrs/wk)">Full-Time (40 hrs/wk)</option>
                  <option value="Flexible / Weekends">Flexible / Weekends</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Preferred Work Mode</label>
                <select name="workMode" class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-indigo-500">
                  <option value="Remote / Hybrid" selected>Remote / Hybrid</option>
                  <option value="Remote Only">Remote Only</option>
                  <option value="In-Person / Onsite">In-Person / Onsite</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Expected Stipend</label>
                <input type="text" name="expectedStipend" value="${p.expectedStipend || '₹15,000 - ₹25,000/month'}" placeholder="e.g. ₹15,000/month"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
            </div>

            <div class="mt-4">
              <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Preferred Opportunity Types</label>
              <div class="flex flex-wrap gap-2.5">
                ${['Internships', 'Hackathons', 'Scholarships', 'Courses', 'Projects', 'Jobs', 'Mentorship'].map(type => `
                  <label class="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 cursor-pointer hover:bg-slate-800">
                    <input type="checkbox" name="prefTypes" value="${type}" checked class="rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-0">
                    <span>${type}</span>
                  </label>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 4. Links & Resume Upload -->
          <div class="border-t border-slate-800 pt-6">
            <h3 class="text-sm font-bold text-white mb-3 flex items-center gap-2">
              <i class="fa-solid fa-link text-indigo-400"></i> Links & Resume Text
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">GitHub Profile</label>
                <input type="url" name="github" value="${p.github || 'https://github.com/aarav-cse-ml'}" placeholder="https://github.com/username"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">LinkedIn Profile</label>
                <input type="url" name="linkedin" value="${p.linkedin || 'https://linkedin.com/in/aarav-sharma-aiml'}" placeholder="https://linkedin.com/in/username"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Portfolio Website</label>
                <input type="url" name="portfolio" value="${p.portfolio || 'https://aarav-sharma.dev'}" placeholder="https://myportfolio.com"
                  class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
              </div>
            </div>

            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="block text-xs font-semibold text-slate-300 uppercase tracking-wider">Paste Resume Content or Summary</label>
                <span class="text-xs text-indigo-400 font-medium">Used for AI ATS parsing</span>
              </div>
              <textarea name="resumeText" rows="4" placeholder="Paste your resume sections, education, key projects, and tools here..."
                class="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500">${p.resumeText || ''}</textarea>
            </div>
          </div>

          <!-- Submit Button -->
          <div class="pt-4 flex flex-col sm:flex-row gap-4 justify-end items-center">
            <button type="button" onclick="loadDemoProfile()" class="w-full sm:w-auto text-slate-400 hover:text-white text-xs sm:text-sm font-semibold px-4 py-2.5">
              Reset with Demo Data
            </button>
            <button type="submit" class="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center justify-center gap-2 text-sm">
              <i class="fa-solid fa-circle-check"></i> Analyze Profile & Open Opportunity Hub
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: MAIN DASHBOARD (STUDENT COCKPIT - DARK THEME)
// ==========================================================================
function renderDashboardView() {
  if (!AppState.isLoggedIn || !AppState.profile) {
    return renderLoginView();
  }

  const p = AppState.profile;
  const opps = AppState.opportunities;

  const recommendedOpps = opps.slice(0, 4);
  const closingSoonOpps = opps.filter(o => o.closingSoon).slice(0, 3);
  const trendingOpps = opps.filter(o => o.trending).slice(0, 3);
  const highMatchOpps = opps.filter(o => calculateOpportunityMatch(o, p) >= 80);

  return `
    <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
      
      <!-- Real-Time Deadline Notification Alert Banner -->
      <div class="mb-6 bg-gradient-to-r from-amber-500/15 via-amber-600/5 to-transparent border border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg flex-shrink-0">
            <i class="fa-solid fa-clock-rotate-left"></i>
          </span>
          <div>
            <div class="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Deadline Intelligence Alert</div>
            <p class="text-xs sm:text-sm text-slate-200 font-medium">
              National GenAI Hackathon closes <span class="font-bold text-red-400">Tomorrow (Sept 4)</span> & AI Research Internship has <span class="font-bold text-amber-300">3 days remaining</span>!
            </p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="switchTab('tracker')" class="text-xs font-semibold text-amber-300 hover:text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 px-3 py-1.5 rounded-lg border border-amber-500/30 transition">
            View Applications →
          </button>
        </div>
      </div>

      <!-- Welcome & Core 4 Score Metrics -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        
        <!-- Welcome Card -->
        <div class="lg:col-span-4 bg-gradient-to-r from-[#111827] via-indigo-950/80 to-[#1e1b4b] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-2xl border border-slate-800">
          <div class="absolute -right-10 -bottom-10 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div class="flex items-center gap-2 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2">
                <span>Undergraduate Hub</span>
                <span>•</span>
                <span>${p.degreeBranch}</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-black mb-2 text-white">
                Welcome back, ${p.name}! 👋
              </h1>
              <p class="text-slate-300 text-xs sm:text-sm max-w-2xl">
                Target Role: <span class="text-indigo-400 font-semibold underline decoration-indigo-400">${p.careerGoal}</span> • 
                Discovered <span class="text-emerald-400 font-bold">${highMatchOpps.length} High-Match Opportunities (80%+)</span> tailored to your skillset.
              </p>
            </div>
            
            <div class="flex flex-wrap gap-3">
              <button onclick="switchTab('skillgap')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-600/30 transition flex items-center gap-2">
                <i class="fa-solid fa-chart-pie"></i> Skill Gap Analyzer
              </button>
              <button onclick="switchTab('dreamjob')" class="bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl border border-slate-700 transition flex items-center gap-2">
                <i class="fa-solid fa-route"></i> Career Roadmap
              </button>
            </div>
          </div>
        </div>

        <!-- Metric 1: Opportunity Match Score -->
        <div class="glass-panel-dark p-5 rounded-2xl border border-slate-800 shadow-md flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-indigo-950/80 border border-indigo-800/80 flex items-center justify-center text-indigo-400 text-2xl font-black">
            89%
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Top Match Score</div>
            <div class="text-sm sm:text-base font-bold text-white">AI Research Intern</div>
            <div class="text-xs text-indigo-400 font-medium">96% compat with CSE AIML</div>
          </div>
        </div>

        <!-- Metric 2: Skill Score -->
        <div class="glass-panel-dark p-5 rounded-2xl border border-slate-800 shadow-md flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-800/80 flex items-center justify-center text-emerald-400 text-2xl font-black">
            68<span class="text-xs font-semibold text-slate-400">/100</span>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Skill Score</div>
            <div class="text-sm sm:text-base font-bold text-white">Python Ready</div>
            <div class="text-xs text-amber-400 font-medium">SQL & Stats in progress</div>
          </div>
        </div>

        <!-- Metric 3: Resume Score -->
        <div class="glass-panel-dark p-5 rounded-2xl border border-slate-800 shadow-md flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-purple-950/80 border border-purple-800/80 flex items-center justify-center text-purple-400 text-2xl font-black">
            ${p.resumeScore || 74}<span class="text-xs font-semibold text-slate-400">/100</span>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">AI Resume Score</div>
            <div class="text-sm sm:text-base font-bold text-white">ATS Evaluated</div>
            <div class="text-xs text-indigo-400 font-medium cursor-pointer hover:underline" onclick="switchTab('resume')">View 3 Improvements →</div>
          </div>
        </div>

        <!-- Metric 4: Opportunity Readiness Score -->
        <div class="glass-panel-dark p-5 rounded-2xl border border-slate-800 shadow-md flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-amber-950/80 border border-amber-800/80 flex items-center justify-center text-amber-400 text-2xl font-black">
            ${p.opportunityReadinessScore || 72}<span class="text-xs font-semibold text-slate-400">/100</span>
          </div>
          <div>
            <div class="text-[10px] text-slate-400 font-semibold uppercase">Opportunity Readiness</div>
            <div class="text-sm sm:text-base font-bold text-white">Level: Builder</div>
            <div class="text-xs text-emerald-400 font-medium cursor-pointer hover:underline" onclick="switchTab('sprint30')">+13 pts to Reach 85 →</div>
          </div>
        </div>
      </div>

      <!-- Quick Action Navigation Tiles (Dark Styled) -->
      <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 mb-8">
        <button onclick="switchTab('opportunities')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-briefcase text-indigo-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Opportunities</span>
        </button>
        <button onclick="switchTab('skillgap')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-code-compare text-emerald-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Skill Gap</span>
        </button>
        <button onclick="switchTab('hackathons')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-laptop-code text-purple-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Hackathons</span>
        </button>
        <button onclick="switchTab('scholarships')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-graduation-cap text-amber-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Scholarships</span>
        </button>
        <button onclick="switchTab('projects')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-folder-plus text-blue-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">AI Projects</span>
        </button>
        <button onclick="switchTab('radar')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-satellite-dish text-rose-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Radar Alert</span>
        </button>
        <button onclick="switchTab('tracker')" class="p-3 bg-slate-900/90 hover:bg-slate-800 rounded-2xl border border-slate-800 text-center transition">
          <i class="fa-solid fa-table-columns text-cyan-400 text-lg mb-1 block"></i>
          <span class="text-xs font-semibold text-slate-200">Kanban</span>
        </button>
      </div>

      <!-- Main Dashboard Content Split -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Left 2 Cols: Opportunity Discovery Feeds -->
        <div class="lg:col-span-2 space-y-8">
          
          <!-- Section 1: AI Recommended For You -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-lg font-bold text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-indigo-500"></span> AI Recommended For You
                </h2>
                <p class="text-xs text-slate-400">Directly matched against your CSE AIML background & career goal</p>
              </div>
              <button onclick="switchTab('opportunities')" class="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                View All (${opps.length}) →
              </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${recommendedOpps.map(opp => renderOpportunityCard(opp, p)).join('')}
            </div>
          </div>

          <!-- Section 2: Closing Soon -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-lg font-bold text-white flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span> Closing Soon (Urgent Deadlines)
                </h2>
                <p class="text-xs text-slate-400">Apply before registration portals close</p>
              </div>
              <button onclick="switchTab('opportunities')" class="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                View More →
              </button>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${closingSoonOpps.map(opp => renderOpportunityCard(opp, p)).join('')}
            </div>
          </div>

          <!-- Section 3: Trending -->
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-bold text-white flex items-center gap-2">
                <i class="fa-solid fa-fire text-amber-400"></i> Trending Opportunities
              </h2>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              ${trendingOpps.map(opp => renderOpportunityCard(opp, p)).join('')}
            </div>
          </div>
        </div>

        <!-- Right Col: Learning Progress, Quick Actions, Hackathon Readiness -->
        <div class="space-y-6">
          
          <!-- Hackathon Readiness Card -->
          <div class="bg-gradient-to-br from-[#1e1b4b] to-[#1e1035] text-white p-5 rounded-3xl shadow-xl border border-indigo-900/60">
            <div class="flex items-center justify-between mb-3">
              <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-300">Hackathon Readiness</span>
              <span class="text-xs font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 px-2 py-0.5 rounded-md">78%</span>
            </div>
            <div class="w-full bg-slate-800 rounded-full h-2 mb-4 overflow-hidden">
              <div class="bg-gradient-to-r from-emerald-400 to-teal-400 h-2 rounded-full" style="width: 78%"></div>
            </div>
            <div class="space-y-2 text-xs mb-4">
              <div class="flex items-center justify-between"><span class="text-emerald-400">✓ HTML/CSS & Modern UI</span><span class="text-emerald-400 font-semibold">Ready</span></div>
              <div class="flex items-center justify-between"><span class="text-emerald-400">✓ Python ML basics</span><span class="text-emerald-400 font-semibold">Ready</span></div>
              <div class="flex items-center justify-between"><span class="text-amber-400">⚠ Backend (FastAPI / Express)</span><span class="text-amber-400 font-semibold">Improve</span></div>
              <div class="flex items-center justify-between"><span class="text-amber-400">⚠ REST API Integration</span><span class="text-amber-400 font-semibold">Improve</span></div>
            </div>
            <button onclick="switchTab('hackathons')" class="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 rounded-xl text-xs transition">
              Find Hackathons & Teammates →
            </button>
          </div>

          <!-- Learning Progress Tracker -->
          <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-bold text-white flex items-center gap-2">
                <i class="fa-solid fa-graduation-cap text-indigo-400"></i> Skill Progress
              </h3>
              <button onclick="switchTab('courses')" class="text-xs text-indigo-400 hover:underline">All Courses</button>
            </div>
            <div class="space-y-3 text-xs">
              <div>
                <div class="flex justify-between mb-1">
                  <span class="font-semibold text-slate-300">Python Programming</span>
                  <span class="font-bold text-emerald-400">100% Ready</span>
                </div>
                <div class="w-full bg-slate-800 rounded-full h-2">
                  <div class="bg-emerald-500 h-2 rounded-full" style="width: 100%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between mb-1">
                  <span class="font-semibold text-slate-300">Statistics & Probability</span>
                  <span class="font-bold text-amber-400">60%</span>
                </div>
                <div class="w-full bg-slate-800 rounded-full h-2">
                  <div class="bg-amber-500 h-2 rounded-full" style="width: 60%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between mb-1">
                  <span class="font-semibold text-slate-300">Machine Learning (Scikit-Learn)</span>
                  <span class="font-bold text-amber-400">40%</span>
                </div>
                <div class="w-full bg-slate-800 rounded-full h-2">
                  <div class="bg-amber-500 h-2 rounded-full" style="width: 40%"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between mb-1">
                  <span class="font-semibold text-slate-300">SQL & Relational Databases</span>
                  <span class="font-bold text-red-400">30% (Gap)</span>
                </div>
                <div class="w-full bg-slate-800 rounded-full h-2">
                  <div class="bg-red-500 h-2 rounded-full" style="width: 30%"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Opportunity Readiness Action List -->
          <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
            <h3 class="text-sm font-bold text-white mb-1">Opportunity Readiness Plan</h3>
            <p class="text-xs text-slate-400 mb-3">To reach 85+ score and unlock elite referrals:</p>
            <div class="space-y-2.5 text-xs">
              <label class="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" onchange="simulateScoreBoost(5)" class="rounded border-slate-700 bg-slate-800 text-indigo-600 mt-0.5">
                <span class="text-slate-300">Complete 2 portfolio projects (+5 pts)</span>
              </label>
              <label class="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" onchange="simulateScoreBoost(3)" class="rounded border-slate-700 bg-slate-800 text-indigo-600 mt-0.5">
                <span class="text-slate-300">Improve SQL to Intermediate (+3 pts)</span>
              </label>
              <label class="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" onchange="simulateScoreBoost(4)" class="rounded border-slate-700 bg-slate-800 text-indigo-600 mt-0.5">
                <span class="text-slate-300">Participate in 1 hackathon (+4 pts)</span>
              </label>
              <label class="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" onchange="simulateScoreBoost(2)" class="rounded border-slate-700 bg-slate-800 text-indigo-600 mt-0.5">
                <span class="text-slate-300">Add measurable outcomes to resume (+2 pts)</span>
              </label>
            </div>
          </div>

          <!-- Community Teammate Request Banner -->
          <div class="bg-indigo-950/40 border border-indigo-900/80 p-5 rounded-3xl">
            <div class="text-[10px] font-bold text-indigo-300 uppercase mb-1 flex items-center gap-1.5">
              <i class="fa-solid fa-users text-indigo-400"></i> Hackathon Teammate Alert
            </div>
            <p class="text-xs text-slate-200 mb-3">
              <strong>Sneha Kulkarni</strong> from COEP Tech is looking for an AIML student for the National GenAI Hackathon!
            </p>
            <button onclick="switchTab('community')" class="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 rounded-xl transition w-full">
              Connect on Teammate Board →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function simulateScoreBoost(pts) {
  if (!AppState.profile) return;
  AppState.profile.opportunityReadinessScore = Math.min(100, (AppState.profile.opportunityReadinessScore || 72) + pts);
  AppState.profile.xp = (AppState.profile.xp || 300) + 50;
  saveState();
  renderGamificationHeader();
  renderApp();
  showToast(`🎯 Milestone verified! Opportunity Readiness Score boosted to ${AppState.profile.opportunityReadinessScore}/100 (+${pts} pts, +50 XP).`);
}

// ==========================================================================
// OPPORTUNITY CARD COMPONENT (DARK THEME)
// ==========================================================================
function renderOpportunityCard(opp, profile) {
  const matchPct = calculateOpportunityMatch(opp, profile);
  const dl = getDeadlineCategory(opp.deadline);
  const isSaved = AppState.savedIds.has(opp.id);

  let trustBadge = '';
  if (opp.trustScore === 'verified') {
    trustBadge = `<span class="trust-verified text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1"><i class="fa-solid fa-shield-check"></i> Verified</span>`;
  } else if (opp.trustScore === 'review') {
    trustBadge = `<span class="trust-review text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation"></i> Review</span>`;
  } else {
    trustBadge = `<span class="trust-warning text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1"><i class="fa-solid fa-ban"></i> Suspicious</span>`;
  }

  return `
    <div class="glass-panel-dark rounded-3xl border border-slate-800/90 p-5 shadow-lg hover:border-slate-700 transition flex flex-col justify-between relative group">
      <div>
        <!-- Top row: Type, Trust badge, Match Score -->
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              ${opp.type}
            </span>
            ${trustBadge}
            ${opp.equalOpportunity ? `<span class="equal-badge text-[10px] font-bold px-2 py-0.5 rounded-md">Equal Op</span>` : ''}
          </div>
          <div class="flex items-center gap-1 bg-indigo-950/80 border border-indigo-700/80 text-indigo-300 px-2.5 py-0.5 rounded-full text-xs font-black">
            <i class="fa-solid fa-bolt text-indigo-400"></i> ${matchPct}% Match
          </div>
        </div>

        <!-- Title & Organization -->
        <h3 class="text-base font-bold text-white group-hover:text-indigo-400 transition leading-snug mb-1">
          ${opp.title}
        </h3>
        <p class="text-xs font-medium text-slate-400 mb-3 flex items-center gap-1">
          <i class="fa-regular fa-building text-slate-500"></i> ${opp.organization} • <span class="text-slate-300">${opp.location}</span>
        </p>

        <!-- Key Meta Tags -->
        <div class="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-900/80 border border-slate-800/80 p-2.5 rounded-2xl mb-3">
          <div><span class="text-slate-500">Mode:</span> <span class="font-semibold text-slate-200">${opp.workMode}</span></div>
          <div><span class="text-slate-500">Stipend:</span> <span class="font-semibold text-emerald-400">${opp.stipend}</span></div>
          <div><span class="text-slate-500">Eligibility:</span> <span class="font-medium text-slate-300 truncate block">${opp.eligibility}</span></div>
          <div><span class="text-slate-500">Deadline:</span> <span class="font-bold ${dl.color}">${dl.badge}</span></div>
        </div>

        <!-- Required Skills Pills -->
        <div class="mb-4">
          <div class="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Required Skills:</div>
          <div class="flex flex-wrap gap-1.5">
            ${opp.requiredSkills ? opp.requiredSkills.map(s => `
              <span class="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60">
                ${s.name} (${s.requiredLevel})
              </span>
            `).join('') : ''}
          </div>
        </div>
      </div>

      <!-- Footer Buttons -->
      <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <button onclick="openSkillGapModal('${opp.id}')" class="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
          <i class="fa-solid fa-magnifying-glass-chart"></i> Skill Gap & Plan
        </button>
        <div class="flex items-center gap-2">
          <button onclick="toggleSaveOpportunity('${opp.id}')" class="p-2 rounded-xl border border-slate-700/80 text-slate-400 hover:text-indigo-400 transition" title="Save Opportunity">
            <i class="fa-${isSaved ? 'solid text-rose-500' : 'regular'} fa-bookmark"></i>
          </button>
          <button onclick="applyToOpportunity('${opp.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shadow">
            Apply Now
          </button>
        </div>
      </div>
    </div>
  `;
}

function toggleSaveOpportunity(id) {
  if (AppState.savedIds.has(id)) {
    AppState.savedIds.delete(id);
    showToast("Opportunity removed from bookmarks.");
  } else {
    AppState.savedIds.add(id);
    showToast("Opportunity saved to your bookmarks & calendar!");
  }
  saveState();
  renderApp();
}

function applyToOpportunity(id) {
  const opp = AppState.opportunities.find(o => o.id === id);
  if (!opp) return;

  const exists = AppState.applications.find(a => a.opportunityId === id);
  if (!exists) {
    AppState.applications.push({
      id: 'app-' + Date.now(),
      opportunityId: opp.id,
      title: opp.title,
      organization: opp.organization,
      status: 'Applied',
      appliedDate: '2026-09-03',
      deadline: opp.deadline,
      notes: 'Applied via YouthRISE AI Navigator.',
      interviewDate: ''
    });
    if (AppState.profile) {
      AppState.profile.xp = (AppState.profile.xp || 340) + 40;
    }
    saveState();
    renderGamificationHeader();
  }

  showToast(`🚀 Application submitted to ${opp.organization}! (+40 XP). Tracked in Kanban.`);
  switchTab('tracker');
}

// ==========================================================================
// VIEW: OPPORTUNITY DISCOVERY WITH FILTERS (DARK THEME)
// ==========================================================================
function renderOpportunitiesView() {
  const p = AppState.profile;
  let filtered = [...AppState.opportunities];

  if (AppState.equalOpportunityMode) {
    filtered = filtered.filter(o => o.equalOpportunity);
  }
  if (AppState.filters.type !== 'all') {
    filtered = filtered.filter(o => o.type.toLowerCase() === AppState.filters.type.toLowerCase());
  }
  if (AppState.filters.domain !== 'all') {
    filtered = filtered.filter(o => o.domain.toLowerCase() === AppState.filters.domain.toLowerCase());
  }
  if (AppState.filters.workMode !== 'all') {
    filtered = filtered.filter(o => o.workMode.toLowerCase().includes(AppState.filters.workMode.toLowerCase()));
  }
  if (AppState.filters.paid !== 'all') {
    const isPaid = AppState.filters.paid === 'paid';
    filtered = filtered.filter(o => o.paid === isPaid);
  }
  if (AppState.filters.region !== 'all') {
    filtered = filtered.filter(o => o.region === AppState.filters.region);
  }
  if (AppState.filters.search.trim()) {
    const q = AppState.filters.search.toLowerCase();
    filtered = filtered.filter(o => o.title.toLowerCase().includes(q) || o.organization.toLowerCase().includes(q) || (o.domain && o.domain.toLowerCase().includes(q)));
  }

  return `
    <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 class="text-2xl sm:text-3xl font-black text-white">Explore Youth Opportunities</h1>
          <p class="text-slate-400 text-xs sm:text-sm">Verified internships, hackathons, scholarships, and career accelerators</p>
        </div>
        <div class="flex items-center gap-3">
          <!-- Equal Opportunity Mode Toggle -->
          <div class="flex items-center gap-2 bg-slate-900 px-3 py-2 rounded-2xl border border-slate-800 shadow-sm">
            <span class="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <i class="fa-solid fa-hand-holding-heart text-emerald-400"></i> Equal Opportunity Mode
            </span>
            <button id="equalModeToggle" onclick="toggleEqualOpportunityMode()" class="w-11 h-6 rounded-full transition-colors relative ${AppState.equalOpportunityMode ? 'bg-emerald-600' : 'bg-slate-700'}">
              <span class="w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${AppState.equalOpportunityMode ? 'left-6' : 'left-1'}"></span>
            </button>
          </div>
        </div>
      </div>

      <!-- Advanced Filter Bar (Dark Styled) -->
      <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md mb-8 space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div class="md:col-span-2 relative">
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-slate-500"></i>
            <input type="text" placeholder="Search by title, skill, or organization..."
              value="${AppState.filters.search}"
              oninput="AppState.filters.search = this.value; renderApp();"
              class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500">
          </div>
          <div>
            <select onchange="AppState.filters.type = this.value; renderApp();" class="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500">
              <option value="all">All Opportunity Types</option>
              <option value="internships" ${AppState.filters.type === 'internships' ? 'selected' : ''}>Internships</option>
              <option value="hackathons" ${AppState.filters.type === 'hackathons' ? 'selected' : ''}>Hackathons</option>
              <option value="scholarships" ${AppState.filters.type === 'scholarships' ? 'selected' : ''}>Scholarships</option>
              <option value="certifications" ${AppState.filters.type === 'certifications' ? 'selected' : ''}>Certifications</option>
              <option value="mentorship" ${AppState.filters.type === 'mentorship' ? 'selected' : ''}>Mentorship</option>
              <option value="jobs" ${AppState.filters.type === 'jobs' ? 'selected' : ''}>Entry Jobs</option>
            </select>
          </div>
          <div>
            <select onchange="AppState.filters.domain = this.value; renderApp();" class="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-800 text-xs sm:text-sm text-slate-200 focus:outline-none focus:border-indigo-500">
              <option value="all">All Technical Domains</option>
              <option value="ai/ml" ${AppState.filters.domain === 'ai/ml' ? 'selected' : ''}>AI & Machine Learning</option>
              <option value="web development" ${AppState.filters.domain === 'web development' ? 'selected' : ''}>Web Development</option>
              <option value="data science" ${AppState.filters.domain === 'data science' ? 'selected' : ''}>Data Science</option>
              <option value="robotics" ${AppState.filters.domain === 'robotics' ? 'selected' : ''}>Robotics & IoT</option>
              <option value="cloud computing" ${AppState.filters.domain === 'cloud computing' ? 'selected' : ''}>Cloud Computing</option>
              <option value="blockchain" ${AppState.filters.domain === 'blockchain' ? 'selected' : ''}>Blockchain</option>
              <option value="social impact" ${AppState.filters.domain === 'social impact' ? 'selected' : ''}>Social Impact</option>
            </select>
          </div>
        </div>

        <!-- Second Row: Work Mode, Paid, Region -->
        <div class="flex flex-wrap items-center gap-3 pt-3 border-t border-slate-800 text-xs">
          <span class="font-semibold text-slate-400">Quick Filters:</span>
          
          <button onclick="AppState.filters.workMode = AppState.filters.workMode === 'remote' ? 'all' : 'remote'; renderApp();"
            class="px-3 py-1.5 rounded-xl border font-medium ${AppState.filters.workMode === 'remote' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-900 text-slate-300 border-slate-800'}">
            🌐 Remote Only
          </button>

          <button onclick="AppState.filters.paid = AppState.filters.paid === 'paid' ? 'all' : 'paid'; renderApp();"
            class="px-3 py-1.5 rounded-xl border font-medium ${AppState.filters.paid === 'paid' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-slate-900 text-slate-300 border-slate-800'}">
            💵 Paid / Stipend
          </button>

          <button onclick="AppState.filters.region = AppState.filters.region === 'In My State' ? 'all' : 'In My State'; renderApp();"
            class="px-3 py-1.5 rounded-xl border font-medium ${AppState.filters.region === 'In My State' ? 'bg-purple-600 text-white border-purple-500' : 'bg-slate-900 text-slate-300 border-slate-800'}">
            📍 In My State (Maharashtra)
          </button>

          <button onclick="AppState.filters = { type: 'all', domain: 'all', workMode: 'all', paid: 'all', search: '', region: 'all' }; AppState.equalOpportunityMode = false; renderApp();"
            class="text-xs text-indigo-400 hover:underline font-semibold ml-auto">
            Reset Filters
          </button>
        </div>
      </div>

      <div class="mb-6 flex justify-between items-center text-xs text-slate-400">
        <span>Showing <strong class="text-white">${filtered.length}</strong> opportunities matching your criteria</span>
        <span>Sorted by AI Compatibility Score</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${filtered.map(opp => renderOpportunityCard(opp, p)).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: SKILL GAP ANALYZER & ROADMAP GENERATOR (DARK THEME)
// ==========================================================================
function renderSkillGapView() {
  const p = AppState.profile;
  if (!p) return renderLoginView();

  const activeOpp = AppState.selectedOppForSkillGap || AppState.opportunities[0];
  const gapAnalysis = analyzeSkillGap(activeOpp, p);
  const matchPct = calculateOpportunityMatch(activeOpp, p);

  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-emerald-950/80 text-emerald-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-emerald-800/80">
          <i class="fa-solid fa-code-compare"></i> Core Diagnostic Engine
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">AI Skill Gap Analyzer & Learning Roadmap</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Compare your existing competencies against target prerequisites to build actionable mastery.</p>
      </div>

      <!-- Target Opportunity Selector -->
      <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <label class="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Diagnosing Against Opportunity:</label>
          <select onchange="AppState.selectedOppForSkillGap = AppState.opportunities.find(o => o.id === this.value); renderApp();"
            class="text-sm sm:text-base font-bold text-white bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 outline-none focus:border-indigo-500">
            ${AppState.opportunities.map(o => `
              <option value="${o.id}" ${o.id === activeOpp.id ? 'selected' : ''}>${o.title} (${o.organization})</option>
            `).join('')}
          </select>
        </div>

        <div class="flex items-center gap-4">
          <div class="text-right">
            <div class="text-[10px] text-slate-400 uppercase font-semibold">Match Score</div>
            <div class="text-2xl font-black text-indigo-400">${matchPct}%</div>
          </div>
          <button onclick="applyToOpportunity('${activeOpp.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow">
            Apply Now
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <!-- Competency Matrix -->
        <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md">
          <h2 class="text-base font-bold text-white mb-2 flex items-center justify-between">
            <span>Student Skills vs. Opportunity Requirements</span>
            <span class="text-xs font-normal text-slate-400">Auto-Evaluated</span>
          </h2>
          <p class="text-xs text-slate-400 mb-6">Real-time status based on your profile proficiency vs hiring benchmark:</p>

          <div class="space-y-3">
            ${gapAnalysis.map(item => `
              <div class="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/70 flex items-center justify-between gap-3">
                <div>
                  <div class="font-bold text-white text-sm">${item.skillName}</div>
                  <div class="text-xs text-slate-400 mt-0.5">
                    Required: <span class="font-semibold text-slate-300">${item.requiredLevel}</span> • 
                    Your Level: <span class="font-semibold text-slate-300">${item.currentLevel}</span>
                  </div>
                </div>
                <div>
                  <span class="${item.pillClass} text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                    ${item.label}
                  </span>
                </div>
              </div>
            `).join('')}
          </div>

          <!-- Diagnostic Explanations -->
          <div class="mt-6 p-4 rounded-2xl bg-indigo-950/40 border border-indigo-900/60 text-xs space-y-2">
            <div>
              <strong class="text-indigo-300">Why this opportunity matches you:</strong>
              <p class="text-slate-300 mt-0.5">${activeOpp.whyMatch || 'Strong foundation in Python and machine learning concepts.'}</p>
            </div>
            <div class="pt-2 border-t border-indigo-900/60">
              <strong class="text-amber-400">What skills you need to improve:</strong>
              <p class="text-slate-300 mt-0.5">${activeOpp.skillsToImprove || 'Focus on SQL database queries and applied statistics fundamentals.'}</p>
            </div>
          </div>
        </div>

        <!-- 14-Day Preparation Plan -->
        <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-2">
              <h2 class="text-base font-bold text-white flex items-center gap-2">
                <i class="fa-solid fa-calendar-check text-indigo-400"></i> 14-Day Preparation Plan
              </h2>
              <span class="text-xs font-bold bg-emerald-950 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-800">Personalized</span>
            </div>
            <p class="text-xs text-slate-400 mb-5">Step-by-step sprint tailored to close SQL, Statistics, and ML gaps before applying:</p>

            <div class="space-y-2.5 text-xs">
              <div class="p-3 bg-slate-900/80 rounded-2xl border border-slate-800 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-indigo-400">Days 1 - 2</div>
                <div>
                  <strong class="text-white">Python Revision & Advanced Constructs</strong>
                  <p class="text-slate-400">List comprehensions, generator functions, OOP principles in Python.</p>
                </div>
              </div>
              <div class="p-3 bg-amber-950/30 rounded-2xl border border-amber-900/40 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-amber-400">Days 3 - 4</div>
                <div>
                  <strong class="text-amber-300">Statistics Basics & Probability</strong>
                  <p class="text-slate-300">Mean, variance, standard deviation, hypothesis testing, p-values.</p>
                </div>
              </div>
              <div class="p-3 bg-amber-950/30 rounded-2xl border border-amber-900/40 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-amber-400">Days 5 - 6</div>
                <div>
                  <strong class="text-amber-300">SQL Fundamentals & Relational Queries</strong>
                  <p class="text-slate-300">SELECT, GROUP BY, INNER/LEFT JOINs, aggregate functions in PostgreSQL.</p>
                </div>
              </div>
              <div class="p-3 bg-slate-900/80 rounded-2xl border border-slate-800 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-indigo-400">Days 7 - 9</div>
                <div>
                  <strong class="text-white">Machine Learning with Scikit-Learn</strong>
                  <p class="text-slate-400">Linear regression, decision trees, cross-validation, and metrics.</p>
                </div>
              </div>
              <div class="p-3 bg-emerald-950/30 rounded-2xl border border-emerald-900/40 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-emerald-400">Days 10 - 11</div>
                <div>
                  <strong class="text-emerald-300">Build Mini ML Project (Student Predictor)</strong>
                  <p class="text-slate-300">Implement model, build Streamlit UI, evaluate accuracy, export artifacts.</p>
                </div>
              </div>
              <div class="p-3 bg-slate-900/80 rounded-2xl border border-slate-800 flex items-start gap-3">
                <div class="w-16 flex-shrink-0 font-bold text-indigo-400">Days 12 - 14</div>
                <div>
                  <strong class="text-white">GitHub Repo Documentation + Resume Prep</strong>
                  <p class="text-slate-400">Publish cleanly formatted README, update resume with metrics, submit application!</p>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span class="text-xs text-slate-400">Track daily milestones in Challenge Mode</span>
            <button onclick="switchTab('sprint30')" class="text-xs font-bold text-indigo-400 hover:text-indigo-300">
              Open 30-Day Sprint Tracker →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function openSkillGapModal(oppId) {
  const opp = AppState.opportunities.find(o => o.id === oppId);
  if (opp) {
    AppState.selectedOppForSkillGap = opp;
  }
  switchTab('skillgap');
}

// ==========================================================================
// VIEW: AI RESUME ANALYZER (DARK THEME)
// ==========================================================================
function renderResumeAnalyzerView() {
  const p = AppState.profile;
  const opp = AppState.opportunities[0];

  return `
    <div class="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-purple-950/80 text-purple-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-purple-800/80">
          <i class="fa-solid fa-file-lines"></i> ATS AI Diagnostic
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">AI Resume Analyzer & Opportunity Matcher</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Upload or paste your resume to receive an automated score, detect missing keywords, and benchmark against live roles.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div class="lg:col-span-2 space-y-6">
          <!-- Big Score Card -->
          <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md flex flex-col sm:flex-row items-center gap-6">
            <div class="w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex flex-col items-center justify-center shadow-lg shadow-indigo-600/30 flex-shrink-0">
              <span class="text-3xl font-black">74</span>
              <span class="text-[10px] uppercase font-bold tracking-wider opacity-80">Score / 100</span>
            </div>
            <div>
              <div class="inline-block text-xs font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-800/80 mb-1">
                Moderate ATS Readiness
              </div>
              <h2 class="text-lg font-bold text-white">Good Technical Base, Missing Metric Outcomes</h2>
              <p class="text-xs text-slate-400 mt-1">
                Your resume parses cleanly for 2nd-year CSE roles. Adding quantified metrics to project descriptions will boost your ATS compatibility above 85.
              </p>
              <div class="mt-3 text-xs font-semibold text-indigo-400 bg-indigo-950/80 border border-indigo-800 inline-block px-3 py-1 rounded-xl">
                Opportunity Benchmark: Matches <strong>78%</strong> of ${opp.title}
              </div>
            </div>
          </div>

          <!-- Missing Skills & Missing Sections Breakdown -->
          <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md">
            <h3 class="text-sm font-bold text-white mb-4">Detailed Diagnostic Breakdown</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <!-- Missing Skills -->
              <div class="p-4 rounded-2xl bg-red-950/40 border border-red-900/60">
                <div class="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <i class="fa-solid fa-circle-xmark text-red-400"></i> Missing Critical Skills
                </div>
                <ul class="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                  <li><strong>SQL</strong> (Queries, Joins, Indexing)</li>
                  <li><strong>Git</strong> (Branches, PR workflows, CI/CD)</li>
                  <li><strong>Data Structures & Algorithms</strong> (DSA)</li>
                </ul>
              </div>

              <!-- Missing Sections -->
              <div class="p-4 rounded-2xl bg-amber-950/40 border border-amber-900/60">
                <div class="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <i class="fa-solid fa-triangle-exclamation text-amber-400"></i> Missing Key Sections
                </div>
                <ul class="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                  <li><strong>Measurable Project Outcomes</strong> (e.g. 86% accuracy, 2x faster)</li>
                  <li><strong>Competitive Achievements</strong> (Hackathons / Code contests)</li>
                  <li><strong>Live Deployment URLs</strong> (Streamlit / Vercel links)</li>
                </ul>
              </div>
            </div>

            <!-- Actionable Recommendations -->
            <div>
              <h4 class="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">AI Recommended Action Items</h4>
              <div class="space-y-2 text-xs">
                <div class="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-start gap-2">
                  <i class="fa-solid fa-circle-check text-emerald-400 mt-0.5"></i>
                  <span class="text-slate-300"><strong>Add Measurable Project Outcomes:</strong> Replace "Built an ML model" with "Engineered a student performance model reaching 86% test accuracy across 1k+ records".</span>
                </div>
                <div class="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-start gap-2">
                  <i class="fa-solid fa-circle-check text-emerald-400 mt-0.5"></i>
                  <span class="text-slate-300"><strong>Incorporate Database Keywords:</strong> Mention PostgreSQL, schema normalization, and basic query optimization.</span>
                </div>
                <div class="p-3 bg-slate-900/80 rounded-xl border border-slate-800 flex items-start gap-2">
                  <i class="fa-solid fa-circle-check text-emerald-400 mt-0.5"></i>
                  <span class="text-slate-300"><strong>Structure with Action Verbs:</strong> Start each bullet point with words like <em>Architected, Deployed, Benchmarked, Automated</em>.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Col: Resume Content Preview -->
        <div class="space-y-6">
          <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
            <h3 class="text-sm font-bold text-white mb-2">Current Resume Content</h3>
            <p class="text-xs text-slate-400 mb-3">Loaded from your registered student profile:</p>
            <div class="bg-slate-950 text-slate-300 p-3.5 rounded-2xl border border-slate-800 font-mono text-[11px] max-h-80 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              ${p ? p.resumeText : 'No resume uploaded yet.'}
            </div>
            <button onclick="showToast('Resume re-analyzed! Score updated to 78/100.');" class="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition">
              Re-Analyze Resume
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: AI PROJECT GENERATOR (DARK THEME)
// ==========================================================================
function renderProjectGeneratorView() {
  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-blue-950/80 text-blue-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-blue-800/80">
          <i class="fa-solid fa-layer-group"></i> Build Your Standout Portfolio
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">AI Project Generator for Students</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Select your current skill, domain, and available time to generate end-to-end portfolio projects with code architecture, development steps, and resume descriptions.</p>
      </div>

      <div class="space-y-8">
        ${PREDEFINED_PROJECTS.map((proj, idx) => `
          <div class="glass-panel-dark rounded-3xl border border-slate-800 p-6 sm:p-8 shadow-xl">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800 mb-6">
              <div>
                <div class="flex items-center gap-2 text-xs mb-1">
                  <span class="font-bold px-2.5 py-0.5 rounded-md bg-indigo-950/80 text-indigo-400 border border-indigo-800">${proj.domain}</span>
                  <span class="text-slate-400">• ${proj.difficulty}</span>
                  <span class="text-slate-400">• Time: ${proj.timeRequired}</span>
                </div>
                <h2 class="text-xl font-bold text-white">${proj.title}</h2>
              </div>
              <button onclick="showToast('Project &quot;${proj.title}&quot; saved to Active Portfolio Planner!');"
                class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex items-center gap-2">
                <i class="fa-solid fa-bookmark"></i> Save to My Projects
              </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                <div class="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Problem Statement</div>
                <p class="text-xs text-slate-300 leading-relaxed">${proj.problemStatement}</p>
              </div>
              <div class="bg-indigo-950/30 p-4 rounded-2xl border border-indigo-900/50">
                <div class="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1">Project Objective</div>
                <p class="text-xs text-slate-200 leading-relaxed">${proj.objective}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Key Features</h3>
                <ul class="text-xs text-slate-300 space-y-2">
                  ${proj.keyFeatures.map(feat => `
                    <li class="flex items-start gap-2">
                      <i class="fa-solid fa-check text-emerald-400 mt-0.5"></i>
                      <span>${feat}</span>
                    </li>
                  `).join('')}
                </ul>
              </div>

              <div>
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Step-by-Step Milestones</h3>
                <div class="space-y-2 text-xs text-slate-300">
                  ${proj.steps.map(step => `
                    <div class="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">${step}</div>
                  `).join('')}
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-800">
              <div>
                <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">GitHub Repository Structure</h4>
                <pre class="bg-slate-950 text-emerald-400 p-3 rounded-2xl font-mono text-[11px] border border-slate-800 overflow-x-auto leading-relaxed">${proj.githubStructure}</pre>
              </div>

              <div class="flex flex-col justify-between">
                <div>
                  <h4 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Ready-to-Use Resume Bullet</h4>
                  <div class="p-3 rounded-2xl bg-purple-950/30 border border-purple-900/60 text-xs text-purple-200 font-medium leading-relaxed">
                    "${proj.resumeBullet}"
                  </div>
                </div>
                <div class="mt-4 text-xs text-slate-400">
                  <span><strong>Next Enhancement:</strong> ${proj.futureImprovements}</span>
                </div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: HACKATHON FINDER (DARK THEME)
// ==========================================================================
function renderHackathonFinderView() {
  const p = AppState.profile;
  const hackathons = AppState.opportunities.filter(o => o.type === 'Hackathons');

  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-purple-950/80 text-purple-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-purple-800/80">
          <i class="fa-solid fa-code"></i> Competitive Engineering
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">National Hackathon Finder & Readiness Checker</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Discover verified hackathons, check your team readiness, and connect with peer coders.</p>
      </div>

      <!-- Hackathon Readiness Banner -->
      <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-2xl border border-slate-800">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div class="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Your Hackathon Readiness Assessment</div>
            <h2 class="text-3xl font-black mb-2 text-white">Hackathon Readiness: 78%</h2>
            <p class="text-slate-300 text-xs max-w-xl">
              You are ready for frontend prototyping and machine learning model design. Improving backend API endpoints and pitch presentations will push readiness to 95%.
            </p>
          </div>
          <div class="flex flex-wrap gap-2 text-xs">
            <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1.5 rounded-xl font-semibold">✓ HTML/CSS</span>
            <span class="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1.5 rounded-xl font-semibold">✓ Python</span>
            <span class="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-3 py-1.5 rounded-xl font-semibold">⚠ Backend APIs</span>
            <span class="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-3 py-1.5 rounded-xl font-semibold">⚠ Presentation</span>
          </div>
        </div>
      </div>

      <!-- Hackathons List -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${hackathons.map(hack => `
          <div class="glass-panel-dark rounded-3xl border border-slate-800 p-6 shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-purple-300 bg-purple-950 px-2.5 py-0.5 rounded-full border border-purple-800">
                  ${hack.domain}
                </span>
                <span class="text-xs font-bold text-red-400 bg-red-950 px-2.5 py-0.5 rounded-full border border-red-800">
                  Deadline: ${hack.deadline}
                </span>
              </div>
              <h3 class="text-lg font-bold text-white mb-1">${hack.title}</h3>
              <p class="text-xs text-slate-400 mb-3">${hack.organization} • ${hack.location}</p>
              
              <div class="bg-slate-900/80 p-3 rounded-2xl border border-slate-800 text-xs space-y-1 mb-4">
                <div><span class="text-slate-500">Prize Pool:</span> <span class="font-bold text-emerald-400">${hack.stipend}</span></div>
                <div><span class="text-slate-500">Team Size:</span> <span class="font-semibold text-slate-300">${hack.teamSize || '2 - 4 coders'}</span></div>
                <div><span class="text-slate-500">Benefits:</span> <span class="text-slate-300">${hack.benefits}</span></div>
              </div>
              
              <p class="text-xs text-slate-300 mb-4">${hack.description}</p>
            </div>

            <div class="flex items-center gap-3 pt-3 border-t border-slate-800">
              <button onclick="switchTab('community')" class="text-xs font-semibold text-indigo-400 hover:underline">
                <i class="fa-solid fa-users"></i> Find Teammates
              </button>
              <button onclick="applyToOpportunity('${hack.id}')" class="ml-auto bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow">
                Register Team
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: SCHOLARSHIP MATCHER (DARK THEME)
// ==========================================================================
function renderScholarshipsView() {
  const scholarships = AppState.opportunities.filter(o => o.type === 'Scholarships');

  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-amber-950/80 text-amber-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-amber-800/80">
          <i class="fa-solid fa-award"></i> Merit & Equal Opportunity Grants
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">Scholarship & Financial Aid Matcher</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Verified education grants filtered by academic eligibility to avoid time wasted on unqualified applications.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${scholarships.map(sch => `
          <div class="glass-panel-dark rounded-3xl border border-slate-800 p-6 shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-amber-300 bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-800">
                  Eligibility Match: 91%
                </span>
                <span class="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-800">
                  ${sch.stipend}
                </span>
              </div>
              <h3 class="text-lg font-bold text-white mb-1">${sch.title}</h3>
              <p class="text-xs text-slate-400 mb-3">${sch.organization} • ${sch.location}</p>

              <div class="bg-slate-900/80 p-3 rounded-2xl border border-slate-800 text-xs space-y-1.5 mb-4">
                <div><span class="text-slate-500">Eligibility:</span> <span class="font-medium text-slate-300">${sch.eligibility}</span></div>
                <div><span class="text-slate-500">Documents Required:</span> <span class="text-slate-300">Bonafide, Semester Marksheets, Income Certificate</span></div>
                <div><span class="text-slate-500">Deadline:</span> <span class="font-bold text-slate-300">${sch.deadline}</span></div>
              </div>

              <p class="text-xs text-slate-300 mb-4">${sch.description}</p>
            </div>

            <div class="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span class="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                <i class="fa-solid fa-circle-check"></i> Meets Academic Criteria
              </span>
              <button onclick="applyToOpportunity('${sch.id}')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow">
                Apply for Grant
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: COURSES (DARK THEME)
// ==========================================================================
function renderCoursesView() {
  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800/80">
          <i class="fa-solid fa-book-open-reader"></i> Targeted Skill-Gap Learning
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">Curated Courses for Machine Learning Engineer</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Recommended solely to bridge identified skill gaps rather than infinite generic video lists.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${PREDEFINED_COURSES.map(course => `
          <div class="glass-panel-dark rounded-3xl border border-slate-800 p-5 shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="text-xs font-bold text-indigo-400 bg-indigo-950 px-2.5 py-0.5 rounded-full border border-indigo-800">
                  ${course.platform}
                </span>
                <span class="text-xs font-bold ${course.progress === 100 ? 'text-emerald-400' : 'text-amber-400'}">
                  ${course.progress}% Completed
                </span>
              </div>
              <h3 class="text-base font-bold text-white mb-2">${course.title}</h3>
              <p class="text-xs text-slate-400 mb-4">Duration: ${course.duration} • ${course.difficulty}</p>

              <div class="w-full bg-slate-800 rounded-full h-2 mb-4">
                <div class="${course.progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'} h-2 rounded-full" style="width: ${course.progress}%"></div>
              </div>

              <div class="flex flex-wrap gap-1 mb-4">
                ${course.skills.map(s => `<span class="text-[10px] bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-md font-medium">${s}</span>`).join('')}
              </div>
            </div>

            <button onclick="showToast('Loading free curriculum for ${course.title}...');" class="w-full text-center bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl border border-slate-800 transition">
              ${course.progress === 100 ? 'Review Syllabus' : 'Continue Learning'}
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: "ROADMAP TO DREAM JOB" (DARK THEME)
// ==========================================================================
function renderDreamJobRoadmapView() {
  const steps = [
    { title: "Current Skills", desc: "Python (Intermediate), ML (Basic), Web Dev (Basic)", status: "done", icon: "fa-user-check" },
    { title: "Identified Skill Gaps", desc: "SQL (Joins/Indexes), Inferential Statistics, OpenCV", status: "active", icon: "fa-magnifying-glass-chart" },
    { title: "Recommended Courses", desc: "Stanford SQL Mastery + MIT Probability for ML", status: "pending", icon: "fa-book-open" },
    { title: "Portfolio Projects", desc: "Student Performance Predictor + AI Resume Analyzer", status: "pending", icon: "fa-laptop-code" },
    { title: "Industry Certifications", desc: "Python & Machine Learning Track Certification", status: "pending", icon: "fa-certificate" },
    { title: "Hackathon Participation", desc: "National GenAI Hackathon 2026 (Team Ready)", status: "pending", icon: "fa-trophy" },
    { title: "AI Internships", desc: "AI Research & Machine Learning Intern at NexGen AI Labs", status: "pending", icon: "fa-building-circle-check" },
    { title: "Resume Preparation", desc: "ATS 85+ score with quantifiable project impact", status: "pending", icon: "fa-file-signature" },
    { title: "Job Applications", desc: "Campus & off-campus Machine Learning Engineer roles", status: "pending", icon: "fa-paper-plane" },
    { title: "Dream Job Achieved!", desc: "Machine Learning Engineer (₹12 - ₹20 LPA Target)", status: "goal", icon: "fa-flag-checkered" }
  ];

  return `
    <div class="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8 text-center">
        <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
          <i class="fa-solid fa-route"></i> Career Navigation Engine
        </div>
        <h1 class="text-3xl font-black text-white">Roadmap to Dream Job</h1>
        <p class="text-slate-400 text-xs sm:text-sm max-w-lg mx-auto">
          Target Role: <strong class="text-indigo-400">Machine Learning Engineer</strong>. Follow this structured progression from 2nd-year studies to full-time career placement.
        </p>
      </div>

      <div class="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-4 sm:before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-800">
        ${steps.map((st, i) => `
          <div class="relative flex items-start gap-4">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 z-10 ${
              st.status === 'done' ? 'bg-emerald-600 text-white' :
              st.status === 'active' ? 'bg-indigo-600 text-white ring-4 ring-indigo-900/60 animate-pulse' :
              st.status === 'goal' ? 'bg-amber-400 text-slate-950 font-black ring-4 ring-amber-900/40' :
              'bg-slate-900 text-slate-500 border border-slate-800'
            }">
              <i class="fa-solid ${st.icon}"></i>
            </div>

            <div class="glass-panel-dark p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-md flex-1">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold text-slate-500 uppercase">Stage 0${i + 1}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded ${
                  st.status === 'done' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                  st.status === 'active' ? 'bg-indigo-950 text-indigo-400 border border-indigo-800' :
                  st.status === 'goal' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-slate-900 text-slate-500 border border-slate-800'
                }">
                  ${st.status.toUpperCase()}
                </span>
              </div>
              <h3 class="text-base font-bold text-white">${st.title}</h3>
              <p class="text-xs text-slate-300 mt-1">${st.desc}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: 30-DAY SPRINT (DARK THEME)
// ==========================================================================
function renderSprint30View() {
  const days = AppState.selectedSprintDays || 30;

  return `
    <div class="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-rose-950/80 text-rose-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-rose-800/80">
          <i class="fa-solid fa-stopwatch"></i> Rapid Career Transformation
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">“What Can I Achieve in ${days} Days?”</h1>
        <p class="text-slate-400 text-xs sm:text-sm">High-intensity sprint challenge breaking down day-by-day and week-by-week goals.</p>
      </div>

      <div class="flex flex-wrap gap-2 mb-8 bg-slate-900 p-1.5 rounded-2xl max-w-xl border border-slate-800">
        ${[7, 30, 60, 90].map(d => `
          <button onclick="AppState.selectedSprintDays = ${d}; renderApp();"
            class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${AppState.selectedSprintDays === d ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}">
            ${d} Days
          </button>
        `).join('')}
        <button onclick="AppState.selectedSprintDays = 180; renderApp();"
          class="flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${AppState.selectedSprintDays === 180 ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}">
          6 Months
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Week 1</div>
          <h3 class="text-base font-bold text-white mb-2">Python Advanced & Git</h3>
          <ul class="text-xs text-slate-300 space-y-2">
            <li class="flex items-center gap-2"><input type="checkbox" checked class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Generators & Decorators</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" checked class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Git Branching & PRs</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Unit Testing in Python</span></li>
          </ul>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Week 2</div>
          <h3 class="text-base font-bold text-white mb-2">SQL & Data Structures</h3>
          <ul class="text-xs text-slate-300 space-y-2">
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>PostgreSQL Joins</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Arrays, HashMaps, Trees</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Indexing & Normalization</span></li>
          </ul>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">Week 3</div>
          <h3 class="text-base font-bold text-white mb-2">Deploy ML Project</h3>
          <ul class="text-xs text-slate-300 space-y-2">
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Train Predictor Model</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Deploy Web UI on Streamlit</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Write Clean GitHub README</span></li>
          </ul>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1">Week 4</div>
          <h3 class="text-base font-bold text-white mb-2">Resume & Applications</h3>
          <ul class="text-xs text-slate-300 space-y-2">
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>ATS Resume Overhaul</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Apply to 5 High-Match Internships</span></li>
            <li class="flex items-center gap-2"><input type="checkbox" class="rounded border-slate-700 bg-slate-900 text-indigo-600"> <span>Register for GenAI Hackathon</span></li>
          </ul>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: OPPORTUNITY RADAR (DARK THEME)
// ==========================================================================
function renderOpportunityRadarView() {
  return `
    <div class="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
          <i class="fa-solid fa-satellite-dish"></i> Autonomous Opportunity Radar
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">Live Opportunity Radar</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Continuously scanning official university portals, government hackathon databases, and industry hiring channels.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <!-- Radar Visual Sweep Component -->
        <div class="bg-slate-950 p-8 rounded-3xl border border-slate-800 shadow-2xl relative flex items-center justify-center min-h-[380px] overflow-hidden">
          <div class="w-72 h-72 rounded-full border border-emerald-500/20 absolute flex items-center justify-center">
            <div class="w-52 h-52 rounded-full border border-emerald-500/30 flex items-center justify-center">
              <div class="w-32 h-32 rounded-full border border-emerald-500/40 flex items-center justify-center">
                <div class="w-12 h-12 rounded-full border border-emerald-500/60 bg-emerald-500/10"></div>
              </div>
            </div>
          </div>

          <div class="absolute inset-x-8 top-1/2 h-px bg-emerald-500/20"></div>
          <div class="absolute inset-y-8 left-1/2 w-px bg-emerald-500/20"></div>

          <div class="w-72 h-72 absolute radar-sweep-anim pointer-events-none">
            <div class="w-36 h-36 bg-gradient-to-tr from-emerald-500/30 via-emerald-500/5 to-transparent rounded-tl-full origin-bottom-right transform rotate-45"></div>
          </div>

          <div class="absolute top-28 left-36 w-3.5 h-3.5 rounded-full bg-emerald-400 radar-blip-anim shadow-lg shadow-emerald-400" title="5 Internships"></div>
          <div class="absolute bottom-28 right-32 w-3.5 h-3.5 rounded-full bg-cyan-400 radar-blip-anim shadow-lg shadow-cyan-400" title="3 Hackathons"></div>
          <div class="absolute top-36 right-28 w-3 h-3 rounded-full bg-amber-400 radar-blip-anim shadow-lg shadow-amber-400" title="2 Scholarships"></div>
          <div class="absolute bottom-36 left-28 w-3 h-3 rounded-full bg-purple-400 radar-blip-anim shadow-lg shadow-purple-400" title="4 Courses"></div>

          <div class="absolute bottom-4 left-6 text-[11px] font-mono text-emerald-400/80">
            SYSTEM SCAN: ONLINE • FREQUENCY: REAL-TIME
          </div>
        </div>

        <!-- Radar Stats -->
        <div class="space-y-4">
          <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md">
            <h2 class="text-base font-bold text-white mb-1">Radar Diagnostics (This Week)</h2>
            <p class="text-xs text-slate-400 mb-4">5 new opportunities match your profile this week</p>

            <div class="space-y-3 text-xs">
              <div class="flex items-center justify-between p-3 rounded-2xl bg-emerald-950/40 text-emerald-300 font-bold border border-emerald-900/60">
                <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> 5 New Internships</span>
                <span class="text-emerald-400">AI / ML Domain</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-2xl bg-blue-950/40 text-blue-300 font-bold border border-blue-900/60">
                <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> 3 New Hackathons</span>
                <span class="text-blue-400">Prize Pool ₹12L+</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-2xl bg-amber-950/40 text-amber-300 font-bold border border-amber-900/60">
                <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> 2 Scholarships</span>
                <span class="text-amber-400">Tata & AWS Grants</span>
              </div>
              <div class="flex items-center justify-between p-3 rounded-2xl bg-purple-950/40 text-purple-300 font-bold border border-purple-900/60">
                <span class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span> 4 Skill Certifications</span>
                <span class="text-purple-400">Free Sponsored</span>
              </div>
            </div>

            <button onclick="switchTab('opportunities')" class="w-full mt-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs transition shadow">
              Explore All Matching Items →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: HEATMAP (DARK THEME)
// ==========================================================================
function renderHeatmapView() {
  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-emerald-950/80 text-emerald-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-emerald-800">
          <i class="fa-solid fa-map-location-dot"></i> Geographic Discovery
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">Opportunity Geographic Heatmap</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Discover local, state, national, and international remote positions.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md text-center heatmap-cell cursor-pointer" onclick="AppState.filters.region = 'In My State'; switchTab('opportunities');">
          <span class="text-3xl mb-2 block">📍</span>
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Near Me</div>
          <div class="text-base font-extrabold text-white">Pune City</div>
          <div class="text-xs text-indigo-400 font-bold mt-1">4 Openings</div>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md text-center heatmap-cell cursor-pointer" onclick="AppState.filters.region = 'In My State'; switchTab('opportunities');">
          <span class="text-3xl mb-2 block">🏛️</span>
          <div class="text-[10px] text-slate-500 font-semibold uppercase">In My State</div>
          <div class="text-base font-extrabold text-white">Maharashtra</div>
          <div class="text-xs text-indigo-400 font-bold mt-1">18 Openings</div>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md text-center heatmap-cell cursor-pointer" onclick="AppState.filters.region = 'India'; switchTab('opportunities');">
          <span class="text-3xl mb-2 block">🇮🇳</span>
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Across India</div>
          <div class="text-base font-extrabold text-white">National Hubs</div>
          <div class="text-xs text-indigo-400 font-bold mt-1">84 Openings</div>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md text-center heatmap-cell cursor-pointer" onclick="AppState.filters.workMode = 'remote'; switchTab('opportunities');">
          <span class="text-3xl mb-2 block">🌐</span>
          <div class="text-[10px] text-slate-500 font-semibold uppercase">Remote</div>
          <div class="text-base font-extrabold text-white">100% Online</div>
          <div class="text-xs text-indigo-400 font-bold mt-1">120+ Openings</div>
        </div>

        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md text-center heatmap-cell cursor-pointer" onclick="AppState.filters.region = 'Global'; switchTab('opportunities');">
          <span class="text-3xl mb-2 block">✈️</span>
          <div class="text-[10px] text-slate-500 font-semibold uppercase">International</div>
          <div class="text-base font-extrabold text-white">Global Grants</div>
          <div class="text-xs text-indigo-400 font-bold mt-1">32 Openings</div>
        </div>
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: MENTOR MATCHING (DARK THEME)
// ==========================================================================
function renderMentorMatchingView() {
  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="mb-8">
        <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
          <i class="fa-solid fa-user-tie"></i> Verified Mentorship
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-white">Find an Industry Mentor</h1>
        <p class="text-slate-400 text-xs sm:text-sm">Matched with AI researchers, staff software engineers, and founders eager to guide student coders.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        ${PREDEFINED_MENTORS.map(m => `
          <div class="glass-panel-dark rounded-3xl border border-slate-800 p-6 shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-4 mb-4">
                <img src="${m.avatar}" alt="${m.name}" class="w-16 h-16 rounded-2xl object-cover border border-slate-700">
                <div>
                  <h3 class="text-base font-bold text-white">${m.name}</h3>
                  <p class="text-xs font-semibold text-indigo-400">${m.title}</p>
                  <p class="text-xs text-slate-400">${m.experience} Exp • ⭐ ${m.rating} (${m.sessionsConducted} sessions)</p>
                </div>
              </div>

              <p class="text-xs text-slate-300 leading-relaxed mb-4">${m.bio}</p>

              <div class="flex flex-wrap gap-1.5 mb-4">
                ${m.skills.map(s => `<span class="text-[11px] font-medium bg-slate-900 border border-slate-800 text-slate-300 px-2 py-0.5 rounded-md">${s}</span>`).join('')}
              </div>
            </div>

            <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
              <span class="text-xs text-emerald-400 font-semibold">${m.availability}</span>
              <button onclick="showToast('1:1 Mentorship request sent to ${m.name}! You will receive a calendar invite.');"
                class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow">
                Book 1:1 Session
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================================================
// VIEW: PEER COMMUNITY (DARK THEME)
// ==========================================================================
function renderCommunityView() {
  return `
    <div class="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
            <i class="fa-solid fa-users"></i> Student Collaboration
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-white">Find My Hackathon Team & Peer Community</h1>
          <p class="text-slate-400 text-xs sm:text-sm">Post team recruitment notices and discover co-coders for national competitions.</p>
        </div>
        <button onclick="openCreatePeerPostModal()" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition flex items-center gap-2">
          <i class="fa-solid fa-plus"></i> Post Teammate Request
        </button>
      </div>

      <div class="space-y-4">
        ${PREDEFINED_PEER_POSTS.map(post => `
          <div class="glass-panel-dark p-6 rounded-3xl border border-slate-800 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="flex items-center gap-2 text-xs">
                <span class="font-bold text-white">${post.author}</span>
                <span class="text-slate-500">• ${post.college} (${post.year})</span>
                <span class="text-slate-500">• ${post.postedTime}</span>
              </div>
              <h3 class="text-base font-bold text-indigo-400">${post.seeking}</h3>
              <p class="text-xs font-semibold text-slate-300">Target Event: ${post.event}</p>
              <p class="text-xs text-slate-300 max-w-2xl">${post.description}</p>
              <div class="flex flex-wrap gap-1.5 pt-2">
                ${post.tags.map(t => `<span class="text-[10px] font-medium bg-slate-900 border border-slate-800 text-indigo-300 px-2 py-0.5 rounded-md">${t}</span>`).join('')}
              </div>
            </div>
            <button onclick="showToast('Connection request sent to ${post.author}! They have been notified.');" class="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition flex-shrink-0">
              Join Team (${post.responses} Interested)
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function openCreatePeerPostModal() {
  const author = AppState.profile ? AppState.profile.name : 'Aarav Sharma';
  const newPost = {
    id: 'peer-' + Date.now(),
    author: author,
    college: 'Pune Institute of Applied Tech',
    year: '2nd Year CSE',
    seeking: 'Looking for a Frontend & UI/UX Teammate',
    event: 'National GenAI Hackathon 2026',
    description: 'I am handling the Python backend and Scikit-Learn prediction pipeline. Looking for a peer to build the Tailwind React dashboard.',
    tags: ['Frontend', 'UI/UX', 'Hackathon', 'React'],
    responses: 0,
    postedTime: 'Just now'
  };
  PREDEFINED_PEER_POSTS.unshift(newPost);
  renderApp();
  showToast("Your team post is live on the Peer Board!");
}

// ==========================================================================
// VIEW: APPLICATION TRACKER (KANBAN - DARK THEME)
// ==========================================================================
function renderApplicationTrackerView() {
  const columns = ['Wishlist', 'Preparing', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
  const apps = AppState.applications;

  return `
    <div class="max-w-7xl mx-auto py-8 px-4 sm:px-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div class="inline-flex items-center gap-2 bg-indigo-950/80 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
            <i class="fa-solid fa-table-columns"></i> Kanban Application Pipeline
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-white">Application Status Tracker</h1>
          <p class="text-slate-400 text-xs sm:text-sm">Monitor deadlines, interview schedules, and stage progressions.</p>
        </div>
        <button onclick="switchTab('opportunities')" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow transition">
          + Add New Opportunity
        </button>
      </div>

      <div class="flex gap-4 overflow-x-auto pb-6">
        ${columns.map(col => {
          const colApps = apps.filter(a => a.status.toLowerCase() === col.toLowerCase());
          return `
            <div class="w-72 flex-shrink-0 bg-slate-900/90 rounded-3xl p-4 border border-slate-800 kanban-column flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-bold text-slate-200 uppercase tracking-wider">${col}</span>
                  <span class="text-xs font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">${colApps.length}</span>
                </div>

                <div class="space-y-3">
                  ${colApps.map(item => `
                    <div class="bg-slate-950 p-4 rounded-2xl border border-slate-800 shadow-md kanban-card">
                      <h4 class="text-xs font-bold text-white mb-1">${item.title}</h4>
                      <p class="text-[11px] text-slate-400 mb-2">${item.organization}</p>
                      
                      ${item.interviewDate ? `
                        <div class="text-[10px] font-bold text-indigo-300 bg-indigo-950/80 border border-indigo-800 p-1.5 rounded-lg mb-2 flex items-center gap-1">
                          <i class="fa-regular fa-calendar-check text-indigo-400"></i> Interview: ${item.interviewDate}
                        </div>
                      ` : ''}

                      <p class="text-[11px] text-slate-400 italic mb-3">"${item.notes}"</p>

                      <div class="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                        <span class="text-slate-500">Move:</span>
                        <select onchange="updateApplicationStatus('${item.id}', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg px-2 py-0.5 text-[11px] font-medium text-slate-200 focus:outline-none">
                          ${columns.map(c => `
                            <option value="${c}" ${c.toLowerCase() === item.status.toLowerCase() ? 'selected' : ''}>${c}</option>
                          `).join('')}
                        </select>
                      </div>
                    </div>
                  `).join('')}

                  ${colApps.length === 0 ? `
                    <div class="text-center py-8 text-xs text-slate-600 font-medium">
                      No applications
                    </div>
                  ` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function updateApplicationStatus(appId, newStatus) {
  const app = AppState.applications.find(a => a.id === appId);
  if (app) {
    app.status = newStatus;
    saveState();
    renderApp();
    showToast(`Application moved to "${newStatus}"!`);
  }
}

// ==========================================================================
// VIEW: ADMIN PANEL (DARK THEME)
// ==========================================================================
function renderAdminPanelView() {
  return `
    <div class="max-w-6xl mx-auto py-8 px-4 sm:px-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div class="inline-flex items-center gap-2 bg-indigo-950 text-indigo-400 text-xs px-3 py-1 rounded-full font-bold mb-2 border border-indigo-800">
            <i class="fa-solid fa-lock"></i> Platform Operations
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-white">Administrator Console</h1>
          <p class="text-slate-400 text-xs sm:text-sm">Manage opportunities, audit suspicious job reports, and monitor student engagement metrics.</p>
        </div>
        <button onclick="showAdminAddModal()" class="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2">
          <i class="fa-solid fa-plus"></i> Post New Opportunity
        </button>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-[10px] font-semibold text-slate-400 uppercase">Total Students</div>
          <div class="text-2xl font-black text-white mt-1">12,480</div>
          <div class="text-xs text-emerald-400 font-medium">+18% this month</div>
        </div>
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-[10px] font-semibold text-slate-400 uppercase">Active Opportunities</div>
          <div class="text-2xl font-black text-white mt-1">420</div>
          <div class="text-xs text-indigo-400 font-medium">94% Verified</div>
        </div>
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-[10px] font-semibold text-slate-400 uppercase">Applications Filed</div>
          <div class="text-2xl font-black text-white mt-1">34,150</div>
          <div class="text-xs text-emerald-400 font-medium">68% Shortlist rate</div>
        </div>
        <div class="glass-panel-dark p-5 rounded-3xl border border-slate-800 shadow-md">
          <div class="text-[10px] font-semibold text-slate-400 uppercase">Reported Gigs</div>
          <div class="text-2xl font-black text-rose-400 mt-1">2</div>
          <div class="text-xs text-rose-400 font-medium">Auto-flagged</div>
        </div>
      </div>

      <div class="glass-panel-dark rounded-3xl border border-slate-800 shadow-md overflow-hidden mb-8">
        <div class="p-5 border-b border-slate-800 flex items-center justify-between">
          <h3 class="text-sm font-bold text-white">Manage Published Opportunities</h3>
          <span class="text-xs text-slate-400">${AppState.opportunities.length} Total Listings</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-900 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th class="p-4">Title & Organization</th>
                <th class="p-4">Type</th>
                <th class="p-4">Domain</th>
                <th class="p-4">Trust Status</th>
                <th class="p-4">Deadline</th>
                <th class="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800 text-slate-300">
              ${AppState.opportunities.map(o => `
                <tr class="hover:bg-slate-800/40">
                  <td class="p-4 font-bold text-white">${o.title}<br><span class="font-normal text-slate-400">${o.organization}</span></td>
                  <td class="p-4">${o.type}</td>
                  <td class="p-4">${o.domain}</td>
                  <td class="p-4">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded ${
                      o.trustScore === 'verified' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      o.trustScore === 'review' ? 'bg-amber-950 text-amber-400 border border-amber-800' : 'bg-red-950 text-red-400 border border-red-800'
                    }">
                      ${o.trustScore.toUpperCase()}
                    </span>
                  </td>
                  <td class="p-4">${o.deadline}</td>
                  <td class="p-4 text-right">
                    <button onclick="removeOpportunity('${o.id}')" class="text-red-400 hover:text-red-300 font-semibold">Delete</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function removeOpportunity(id) {
  AppState.opportunities = AppState.opportunities.filter(o => o.id !== id);
  saveState();
  renderApp();
  showToast("Opportunity removed from live database.");
}

function showAdminAddModal() {
  const title = prompt("Enter Opportunity Title:", "Quantum Computing Summer Fellowship");
  if (!title) return;
  const org = prompt("Enter Organization Name:", "National Research Foundation");
  const newOpp = {
    id: 'opp-' + Date.now(),
    title: title,
    organization: org || "Research Institute",
    orgVerified: true,
    trustScore: "verified",
    type: "Internships",
    domain: "Research",
    location: "Bengaluru, India",
    region: "India",
    workMode: "Remote",
    paid: true,
    stipend: "₹30,000/month",
    duration: "2 Months",
    difficulty: "Advanced",
    eligibility: "UG/PG students",
    requiredSkills: [{ name: "Python", requiredLevel: "Intermediate" }],
    deadline: "2026-09-30",
    closingSoon: false,
    trending: true,
    newlyAdded: true,
    equalOpportunity: true,
    description: "Published via Admin Console.",
    officialSource: "https://research.gov.in",
    benefits: "Stipend, Lab Access",
    whyMatch: "Matches technical profile.",
    skillsToImprove: "Review prerequisites."
  };
  AppState.opportunities.unshift(newOpp);
  saveState();
  renderApp();
  showToast(`Created new opportunity: "${title}"!`);
}

// ==========================================================================
// VIEW: "SKILLMATCH AI" CHATBOT ASSISTANT (DARK THEME)
// ==========================================================================
function toggleChatWindow() {
  const chat = document.getElementById('skillmatchChatWindow');
  if (chat) {
    chat.classList.toggle('hidden');
    renderChatMessages();
  }
}

function renderChatMessages() {
  const container = document.getElementById('chatMessagesBody');
  if (!container) return;

  container.innerHTML = AppState.chatMessages.map(msg => `
    <div class="flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}">
      <div class="max-w-[85%] text-xs p-3 rounded-2xl ${
        msg.sender === 'user' ? 'bg-indigo-600 text-white rounded-tr-none shadow' : 'bg-slate-900 text-slate-200 rounded-tl-none border border-slate-800'
      }">
        ${msg.text}
      </div>
    </div>
  `).join('');

  container.scrollTop = container.scrollHeight;
}

function sendChatMessage(textOverride) {
  const input = document.getElementById('chatInput');
  const text = textOverride || (input ? input.value.trim() : '');
  if (!text) return;

  if (input) input.value = '';

  AppState.chatMessages.push({ sender: 'user', text });
  renderChatMessages();

  setTimeout(() => {
    let reply = "Based on your 2nd-year CSE AIML profile, I recommend prioritizing intermediate SQL and inferential statistics to reach 95% compatibility for upcoming AI internships.";
    const lower = text.toLowerCase();

    if (lower.includes('internship') && lower.includes('python')) {
      reply = "With your Intermediate Python skills, you qualify for **AI Research & Machine Learning Intern** (89% match) and **Full-Stack Web & AI Dashboard Developer** (84% match). You'll need to brush up on SQL joins before the interview.";
    } else if (lower.includes('ai job') || lower.includes('dream job')) {
      reply = "For a Machine Learning Engineer job, your priority sequence is: 1) Master SQL & Statistics, 2) Complete the Student Performance Predictor project, 3) Earn the Python ML Certification, and 4) Complete a 3-month research internship.";
    } else if (lower.includes('portfolio') || lower.includes('project')) {
      reply = "I suggest building the **Student Performance & At-Risk Predictor** (Python, Scikit-learn, Streamlit). It demonstrates real-world regression modeling, data cleaning with Pandas, and web deployment.";
    } else if (lower.includes('hackathon')) {
      reply = "You should join the **National GenAI & Agentic Hackathon 2026** (Closes Tomorrow!). Your hackathon readiness is 78%, and you can connect with Sneha Kulkarni on the Peer Board who is actively seeking an AIML teammate.";
    } else if (lower.includes('missing')) {
      reply = "Comparing your profile against top openings, your two critical skill gaps are: **SQL** (Intermediate required) and **Statistics** (Intermediate required). Git and Python are already well-positioned.";
    } else if (lower.includes('resume')) {
      reply = "Your current resume score is **74/100**. To reach 85+, add quantifiable metrics to your projects (e.g. '82% R2 score', 'reduced query time by 30%') and explicitly include SQL and Git keywords.";
    }

    AppState.chatMessages.push({ sender: 'bot', text: reply });
    renderChatMessages();
  }, 400);
}

function setupEventListeners() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const chat = document.getElementById('skillmatchChatWindow');
      if (chat && !chat.classList.contains('hidden')) {
        chat.classList.add('hidden');
      }
    }
  });
}
