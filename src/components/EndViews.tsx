import React from 'react';
import {
  COVER_CONTENT,
  DEFINITION_CONTENT,
  CASES_CONTENT,
  BACKGROUND_CONTENT,
  NOSTALGIA_ANEMOIA_CONTENT,
} from '../content';
import { NUMBERED_REFERENCES } from '../storyBeats';
import { useRetro } from '../context/RetroContext';
import { playDialClick } from '../utils/sound';

/* ──────────────────────────────────────────────────────────────────────────
 * 1. Numbered References Page ("참고문헌") — listed once, cleanly numbered
 * ────────────────────────────────────────────────────────────────────────── */
export function ReferencesView() {
  const { prevBeat, goHome, goReport, soundEnabled } = useRetro();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#FFFFFF] text-[#111111]">
      <header className="flex shrink-0 items-center justify-between border-b border-[#111111]/12 px-6 py-4 sm:px-10">
        <button
          type="button"
          onClick={() => {
            playDialClick(soundEnabled);
            prevBeat();
          }}
          className="text-[1.0625rem] font-bold text-[#111111] hover:text-[#C36E3F]"
        >
          ← 돌아가기
        </button>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => {
              playDialClick(soundEnabled);
              goReport();
            }}
            className="text-[1rem] font-semibold text-[#555555] hover:text-[#C36E3F]"
          >
            전체 보고서 보기
          </button>
          <button
            type="button"
            onClick={() => {
              playDialClick(soundEnabled);
              goHome();
            }}
            className="text-[1rem] font-bold text-[#111111] hover:text-[#C36E3F]"
          >
            HOME
          </button>
        </div>
      </header>

      <main className="panel-scroll flex-1 overflow-y-auto px-6 py-10 sm:px-10">
        <div className="mx-auto max-w-[820px]">
          <p className="text-[1rem] font-bold text-[#C36E3F]">REFERENCES</p>
          <h1 className="mt-1 text-[2.625rem] font-bold leading-tight tracking-[-0.02em] text-[#111111]">
            참고문헌
          </h1>

          <ol className="mt-8 space-y-4 border-t-2 border-[#111111] pt-6">
            {NUMBERED_REFERENCES.map((ref) => (
              <li
                key={ref.id}
                className="flex gap-4 border-b border-[#111111]/10 pb-4 text-[1.14rem] leading-relaxed text-[#111111]"
              >
                <span className="w-8 shrink-0 font-bold text-[#C36E3F] tabular-nums">
                  {ref.id}.
                </span>
                <span>{ref.citation}</span>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * 2. Full Report Text Page ("전체 보고서 보기") — preserves 100% of content.ts verbatim
 * ────────────────────────────────────────────────────────────────────────── */
export function FullReportView() {
  const { prevBeat, goHome, goReferences, soundEnabled } = useRetro();

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#FFFFFF] text-[#111111]">
      <header className="flex shrink-0 items-center justify-between border-b border-[#111111]/12 px-6 py-4 sm:px-10">
        <button
          type="button"
          onClick={() => {
            playDialClick(soundEnabled);
            prevBeat();
          }}
          className="text-[1.0625rem] font-bold text-[#111111] hover:text-[#C36E3F]"
        >
          ← 돌아가기
        </button>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => {
              playDialClick(soundEnabled);
              goReferences();
            }}
            className="text-[1rem] font-semibold text-[#555555] hover:text-[#C36E3F]"
          >
            참고문헌
          </button>
          <button
            type="button"
            onClick={() => {
              playDialClick(soundEnabled);
              goHome();
            }}
            className="text-[1rem] font-bold text-[#111111] hover:text-[#C36E3F]"
          >
            HOME
          </button>
        </div>
      </header>

      <main className="panel-scroll flex-1 overflow-y-auto px-6 py-10 sm:px-10">
        <article className="mx-auto max-w-[820px] space-y-12 pb-16 text-[1.14rem] leading-[1.7] text-[#111111]">
          {/* Cover */}
          <section className="border-b-2 border-[#111111] pb-8">
            <p className="text-[1rem] font-bold text-[#C36E3F]">{COVER_CONTENT.label}</p>
            <h1 className="mt-2 text-[2.625rem] font-bold leading-tight tracking-[-0.02em]">
              {COVER_CONTENT.headline}
            </h1>
            <p className="mt-3 text-[1.25rem] font-semibold text-[#555555]">{COVER_CONTENT.sub}</p>
            <p className="mt-4">{COVER_CONTENT.lead}</p>
            <p className="mt-4 text-[1rem] text-[#555555]">
              {COVER_CONTENT.authors} · {COVER_CONTENT.keywords}
            </p>
          </section>

          {/* 01 Definition */}
          <section className="space-y-4">
            <p className="text-[1rem] font-bold text-[#C36E3F]">01 · 개념 정의</p>
            <h2 className="text-[1.875rem] font-bold">{DEFINITION_CONTENT.headline}</h2>
            <p>
              <strong>{DEFINITION_CONTENT.dictionaryLabel}:</strong> {DEFINITION_CONTENT.dictionaryText}
            </p>
            <p>
              <strong>{DEFINITION_CONTENT.redefinitionLabel}:</strong> {DEFINITION_CONTENT.redefinitionText}
            </p>
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              {DEFINITION_CONTENT.cards.map((c) => (
                <div key={c.id} className="border border-[#111111]/20 p-4">
                  <p className="font-bold text-[#C36E3F]">{c.frontTitle}</p>
                  <p className="mt-2 text-[1rem]">{c.backText}</p>
                </div>
              ))}
            </div>
            <blockquote className="border-l-4 border-[#C36E3F] pl-4 font-bold">
              {DEFINITION_CONTENT.pullQuote}
            </blockquote>
          </section>

          {/* 02 Cases */}
          <section className="space-y-6 border-t border-[#111111]/15 pt-8">
            <p className="text-[1rem] font-bold text-[#C36E3F]">02 · 대표 사례 분석</p>
            <h2 className="text-[1.875rem] font-bold">{CASES_CONTENT.headline}</h2>
            <p>{CASES_CONTENT.intro}</p>
            {CASES_CONTENT.cases.map((cs) => (
              <div key={cs.id} className="space-y-2 border-t border-[#111111]/10 pt-5">
                <h3 className="text-[1.375rem] font-bold">{cs.title}</h3>
                {cs.bodyIntro && <p>{cs.bodyIntro}</p>}
                {cs.metrics && (
                  <div className="flex flex-wrap gap-3 py-1">
                    {cs.metrics.map((m) => (
                      <span
                        key={m.label}
                        className="border border-[#111111]/20 bg-[#FAF8F4] px-3 py-1 text-[1rem] font-bold"
                      >
                        {m.label}: {m.valuePrefix}
                        {m.valueNumber}
                        {m.valueSuffix}
                      </span>
                    ))}
                  </div>
                )}
                {cs.highlights?.map((h) => (
                  <p key={h.heading}>
                    <strong>{h.heading}:</strong> {h.text}
                  </p>
                ))}
                {cs.comparison && (
                  <p>
                    <strong>{cs.comparison.pastLabel}:</strong> {cs.comparison.pastText} /{' '}
                    <strong>{cs.comparison.nowLabel}:</strong> {cs.comparison.nowText}
                  </p>
                )}
                {cs.designElements && (
                  <p>
                    <strong>디자인 요소:</strong> {cs.designElements}
                  </p>
                )}
                {cs.psychology && (
                  <p>
                    <strong>심리적 배경:</strong> {cs.psychology}
                  </p>
                )}
                {cs.extraNote && (
                  <p>
                    <strong>{cs.extraNote.heading}:</strong> {cs.extraNote.text}
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* 03 Background */}
          <section className="space-y-6 border-t border-[#111111]/15 pt-8">
            <p className="text-[1rem] font-bold text-[#C36E3F]">03 · 거시·미시 배경</p>
            <h2 className="text-[1.875rem] font-bold">{BACKGROUND_CONTENT.macroHeader}</h2>
            {BACKGROUND_CONTENT.folders.map((folder) => (
              <div key={folder.id} className="space-y-2 border-t border-[#111111]/10 pt-4">
                <h3 className="text-[1.3125rem] font-bold">{folder.windowTitle}</h3>
                {folder.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {folder.functionsList && (
                  <ul className="space-y-2 pl-1">
                    {folder.functionsList.map((fn) => (
                      <li key={fn.num}>
                        <strong>
                          {fn.num}. {fn.title}:
                        </strong>{' '}
                        {fn.desc}
                      </li>
                    ))}
                  </ul>
                )}
                {folder.takeaway && <p className="font-bold text-[#C36E3F]">{folder.takeaway}</p>}
              </div>
            ))}
          </section>

          {/* 04 Nostalgia vs Anemoia */}
          <section className="space-y-6 border-t border-[#111111]/15 pt-8">
            <p className="text-[1rem] font-bold text-[#C36E3F]">04 · NOSTALGIA VS ANEMOIA</p>
            <h2 className="text-[1.875rem] font-bold">{NOSTALGIA_ANEMOIA_CONTENT.microPsychTitle}</h2>
            <p>{NOSTALGIA_ANEMOIA_CONTENT.microPsychIntro}</p>
            <p>
              <strong>Nostalgia:</strong> {NOSTALGIA_ANEMOIA_CONTENT.nostalgiaDef}
            </p>
            <p>
              <strong>Anemoia:</strong> {NOSTALGIA_ANEMOIA_CONTENT.anemoiaDef}
            </p>
            <div className="space-y-2 pt-2">
              <h3 className="text-[1.3125rem] font-bold">{NOSTALGIA_ANEMOIA_CONTENT.researchSectionTitle}</h3>
              {NOSTALGIA_ANEMOIA_CONTENT.mediaReinterpretationItems.map((it) => (
                <p key={it.heading}>
                  <strong>{it.heading}:</strong> {it.text}
                </p>
              ))}
              {NOSTALGIA_ANEMOIA_CONTENT.authenticityBrandItems.map((it) => (
                <p key={it.heading}>
                  <strong>{it.heading}:</strong> {it.text}
                </p>
              ))}
            </div>
          </section>

          {/* 05 Design Insights & Conclusion */}
          <section className="space-y-4 border-t border-[#111111]/15 pt-8">
            <p className="text-[1rem] font-bold text-[#C36E3F]">05 · 디자인 인사이트와 결론</p>
            <h2 className="text-[1.875rem] font-bold">
              전체 모방이 아니라, 선택적인 레트로 인터랙션
            </h2>
            <p>
              레트로 스타일은 개성과 재미를 주지만 실용성과 편리함에서는 부정적으로 평가되었다
              (오인균·이단비, 2013). &apos;더 쉽다&apos;는 평가가 더 빠른 수행으로 이어지지는 않는다
              (Spiliotopoulos et al., 2018). 따라서 레트로는 정서적 가치가 효율보다 중요한 상황에서
              선택적으로 적용한다.
            </p>
            <p>
              Modern UX Foundation(기본 사용성·접근성·명확성·안정성·사용자 통제) 위에 Tangible
              Engagement, Meaningful Process, Analog-inspired Aesthetics 세 가지 인사이트를 상황에 맞게
              결합할 때, 레트로는 불완전함 속에서 진정성을 발견하는 현대적 경험으로 완성된다.
            </p>
          </section>
        </article>
      </main>
    </div>
  );
}
