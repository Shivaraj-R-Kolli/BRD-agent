// products.js
export const MUI_X_PRODUCTS = [
  {
    id: "grid",
    label: "Grid",
    children: [
      {
        id: "grid-level2-1",
        label: "Level 2 - Item 1",
        children: [
          {
            id: "grid-level3-1",
            label: "Level 3 - Item 1",
            children: [
              { id: "grid-level4-1", label: "Level 4 - Item 1" },
              { id: "grid-level4-2", label: "Level 4 - Item 2" },
            ],
          },
          {
            id: "grid-level3-2",
            label: "Level 3 - Item 2",
            children: [
              { id: "grid-level4-3", label: "Level 4 - Item 3" },
              { id: "grid-level4-4", label: "Level 4 - Item 4" },
            ],
          },
        ],
      },
      {
        id: "grid-level2-2",
        label: "Level 2 - Item 2",
        children: [
          {
            id: "grid-level3-3",
            label: "Level 3 - Item 3",
            children: [
              { id: "grid-level4-5", label: "Level 4 - Item 5" },
              { id: "grid-level4-6", label: "Level 4 - Item 6" },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "pickers",
    label: "Pickers",
    children: [
      {
        id: "pickers-level2-1",
        label: "Level 2 - Item 1",
        children: [
          {
            id: "pickers-level3-1",
            label: "Level 3 - Item 1",
            children: [
              { id: "pickers-level4-1", label: "Level 4 - Item 1" },
              { id: "pickers-level4-2", label: "Level 4 - Item 2" },
            ],
          },
        ],
      },
    ],
  },
];
