/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */

// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    {
      type: "category",
      label: "Introduction",
      link: {
        type: "doc",
        id: "introduction/get-started",
      },
      items: ["introduction/development", "introduction/contributing"],
    },
    {
      type: "category",
      label: "Codebase",
      items: ["codebase/json-schema", "codebase/frames"],
    },
    {
      type: "category",
      label: "@studyboard/studyboard",
      collapsed: false,
      items: [
        "@studyboard/studyboard/installation",
        "@studyboard/studyboard/integration",
        "@studyboard/studyboard/customizing-styles",
        {
          type: "category",
          label: "API",
          link: {
            type: "doc",
            id: "@studyboard/studyboard/api/api-intro",
          },
          items: [
            {
              type: "category",
              label: "Props",
              link: {
                type: "doc",
                id: "@studyboard/studyboard/api/props/props",
              },
              items: [
                "@studyboard/studyboard/api/props/initialdata",
                "@studyboard/studyboard/api/props/studyboard-api",
                "@studyboard/studyboard/api/props/render-props",
                "@studyboard/studyboard/api/props/ui-options",
              ],
            },
            {
              type: "category",
              label: "Children Components",
              link: {
                type: "doc",
                id: "@studyboard/studyboard/api/children-components/children-components-intro",
              },
              items: [
                "@studyboard/studyboard/api/children-components/main-menu",
                "@studyboard/studyboard/api/children-components/welcome-screen",
                "@studyboard/studyboard/api/children-components/sidebar",
                "@studyboard/studyboard/api/children-components/footer",
                "@studyboard/studyboard/api/children-components/live-collaboration-trigger",
              ],
            },
            {
              type: "category",
              label: "Utils",
              link: {
                type: "doc",
                id: "@studyboard/studyboard/api/utils/utils-intro",
              },
              items: [
                "@studyboard/studyboard/api/utils/export",
                "@studyboard/studyboard/api/utils/restore",
              ],
            },
            "@studyboard/studyboard/api/constants",
            "@studyboard/studyboard/api/studyboard-element-skeleton",
          ],
        },
        "@studyboard/studyboard/faq",
        "@studyboard/studyboard/development",
      ],
    },
    {
      type: "category",
      label: "Mermaid to StudyBoard",
      link: {
        type: "doc",
        id: "@studyboard/mermaid-to-studyboard/installation",
      },
      items: [
        "@studyboard/mermaid-to-studyboard/api",
        "@studyboard/mermaid-to-studyboard/development",
        {
          type: "category",
          label: "Codebase",
          link: {
            type: "doc",
            id: "@studyboard/mermaid-to-studyboard/codebase/codebase",
          },
          items: [
            {
              type: "category",
              label: "How Parser works under the hood?",
              link: {
                type: "doc",
                id: "@studyboard/mermaid-to-studyboard/codebase/parser/parser",
              },
              items: [
                "@studyboard/mermaid-to-studyboard/codebase/parser/flowchart",
              ],
            },
            "@studyboard/mermaid-to-studyboard/codebase/new-diagram-type",
          ],
        },
      ],
    },
  ],
};

module.exports = sidebars;
