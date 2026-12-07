// navigationData.js
// Single source of truth for the header mega menu and the mobile navigation.
// Service groups carry an `id` (used by the mega menu to place columns and pick icons),
// a `shortLabel` (the bold name in the mega menu) and a `description` (the line under it).
// The original `label` is kept so MobileNav keeps working unchanged.

export const navigationData = {
  locations: {
    label: "Locations",
    href: "/locations",
    items: [
      {
        label: "New South Wales",
        short: "NSW",
        href: "/locations",
        items: [
          { label: "Sydney", href: "/microsoft-consultants-sydney" },
          { label: "Wollongong", href: "/microsoft-consultants-wollongong" },
          {
            label: "Central Coast",
            href: "/microsoft-consultants-central-coast-nsw",
          },
          {
            label: "Northern Rivers",
            href: "/microsoft-consultants-northern-rivers-nsw",
          },
        ],
      },
      {
        label: "Queensland",
        short: "QLD",
        href: "/locations",
        items: [
          { label: "Brisbane", href: "/microsoft-consultants-brisbane" },
          { label: "Gold Coast", href: "/microsoft-consultants-gold-coast" },
          { label: "Cairns", href: "/microsoft-consultants-cairns" },
        ],
      },
      {
        label: "Victoria",
        short: "VIC",
        href: "/locations",
        items: [
          { label: "Melbourne", href: "/microsoft-consultants-melbourne" },
          { label: "Richmond", href: "/microsoft-consultants-richmond" },
        ],
      },
      {
        label: "Western Australia",
        short: "WA",
        href: "/locations",
        items: [{ label: "Perth", href: "/microsoft-consultants-perth" }],
      },
      {
        label: "South Australia",
        short: "SA",
        href: "/locations",
        items: [{ label: "Adelaide", href: "/microsoft-consultants-adelaide" }],
      },
      {
        label: "Australian Capital Territory",
        short: "ACT",
        href: "/locations",
        items: [{ label: "Canberra", href: "/microsoft-consultants-canberra" }],
      },
      {
        label: "Northern Territory",
        short: "NT",
        href: "/locations",
        items: [{ label: "Darwin", href: "/microsoft-consultants-darwin" }],
      },
    ],
  },
  services: {
    label: "Services",
    items: [
      {
        id: "office",
        label: "Microsoft Office",
        shortLabel: "Office Development",
        description: "VBA, add-ins and custom Office apps",
        href: "/services",
        items: [
          {
            label: "VBA & Macro Development",
            href: "/services/vba-macro-development",
          },
          { label: "Add-in Creation", href: "/services/add-in-creation" },
          {
            label: "Apps and Custom Development",
            href: "/services/app-and-custom-development",
          },
          {
            label: "Database Development Solutions",
            href: "/services/database-development-and-solutions",
          },
          {
            label: "3rd Party App Integration",
            href: "/services/3rd-party-application-or-office-integration",
          },
          { label: "Power Query", href: "/services/power-query" },
          { label: "Power Pivot", href: "/services/power-pivot" },
          {
            label: "Remote Data Access",
            href: "/services/remote-data-gathering-from-any-device",
          },
          { label: "Online Solutions", href: "/services/online-solutions" },
          {
            label: "Upgrades and Migration",
            href: "/services/upgrades-and-migration",
          },
          {
            label: "VBScript and ActiveX",
            href: "/services/activex-vbscript-migration",
          },
          {
            label: "Support & Training",
            href: "/microsoft-support-and-training-australia",
          },
        ],
      },
      {
        id: "word",
        label: "Microsoft Word",
        shortLabel: "Word",
        description: "Templates, forms and document automation",
        href: "/services/microsoft-word",
        // Ordered as: templates & branding, then automation, then conversion, then who we help
        items: [
          {
            label: "Corporate Global Template",
            href: "/services/microsoft-word/corporate-global-template-solution",
          },
          {
            label: "Word Document Template Creation",
            href: "/services/microsoft-word/word-document-template-creation",
          },
          {
            label: "Brand Templates",
            href: "/services/microsoft-word/brand-template",
          },
          {
            label: "Corporate Identity",
            href: "/services/microsoft-word/corporate-identity",
          },
          {
            label: "Document Rebranding",
            href: "/services/microsoft-word/document-rebranding-services",
          },
          {
            label: "Quick Parts",
            href: "/services/microsoft-word/quick-parts",
          },
          {
            label: "Popup Forms",
            href: "/services/microsoft-word/popup-forms",
          },
          {
            label: "Fill-In Forms",
            href: "/services/microsoft-word/fill-in-forms",
          },
          { label: "Mail Merge", href: "/services/microsoft-word/mail-merge" },
          {
            label: "Custom Toolbars & Ribbons",
            href: "/services/microsoft-word/custom-toolbars-and-ribbons",
          },
          {
            label: "Remove Repetition, Increase Productivity",
            href: "/services/microsoft-word/remove-repetition-and-increase-productivity",
          },
          {
            label: "Converting to Word Documents",
            href: "/services/microsoft-word/word-template-conversions",
          },
          {
            label: "Google Docs Migration",
            href: "/services/microsoft-word/google-docs-to-word-migration",
          },
          {
            label: "Accessibility",
            href: "/services/microsoft-word/accessibility",
          },
          {
            label: "Government Departments",
            href: "/services/microsoft-word/government-departments",
          },
          {
            label: "Companies & Organisations",
            href: "/services/microsoft-word/companies-and-organisations",
          },
        ],
      },
      {
        id: "excel",
        label: "Microsoft Excel",
        shortLabel: "Excel",
        description: "Custom workbooks, dashboards and reporting",
        href: "/services/microsoft-excel",
        items: [
          {
            label: "Custom Design & Development",
            href: "/services/microsoft-excel/custom-excel-development",
          },
          {
            label: "VBA Macro Development",
            href: "/services/vba-macro-development",
          },
          {
            label: "Formulas",
            href: "/services/microsoft-excel/excel-formulas-and-custom-formulas",
          },
          {
            label: "Data Analysis and Reporting",
            href: "/services/microsoft-excel/data-manipulation",
          },
          { label: "Dashboards", href: "/services/dashboards" },
          {
            label: "Charting & Pivot Tables",
            href: "/services/microsoft-excel/pivot-tables-charts-and-reporting-solutions",
          },
          { label: "Add-In Development", href: "/services/add-in-creation" },
        ],
      },
      {
        id: "access",
        label: "Microsoft Access",
        shortLabel: "Access",
        description: "Database solutions and cloud migrations",
        href: "/services/microsoft-access",
        items: [
          {
            label: "Is Access Right for Your Company?",
            href: "/services/microsoft-access/is-access-right-for-your-company",
          },
          {
            label: "Database Optimisation and Repair",
            href: "/services/microsoft-access/access-database-optimisation-and-repair",
          },
          {
            label: "SQL Server Backend Solutions",
            href: "/services/microsoft-access/sql-server-solutions",
          },
          {
            label: "Power BI Integration",
            href: "/services/microsoft-access/integrate-access-with-power-bi",
          },
        ],
      },
      {
        id: "power-platform",
        label: "Microsoft Power Platform",
        shortLabel: "Power Platform",
        description: "Apps, automation and Power BI insight",
        href: "/services/microsoft-power-platform",
        items: [
          {
            label: "Power Apps Development",
            href: "/services/microsoft-power-platform/power-apps",
          },
          {
            label: "Power Automate Workflows",
            href: "/services/microsoft-power-platform/power-automate",
          },
          {
            label: "Power BI Reporting",
            href: "/services/microsoft-power-platform/power-bi",
          },
          {
            label: "Power Pages Websites",
            href: "/services/microsoft-power-platform/power-pages",
          },
          {
            label: "Microsoft Fabric Analytics",
            href: "/services/microsoft-power-platform/microsoft-fabric",
          },
          {
            label: "Data Integration",
            href: "/services/microsoft-power-platform/power-bi-data-integration",
          },
          {
            label: "Excel to Power BI Migration",
            href: "/services/microsoft-power-platform/excel-to-power-bi-migration",
          },
          {
            label: "AI Integrations",
            href: "/services/microsoft-power-platform/ai-with-power-platform",
          },
        ],
      },
      {
        id: "copilot",
        label: "Copilot and AI",
        shortLabel: "Copilot & AI",
        description: "AI agents, Copilot and smart triage",
        href: "/services/copilot",
        items: [
          { label: "Copilot in Office 365", href: "/services/copilot" },
          {
            label: "AI Agent Development",
            href: "/services/ai-agent-development",
          },
          { label: "Email Triage with AI", href: "/services/ai-email-triage" },
          {
            label: "Power Platform AI",
            href: "/services/microsoft-power-platform/ai-with-power-platform",
          },
          {
            label: "AI Templates in Word",
            href: "/services/microsoft-word/ai-ready-word-templates",
          },
        ],
      },
      {
        id: "other",
        label: "Other Services",
        shortLabel: "Microsoft 365 & Cloud",
        description: "SharePoint, Azure, SQL Server and more",
        href: "/services",
        items: [
          { label: "Office 365", href: "/services/microsoft-office-365" },
          {
            label: "SharePoint",
            href: "/services/microsoft-power-platform/sharepoint-consulting-and-development",
          },
          {
            label: "Azure Cloud Solutions",
            href: "/services/cloud-based-solutions-with-azure",
          },
          {
            label: "SQL Server",
            href: "/services/sql-server-and-access-integration",
          },
          {
            label: "API Integrations",
            href: "/services/microsoft-365-api-integration",
          },
          { label: ".NET", href: "/services/microsoft-dot-net" },
          {
            label: "Business Process Automation",
            href: "/services/business-process-automation",
          },
          { label: "Business Analysis", href: "/services/business-analysis" },
          {
            label: "Custom Office Solutions",
            href: "/services/custom-office-solutions",
          },
          {
            label: "OneDrive Cloud Backup",
            href: "/services/cloud-backup-with-onedrive",
          },
          { label: "PowerPoint", href: "/services/microsoft-powerpoint" },
          { label: "Publisher", href: "/services/microsoft-publisher" },
        ],
      },
    ],
  },
  staticLinks: [
    { label: "About Us", href: "/about-us" },
    { label: "Testimonials", href: "/client-testimonials" },
    { label: "Meet Our Team", href: "/meet-the-team" },
  ],
};
