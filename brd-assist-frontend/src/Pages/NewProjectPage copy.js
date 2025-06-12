import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./NewProjectPage.css";
import Dialog from "./NewProjectPageDialog";

const IconChevronLeft = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const IconMoreHorizontal = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

const IconEdit = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);

const IconDelete = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 6h18" />
    <path d="M8 6l1-2h6l1 2" />
    <rect x="6" y="6" width="12" height="14" rx="2" ry="2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </svg>
);

const NewProjectPage = () => {
  const [sections, setSections] = useState([
    {
      id: 1,
      title: "Executive Summary",
      content:
        "The left-pointing magnifying glass is more commonly used to represent searching or investigation, while the right-pointing magnifying glass is less frequently used and may have different connotations depending on the context.",
      isExpanded: true,
    },
    {
      id: 2,
      title: "Project Overview",
      content:
        "The left-pointing magnifying glass is more commonly used to represent searching or investigation, while the right-pointing magnifying glass is less frequently used and may have different connotations depending on the context.",
      isExpanded: true,
    },
    {
      id: 3,
      title: "Objective and Scope",
      content:
        "The left-pointing magnifying glass is more commonly used to represent searching or investigation, while the right-pointing magnifying glass is less frequently used and may have different connotations depending on the context.",
      isExpanded: true,
    },
    {
      id: 4,
      title: "Business Needs and Background",
      content: "",
      isExpanded: true,
    },
    { id: 5, title: "Stakeholder Analysis", content: "", isExpanded: true },
    { id: 6, title: "Requirements Summary", content: "", isExpanded: true },
    { id: 7, title: "Detailed Requirements", content: "", isExpanded: true },
    { id: 8, title: "Use Cases and Scenarios", content: "", isExpanded: true },
    {
      id: 9,
      title: "Assumptions and Constraints",
      content: "hello this is content",
      isExpanded: true,
    },
  ]);

  const [mode, setMode] = useState("edit");
  const [editingSection, setEditingSection] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState(null);
  const [showUploader, setShowUploader] = useState(false);

  const handleButtonClick = () => {
    setShowUploader(true);
  };
  const handleSectionEdit = (id) => {
    setEditingSection(id);
  };

  const handleSectionDelete = (id) => {
    setSectionToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    const newSections = sections.filter(
      (section) => section.id !== sectionToDelete
    );
    setSections(newSections);
    setShowDeleteConfirm(false);
    setSectionToDelete(null);
  };

  const handleTitleSave = (id, newTitle) => {
    const newSections = sections.map((section) =>
      section.id === id ? { ...section, title: newTitle } : section
    );
    setSections(newSections);
    setEditingSection(null);
  };

  return (
    <div className="overall-container">
      <div className="library">
        <div className="library-header">
          <h3>Library</h3>
          <input
            type="text"
            placeholder="Search"
            className="library-search-input"
          />
        </div>
        <div className="justify">
          <div className="file-list">
            {["20240710", "20240820", "20240915", "20241010"].map((date) => (
              <div key={date} className="file-item">
                <span>{date}_Meeting_Transcript.txt</span>
                <IconMoreHorizontal />
              </div>
            ))}
          </div>
          <div>
            <button className="upload-button" onClick={handleButtonClick}>
              Upload additional files
            </button>
            {showUploader && <Dialog onClose={() => setShowUploader(false)} />}
          </div>
        </div>
      </div>

      <div className="main">
        <div className="header">
          <div className="breadcrumb">
            <span>BRD 1</span> / <span>Outline</span>
          </div>
          <div className="header-content">
            <div>
              <h1 className="title">BRD Outline</h1>
              <p className="subtitle">Review and edit section headers</p>
            </div>
            {mode === "view" ? (
              <div>
                <button className="button" onClick={() => setMode("populate")}>
                  Edit
                </button>
                <button className="button primary">Export</button>
              </div>
            ) : mode === "edit" ? (
              <div>
                <button
                  className="button primary"
                  onClick={() => setMode("view")}
                >
                  Populate
                </button>
              </div>
            ) : (
              <div>
                <button className="button" onClick={() => setMode("view")}>
                  Save
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="section-cover">
          {sections.map((section) => (
            <div key={section.id} className="section">
              <div className="section-header">
                {editingSection === section.id ? (
                  <input
                    type="text"
                    className="section-title-input"
                    defaultValue={section.title}
                    autoFocus
                    onBlur={(e) => handleTitleSave(section.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleTitleSave(section.id, e.target.value);
                      }
                    }}
                  />
                ) : (
                  <h3 className="section-title">{section.title}</h3>
                )}
                {mode !== "view" && (
                  <div className="action-icons">
                    <div
                      className="icon-wrapper"
                      onClick={() => handleSectionEdit(section.id)}
                    >
                      <IconEdit />
                    </div>
                    <div
                      className="icon-wrapper"
                      onClick={() => handleSectionDelete(section.id)}
                    >
                      <IconDelete />
                    </div>
                    <div className="icon-wrapper">
                      <IconMoreHorizontal />
                    </div>
                  </div>
                )}
              </div>
              {mode === "populate" && (
                <textarea
                  className="textarea"
                  placeholder="Enter content..."
                  value={section.content}
                  onChange={(e) => {
                    const newSections = [...sections];
                    const index = newSections.findIndex(
                      (s) => s.id === section.id
                    );
                    newSections[index] = {
                      ...section,
                      content: e.target.value,
                    };
                    setSections(newSections);
                  }}
                />
              )}
              {mode === "view" && (
                <div className="section-content">{section.content}</div>
              )}
            </div>
          ))}
        </div>

        <button
          className="add-section-button"
          disabled={mode === "view"}
          onClick={() =>
            setSections([
              ...sections,
              {
                id: sections.length + 1,
                title: `New Section ${sections.length + 1}`,
                content: "",
                isExpanded: true,
              },
            ])
          }
        >
          Add new section
        </button>
      </div>

      {showDeleteConfirm && (
        <div className="delete-modal-overlay">
          <div className="delete-modal">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this section?</p>
            <div className="delete-modal-buttons">
              <button onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </button>
              <button onClick={confirmDelete} className="delete-button">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewProjectPage;
