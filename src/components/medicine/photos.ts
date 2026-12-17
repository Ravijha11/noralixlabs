// Written by scripts/redesign/make-photo-stills.mjs. Do not edit by hand.
// The dosage forms that have both a closed and an opened picture in public/redesign.
export const PHOTO_FORMS = ["tablet","capsule","injectable","semi-solid","liquid-oral","dry-powder"] as const;
// The forms that also have the pair made for phones (4:5), shown below 768 px.
export const PHONE_PHOTO_FORMS = ["tablet","capsule","injectable","semi-solid","liquid-oral","dry-powder"] as const;
