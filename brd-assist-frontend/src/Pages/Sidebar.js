import React from "react";
import "./Sidebar.css";

// SVG Icons
const ChevronDown = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const ChevronRight = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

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

const MoreIcon = () => (
  <svg
    className="icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

const Sidebar = ({ expandedItems, toggleExpand }) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>BRD Assist</h1>
        <MoreIcon className="icon-button" />
      </div>

      <div className="search-container">
        <SearchIcon />
        <input type="text" placeholder="Search" className="search-input" />
      </div>

      <div className="sidebar-tree">
        <div className="tree-item">
          {/* <button onClick={() => toggleExpand("DOTA")} className="tree-button">
            {expandedItems.DOTA ? <ChevronDown /> : <ChevronRight />}
            <span>Customer Relationship Management (CRM)</span>
          </button> */}
          {/* {expandedItems.DOTA && ( */}
          <div className="tree-children">
            <div className="tree-leaf">
              <span>Sales and Order Management</span>
            </div>
            <div className="tree-leaf">
              <span>Supply Chain and Inventory Management</span>
            </div>
            <div className="tree-leaf">
              <span>Finance and Accounting Systems</span>
            </div>
            <div className="tree-leaf selected">
              <span>Customer Relationship Management</span>
            </div>
            <div className="tree-leaf">
              <span>Marketing Automation</span>
            </div>
            {/* <div className="tree-item">
                <button
                  onClick={() => toggleExpand("Boundary")}
                  className="tree-button"
                >
                  {expandedItems.Boundary ? <ChevronDown /> : <ChevronRight />}
                  <span>Supply Chain and Inventory Management</span>
                </button>

                {expandedItems.Boundary && (
                  <div className="tree-children">
                    <button
                      onClick={() => toggleExpand("OTC")}
                      className="tree-button"
                    >
                      {expandedItems.OTC ? <ChevronDown /> : <ChevronRight />}
                      <span>Finance and Accounting Systems</span>
                    </button>

                    {expandedItems.OTC && (
                      <div className="tree-children">
                        <div className="tree-leaf">Marketing Automation</div>
                        <div className="tree-leaf">Marketing Automation</div>
                        <div className="tree-leaf selected">
                          <span>Human Resources Management</span>
                          <span className="badge">40</span>
                        </div>
                        <div className="tree-leaf">Other</div>
                      </div>
                    )}
                  </div>
                )}
              </div> */}
          </div>
          {/* )} */}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
