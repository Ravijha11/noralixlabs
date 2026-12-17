import { Panel } from "@/components/site/frame";
import { chromatogram } from "@/content/service-visuals";

/*
 * The example chromatogram on the analytical page. Choose a validation parameter to see what it checks on the curve.
 * It has no script: the radio buttons switch the marks and the explanations through CSS (:has), so it works with
 * JavaScript off and by keyboard. Without :has, every explanation is shown and the plain curve stays.
 * The curve is drawn, not measured. The page says so.
 */

const W = 600;
const H = 300;
const BASE = 278;

type Peak = { at: number; height: number; width: number };

/* 1 an impurity, 2 a degradation product close to the main peak, 3 the API, 4 a small impurity. */
const PEAKS: Peak[] = [
  { at: 150, height: 22, width: 7 },
  { at: 262, height: 30, width: 7 },
  { at: 320, height: 215, width: 11 },
  { at: 450, height: 14, width: 8 },
];
const API = PEAKS[2];

const bell = (x: number, peak: Peak) => peak.height * Math.exp(-((x - peak.at) ** 2) / (2 * peak.width ** 2));
/* A fixed wobble, so the baseline looks like a detector signal and the picture is the same on every build. */
const noise = (x: number) => 1.1 * Math.sin(x * 0.9) + 0.7 * Math.sin(x * 2.3 + 1);
const point = (x: number, y: number) => `${x} ${Math.round(y * 2) / 2}`;

/* Fewer points keep the page small: every 3 px for the main line, every 4 px for the smooth marks. */
function curve(peaks: Peak[], from = 0, to = W, withNoise = true) {
  const points: string[] = [];
  for (let x = from; x <= to; x += withNoise ? 3 : 4) {
    const y = BASE - peaks.reduce((sum, peak) => sum + bell(x, peak), 0) - (withNoise ? noise(x) : 0);
    points.push(point(x, y));
  }
  return `M${points.join("L")}`;
}

const main = curve(PEAKS);
const apiOnly = (height: number, shift = 0) => curve([{ ...API, at: API.at + shift, height }], 280 + shift, 360 + shift, false);
/* The area under the last impurity peak, for the limits view. */
const smallPeak = `${curve([PEAKS[3]], 424, 476, false)}L476 ${BASE}L424 ${BASE}Z`;
const top = BASE - API.height;

export function Chromatogram() {
  return (
    <Panel tone="navy" className="d-chrom" aria-labelledby="chrom-title">
      <div className="d-visual-head">
        <h2 id="chrom-title" className="d-h2">
          {chromatogram.title}
        </h2>
        <p className="d-lead">{chromatogram.lead}</p>
      </div>

      <div className="d-chrom-body">
        <fieldset className="d-chrom-pick">
          <legend>{chromatogram.question}</legend>
          <div className="d-chrom-options">
            {chromatogram.checks.map((check, index) => (
              <label key={check.id} className="d-chrom-option">
                <input type="radio" id={`chrom-${check.id}`} name="chrom" value={check.id} defaultChecked={index === 0} />
                <span>{check.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <figure className="d-chrom-figure">
            <div className="d-chrom-frame">
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <line className="d-chrom-axis" x1="0" y1={BASE + 6} x2={W} y2={BASE + 6} />

                <g data-for="limit">
                  <rect className="d-chrom-band" x="380" y={BASE - 5} width="220" height="10" />
                  <path className="d-chrom-fill" d={smallPeak} />
                </g>
                <g data-for="range">
                  {[0.4, 0.6, 0.8, 1.15].map((scale) => (
                    <path key={scale} className="d-chrom-mark" d={apiOnly(API.height * scale)} />
                  ))}
                </g>
                <g data-for="prec">
                  {[0.985, 0.992, 1.006, 1.012, 1.018].map((scale, index) => (
                    <path key={scale} className="d-chrom-mark" d={apiOnly(API.height * scale, index - 2)} />
                  ))}
                </g>
                <g data-for="robust">
                  <path className="d-chrom-mark d-chrom-dash" d={apiOnly(API.height * 0.97, -16)} />
                  <path className="d-chrom-mark d-chrom-dash" d={apiOnly(API.height * 0.98, 16)} />
                </g>

                <path className="d-chrom-line" d={main} />

                <g data-for="spec">
                  <line className="d-chrom-mark d-chrom-dash" x1={PEAKS[1].at} y1="34" x2={PEAKS[1].at} y2={BASE - PEAKS[1].height - 6} />
                  <line className="d-chrom-mark d-chrom-dash" x1={API.at} y1="34" x2={API.at} y2={top - 6} />
                  <line className="d-chrom-mark" x1={PEAKS[1].at} y1="34" x2={API.at} y2="34" />
                </g>
                <g data-for="acc">
                  <line className="d-chrom-mark d-chrom-dash" x1="250" y1={top - 6} x2="430" y2={top - 6} />
                  <line className="d-chrom-mark" x1="392" y1={top - 6} x2="392" y2={top + 2} />
                  <line className="d-chrom-mark" x1="300" y1={top + 2} x2="430" y2={top + 2} />
                </g>
              </svg>
              {PEAKS.map((peak, index) => (
                <span key={peak.at} className="d-chrom-peak" data-peak={index + 1} aria-hidden="true">
                  {index + 1}
                </span>
              ))}
              <span className="d-chrom-y" aria-hidden="true">
                {chromatogram.axes.y}
              </span>
              <span className="d-chrom-x" aria-hidden="true">
                {chromatogram.axes.x}
              </span>
            </div>
            <figcaption>
              <span className="d-plan-tag">Example</span> {chromatogram.example} {chromatogram.peaks}
            </figcaption>
        </figure>

        <div className="d-chrom-notes" aria-live="polite">
            {chromatogram.checks.map((check) => (
              <section key={check.id} className="d-chrom-note" data-for={check.id} aria-labelledby={`chrom-note-${check.id}`}>
                <h3 id={`chrom-note-${check.id}`} className="d-h3">
                  {check.name}
                </h3>
                <p className="d-chrom-marked">
                  <span aria-hidden="true" />
                  Marked on the curve: {check.marked.charAt(0).toLowerCase() + check.marked.slice(1)}.
                </p>
                <p>{check.text}</p>
              </section>
            ))}
        </div>
        <p className="d-visual-note">{chromatogram.note}</p>
      </div>
    </Panel>
  );
}
