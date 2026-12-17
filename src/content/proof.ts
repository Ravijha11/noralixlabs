/*
 * The team, the laboratory, the equipment and the certificates.
 *
 * Every list is empty on purpose. Nothing here is invented: a block appears on the site only when the owner
 * adds real, checked content below. An empty list shows nothing at all, not even a heading.
 * Where each block appears: team, laboratory and equipment on /about; certificates on /quality.
 */

export type TeamMember = {
  name: string;
  /** Job title, as the person uses it. */
  role: string;
  /** Degree and field, for example "M.Pharm, Pharmaceutics". */
  qualification: string;
  /** One or two sentences on what the person does at Noralix Labs. */
  text?: string;
  /** A real photo of the person, made with scripts/redesign/make-photo-stills.mjs. */
  photo?: { name: string; alt: string };
};

export type LabPhoto = { name: string; alt: string; caption: string };

export type Equipment = {
  /** The instrument, for example "HPLC with UV detector". */
  name: string;
  /** What it is used for in a project. */
  use: string;
  /** Qualification status, only if it can be shown on request. */
  status?: string;
};

export type Certificate = {
  /** The certificate or registration, exactly as written on the document. */
  name: string;
  issuer: string;
  number?: string;
  /** ISO dates. */
  issued?: string;
  validUntil?: string;
  /** A scan in /public, if the owner wants it downloadable. */
  file?: string;
};

export const team: TeamMember[] = [];

export const laboratory: { text: string; photos: LabPhoto[] } = { text: "", photos: [] };

export const equipment: Equipment[] = [];

export const certificates: Certificate[] = [];
