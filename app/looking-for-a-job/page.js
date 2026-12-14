import React from "react";

import ServiceHero from "@/components/ServiceHero";
// import PageSegmentMain from "./(components)/PageSegmentMain";
// import PageSegment4 from "./(components)/PageSegment4";
// import PageSegment7 from "./(components)/PageSegment7";
// import Promo from "@/components/Promo";
// import BlackSegment from "./(components)/BlackSegment";
// import Contact from "@/components/Contact";
import NotHiring from "./(components)/NotHiring";

import resume from "@/public/pageHeros/resume.webp";
import resumeMob from "@/public/pageHeros/mob/resumeMob.webp";

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.officeexperts.com.au/looking-for-a-job",
      url: "https://www.officeexperts.com.au/looking-for-a-job",
      name: "Microsoft Consultant Jobs in Australia | Office Experts",
      description:
        "Are you skilled in Microsoft technologies? We are looking for talented Australian consultants proficient in developing solutions with Microsoft technologies.",
      isPartOf: {
        "@id": "https://www.officeexperts.com.au#website",
      },
      datePublished: "2024-10-26T00:00:00+00:00",
      dateModified: "2026-12-14T00:00:00+00:00",
      breadcrumb: {
        "@id": "https://www.officeexperts.com.au/looking-for-a-job#breadcrumb",
      },
      inLanguage: "en-AU",
      potentialAction: [
        {
          "@type": "ReadAction",
          target: ["https://www.officeexperts.com.au/looking-for-a-job"],
        },
      ],
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.officeexperts.com.au/looking-for-a-job#breadcrumb",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://www.officeexperts.com.au",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Looking for a job?",
        },
      ],
    },
  ],
};

const Page = () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ServiceHero
        title={"Looking for a job?"}
        desktopImage={resume}
        mobileImage={resumeMob}
        altDesk={"Resume"}
        altMob={"Resume"}
      />
      {/* <PageSegmentMain />
      <PageSegment4 />
      <BlackSegment />
      <Promo
        h2={"We're looking for contractors"}
        p={
          "All of our consultants work as independent contractors, not as employees. Our consultants are responsible for communicating with clients to scope, quote, implement and deliver projects."
        }
      />
      <PageSegment7 />
      <Contact /> */}
      <NotHiring />
    </>
  );
};

export default Page;
