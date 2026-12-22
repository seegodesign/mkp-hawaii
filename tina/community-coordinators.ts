import type { Collection } from "tinacms";
import { linkError } from "../src/lib/page-paths";

export const communityCoordinators: Collection = {
  name: "communityCoordinators",
  label: "Community Coordinators",
  path: "content/settings",
  format: "json",
  match: { include: "community-coordinators" },
  ui: { allowedActions: { create: false, delete: false }, global: true },
  fields: [
    {
      type: "object",
      name: "coordinators",
      label: "Community coordinators",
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
          type: "number",
          name: "circleCount",
          label: "Active circle count",
          description: "Leave blank until confirmed. Locations do not determine the number of circles.",
          ui: {
            validate: (value) => value == null || (Number.isInteger(value) && value >= 0)
              ? undefined
              : "Enter a whole number of zero or more, or leave blank.",
          },
        },
        {
          type: "string",
          name: "locations",
          label: "General circle locations",
          description: "Enter place names, for example: Kihei, Wailuku, Haiku, and Upcountry. Leave blank until confirmed.",
          ui: { component: "textarea" },
        },
        {
          type: "object",
          name: "circles",
          label: "Named circles and schedules",
          list: true,
          ui: { itemProps: (item) => ({ label: item.name || "Circle" }) },
          fields: [
            { type: "string", name: "name", label: "Circle name", required: true },
            { type: "string", name: "location", label: "City or area", required: true },
            { type: "string", name: "schedule", label: "Schedule (include time zone)", required: true },
            {
              type: "boolean", name: "scheduleConfirmed", label: "Schedule confirmed as current",
              description: "Leave unchecked for listings from the previous site until the coordinator confirms them.",
            },
          ],
        },
        {
          type: "string",
          name: "name",
          label: "Coordinator name",
          required: true,
        },
        { type: "image", name: "photo", label: "Coordinator photo" },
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
          ui: { validate: (value) => linkError(value) },
        },
      ],
    },
  ],
};
