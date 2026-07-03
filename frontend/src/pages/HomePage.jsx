import { useNavigate } from "react-router-dom";

const features = [
  {
    icon: "📚",
    title: "Subject Tracking",
    desc: "Add unlimited subjects, start/stop study sessions per subject, and mark them complete when done.",
  },
  {
    icon: "⏱",
    title: "Live Study Timer",
    desc: "See your elapsed study time live as you work. Sessions auto-close at IST midnight so your data stays clean.",
  },
  {
    icon: "📊",
    title: "Smart Sessions",
    desc: "Full session history with start/end timestamps. Sessions under 5 minutes are excluded from totals automatically.",
  },
  {
    icon: "🗓",
    title: "Date Filters",
    desc: "Filter your dashboard by Today, Yesterday, a Custom date, or the entire period. Totals always match your view.",
  },
  {
    icon: "✨",
    title: "Motivation Panel",
    desc: "Keep a personal motivation list right on your dashboard. Add, edit, and remove entries any time.",
  },
  {
    icon: "✅",
    title: "To-Do List",
    desc: "Built-in task list alongside your subjects. Check off tasks and keep your study plan organised.",
  },
  {
    icon: "🔒",
    title: "Action Passwords",
    desc: "Optional per-action passwords for marking complete, deleting sessions, adding subjects, and more.",
  },
  {
    icon: "🌙",
    title: "Dark & Light Mode",
    desc: "Switch between dark and light themes any time from the profile menu. Your preference is saved.",
  },
  {
    icon: "🛡",
    title: "Admin Approval",
    desc: "Every new account is reviewed by the admin before access is granted, keeping your data private.",
  },
  {
    icon: "📈",
    title: "Profile Dashboard",
    desc: "See your total subjects, session count, and total study time at a glance on your profile page.",
  },
  {
    icon: "🗂",
    title: "Persistent Settings",
    desc: "Hidden panels, theme preference, and all settings are saved in the database and sync across devices.",
  },
  {
    icon: "♻️",
    title: "Soft Delete",
    desc: "Nothing is permanently destroyed. Deleted subjects, sessions, and motivations are soft-removed so data is never lost.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="hp-root">
      {/* NAV */}
      <nav className="hp-nav">
        <div className="hp-nav-brand">
          <span className="hp-brand-icon">◈</span>
          <span className="hp-brand-name">SchedTracker</span>
        </div>
        <div className="hp-nav-actions">
          <button className="hp-btn-outline" onClick={() => navigate("/login")}>Sign In</button>
          <button className="hp-btn-primary" onClick={() => navigate("/login?tab=register")}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hp-hero">
        <div className="hp-hero-badge">📖 Your personal study companion</div>
        <h1 className="hp-hero-title">
          Track every minute of<br />
          <span className="hp-gradient-text">your learning journey</span>
        </h1>
        <p className="hp-hero-sub">
          SchedTracker helps students and self-learners log study sessions, manage subjects,
          stay motivated, and build consistent habits — all in one place.
        </p>
        <div className="hp-hero-cta">
          <button className="hp-btn-primary hp-btn-lg" onClick={() => navigate("/login?tab=register")}>
            Start Tracking Free →
          </button>
          <button className="hp-btn-outline hp-btn-lg" onClick={() => navigate("/login")}>
            Sign In
          </button>
        </div>

        {/* floating stat pills */}
        <div className="hp-stat-pills">
          <div className="hp-pill">⏱ Live session timers</div>
          <div className="hp-pill">📊 Date-range filtering</div>
          <div className="hp-pill">🔒 Password-gated actions</div>
          <div className="hp-pill">🌙 Dark &amp; light mode</div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="hp-features">
        <div className="hp-section-label">Everything you need</div>
        <h2 className="hp-section-title">Packed with powerful features</h2>
        <p className="hp-section-sub">
          From live timers to admin-gated access, every detail is designed around how serious learners actually study.
        </p>
        <div className="hp-grid">
          {features.map((f) => (
            <div key={f.title} className="hp-card">
              <div className="hp-card-icon">{f.icon}</div>
              <h3 className="hp-card-title">{f.title}</h3>
              <p className="hp-card-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="hp-how">
        <div className="hp-section-label">Simple to use</div>
        <h2 className="hp-section-title">Up and running in minutes</h2>
        <div className="hp-steps">
          {[
            { n: "1", title: "Register", desc: "Create your account. The admin approves it so your data stays private." },
            { n: "2", title: "Add Subjects", desc: "Create your subjects — maths, physics, coding, anything you're studying." },
            { n: "3", title: "Start Studying", desc: "Hit Start on any subject. A live timer runs until you're done." },
            { n: "4", title: "Review Progress", desc: "Check your dashboard by day, filter sessions, and track total hours." },
          ].map((s) => (
            <div key={s.n} className="hp-step">
              <div className="hp-step-num">{s.n}</div>
              <h3 className="hp-step-title">{s.title}</h3>
              <p className="hp-step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="hp-cta-banner">
        <h2>Ready to build your study habit?</h2>
        <p>Join SchedTracker today and start tracking every session that counts.</p>
        <button className="hp-btn-primary hp-btn-lg" onClick={() => navigate("/login?tab=register")}>
          Create Free Account →
        </button>
      </section>

      {/* FOOTER */}
      <footer className="hp-footer">
        <div className="hp-footer-brand">
          <span className="hp-brand-icon">◈</span>
          <span className="hp-brand-name">SchedTracker</span>
        </div>
        <p className="hp-footer-copy">Built for learners who take their time seriously.</p>
      </footer>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .hp-root {
          min-height: 100vh;
          background: #f8faff;
          font-family: 'DM Sans', sans-serif;
          color: #1e1e2e;
        }

        /* ── NAV ── */
        .hp-nav {
          display: flex; align-items: center; justify-content: space-between;
          padding: 16px 48px;
          background: rgba(255,255,255,0.85);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(0,0,0,0.07);
          position: sticky; top: 0; z-index: 50;
        }
        .hp-nav-brand { display: flex; align-items: center; gap: 10px; }
        .hp-brand-icon { font-size: 22px; color: #6366f1; }
        .hp-brand-name { font-size: 18px; font-weight: 700; color: #1e1e2e; }
        .hp-nav-actions { display: flex; gap: 10px; }

        /* ── BUTTONS ── */
        .hp-btn-primary {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border: none; color: #fff; padding: 10px 22px;
          border-radius: 10px; font-size: 14px; font-weight: 600;
          cursor: pointer; transition: opacity .2s, transform .1s;
        }
        .hp-btn-primary:hover { opacity: .88; transform: translateY(-1px); }
        .hp-btn-outline {
          background: transparent;
          border: 1px solid rgba(0,0,0,0.15); color: #444;
          padding: 10px 22px; border-radius: 10px;
          font-size: 14px; font-weight: 600; cursor: pointer;
          transition: border-color .2s, color .2s;
        }
        .hp-btn-outline:hover { border-color: #6366f1; color: #6366f1; }
        .hp-btn-lg { padding: 14px 32px; font-size: 16px; border-radius: 12px; }

        /* ── HERO ── */
        .hp-hero {
          text-align: center;
          padding: 100px 24px 80px;
          background: linear-gradient(180deg, #fff 0%, #f0f0ff 100%);
          position: relative; overflow: hidden;
        }
        .hp-hero::before {
          content: '';
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,.12), transparent);
          pointer-events: none;
        }
        .hp-hero-badge {
          display: inline-block;
          background: rgba(99,102,241,.1); color: #6366f1;
          border: 1px solid rgba(99,102,241,.25);
          padding: 6px 16px; border-radius: 20px;
          font-size: 13px; font-weight: 600; margin-bottom: 24px;
        }
        .hp-hero-title {
          font-size: clamp(36px, 6vw, 64px);
          font-weight: 800; line-height: 1.15;
          color: #1e1e2e; margin-bottom: 20px;
        }
        .hp-gradient-text {
          background: linear-gradient(135deg, #6366f1, #8b5cf6, #ec4899);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hp-hero-sub {
          font-size: clamp(15px, 2vw, 18px);
          color: #555; max-width: 560px; margin: 0 auto 36px;
          line-height: 1.7;
        }
        .hp-hero-cta { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; margin-bottom: 48px; }
        .hp-stat-pills {
          display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;
        }
        .hp-pill {
          background: #fff; border: 1px solid rgba(0,0,0,0.1);
          padding: 8px 16px; border-radius: 20px;
          font-size: 13px; color: #444; font-weight: 500;
          box-shadow: 0 2px 8px rgba(0,0,0,.06);
        }

        /* ── FEATURES ── */
        .hp-features {
          padding: 80px 48px;
          max-width: 1200px; margin: 0 auto;
          text-align: center;
        }
        .hp-section-label {
          font-size: 12px; font-weight: 700; letter-spacing: 1px;
          text-transform: uppercase; color: #6366f1; margin-bottom: 12px;
        }
        .hp-section-title {
          font-size: clamp(26px, 4vw, 38px);
          font-weight: 800; color: #1e1e2e; margin-bottom: 14px;
        }
        .hp-section-sub {
          font-size: 16px; color: #666; max-width: 560px;
          margin: 0 auto 48px; line-height: 1.6;
        }
        .hp-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
          text-align: left;
        }
        .hp-card {
          background: #fff;
          border: 1px solid rgba(0,0,0,0.08);
          border-radius: 16px; padding: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,.05);
          transition: transform .2s, box-shadow .2s;
        }
        .hp-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(99,102,241,.12); }
        .hp-card-icon { font-size: 28px; margin-bottom: 12px; }
        .hp-card-title { font-size: 15px; font-weight: 700; color: #1e1e2e; margin-bottom: 8px; }
        .hp-card-desc { font-size: 13px; color: #666; line-height: 1.6; }

        /* ── HOW IT WORKS ── */
        .hp-how {
          padding: 80px 48px;
          background: linear-gradient(135deg, #f0f0ff, #fff0fb);
          text-align: center;
        }
        .hp-steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 32px; max-width: 900px; margin: 48px auto 0;
        }
        .hp-step { display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .hp-step-num {
          width: 48px; height: 48px; border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff; font-size: 20px; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(99,102,241,.35);
        }
        .hp-step-title { font-size: 16px; font-weight: 700; color: #1e1e2e; }
        .hp-step-desc { font-size: 13px; color: #666; line-height: 1.6; text-align: center; }

        /* ── CTA BANNER ── */
        .hp-cta-banner {
          padding: 80px 48px;
          text-align: center;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff;
        }
        .hp-cta-banner h2 { font-size: clamp(24px, 4vw, 36px); font-weight: 800; margin-bottom: 14px; }
        .hp-cta-banner p { font-size: 16px; opacity: .85; margin-bottom: 32px; }
        .hp-cta-banner .hp-btn-primary {
          background: #fff; color: #6366f1;
        }
        .hp-cta-banner .hp-btn-primary:hover { opacity: .92; }

        /* ── FOOTER ── */
        .hp-footer {
          padding: 32px 48px;
          background: #f0f0f8;
          border-top: 1px solid rgba(0,0,0,0.07);
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 12px;
        }
        .hp-footer-brand { display: flex; align-items: center; gap: 8px; }
        .hp-footer-copy { font-size: 13px; color: #888; }

        /* ── RESPONSIVE ── */
        @media (max-width: 768px) {
          .hp-nav { padding: 14px 20px; }
          .hp-hero { padding: 70px 20px 60px; }
          .hp-features, .hp-how { padding: 60px 20px; }
          .hp-cta-banner { padding: 60px 20px; }
          .hp-footer { padding: 24px 20px; flex-direction: column; text-align: center; }
          .hp-hero-cta { flex-direction: column; align-items: center; }
          .hp-btn-lg { width: 100%; max-width: 300px; text-align: center; }
        }
        @media (max-width: 480px) {
          .hp-nav-actions .hp-btn-outline { display: none; }
          .hp-grid { grid-template-columns: 1fr; }
          .hp-steps { grid-template-columns: 1fr 1fr; }
        }
        @media (max-width: 360px) {
          .hp-steps { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
