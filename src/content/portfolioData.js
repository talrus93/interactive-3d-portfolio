export const sections = [
  {
    id: "experience",
    label: "Employment",
  },
  {
    id: "projects",
    label: "Projects",
  },
  {
    id: "skills",
    label: "Skills",
  },
];

export const portfolioData = {
  1: {
    experience: {
      title: "Professional experience",

      description: "Experience information will appear here.",

      paragraphs: [
        "This section presents my professional background.",

        "My experience includes software development, automation and application integration.",

        "I am interested in developing scalable and maintainable software systems.",
      ],
    },
    projects: {
      title: "Selected projects",
      description: "Project information will appear here.",
    },
    skills: {
      title: "Technical skills",
      description: "Skills information will appear here.",
    },
  },

  2: {
    experience: {
      title: "Drawer 2 — Experience",
      description: "Sample experience content for Drawer 2.",
    },
    projects: {
      title: "Drawer 2 — Projects",
      description: "Sample project content for Drawer 2.",
    },
    skills: {
      title: "Drawer 2 — Skills",
      description: "Sample skills content for Drawer 2.",
    },
  },
  3: {
    experience: {
      title: "Drawer 3 — Experience",
      description: "Sample experience content for Drawer 3.",
    },
    projects: {
      title: "Drawer 3 — Projects",
      description: "Sample project content for Drawer 3.",
    },
    skills: {
      title: "Drawer 3 — Skills",
      description: "Sample skills content for Drawer 3.",
    },
  },
  4: {
    experience: {
      title: "Drawer 4 — Experience",
      description: "Sample experience content for Drawer 4.",
    },
    projects: {
      title: "Drawer 4 — Projects",
      description: "Sample project content for Drawer 4.",
    },
    skills: {
      title: "Drawer 4 — Skills",
      description: "Sample skills content for Drawer 4.",
    },
  },
};

export function getSectionContent(drawerNumber, sectionId) {
  return portfolioData[drawerNumber]?.[sectionId] ?? null;
}
