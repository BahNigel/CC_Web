// src/pages/LandingPage/components/LogoCloud.tsx
import { useEffect, useState } from "react";
import {
  Shield,
  Cpu,
  Server,
  Database,
  type LucideIcon,
} from "lucide-react";
import "./styles/LogoCloud.css";
import {
  fetchLandingContent,
  fetchGeneral,  
  type General,
  type LandingContent,
  type LogoName,
} from "../../../lib/landingContent";

// Map JSON logo names (e.g., "Cpu") to real icons
const iconMap: Record<LogoName, LucideIcon> = {
  Cpu,
  Server,
  Database,
  Shield,
};

export default function LogoCloud() {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ui, setUI] = useState<General | null>(null);

  useEffect(() => {
    fetchLandingContent("en")
      .then(setContent)
      .catch((e) => setErr(e.message));
    fetchGeneral("en")
      .then(setUI)
      .catch((e) => setErr(e.message));
  }, []);

  if (err) return <section className="container py-5">{ui?.error}: {err}</section>;
  if (!content) return <section className="container py-5">{ui?.loading}</section>;

  const { items } = content.logoCloud;

  return (
    <section aria-label="Kingdom Impact" className="container py-2">
      <div className="row g-4 justify-content-center">
        {items.map((item) => {
          const Icon = iconMap[(item.logo as LogoName)] ?? Cpu;

          return (
            <div key={item.abbr} className="col-12 col-sm-6 col-md-6 col-lg-3 d-flex">
              <div
                className={`w-100 text-center rounded-3 border p-4 backdrop-blur h-100 d-flex flex-column position-relative card-box ${
                  item.comingSoon
                    ? "border-danger bg-danger bg-opacity-10"
                    : "border-light-subtle bg-dark bg-opacity-25"
                }`}
              >
                {/* Coming Soon badge */}
                {item.comingSoon && (
                  <span className="position-absolute top-0 start-50 translate-middle badge rounded-pill bg-danger shadow-sm">
                    {item.comingSoon}
                  </span>
                )}

                {/* Logo */}
                <div className="mb-3 d-flex justify-content-center">
                  <Icon
                    style={{
                      width: "40px",
                      height: "40px",
                      color: item.comingSoon ? "crimson" : "inherit",
                    }}
                  />
                </div>

                {/* Abbreviation + Full name */}
                <h5 className="fw-bold mb-1">{item.abbr}</h5>
                <p className="small text-muted mb-2">{item.full}</p>

                {/* Description */}
                <p className="small flex-grow-1">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
