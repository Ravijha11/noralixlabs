import { Panel } from "@/components/site/frame";
import { transferSites } from "@/content/service-visuals";

/*
 * The two sites of a technology transfer, side by side: what the sending unit holds, what moves across,
 * and what the receiving unit does, for each of the six stages. Plain HTML, read stage by stage.
 */
export function TransferSites() {
  return (
    <Panel className="d-transfer" aria-labelledby="transfer-title">
      <div className="d-visual-head">
        <h2 id="transfer-title" className="d-h2">
          {transferSites.title}
        </h2>
        <p className="d-lead">{transferSites.lead}</p>
      </div>

      <div className="d-transfer-body">
        <p className="d-transfer-sites" aria-hidden="true">
          <span>{transferSites.sending}</span>
          <span>{transferSites.moves}</span>
          <span>{transferSites.receiving}</span>
        </p>
        <ol className="d-transfer-stages">
          {transferSites.stages.map((stage, index) => (
            <li key={stage.name} className="d-transfer-stage">
              <h3>
                <span aria-hidden="true">{index + 1}</span>
                {stage.name}
              </h3>
              <div className="d-transfer-row">
                <p className="d-transfer-send">
                  <b>{transferSites.sending}</b>
                  {stage.send}
                </p>
                {stage.docs.length > 0 ? (
                  <div className="d-transfer-docs">
                    <ul aria-label={transferSites.moves}>
                      {stage.docs.map((doc) => (
                        <li key={doc}>{doc}</li>
                      ))}
                    </ul>
                    <span className="d-transfer-arrow" aria-hidden="true" />
                  </div>
                ) : (
                  <span className="d-transfer-docs" aria-hidden="true" />
                )}
                <p className="d-transfer-receive">
                  <b>{transferSites.receiving}</b>
                  {stage.receive}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="d-visual-note">{transferSites.note}</p>
      </div>
    </Panel>
  );
}
