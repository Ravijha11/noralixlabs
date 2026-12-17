import { ButtonLink, TextLink } from "@/components/site/buttons";
import { PageIntro, SiteFrame } from "@/components/site/frame";

export default function NotFound() {
  return (
    <SiteFrame>
      <PageIntro
        title="Page not found"
        lead="This address does not match a page on the site. It may have moved."
        actions={
          <>
            <ButtonLink href="/">Go to the homepage</ButtonLink>
            <TextLink href="/services">See all services</TextLink>
          </>
        }
      />
    </SiteFrame>
  );
}
