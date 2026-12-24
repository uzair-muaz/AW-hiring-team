/**
 * The business's own details, all in this one file. Every page reads them from here.
 *
 * SAMPLE values are made up and say so, because they appear on the public site. Replace each one before launch.
 * Not here: secret keys and the address emails are sent from (EMAIL_FROM), which are environment values.
 */
export const business = {
  /** Short name, used in running text. The logo is drawn in components/ui/Wordmark.tsx. */
  name: "AW-TEAM",
  /** Full trading name: page title, legal pages and structured data. */
  tradingName: "AW-TEAM International Job Agency",
  slogan: "Job is Us",

  /** SAMPLE: the company exactly as it is registered. */
  legalName: "AW-TEAM Sample Company LLC",
  /** SAMPLE: the recruitment licence and the authority that issued it. */
  licenceNumber: "SAMPLE-000000",
  licenceIssuer: "Sample Licensing Authority",
  /** SAMPLE: the registered office. */
  address: "Sample Office Address, Dubai, United Arab Emirates",

  /** SAMPLE: ".example" addresses never receive mail. */
  email: "hello@aw-team.example",
  /** SAMPLE. The link that starts a call is made from this. */
  phone: "+000 000 000 000",

  /** SAMPLE: each opens the network's own home page. Leave one empty ("") to hide its icon. */
  social: {
    linkedin: "https://www.linkedin.com/",
    instagram: "https://www.instagram.com/",
    facebook: "https://www.facebook.com/",
    x: "",
    /** For a chat link use https://wa.me/ and the number in digits only. */
    whatsapp: "https://www.whatsapp.com/",
  },

  /** Facts the legal pages state. DRAFT: have a lawyer confirm them. */
  policy: {
    minimumAge: 18,
    governingLaw: "the United Arab Emirates",
    /** How long applications are kept after an account is closed. */
    keepRecordsFor: "12 months",
    /** How soon a complaint gets an answer. */
    complaintReply: "five working days",
    /** The companies that run the site, and the country the data is kept in. */
    providers: [
      { name: "Vercel", does: "hosts the site" },
      { name: "Neon", does: "holds the database" },
      { name: "Resend", does: "sends password reset emails" },
    ],
    dataCountry: "the United States",
    /** Shown as "Last updated". Change it whenever the text of a legal page changes. */
    updated: "24 December 2026",
    /** Set to true after a lawyer's review: it takes the "Draft" note off the three legal pages. */
    reviewedByLawyer: false,
  },
};
