import { Panel } from "@/components/site/frame";
import { moduleTree } from "@/content/service-visuals";

type Node = { number: string; title: string; write: string; supply: string };

/** One section of the tree. A native <details>: it opens by click, tap, Enter or Space, with no script. */
function Section({ node, open = false }: { node: Node; open?: boolean }) {
  return (
    <details className="d-tree-section" open={open}>
      <summary>
        <span className="d-tree-number">{node.number}</span>
        <span className="d-tree-title">{node.title}</span>
      </summary>
      <dl>
        <div>
          <dt>We write</dt>
          <dd>{node.write}</dd>
        </div>
        <div>
          <dt>You supply</dt>
          <dd>{node.supply}</dd>
        </div>
      </dl>
    </details>
  );
}

/* The Module 3 tree on the dossier page: drug substance, the eight drug product sections, and the three other parts. */
export function ModuleTree() {
  return (
    <Panel className="d-tree" aria-labelledby="tree-title">
      <div className="d-visual-head">
        <h2 id="tree-title" className="d-h2">
          {moduleTree.title}
        </h2>
        <p className="d-lead">{moduleTree.lead}</p>
      </div>

      <div className="d-tree-body">
        <p className="d-tree-root">
          <span className="d-tree-number">3</span>
          <span className="d-tree-title">Module 3: Quality</span>
        </p>
        <ul className="d-tree-list">
          <li>
            <Section node={moduleTree.substance} />
          </li>
          <li>
            <p className="d-tree-group">
              <span className="d-tree-number">{moduleTree.product.number}</span>
              <span className="d-tree-title">{moduleTree.product.title}</span>
            </p>
            <ul className="d-tree-list">
              {moduleTree.product.sections.map((section, index) => (
                <li key={section.number}>
                  <Section node={section} open={index === 1} />
                </li>
              ))}
            </ul>
          </li>
          {moduleTree.others.map((other) => (
            <li key={other.number}>
              <p className="d-tree-leaf">
                <span className="d-tree-number">{other.number}</span>
                <span className="d-tree-title">{other.title}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="d-visual-note">{moduleTree.note}</p>
      </div>
    </Panel>
  );
}
