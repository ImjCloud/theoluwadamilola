export type RecognitionItem = {
  starterKey: string;
  name: string;
  organization: string;
  year: string;
  description: string;
  authors?: string;
  sourceUrl?: string;
  fileUrl?: string;
  fileName?: string;
  imageUrl?: string;
  secondaryImageUrl?: string;
  supportingDocuments?: { label: string; url: string }[];
  isPlaceholder?: boolean;
};

export const awards: RecognitionItem[] = [
  {
    starterKey: "awards-1",
    name: "Emerging Digital Technology Business Analyst of the Year",
    organization: "Titans of Tech Africa Awards",
    year: "2025",
    description:
      "Winner notified on 21 May 2025; award presented on 25 July 2025. The physical trophy and certificate identify Oluwadamilola J. Joseph as the recipient of the Emerging Digital Technology Business Analyst of the Year award.",
    imageUrl: "/images/recognition/titans-of-tech-2025-trophy.jpeg",
    secondaryImageUrl: "/images/recognition/titans-of-tech-2025-certificate.jpeg",
    fileUrl: "/images/recognition/titans-of-tech-2025-certificate.jpeg",
    fileName: "Titans of Tech 2025 certificate image",
    sourceUrl:
      "https://blueprint.ng/oluwadamilola-j-joseph-wins-emerging-digital-technology-business-analyst-of-the-year-2025/",
  },
  {
    starterKey: "awards-0",
    name: "Most Promising Digital Business Analyst of the Year",
    organization: "Nigeria Technology Awards (NiTA)",
    year: "2024",
    description:
      "The award certificate names Oluwadamilola John Joseph as the recipient of Most Promising Digital Business Analyst of the Year. The winning notification is dated 28 October 2024 and the certificate is dated 8 December 2024.",
    imageUrl: "/images/recognition/nita-2024-certificate-preview.jpg",
    fileUrl: "/downloads/?document=nita-2024-award-certificate#gated-documents",
    fileName: "Download 2024 NiTA award certificate (PDF)",
    supportingDocuments: [
      { label: "Winning notification (28 October 2024)", url: "/downloads/?document=nita-2024-winning-notification#gated-documents" },
      { label: "Nomination notification (1 September 2024)", url: "/downloads/?document=nita-2024-nomination-notification#gated-documents" },
    ],
    sourceUrl:
      "https://www.nigeriatechnologyawards.com/winners/individual-directory/",
  },
];

export const publications: RecognitionItem[] = [
  {
    starterKey: "publications-1",
    name: "Oluwadamilola J. Joseph Wins Emerging Digital Technology Business Analyst Of The Year 2025",
    organization: "Blueprint Newspapers Limited",
    year: "26 July 2025",
    description:
      "Blueprint reported on the 2025 Titans of Tech Africa Awards, the category result and the professional work behind the recognition, including digital business analysis and technology product delivery.",
    sourceUrl:
      "https://blueprint.ng/oluwadamilola-j-joseph-wins-emerging-digital-technology-business-analyst-of-the-year-2025/",
  },
  {
    starterKey: "publications-0",
    name: "Oluwadamilola John Joseph Wins Most Promising Digital Business Analyst Of The Year At The 2024 Nigeria Technology Awards",
    organization: "Independent Newspaper Nigeria",
    year: "9 December 2024",
    description:
      "Independent Newspaper published a report covering the 2024 NiTA recognition, the award ceremony and the contribution recognised in digital business analysis and technology-driven transformation.",
    sourceUrl:
      "https://independent.ng/oluwadamilola-john-joseph-wins-most-promising-digital-business-analyst-of-the-year-at-the-2024-nigeria-technology-awards/",
  },
  {
    starterKey: "publications-2",
    name: "Beyond Project Delivery: Oluwadamilola Joseph and the Changing Face of Technology Project Management in Nigeria",
    organization: "Disrupt Africa",
    year: "16 August 2024",
    authors: "Benjamin Dada",
    description: "A guest profile on technology project delivery and the changing expectations of project management in Nigeria.",
    sourceUrl: "https://disruptafrica.com/2024/08/16/beyond-project-delivery-oluwadamilola-joseph-and-the-changing-face-of-technology-project-management-in-nigeria/",
  },
  {
    starterKey: "publications-4",
    name: "The Human Thinking Behind Digital Transformation",
    organization: "TechTrends Africa",
    year: "25 November 2025",
    authors: "Frank Eleanya",
    description: "A multi-person feature on the human judgement and organisational thinking behind digital transformation, including a profile of Oluwadamilola Joseph.",
    sourceUrl: "https://techtrends.africa/the-human-thinking-behind-digital-transformation/",
  },
];

export const publicWork: RecognitionItem[] = [
  {
    starterKey: "publicwork-new-telegraph-2025",
    name: "The Business Analyst vs. Product-Led Analyst: Understanding the Shift From Requirements to Outcomes",
    organization: "New Telegraph",
    year: "20 January 2025",
    authors: "Oluwadamilola Joseph",
    description: "An article exploring the evolution from requirements-focused business analysis towards product-led thinking, outcome orientation, prioritisation and value measurement.",
    sourceUrl: "https://newtelegraphng.com/the-business-analyst-vs-product-led-analyst-understanding-the-shift-from-requirements-to-outcomes/",
  },
];
