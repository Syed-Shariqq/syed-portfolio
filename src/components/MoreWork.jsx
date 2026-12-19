import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import TiltCard from './TiltCard';
import Button from './Button';
import ScrambleLabel from './ScrambleLabel';
import { hackathons, projects } from '../data/portfolio';
import { easeStrata } from '../lib/ease';

gsap.registerPlugin(ScrollTrigger);

export default function MoreWork() {
  const sectionRef = useRef(null);
  const assignmentProject = projects.find((project) => project.slug === 'assignment-reminder');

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

  return (
    <section
      ref={sectionRef}
      id="more-work"
      className="flex flex-col gap-8 border-t border-line pt-16"
    >
      <div data-reveal="" className="flex flex-col gap-2">
        <p className="type-mono text-muted">
          <ScrambleLabel text="MORE WORK" />
        </p>
        <h2 className="type-h2 font-display font-semibold text-fg">
          Other builds &amp; hackathons
        </h2>
      </div>

      {/* Compact Assignment Reminder card */}
      {assignmentProject && (
        <div data-reveal="">
          <TiltCard className="flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <h3 className="font-display text-xl font-semibold tracking-tight text-fg md:text-2xl">
                  {assignmentProject.name}
                </h3>
                <p className="type-body text-muted">{assignmentProject.tagline}</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-2 rounded-pill border border-line px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-fg">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-muted" />
                {assignmentProject.status === 'live' ? 'Live' : 'Code only'}
              </span>
            </div>

            <ul aria-label="Technology stack" className="flex flex-wrap gap-2">
              {assignmentProject.stack.map((item) => (
                <li
                  key={item}
                  className="rounded-pill border border-line px-3 py-1 font-mono text-[11px] leading-snug text-muted"
                >
                  {item}
                </li>
              ))}
            </ul>

            <ul className="flex flex-col gap-2 text-[0.9375rem] leading-relaxed text-fg">
              {assignmentProject.facts.slice(0, 3).map((fact) => (
                <li key={fact} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[0.58em] h-1 w-1 shrink-0 rounded-full bg-muted"
                  />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>

            {assignmentProject.links?.repo && (
              <div className="pt-1">
                <Button
                  variant="ghost"
                  href={assignmentProject.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Source on GitHub
                </Button>
              </div>
            )}
          </TiltCard>
        </div>
      )}

      {/* Hackathon cards: 1 col mobile, 3 cols desktop */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {hackathons.map((item) => (
          <div key={item.slug} data-reveal="" className="flex">
            <TiltCard className="flex h-full w-full flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="type-mono text-[10px] text-muted">Built at a hackathon</span>
                {item.won === true && (
                  <span className="inline-flex items-center rounded-pill border border-fg px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-fg">
                    Won
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <h3 className="font-display text-lg font-semibold tracking-tight text-fg">
                  {item.name}
                </h3>
                <p className="text-[0.9375rem] leading-relaxed text-muted">{item.summary}</p>
              </div>

              <ul aria-label={`${item.name} stack`} className="mt-auto flex flex-wrap gap-1.5 pt-2">
                {item.stack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-pill border border-line px-2.5 py-1 font-mono text-[10px] leading-snug text-muted"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </TiltCard>
          </div>
        ))}
      </div>
    </section>
  );
}
