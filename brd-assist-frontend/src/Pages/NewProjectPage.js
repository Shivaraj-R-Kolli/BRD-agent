import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./NewProjectPage.css";
import Dialog from "./NewProjectPageDialog";
import ReactMarkdown from "react-markdown";
//
import htmlDocx from "html-docx-js/dist/html-docx.js";
import { saveAs } from "file-saver";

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
//
export const exportToWord = (content, filename = "exported-document") => {
	// Create a complete HTML document with enhanced styling
	const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Exported Document</title>
      <style>
        body { 
          font-family: 'Arial', sans-serif; 
          max-width: 800px; 
          margin: 0 auto; 
          line-height: 1.6; 
          padding: 20px; 
        }
        h1 { color: #2c3e50; border-bottom: 2px solid #3498db; padding-bottom: 10px; }
        p { margin-bottom: 15px; }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 20px 0; 
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 12px; 
          text-align: left; 
        }
        th { background-color: #f2f2f2; }
      </style>
    </head>
    <body>
      ${content}
    </body>
    </html>
  `;

	// Convert to DOCX
	const converted = htmlDocx.asBlob(htmlContent);

	// Generate filename with current date
	const currentDate = new Date().toISOString().split("T")[0];
	const fullFilename = `${filename}_${currentDate}.docx`;

	// Save the file
	saveAs(converted, fullFilename);
};

// Usage example
const handleExport = () => {
	const sectionContent = document.querySelector(".section-cover").innerHTML;
	exportToWord(sectionContent, "my-document");
};

const NewProjectPage = () => {
	const location = useLocation();
	const { projectName } = location.state || {};
	const entities = location.state?.entities;

	const sectionOrder = [
		"Executive Summary",
		"Purpose",
		"Objectives",
		"Business Needs and Requirements",
		"Key Stakeholders",
		"Key Milestones with Timelines",
		"In Scope & Out Of Scope",
	];

	const [sections, setSections] = useState(
		sectionOrder
			.filter((key) => entities[key]) // Only include sections that exist in entities
			.map((key, index) => ({
				id: index + 1, // Add unique id
				title: key,
				content: entities[key]
					?.replace(new RegExp(`\\b${key}\\b`, "gi"), "")
					.trim(),
				isExpanded: true,
			}))
	);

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
		<div className="overall-conta iner">
			<div className="library">
				<div className="library-header">
					<h3>Inputs</h3>
					<input
						type="text"
						placeholder="Search"
						className="library-search-input"
					/>
				</div>
				<div className="justify">
					<div className="file-list">
						{["20240710", "20240820", "20240915", "20241010"].map(
							(date) => (
								<div key={date} className="file-item">
									<span>{date}_Meeting_Transcript.txt</span>
									<IconMoreHorizontal />
								</div>
							)
						)}
					</div>
					<div className="upload-section-container">
						<button
							className="upload-button"
							onClick={handleButtonClick}
						>
							Upload additional files
						</button>
						{showUploader && (
							<Dialog onClose={() => setShowUploader(false)} />
						)}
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
							<h1 className="title">
								Business Requirement Document: {projectName}
							</h1>
							<p className="subtitle">Review and edit content</p>
						</div>
						{mode === "view" ? (
							<div>
								<button
									className="button"
									onClick={() => setMode("edit")}
								>
									Edit
								</button>
								<button
									className="button primary"
									onClick={handleExport}
								>
									Export
								</button>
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
								<button
									className="button"
									onClick={() => setMode("view")}
								>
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
										onBlur={(e) =>
											handleTitleSave(
												section.id,
												e.target.value
											)
										}
										onKeyDown={(e) => {
											if (e.key === "Enter") {
												handleTitleSave(
													section.id,
													e.target.value
												);
											}
										}}
									/>
								) : (
									<h3 className="section-title">
										{section.title}
									</h3>
								)}
								{mode !== "view" && (
									<div className="action-icons">
										<div
											className="icon-wrapper"
											onClick={() =>
												handleSectionEdit(section.id)
											}
										>
											<IconEdit />
										</div>
										<div
											className="icon-wrapper"
											onClick={() =>
												handleSectionDelete(section.id)
											}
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
										const newSections = sections.map((s) =>
											s.id === section.id
												? {
														...s,
														content: e.target.value,
												  }
												: s
										);
										setSections(newSections);
									}}
								/>
							)}
							{mode === "view" && (
								<div className="section-content">
									<ReactMarkdown>
										{section.content}
									</ReactMarkdown>
								</div>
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
							<button
								onClick={confirmDelete}
								className="delete-button"
							>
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
