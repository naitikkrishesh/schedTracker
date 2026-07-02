import { useEffect } from "react";
import Header from "./Header";
import { useApp } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

export default function PageShell({ children, maxWidth = 1100 }) {
  const { theme } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.toggle("theme-light", theme === "light");
  }, [theme]);

  return (
    <div>
      <Header />
      <span className="back-btn fixed" onClick={() => navigate(-1)}>← Back</span>

      <main style={{ maxWidth, margin: "0 auto", padding: "40px 24px" }}>
        {children}
      </main>
      <style>{`
        .back-btn { background: var(--bg3); border: 1px solid var(--border); color: var(--text2); padding: 7px 14px; border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 600; margin-bottom: 20px;margin-top : 5px; } `}
    </style>
    </div>
    
  );
}
