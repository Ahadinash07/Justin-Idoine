import { CmsStore } from "@/lib/types/cms";

export const DEFAULT_CMS_STORE: CmsStore = {
  siteSettings: {
    agentName: "Justin Idoine",
    agentTitle: "Real Estate Advisor",
    brokerageName: "Real Brokerage",
    brokerageUrl: "https://onereal.com/",
    agentProfileUrl: "https://onereal.com/justin-idoine/about",
    agentReferralUrl: "https://onereal.com/justin-idoine/refer",
    agentRegistrationUrl:
      "https://app.onereal.com/agent-signup?sponsorCode=justin-idoine&sponsorName=Justin%20Idoine",
    agentPhotoUrl: "/images/about-studio.webp",
    phoneDisplay: "(555) 014-8920 [Placeholder]",
    phoneHref: "+15550148920",
    emailDisplay: "justin.idoine@example-realty.com",
    emailHref: "justin.idoine@example-realty.com",
    officeAddress: "Brokerage Office Address — Configure in CMS Settings",
    licensedAreas: [
      "Primary Licensed Service Area (Configure in CMS)",
      "Surrounding Metro & Suburban Communities",
    ],
    primaryLocationKeywords: [
      "Justin Idoine Realtor",
      "Justin Idoine Real Estate Agent",
      "Real Estate Agent",
      "Homes For Sale",
      "Buy a Home",
      "Sell My House",
      "Property Search",
      "Real Estate Investment Properties",
      "Home Valuation",
      "Real Estate Agent Near Me",
    ],
    mlsDisclosures:
      "Listing data is provided exclusively via an authorized MLS-approved IDX feed when configured. Properties displayed in Demo Preview Mode are illustrative sample listings only and do not represent active MLS inventory. All information is deemed reliable but not guaranteed and should be independently verified.",
    fairHousingStatement:
      "Justin Idoine and Real Brokerage fully support the principles of the Fair Housing Act and the Equal Opportunity Act. Equal Housing Opportunity.",
    gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
    ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "",
    googleAdsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
    enhancedConversionsEnabled: true,
    googleAdsLabels: {
      buyer_form_submit: "",
      seller_form_submit: "",
      valuation_form_submit: "",
      property_inquiry_submit: "",
      showing_request_submit: "",
      phone_click: "",
      email_click: "",
      recruitment_click: "",
    },
    idxConfig: {
      mode: "api",
      preferredProvider: "demo",
      embedSearchUrl: "",
      embedFeaturedUrl: "",
    },
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  homeContent: {
    heroHeadline: "Your Next Move in Real Estate Starts Here.",
    heroSubheading:
      "Personalized Real Estate Guidance. Smarter Decisions. Better Experiences.",
    heroDescription:
      "Whether you’re buying your first home, selling your current property, or exploring your next real estate investment, Justin Idoine is here to help you navigate the process with confidence.",
    heroPrimaryCta: "Search Properties",
    heroSecondaryCta: "Connect With Justin",
    featuredHeading: "Explore Featured Properties",
    featuredSubheading:
      "Discover homes and properties that match your lifestyle and preferences.",
    buyHeading: "Find a Home That Feels Like Yours.",
    buyContent:
      "Finding the right home is about more than location and price. It’s about discovering a property that fits your lifestyle, priorities and future plans. Justin can help you navigate the property search and purchasing process.",
    buyHighlights: [
      "Browse available properties through our IDX search experience.",
      "Personalized property search criteria tailored to your goals.",
      "Request a private property showing with responsive scheduling.",
      "Dedicated buyer consultation to plan financing, tours, and offers.",
    ],
    buyCta: "Start Your Home Search",
    sellHeading: "Ready to Sell Your Home?",
    sellContent:
      "Make your next move with a clear strategy. Get personalized guidance on your property’s market position, listing preparation and the steps involved in selling your home.",
    sellCta: "Request a Home Valuation",
    aboutHeading: "Meet Justin Idoine – Your Real Estate Partner.",
    aboutContent:
      "Buying or selling a property is one of the biggest financial decisions you’ll make. Justin Idoine is committed to helping clients navigate their real estate journey with personalized attention, clear communication and a client-first approach.",
    aboutHighlights: [
      "Personalized real estate guidance tailored to your timeline",
      "Focused property search assistance and showing coordination",
      "Comprehensive buyer and seller representation support",
      "Thoughtful guidance for investment property enquiries",
      "Clear, transparent, and responsive communication",
    ],
    whyRealHeading:
      "Backed by Real Brokerage. Focused on Your Real Estate Journey.",
    whyRealContent:
      "Justin is affiliated with Real Brokerage, a technology-powered real estate brokerage focused on modernizing the real estate experience.",
    joinRealHeadline: "Build Your Real Estate Business With Real.",
    joinRealContent:
      "Discover opportunities to grow your real estate career through Real Brokerage. Connect with Justin Idoine to learn more about the platform, agent support and business opportunities.",
    joinRealBenefits: [
      {
        title: "Modern Technology & Tools",
        description:
          "Cloud-first transaction workflows, mobile-ready agent tools, and streamlined client collaboration designed for today's market.",
      },
      {
        title: "Collaborative Agent Support",
        description:
          "Access broker support, collaborative community channels, and guidance from Justin Idoine as you build your business.",
      },
      {
        title: "Revenue-Sharing Opportunities",
        description:
          "Build long-term alignment through Real Brokerage's revenue-sharing program, subject to official program terms and eligibility.",
      },
      {
        title: "Equity Opportunities",
        description:
          "Explore equity participation pathways available through Real Brokerage, subject to program rules and eligibility requirements.",
      },
    ],
    joinRealCta: "Continue to Agent Registration",
    updatedAt: "2026-12-13T00:00:00.000Z",
  },
  neighborhoodGuides: [
    {
      id: "guide-urban-core",
      slug: "urban-residences",
      title: "Urban Residences & Condominiums",
      city: "Primary Metro Area",
      state: "Configure State",
      zipCodes: ["00000"],
      headline: "Explore Urban Residences & Walkable Neighborhoods",
      summary:
        "Configure this CMS collection entry in the Admin Portal with Justin's confirmed licensed city, neighborhoods, and local market insights for high-converting Google Ads landing relevance.",
      highlights: [
        "Walkable access to transit, dining, and cultural amenities",
        "Condominium, townhome, and brownstone property types",
        "Direct IDX search pre-filtered by neighborhood criteria",
      ],
      metaTitle: "Urban Residences & Homes For Sale | Justin Idoine",
      metaDescription:
        "Search urban residences, townhomes, and condominiums with personalized guidance from Justin Idoine at Real Brokerage.",
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
    {
      id: "guide-suburban-estates",
      slug: "suburban-homes",
      title: "Suburban Homes & Single-Family Estates",
      city: "Surrounding Communities",
      state: "Configure State",
      zipCodes: ["00001"],
      headline: "Discover Spacious Single-Family Homes & Estates",
      summary:
        "Customize this guide in the Strapi-style CMS with local neighborhood highlights, school district references, and IDX search links once service areas are confirmed.",
      highlights: [
        "Single-family residences with private yards and flexible layouts",
        "Custom property alerts for newly listed homes",
        "Dedicated buyer consultations and showing coordination",
      ],
      metaTitle: "Suburban Single-Family Homes For Sale | Justin Idoine",
      metaDescription:
        "Explore single-family homes and suburban properties with Justin Idoine, Real Estate Agent at Real Brokerage.",
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
  ],
  faqs: [
    {
      id: "faq-buy-1",
      page: "buy",
      question: "How do I start my home search with Justin Idoine?",
      answer:
        "You can explore available properties using the Property Search tool or submit a buyer consultation request. Justin will review your goals, preferred areas, budget, and timeline to tailor your search and schedule showings.",
      order: 1,
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
    {
      id: "faq-buy-2",
      page: "buy",
      question: "Can I receive email alerts when matching properties hit the market?",
      answer:
        "Yes. Use the Property Alerts form on our search pages to submit your criteria, including price range, bedrooms, bathrooms, and preferred location.",
      order: 2,
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
    {
      id: "faq-sell-1",
      page: "sell",
      question: "How does Justin prepare a home valuation request?",
      answer:
        "Rather than relying on a generic automated estimate, Justin reviews your property details, condition, and recent comparable market activity to provide personalized guidance on positioning and next steps.",
      order: 1,
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
    {
      id: "faq-join-1",
      page: "join",
      question: "How do I register with Real Brokerage under Justin Idoine?",
      answer:
        "Click the 'Continue to Agent Registration' button on the Join Real page to open the official Real Brokerage registration link with Justin Idoine's referral attribution preserved.",
      order: 1,
      status: "published",
      updatedAt: "2026-12-13T00:00:00.000Z",
    },
  ],
  testimonials: [],
};
