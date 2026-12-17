import { Panel } from "@/components/site/frame";
import { routeMap } from "@/content/service-visuals";

/*
 * The process route map on the formulation page: what the API data shows, then the three ways to make a tablet,
 * each with the reason to choose it and what to watch. Plain HTML: it reads in order without styles or scripts.
 */
export function RouteMap() {
  return (
    <Panel className="d-route" aria-labelledby="route-title">
      <div className="d-visual-head">
        <h2 id="route-title" className="d-h2">
          {routeMap.title}
        </h2>
        <p className="d-lead">{routeMap.lead}</p>
      </div>

      <div className="d-route-map">
        <p className="d-route-start">
          <b>{routeMap.start.name}</b>
          <span>{routeMap.start.text}</span>
        </p>
        <ul className="d-route-branches">
          {routeMap.routes.map((route) => (
            <li key={route.id} className="d-route-branch">
              <p className="d-route-when">{route.when}</p>
              <div className="d-route-card">
                <h3 className="d-h3">{route.name}</h3>
                <p className="d-route-label">Why</p>
                <ul>
                  {route.why.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="d-route-label">Watch for</p>
                <ul>
                  {route.watch.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="d-visual-note">{routeMap.note}</p>
    </Panel>
  );
}
