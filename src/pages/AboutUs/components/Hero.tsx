// src/pages/About/components/Hero/Hero.tsx
import React from 'react';
import './styles/hero.css';

type MenuItem = { label: string; desc?: string; href: string };

type ThemeValue =
  | 'light'
  | 'dark'
  | 'system'
  | (Record<`--${string}`, string | number> & { name?: string });

interface HeroProps {
  title: string;
  subtitle: string;
  menu: MenuItem[];
  /**
   * Theme can be:
   * - "light" | "dark" | "system"  -> sets data-theme attribute
   * - object with CSS variables     -> inlines CSS custom properties
   */
  theme?: any;
  className?: string;
}

const normalizeTheme = (theme?: any) => {
  if (!theme) return { dataTheme: undefined, inlineVars: undefined };
  if (typeof theme === 'string') {
    return { dataTheme: theme, inlineVars: undefined };
  }
  const { name, ...vars } = theme;
  return { dataTheme: name, inlineVars: vars };
};

export const Hero: React.FC<HeroProps> = ({ title, subtitle, menu, theme, className }) => {
  const { dataTheme, inlineVars } = normalizeTheme(theme);

  return (
    <header
      className={['hero', className].filter(Boolean).join(' ')}
      role="banner"
      data-theme={dataTheme}
      style={inlineVars as React.CSSProperties}
    >
      <div className="inner">
        <h1 id="about-title" className="title">
          {title}
        </h1>

        <p className="subtitle">{subtitle}</p>

        <div className="cards" role="list" aria-label="Quick navigation">
          {menu.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="card"
              role="listitem"
              aria-label={item.label}
            >
              <div className="cardBody">
                <span className="cardLabel">{item.label}</span>
                {item.desc && <span className="cardDesc">{item.desc}</span>}
              </div>

              <svg className="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path
                  d="M9 18l6-6-6-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </a>
          ))}
        </div>
      </div>

      {/* Decorative gradient mesh */}
      <div aria-hidden="true" className="mesh" />
    </header>
  );
};
