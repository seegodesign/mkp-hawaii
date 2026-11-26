import { defineConfig } from "tinacms";

export default defineConfig({
  branch:
    process.env.TINA_BRANCH ||
    process.env.GITHUB_HEAD_REF ||
    process.env.VERCEL_GIT_COMMIT_REF ||
    "main",
  clientId: process.env.PUBLIC_TINA_CLIENT_ID,
  token: process.env.TINA_TOKEN,
  build: { outputFolder: "admin", publicFolder: "public" },
  media: { tina: { mediaRoot: "uploads", publicFolder: "public" } },
  schema: {
    collections: [
      {
        name: "page",
        label: "Pages",
        path: "content/pages",
        format: "md",
        ui: {
          allowedActions: { create: false, delete: false },
          router: ({ document }) => {
            const routes: Record<string, string> = {
              home: "/",
              circles: "/circles/",
              weekend: "/weekend/",
              faq: "/faq/",
              contact: "/contact/",
              "get-involved": "/get-involved/",
            };
            return routes[document._sys.filename];
          },
        },
        templates: [
          {
            name: "home",
            label: "Home",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Heading",
                required: true,
              },
              {
                type: "image",
                name: "heroImage",
                label: "Hero image",
                required: true,
              },
              {
                type: "rich-text",
                name: "aboutMkp",
                label: "What is MKP?",
              },
              {
                type: "rich-text",
                name: "whyWeExist",
                label: "Why we exist",
              },
              {
                type: "string",
                name: "valuesHeading",
                label: "Values section heading",
                required: false,
              },
              // Tina's live-preview resolver reserves the field name `values`.
              {
                type: "object",
                name: "valueItems",
                label: "Values below the hero",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item.label || "New value" }),
                },
                fields: [
                  {
                    type: "string",
                    name: "label",
                    label: "Heading",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    required: true,
                    ui: { component: "textarea" },
                  },
                  {
                    type: "string",
                    name: "icon",
                    label: "Icon",
                    required: true,
                    options: [
                      { value: "users-round", label: "Brotherhood (people)" },
                      { value: "sprout", label: "Growth (sprout)" },
                      {
                        value: "heart-handshake",
                        label: "Leadership (handshake)",
                      },
                      {
                        value: "hand-heart",
                        label: "Purpose (hand and heart)",
                      },
                    ],
                  },
                ],
              },
              {
                type: "string",
                name: "weekendHeading",
                label: "Weekend heading",
              },
              {
                type: "string",
                name: "weekendDescription",
                label: "Weekend description",
                ui: { component: "textarea" },
              },
              { type: "image", name: "weekendImage", label: "Weekend image" },
              {
                type: "object",
                name: "events",
                label: "Upcoming events",
                list: true,
                ui: { itemProps: (item) => ({ label: item.title }) },
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Event name",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "date",
                    label: "Date or date range",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "time",
                    label: "Time (include time zone)",
                    required: true,
                  },
                  { type: "string", name: "location", label: "Location" },
                  {
                    type: "string",
                    name: "description",
                    label: "Simple description",
                    ui: { component: "textarea" },
                  },
                  {
                    type: "string",
                    name: "contactName",
                    label: "Contact person or team",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "contactUrl",
                    label: "Contact link (https://, mailto: or tel:)",
                  },
                ],
              },
              {
                type: "boolean",
                name: "testimonialsApproved",
                label:
                  "Testimonials are approved for publication (removes sample labels)",
              },
              {
                type: "object",
                name: "testimonials",
                label: "Text testimonials",
                list: true,
                fields: [
                  {
                    type: "string",
                    name: "quote",
                    label: "Quote",
                    required: true,
                    ui: { component: "textarea" },
                  },
                  {
                    type: "string",
                    name: "name",
                    label: "Participant name",
                    required: true,
                  },
                ],
              },
              {
                type: "object",
                name: "videos",
                label: "Video testimonials",
                list: true,
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Video title",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "url",
                    label: "Video link (leave empty for placeholder)",
                  },
                  { type: "image", name: "poster", label: "Preview image" },
                ],
              },
              { type: "rich-text", name: "body", label: "Body", isBody: true },
            ],
          },
          {
            name: "circles",
            label: "Circles",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Hero heading",
                required: true,
              },
              {
                type: "string",
                name: "description",
                label: "Introduction / search description",
                ui: { component: "textarea" },
              },
              {
                type: "image",
                name: "heroImage",
                label: "Hero background image",
                required: true,
              },
              {
                type: "object",
                name: "howItWorks",
                label: "How I-Groups work",
                list: true,
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Heading",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    required: true,
                    ui: { component: "textarea" },
                  },
                ],
              },
              {
                type: "object",
                name: "rounds",
                label: "Meeting rounds",
                list: true,
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Heading",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    required: true,
                    ui: { component: "textarea" },
                  },
                ],
              },
              {
                type: "object",
                name: "coordinators",
                label: "Island coordinators",
                list: true,
                ui: {
                  itemProps: (item) => ({
                    label: item.island || "Island coordinator",
                  }),
                },
                fields: [
                  {
                    type: "string",
                    name: "island",
                    label: "Island",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "name",
                    label: "Coordinator name",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "email",
                    label: "Email address",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "phone",
                    label: "Phone number",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "sourceUrl",
                    label: "Public coordinator listing URL",
                    required: true,
                  },
                ],
              },
            ],
          },
          {
            name: "weekend",
            label: "Weekend",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Hero heading",
                required: true,
              },
              {
                type: "string",
                name: "description",
                label: "Hero description",
                ui: { component: "textarea" },
              },
              {
                type: "image",
                name: "heroImage",
                label: "Hero photograph",
                required: true,
              },
              {
                type: "image",
                name: "connectionImage",
                label: "Connection photograph",
                required: true,
              },
              {
                type: "image",
                name: "landscapeImage",
                label: "Landscape photograph",
                required: true,
              },
              {
                type: "string",
                name: "contactUrl",
                label: "Conversation / contact URL",
              },
              {
                type: "string",
                name: "registrationUrl",
                label:
                  "Confirmed registration URL (leave empty until available)",
              },
              { type: "string", name: "dates", label: "Weekend dates" },
              { type: "string", name: "location", label: "Venue / location" },
              { type: "string", name: "cost", label: "Registration cost" },
              { type: "string", name: "status", label: "Registration status" },
              {
                type: "object",
                name: "weekendContacts",
                label: "Weekend contacts",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item.name || "New contact" }),
                },
                fields: [
                  {
                    type: "string",
                    name: "name",
                    label: "Name",
                    required: true,
                  },
                  { type: "string", name: "location", label: "Location" },
                  { type: "image", name: "photo", label: "Photo" },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    ui: { component: "textarea" },
                  },
                  { type: "string", name: "phone", label: "Phone" },
                  { type: "string", name: "email", label: "Email" },
                ],
              },
              {
                type: "string",
                name: "practicalLogistics",
                label: "Logistics highlights",
                list: true,
              },
              {
                type: "string",
                name: "practicalCosts",
                label: "Cost highlights",
                list: true,
              },
              {
                type: "string",
                name: "recognition",
                label: "Recognition statements",
                list: true,
              },
              {
                type: "object",
                name: "benefits",
                label: "Possible benefits",
                list: true,
                fields: [
                  { type: "string", name: "title", label: "Heading" },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    ui: { component: "textarea" },
                  },
                ],
              },
              {
                type: "string",
                name: "storiesHeading",
                label: "Stories section heading",
                required: true,
              },
              {
                type: "object",
                name: "stories",
                label: "Video stories",
                list: true,
                ui: {
                  itemProps: (item) => ({
                    label: item.title || "New video story",
                  }),
                },
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Video caption",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "vimeoId",
                    label: "Vimeo video ID",
                    required: true,
                    description:
                      "The number in the Vimeo URL, for example 1144403915 from https://vimeo.com/1144403915.",
                    ui: {
                      validate: (value) =>
                        /^\d+$/.test(value || "")
                          ? undefined
                          : "Enter the numeric Vimeo video ID.",
                    },
                  },
                ],
              },
              {
                type: "object",
                name: "logistics",
                label: "What to expect",
                list: true,
                fields: [
                  { type: "string", name: "title", label: "Heading" },
                  {
                    type: "string",
                    name: "description",
                    label: "Details",
                    ui: { component: "textarea" },
                  },
                ],
              },
              {
                type: "object",
                name: "faqs",
                label: "Frequently asked questions",
                list: true,
                fields: [
                  { type: "string", name: "question", label: "Question" },
                  {
                    type: "string",
                    name: "answer",
                    label: "Answer",
                    ui: { component: "textarea" },
                  },
                  {
                    type: "string",
                    name: "confirmation",
                    label: "Policy confirmation note (clear after approval)",
                  },
                ],
              },
            ],
          },
          {
            name: "contact",
            label: "Contact",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Heading",
                required: true,
              },
              {
                type: "string",
                name: "description",
                label: "Introduction / search description",
                ui: { component: "textarea" },
              },
              {
                type: "string",
                name: "email",
                label: "Team email address",
                required: true,
              },
              {
                type: "string",
                name: "emailHeading",
                label: "Email section heading",
                required: true,
              },
              {
                type: "string",
                name: "emailDescription",
                label: "Email section description",
                required: true,
                ui: { component: "textarea" },
              },
            ],
          },
          {
            name: "faq",
            label: "FAQ",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Heading",
                required: true,
              },
              {
                type: "string",
                name: "description",
                label: "Introduction / search description",
                ui: { component: "textarea" },
              },
              {
                type: "object",
                name: "questions",
                label: "Questions and answers",
                list: true,
                ui: {
                  itemProps: (item) => ({
                    label: item.question || "New question",
                  }),
                },
                fields: [
                  {
                    type: "string",
                    name: "question",
                    label: "Question",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "answer",
                    label: "Answer",
                    required: true,
                    description:
                      'Put each paragraph on its own line. Start a line with "- " for a bullet point.',
                    ui: { component: "textarea" },
                  },
                ],
              },
            ],
          },
          {
            name: "getInvolved",
            label: "Get Involved",
            fields: [
              {
                type: "string",
                name: "title",
                label: "Page title",
                isTitle: true,
                required: true,
              },
              {
                type: "string",
                name: "heading",
                label: "Heading",
                required: true,
              },
              {
                type: "string",
                name: "description",
                label: "Introduction / search description",
                ui: { component: "textarea" },
              },
              {
                type: "string",
                name: "pathsHeading",
                label: "Community paths heading",
                required: true,
              },
              {
                type: "object",
                name: "paths",
                label: "Ways to get involved",
                list: true,
                ui: {
                  itemProps: (item) => ({ label: item.title || "New path" }),
                },
                fields: [
                  {
                    type: "string",
                    name: "title",
                    label: "Heading",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    ui: { component: "textarea" },
                  },
                  {
                    type: "string",
                    name: "label",
                    label: "Link label",
                    required: true,
                  },
                  {
                    type: "string",
                    name: "url",
                    label: "Link URL",
                    required: true,
                  },
                ],
              },
              {
                type: "string",
                name: "contactHeading",
                label: "Contact heading",
                required: true,
              },
              {
                type: "string",
                name: "contactDescription",
                label: "Contact description",
                ui: { component: "textarea" },
              },
              { type: "string", name: "contactUrl", label: "Contact URL" },
            ],
          },
        ],
      },
    ],
  },
});
