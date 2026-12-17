import { Photo } from "@/components/site/Photo";
import { Panel, SpecTable, Split } from "@/components/site/frame";
import { certificates, equipment, laboratory, team } from "@/content/proof";

/*
 * Four blocks that stay hidden until src/content/proof.ts holds real content.
 * Each one returns nothing when its list is empty, so no empty heading reaches the page.
 */

const date = (iso?: string) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "";

export function TeamBlock() {
  if (team.length === 0) return null;
  return (
    <Panel aria-labelledby="team-title">
      <Split heading="The people who do the work" headingId="team-title">
        <ul className="d-team">
          {team.map((person) => (
            <li key={person.name}>
              {person.photo ? (
                <Photo sets={[{ name: person.photo.name, widths: [400, 800] }]} sizes="(min-width: 768px) 220px, 40vw" width={400} height={500} alt={person.photo.alt} />
              ) : null}
              <div>
                <h3 className="d-h3">{person.name}</h3>
                <p>{person.role}</p>
                <p className="d-small">{person.qualification}</p>
                {person.text ? <p>{person.text}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </Split>
    </Panel>
  );
}

export function LaboratoryBlock() {
  if (laboratory.photos.length === 0 && !laboratory.text) return null;
  return (
    <Panel tone="ice" aria-labelledby="laboratory-title">
      <Split heading="The laboratory" headingId="laboratory-title">
        {laboratory.text ? <p>{laboratory.text}</p> : null}
        {laboratory.photos.length > 0 ? (
          <ul className="d-lab-photos">
            {laboratory.photos.map((photo) => (
              <li key={photo.name}>
                <figure>
                  <Photo sets={[{ name: photo.name, widths: [800, 1200] }]} sizes="(min-width: 1024px) 40vw, 100vw" width={800} height={600} alt={photo.alt} />
                  <figcaption className="d-small">{photo.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
      </Split>
    </Panel>
  );
}

export function EquipmentBlock() {
  if (equipment.length === 0) return null;
  return (
    <Panel aria-labelledby="equipment-title">
      <Split heading="Equipment" headingId="equipment-title">
        <SpecTable
          caption="Laboratory equipment and what it is used for"
          head={["Instrument", "Used for"]}
          rows={equipment.map((item) => [item.name, item.status ? `${item.use} ${item.status}` : item.use])}
        />
      </Split>
    </Panel>
  );
}

export function CertificateBlock() {
  if (certificates.length === 0) return null;
  return (
    <Panel tone="ice" aria-labelledby="certificates-title">
      <Split heading="Certificates and registrations" headingId="certificates-title">
        <SpecTable
          caption="Certificates and registrations held by Noralix Labs"
          head={["Certificate", "Details"]}
          rows={certificates.map((item) => [
            item.name,
            [`Issued by ${item.issuer}.`, item.number ? `Number ${item.number}.` : "", item.validUntil ? `Valid until ${date(item.validUntil)}.` : ""].filter(Boolean).join(" "),
          ])}
        />
      </Split>
    </Panel>
  );
}
