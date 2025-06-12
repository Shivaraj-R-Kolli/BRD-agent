import React, { useState } from "react";
import "./AllProjectsPage.css";
import { useNavigate } from "react-router-dom";

const SearchIcon = () => (
  <svg
    className="search-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
);

const PlusIcon = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const BackIcon = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const CloseIcon = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const NewProjectModal = ({ onClose }) => {
  const [projectName, setProjectName] = useState("");
  const [additionalContent, setAdditionalContent] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const navigate = useNavigate();

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  const handleFiles = (files) => {
    const newFiles = files.map((file) => file.name);
    setUploadedFiles([...uploadedFiles, ...newFiles]);
  };

  const handleCreateProject = async () => {
    try {
      // Read the BRD JSON file
      const response = await fetch("/brd_output.json");
      const brdData = await response.json();

      // Navigate to new project page with the data
      navigate("/new-project", {
        state: {
          brdData,
          projectName,
          additionalContent,
          uploadedFiles,
        },
      });

      onClose();
    } catch (error) {
      console.error("Error loading BRD data:", error);
    }
  };
  // const navigate = useNavigate();

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-title">
            <span>New Project</span>
          </div>
          <button onClick={onClose} className="close-button">
            <CloseIcon />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Project Name</label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="form-group">
            <label>Additional Content</label>
            <textarea
              value={additionalContent}
              onChange={(e) => setAdditionalContent(e.target.value)}
              placeholder="Use this space for any text which you feel is important and not covered in meeting notes"
              className="textarea-field"
            />
          </div>

          <div className="form-group">
            <label>File Upload</label>
            <div
              className="file-upload-area"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <p>Drag and drop your files here</p>
              <p>or</p>
              <label className="file-upload-button">
                Choose your files
                <input
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  style={{ display: "none" }}
                />
              </label>
            </div>
            {uploadedFiles.length > 0 && (
              <div className="uploaded-files">
                {uploadedFiles.map((fileName, index) => (
                  <div key={index} className="uploaded-file">
                    {fileName}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            className="create-project-button"
            onClick={() => navigate("/new-project")}
          >
            Create Project
          </button>
        </div>
      </div>
    </div>
  );
};

const AllProjectsPage = () => {
  const [showModal, setShowModal] = useState(false);
  const projectData = [
    { id: "BRD1", tag: "Tag", date: "Jan 2, 2024", creator: "Jane Doe" },
    { id: "BRD2", tag: "Tag", date: "Jan 20, 2024", creator: "Jane Doe" },
    { id: "BRD3", tag: "Tag", date: "Feb 12, 2024", creator: "Jane Doe" },
    { id: "BRD4", tag: "Tag", date: "Mar 28, 2024", creator: "Jane Doe" },
    { id: "BRD5", tag: "Tag", date: "April 10, 2024", creator: "Jane Doe" },
  ];

  return (
    <div className="main-content">
      <div className="content-header">
        <h2>All Projects</h2>
        <button
          className="new-project-button"
          onClick={() => setShowModal(true)}
        >
          <PlusIcon />
          New Project
        </button>
      </div>

      <div className="project-search">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search for projects"
          className="search-input"
        />
      </div>

      <div className="project-table">
        <div className="table-header">
          <div>Test Case</div>
          <div>Tag</div>
          <div>Date Created</div>
          <div>Created By</div>
        </div>

        {projectData.map((project) => (
          <div key={project.id} className="table-row">
            <div className="project-id">{project.id}</div>
            <div>{project.tag}</div>
            <div>{project.date}</div>
            <div>{project.creator}</div>
          </div>
        ))}
      </div>

      {showModal && <NewProjectModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default AllProjectsPage;
