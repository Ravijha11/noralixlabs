import { ButtonLink, TextLink } from "@/components/site/buttons";
import { Panel } from "@/components/site/frame";
import { PLAN_DEFAULT, PLAN_MONTHS, listMonths, planClimates, planStudies, planText } from "@/content/stability-plan";

/*
 * The stability planner: choose the climate of your markets, see the storage conditions and the months at which
 * samples are tested. It has no script. The checkboxes switch the plans through CSS (:has), so it works with
 * JavaScript off and by keyboard. In a browser without :has, all three plans are shown, one after another.
 * Each plan is written out in words; the drawn timeline repeats them and is hidden from screen readers.
 */
export function StabilityPlanner() {
  return (
    <Panel tone="navy" className="d-planner" aria-labelledby="planner-title">
      <div className="d-planner-head">
        <h2 id="planner-title" className="d-h2">
          {planText.title}
        </h2>
        <p className="d-lead">{planText.lead}</p>
      </div>

      <div className="d-planner-body">
        <fieldset className="d-planner-pick">
          <legend>{planText.question}</legend>
          <div className="d-planner-options">
            {planClimates.map((climate) => (
              <label key={climate.id} className="d-planner-option">
                <input type="checkbox" id={`plan-${climate.id}`} name="climate" value={climate.id} defaultChecked={climate.id === PLAN_DEFAULT} />
                <span>
                  <b>{climate.climate}</b>
                  <small>{climate.zone}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="d-planner-out" aria-live="polite">
          <p className="d-planner-none">{planText.none}</p>

          {planClimates.map((climate) => (
            <section key={climate.id} className="d-plan" data-plan={climate.id} aria-labelledby={`plan-title-${climate.id}`}>
              <p className="d-plan-kicker">
                {climate.zone}: {climate.climate.toLowerCase()}
              </p>
              <h3 id={`plan-title-${climate.id}`} className="d-h3">
                Long-term data at {climate.longTerm}
              </h3>
              <p className="d-plan-many">{planText.many}</p>
              <p className="d-plan-example">
                <span className="d-plan-tag">Example</span> {planText.example}
              </p>

              <ul className="d-plan-rows">
                {planStudies(climate).map((study) => (
                  <li key={study.kind} className="d-plan-row" data-kind={study.kind}>
                    <p className="d-plan-label">
                      <b>{study.name}</b> <span>{study.condition}</span>
                    </p>
                    <div className="d-plan-track" aria-hidden="true">
                      <span className="d-plan-bar" data-len={study.months} />
                      {study.pulls.map((month) => (
                        <span key={month} className="d-plan-dot" data-m={month} data-mark={study.submission?.includes(month) ? "true" : undefined}>
                          <i>{month}</i>
                        </span>
                      ))}
                    </div>
                    <p className="d-plan-text">
                      Tested at months {listMonths(study.pulls)}. {study.note}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="d-plan-scale" aria-hidden="true">
                Months from the start of the study, 0 to {PLAN_MONTHS}
              </p>
            </section>
          ))}

          <p className="d-planner-key">
            <span className="d-plan-dot" data-mark="true" aria-hidden="true" />
            <span>{planText.submission}</span>
          </p>
        </div>

        <div className="d-planner-foot">
          <p>{planText.limits}</p>
          <p>
            <TextLink href={planText.guide.href}>{planText.guide.label}</TextLink>
          </p>
          <div className="d-actions">
            <ButtonLink href="/rfq?service=stability-studies" tone="lime" arrow>
              Request a quote
            </ButtonLink>
          </div>
        </div>
      </div>
    </Panel>
  );
}
