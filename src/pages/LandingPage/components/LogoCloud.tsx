import {
  Shield,
  Cpu,
  Server,
  Database
} from "lucide-react";
import './styles/LogoCloud.css';


export default function LogoCloud() {
  const items = [
    {
      abbr: "KIS",
      full: "Kingdom Impact Social",
      desc: "Driving social transformation through community support, empowerment programs, and sustainable initiatives.",
      logo: Cpu,
      comingSoon: "Coming Soon · September 2025",
    },
    {
      abbr: "KIE",
      full: "Kingdom Impact Education",
      desc: "Equipping individuals with knowledge and skills through training, mentoring, and accessible education platforms.",
      logo: Server,
    },
    {
      abbr: "KIM",
      full: "Kingdom Impact Market",
      desc: "Empowering entrepreneurs and businesses by fostering innovation, trade, and financial sustainability.",
      logo: Database,
    },
    {
      abbr: "KIH",
      full: "Kingdom Impact Health",
      desc: "Promoting physical and mental well-being with healthcare outreach, awareness, and holistic support.",
      logo: Shield,
    },
  ];

  return (
    <section aria-label="Kingdom Impact" className="container py-5">
      <div className="row g-4 justify-content-center">
        {items.map((item, i) => (
          <div key={i} className="col-12 col-sm-6 col-md-6 col-lg-3 d-flex">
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
                <item.logo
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
        ))}
      </div>
    </section>
  );
}