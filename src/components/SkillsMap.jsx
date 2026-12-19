import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { hackathons, links, profile, projects, skills } from '../data/portfolio';
import ScrambleLabel from './ScrambleLabel';
import { buildSkillsIndex } from '../lib/skills';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

const ALL_BUILDS = [
  ...projects.map((p) => ({ slug: p.slug, name: p.name, stack: p.stack, kind: 'project' })),
  ...hackathons.map((h) => ({ slug: h.slug, name: h.name, stack: h.stack, kind: 'hackathon' })),
];

export default function SkillsMap() {
  const sectionRef = useRef(null);
  const [activeProject, setActiveProject] = useState(null);
  const [activeSkill, setActiveSkill] = useState(null);

  const { skillToProjects, projectToSkills } = useMemo(
    () => buildSkillsIndex(skills, ALL_BUILDS),
    []
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.to('[data-reveal]', {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.06,
          ease: easeStrata,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  const clearHighlight = () => {
    setActiveProject(null);
    setActiveSkill(null);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      clearHighlight();
    }
  };

  const hasProjectFilter = activeProject !== null;
  const hasSkillFilter = activeSkill !== null && (skillToProjects[activeSkill]?.length ?? 0) > 0;

  return (
    <section
      ref={sectionRef}
      id="skills"
      onKeyDown={handleKeyDown}
      className="flex flex-col gap-8 border-t border-line pt-16"
    >
      <div data-reveal="" className="flex flex-col gap-2">
        <p className="type-mono text-muted">
          <ScrambleLabel text="SKILLS" />
        </p>
        <h2 className="type-h2 font-display font-semibold text-fg">Stack &amp; foundations</h2>
      </div>

      <div
        data-reveal=""
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10"
      >
        {/* Left: project and hackathon chips */}
        <div className="flex flex-col gap-3 lg:col-span-4">
          <p className="type-mono text-[10px] text-muted">Projects &amp; hackathons</p>
          <div className="flex flex-col gap-2">
            {ALL_BUILDS.map((build) => {
              const isSelected = activeProject === build.slug;
              const isMatchedBySkill =
                hasSkillFilter && skillToProjects[activeSkill].includes(build.slug);
              const isDimmed =
                (hasSkillFilter && !isMatchedBySkill) || (hasProjectFilter && !isSelected);

              return (
                <button
                  key={build.slug}
                  type="button"
                  onMouseEnter={() => {
                    setActiveSkill(null);
                    setActiveProject(build.slug);
                  }}
                  onMouseLeave={() => setActiveProject(null)}
                  onFocus={() => {
                    setActiveSkill(null);
                    setActiveProject(build.slug);
                  }}
                  onBlur={() => setActiveProject(null)}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-card border px-4 py-2.5 text-left transition-all duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isSelected || isMatchedBySkill
                      ? 'border-fg bg-fg/5 text-fg'
                      : 'border-line text-fg hover:border-fg'
                  } ${isDimmed ? 'opacity-40' : 'opacity-100'}`}
                >
                  <span className="flex flex-col gap-0.5">
                    <span className="font-display text-sm font-semibold tracking-tight md:text-base">
                      {build.name}
                    </span>
                    {build.kind === 'hackathon' && (
                      <span className="type-mono text-[9px] text-muted">Hackathon</span>
                    )}
                  </span>
                  <span className="type-mono shrink-0 text-[10px] text-muted tabular-nums">
                    {projectToSkills[build.slug]?.length ?? 0} linked
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: grouped technologies */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {Object.entries(skills).map(([group, items]) => (
            <div key={group} className="flex flex-col gap-2.5">
              <p className="type-mono text-[10px] text-muted">{group}</p>
              <div className="flex flex-wrap gap-2">
                {items.map((skill) => {
                  const linkedProjects = skillToProjects[skill] ?? [];
                  const count = linkedProjects.length;
                  const isLinked = count > 0;
                  const isActive = activeSkill === skill;
                  const isMatchedByProject =
                    hasProjectFilter && linkedProjects.includes(activeProject);
                  // Technologies used by no project are never dimmed or highlighted.
                  const shouldDim =
                    isLinked &&
                    ((hasProjectFilter && !isMatchedByProject) || (hasSkillFilter && !isActive));
                  const shouldHighlight = isLinked && (isActive || isMatchedByProject);
                  const tooltipText = isLinked
                    ? `used in ${count} ${count === 1 ? 'project' : 'projects'}`
                    : null;

                  const tooltipId = `tip-${skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

                  return (
                    <span key={skill} className="relative inline-flex">
                      <button
                        type="button"
                        onMouseEnter={() => {
                          setActiveProject(null);
                          setActiveSkill(isLinked ? skill : null);
                        }}
                        onMouseLeave={() => setActiveSkill(null)}
                        onFocus={() => {
                          setActiveProject(null);
                          setActiveSkill(isLinked ? skill : null);
                        }}
                        onBlur={() => setActiveSkill(null)}
                        aria-describedby={isActive && tooltipText ? tooltipId : undefined}
                        className={`inline-flex min-h-[44px] items-center rounded-pill border px-3.5 py-2 font-mono text-[11px] leading-none transition-all duration-200 ease-[var(--ease-strata)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          isLinked ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          shouldHighlight
                            ? 'border-fg bg-fg/10 text-fg'
                            : 'border-line bg-transparent text-muted'
                        } ${shouldDim ? 'opacity-40' : 'opacity-100'}`}
                      >
                        {skill}
                      </button>

                      {isActive && tooltipText && (
                        <span
                          id={tooltipId}
                          role="tooltip"
                          className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-pill border border-line bg-fg px-2.5 py-1 font-mono text-[10px] leading-none text-layer"
                        >
                          {tooltipText}
                        </span>
                      )}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* LeetCode & education footer notes */}
      <div
        data-reveal=""
        className="flex flex-col gap-2 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="flex flex-wrap items-center gap-2">
          <span className="type-mono text-[10px] text-muted">LeetCode</span>
          <a
            href={links.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-fg underline underline-offset-4 transition-colors duration-200 ease-[var(--ease-strata)] hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {profile.leetcode}
          </a>
        </p>

        <p className="font-mono text-xs text-muted">{profile.education}</p>
      </div>
    </section>
  );
}
