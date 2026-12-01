export const sections = [
  {
    id: "experience",
    label: "Experience",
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
};

export function getSectionContent(drawerNumber, sectionId) {
  return portfolioData[drawerNumber]?.[sectionId] ?? null;
}
