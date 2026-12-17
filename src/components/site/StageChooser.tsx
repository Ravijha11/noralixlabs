import Link from "next/link";

import { stages } from "@/content/stages";

/**
 * "Where is your product today?" Six stages; choosing one shows what you send, what we do and what you receive.
 *
 * It is a group of radio buttons and plain CSS (:has), so it needs no JavaScript to work.
 * Where scripting is off, or the browser has no :has(), all six stages are shown as a list (see redesign.css).
 */
export function StageChooser() {
  return (
    <div className="d-stages">
      <fieldset className="d-choices d-stages-pick">
        <legend className="sr-only">Development stage</legend>
        <div className="d-choices-list">
          {stages.map((stage, index) => (
            <label key={stage.value} className="d-choice">
              <input type="radio" name="home-stage" value={stage.value} defaultChecked={index === 0} />
              <span>{stage.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <ul className="d-stages-list">
        {stages.map((stage) => (
          <li key={stage.value} className="d-stage-item" data-stage={stage.value}>
            <h3 className="d-h3">{stage.label}</h3>
            <p className="d-stage-situation">{stage.situation}</p>
            <dl className="d-stage-facts">
              <div>
                <dt>You send</dt>
                <dd>{stage.youSend}</dd>
              </div>
              <div>
                <dt>We do</dt>
                <dd>{stage.weDo}</dd>
              </div>
              <div>
                <dt>You receive</dt>
                <dd>{stage.youReceive}</dd>
              </div>
            </dl>
            <div className="d-actions">
              <Link href={`/rfq?project_stage=${stage.value}`} className="d-btn d-btn-navy d-btn-small">
                Request a quote for this stage
              </Link>
              <Link href={stage.service.href} className="d-link">
                {stage.service.label}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
