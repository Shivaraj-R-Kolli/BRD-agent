import React, { useState } from "react";
import "./AllProjectsPage.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Loader } from "lucide-react";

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
	const [isLoading, setIsLoading] = useState(false);
	const [progress, setProgress] = useState(0); // For progress tracking
	const [progressMessage, setProgressMessage] = useState(""); // Message for progress
	const [isIndeterminate, setIsIndeterminate] = useState(false);
	const navigate = useNavigate();

	const handleDragOver = (e) => {
		e.preventDefault();
	};

	const handleDrop = (e) => {
		e.preventDefault();
		const files = Array.from(e.dataTransfer.files);
		setUploadedFiles([...uploadedFiles, ...files]);
	};

	const handleFileSelect = (e) => {
		const files = Array.from(e.target.files);
		setUploadedFiles([...uploadedFiles, ...files]);
	};

	// const handleProgressUpdates = () => {
	//   setIsIndeterminate(false); // Set to determinate progress
	//   setProgress(0); // Start at 0
	//   setProgressMessage("Initializing...");

	//   let currentProgress = 0;
	//   const progressInterval = setInterval(() => {
	//     currentProgress += 10; // Increment progress by 10
	//     setProgress(currentProgress);

	//     // Update progress message dynamically
	//     if (currentProgress < 30) {
	//       setProgressMessage("Fetching scenarios...");
	//     } else if (currentProgress < 70) {
	//       setProgressMessage("Uploading files...");
	//     } else if (currentProgress < 100) {
	//       setProgressMessage("Finalizing...");
	//     }

	//     if (currentProgress >= 100) {
	//       clearInterval(progressInterval); // Clear interval when progress is complete
	//       setProgressMessage("Complete!");
	//     }
	//   }, 1000); // Update every second
	// };

	const handleCreateProject = async () => {
		setIsLoading(true);
		setProgress(0); // Start at 0%

		const formData = new FormData();
		formData.append("projectName", projectName);
		formData.append("additionalContent", additionalContent);

		uploadedFiles.forEach((file, index) => {
			formData.append(`file_${index}`, file);
		});

		try {
			const response = await axios.post(
				// "https://brdgeneration-hyaqcahxe8hqgth6.eastus-01.azurewebsites.net/upload",
				// brdgeneration-hyaqcahxe8hqgth6.eastus-01.azurewebsites.net
				"http://127.0.0.1:5000/upload",
				formData,
				{
					headers: {
						"Content-Type": "multipart/form-data",
					},
					// Track upload progress
					onUploadProgress: (progressEvent) => {
						const uploadPercentage = Math.round(
							(progressEvent.loaded /
								(progressEvent.total || 1)) *
								50
						);
						setProgress(uploadPercentage);
					},
					// Track download progress
					onDownloadProgress: (progressEvent) => {
						const downloadPercentage = Math.round(
							50 +
								(progressEvent.loaded / progressEvent.total) *
									50
						);
						if (downloadPercentage > 99) {
							setIsIndeterminate(true); // If progress stalls at 99%
						} else {
							setIsIndeterminate(false);
							setProgress(downloadPercentage);
						}
					},
				}
			);

			const { entities } = response.data;
			console.log("Entities from backend:", entities);

			setProgress(100); // Ensure it reaches 100%
			setIsLoading(false);
			// Navigate to the next page with the entities
			navigate("/new-project", { state: { projectName, entities } });

			onClose();
		} catch (error) {
			console.error("Error creating project:", error);
			setIsLoading(false);
			setProgress(0); // Reset on error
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
						<label>Additional Context</label>
						<textarea
							value={additionalContent}
							onChange={(e) =>
								setAdditionalContent(e.target.value)
							}
							placeholder="Provide additional context about documents being uploaded"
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
								<p>
									{uploadedFiles
										.map((file) => file.name)
										.join(", ")}
								</p>
							</div>
						)}
					</div>

					<button
						onClick={handleCreateProject}
						className="create-project-button"
					>
						{isLoading ? (
							<div className="modal-overlay2">
								<div className="modal-content2">
									<div className="progress-bar">
										<div
											className={`progress-fill ${
												isIndeterminate
													? "progress-indeterminate"
													: ""
											}`}
											style={{ width: `${progress}%` }}
										></div>
									</div>
									<p>
										{progress < 30
											? "Reading Documents"
											: progress < 60
											? "Extracting Content"
											: progress < 70
											? "Creating Project"
											: progress < 80
											? "Finalising"
											: "Complete!"}
									</p>
								</div>
							</div>
						) : (
							"Create Project"
						)}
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

			{showModal && (
				<NewProjectModal onClose={() => setShowModal(false)} />
			)}
		</div>
	);
};

export default AllProjectsPage;
