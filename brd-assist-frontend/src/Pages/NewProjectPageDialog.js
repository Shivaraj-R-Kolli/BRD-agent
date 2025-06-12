import React, { useState } from "react";
import "./NewProjectPageDialog.css";
import axios from "axios";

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

const NewProjectPageDialog = ({ onClose }) => {
  const [projectName, setProjectName] = useState("");
  const [additionalContent, setAdditionalContent] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);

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

  const handleModifyProject = async () => {
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <label>Project Name</label>
          <button onClick={onClose} className="close-button">
            <CloseIcon />
          </button>
        </div>
        <div className="modal-body">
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
            onClick={handleModifyProject}
            className="create-project-button"
          >
            Modify Project
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewProjectPageDialog;
