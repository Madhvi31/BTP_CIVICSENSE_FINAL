// // import React, { useState } from "react";
// // import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

// // // --- Sub-component for the pop-up/modal ---
// // const WhyRecommendedModal = ({ recommendation, onClose }) => {
// //   const isTrusted = recommendation.integrity === "Trusted";
// //   const rec = recommendation.whyRecommended;

// //   return (
// //     <div className="modal-overlay" onClick={onClose}>
// //       <div className="modal-content" onClick={(e) => e.stopPropagation()}>
// //         {" "}
// //         {/* Prevents closing when clicking inside */}
// //         <h3>Why this was recommended</h3>
// //         <div className="modal-checks">
// //           {isTrusted && rec && (
// //             <>
// //               <p>
// //                 <FaCheckCircle className="check-icon green-icon" /> **
// //                 {rec.semanticSimilarity}%** similiarity with your profile
// //               </p>
// //               <p>
// //                 <FaCheckCircle className="check-icon green-icon" /> Source
// //                 Integrity: **{rec.source}**
// //               </p>
// //               <p>
// //                 <FaCheckCircle className="check-icon green-icon" /> **
// //                 {rec.recency}**
// //               </p>
// //             </>
// //           )}
// //           {recommendation.whyNot && (
// //             <p className="low-integrity-note">
// //               <FaExclamationCircle className="warning-icon orange-icon" /> **
// //               {recommendation.whyNot}**
// //             </p>
// //           )}
// //         </div>
// //         <div className="recommended-comment-text">
// //           <p>{recommendation.text}</p>
// //         </div>
// //         <div className="modal-actions">
// //           <button className="btn discard-btn">
// //             Discard & Blacklist Comment
// //           </button>
// //           <button className="btn close-btn" onClick={onClose}>
// //             Close
// //           </button>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // };

// // // --- Sub-component for a single recommendation card ---
// // const RecommendationCard = ({ rec, onShowModal }) => {
// //   const isTrusted = rec.integrity === "Trusted";

// //   return (
// //     <div
// //       className={`recommendation-card ${
// //         isTrusted ? "trusted" : "low-integrity"
// //       }`}
// //     >
// //       <div className="header-info">
// //         {isTrusted ? (
// //           <FaCheckCircle className="check-icon small green-icon" />
// //         ) : (
// //           <FaExclamationCircle className="warning-icon small orange-icon" />
// //         )}

// //         {/* Only show Relevance for Trusted */}
// //         <strong className="integrity-status">
// //           {rec.integrity} {isTrusted ? `- ${rec.relevance}% Relevant` : ""}
// //         </strong>
// //       </div>

// //       <p className="comment-text">{rec.text}</p>

// //       <div className="card-footer">
// //         <span className="topic-tag">Topic: {rec.topic}</span>
// //         {isTrusted && rec.whyRecommended ? (
// //           <button className="btn why-btn" onClick={() => onShowModal(rec)}>
// //             Why Recommended
// //           </button>
// //         ) : (
// //           <div className="why-not-box">
// //             <p className="why-not-text">
// //               <FaExclamationCircle className="warning-icon small orange-icon" />
// //               {rec.whyNot || "Low Integrity Score"}
// //             </p>
// //           </div>
// //         )}
// //       </div>
// //     </div>
// //   );
// // };

// // // --- Main component for the Recommendations Screen ---
// // const RecommendationsScreen = ({ data, onGoBack, onExploreVisualizations }) => {
// //   const [selectedRec, setSelectedRec] = useState(null);

// //   return (
// //     <div className="screen recommendations-screen">
// //       <button onClick={onGoBack} className="back-btn">
// //         ← Back to Input
// //       </button>

// //       <h2>Recommended for You</h2>

// //       <p className="based-on-comment">
// //         Based on your comment: **"{data.userComment}"**
// //       </p>

// //       <div className="recommendations-grid">
// //         {data.recommendations.map((rec) => (
// //           <RecommendationCard
// //             key={rec.id}
// //             rec={rec}
// //             onShowModal={setSelectedRec}
// //           />
// //         ))}
// //       </div>

// //       <button className="btn explore-btn" onClick={onExploreVisualizations}>
// //         Explore Visualizations
// //       </button>

// //       {selectedRec && (
// //         <WhyRecommendedModal
// //           recommendation={selectedRec}
// //           onClose={() => setSelectedRec(null)}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // export default RecommendationsScreen;

// import React, { useState } from "react";
// import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

// // --- Sub-component for the pop-up/modal ---
// const WhyRecommendedModal = ({ recommendation, onClose }) => {
//   const isTrusted = recommendation.integrity === "Trusted";
//   const rec = recommendation.whyRecommended;

//   return (
//     <div className="modal-overlay" onClick={onClose}>
//       <div className="modal-content" onClick={(e) => e.stopPropagation()}>
//         {" "}
//         {/* Prevents closing when clicking inside */}
//         <h3>Why this was recommended</h3>
//         <div className="modal-checks">
//           {isTrusted && rec && (
//             <>
//               <p>
//                 <FaCheckCircle className="check-icon green-icon" /> **
//                 {rec.semanticSimilarity}%** similiarity with your profile
//               </p>
//               <p>
//                 <FaCheckCircle className="check-icon green-icon" /> Source
//                 Integrity: **{rec.source}**
//               </p>
//               <p>
//                 <FaCheckCircle className="check-icon green-icon" /> **
//                 {rec.recency}**
//               </p>
//             </>
//           )}
//           {recommendation.whyNot && (
//             <p className="low-integrity-note">
//               <FaExclamationCircle className="warning-icon orange-icon" /> **
//               {recommendation.whyNot}**
//             </p>
//           )}
//         </div>
//         <div className="recommended-comment-text">
//           <p>{recommendation.text}</p>
//         </div>
//         <div className="modal-actions">
//           <button className="btn discard-btn">
//             Discard & Blacklist Comment
//           </button>
//           <button className="btn close-btn" onClick={onClose}>
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// // --- Sub-component for a single recommendation card ---
// const RecommendationCard = ({ rec, onShowModal }) => {
//   const isTrusted = rec.integrity === "Trusted";

//   return (
//     <div
//       className={`recommendation-card ${
//         isTrusted ? "trusted" : "low-integrity"
//       }`}
//     >
//       <div className="header-info">
//         {isTrusted ? (
//           <FaCheckCircle className="check-icon small green-icon" />
//         ) : (
//           <FaExclamationCircle className="warning-icon small orange-icon" />
//         )}

//         {/* Only show Relevance for Trusted */}
//         <strong className="integrity-status">
//           {rec.integrity} {isTrusted ? `- ${rec.relevance}% Relevant` : ""}
//         </strong>
//       </div>

//       <p className="comment-text">{rec.text}</p>

//       <div className="card-footer">
//         <span className="topic-tag">Topic: {rec.topic}</span>
//         {isTrusted && rec.whyRecommended ? (
//           <button className="btn why-btn" onClick={() => onShowModal(rec)}>
//             Why Recommended
//           </button>
//         ) : (
//           <div className="why-not-box">
//             <p className="why-not-text">
//               <FaExclamationCircle className="warning-icon small orange-icon" />
//               {rec.whyNot || "Low Integrity Score"}
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// // --- Main component for the Recommendations Screen ---
// const RecommendationsScreen = ({ data, onGoBack, onExploreVisualizations }) => {
//   const [selectedRec, setSelectedRec] = useState(null);

//   return (
//     <div className="screen recommendations-screen">
//       <button onClick={onGoBack} className="back-btn">
//         ← Back to Input
//       </button>

//       <h2>Recommended for You</h2>

//       <p className="based-on-comment">
//         Based on your comment: **"{data.userComment}"**
//       </p>

//       <div className="recommendations-grid">
//         {data.recommendations.map((rec) => (
//           <RecommendationCard
//             key={rec.id}
//             rec={rec}
//             onShowModal={setSelectedRec}
//           />
//         ))}
//       </div>

//       <button className="btn explore-btn" onClick={onExploreVisualizations}>
//         Explore Visualizations
//       </button>

//       {selectedRec && (
//         <WhyRecommendedModal
//           recommendation={selectedRec}
//           onClose={() => setSelectedRec(null)}
//         />
//       )}
//     </div>
//   );
// };

// export default RecommendationsScreen;

import React, { useState } from "react";
import "./RecommendationsScreen.css";
import { FaCheckCircle, FaExclamationCircle, FaTrash, FaArrowLeft, FaChartBar } from "react-icons/fa";

// --- Sub-component for the pop-up/modal ---
const WhyRecommendedModal = ({ recommendation, onClose }) => {
  const isTrusted = recommendation.integrity === "Trusted";
  const rec = recommendation.whyRecommended;

  const handleDiscard = () => {
    // Placeholder for future API integration
    alert(`Comment #${recommendation.id} marked for blacklist.`);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h3>Why this was recommended</h3>
        
        <div className="modal-checks">
          {isTrusted && rec ? (
            <>
              <p>
                <FaCheckCircle className="check-icon green-icon" />{" "}
                {/* Parsed, absolute value, divided by 10, and formatted to 1 decimal */}
                <strong>{(Math.abs(parseFloat(rec.semanticSimilarity)))}%</strong> similarity with your profile
              </p>
              <p>
                <FaCheckCircle className="check-icon green-icon" /> Source Integrity:{" "}
                <strong>{rec.source}</strong>
              </p>
              <p>
                <FaCheckCircle className="check-icon green-icon" /> Posted:{" "}
                <strong>{rec.recency}</strong>
              </p>
            </>
          ) : (
             <p className="low-integrity-note">
               <FaExclamationCircle className="warning-icon orange-icon" />{" "}
               <strong>{recommendation.whyNot || "Low Integrity Score"}</strong>
             </p>
          )}
        </div>

        <div className="recommended-comment-text">
          <p>"{recommendation.text}"</p>
        </div>

        <div className="modal-actions">
          <button className="btn discard-btn" onClick={handleDiscard}>
            <FaTrash style={{ marginRight: "8px" }} /> Discard & Blacklist
          </button>
          <button className="btn close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Sub-component for a single recommendation card ---
const RecommendationCard = ({ rec, onShowModal }) => {
  const isTrusted = rec.integrity === "Trusted";

  return (
    <div className={`recommendation-card ${isTrusted ? "trusted" : "low-integrity"}`}>
      <div className="header-info">
        {isTrusted ? (
          <FaCheckCircle className="check-icon small green-icon" />
        ) : (
          <FaExclamationCircle className="warning-icon small orange-icon" />
        )}

        <strong className="integrity-status">
          {/* DIVIDED BY 10, ABSOLUTE VALUE, AND FORMATTED TO 1 DECIMAL PLACE - NO DASH */}
          {rec.integrity} {isTrusted ? ` ${(Math.abs(Number(rec.relevance)))}% Match` : ""}
        </strong>
      </div>

      <p className="comment-text">"{rec.text}"</p>

      <div className="card-footer">
        <span className="topic-tag">{rec.topic}</span>
        
        {isTrusted && rec.whyRecommended ? (
          <button className="btn why-btn" onClick={() => onShowModal(rec)}>
            Why Recommended?
          </button>
        ) : (
          <div className="why-not-box">
             <small className="why-not-text">
               Filtered due to: {rec.whyNot || "Low Integrity"}
             </small>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main component ---
const RecommendationsScreen = ({ data, onGoBack, onExploreVisualizations }) => {
  const [selectedRec, setSelectedRec] = useState(null);

  // Destructure for cleaner access
  const { userComment, predictedTopic, predictedIntegrity, recommendations } = data;

  return (
    <div className="screen recommendations-screen">
      
      {/* 1. Header & Navigation */}
      <div className="screen-header">
         <button onClick={onGoBack} className="back-btn">
            <FaArrowLeft /> Back to Input
         </button>
      </div>

      {/* 2. User Input Analysis Report */}
      <div className="analysis-summary-card">
        <h3>Analysis Report</h3>
        <div className="analysis-grid">
            <div className="analysis-item">
                <span className="label">Your Topic</span>
                <span className="value highlight-topic">{predictedTopic}</span>
            </div>
            <div className="analysis-item">
                <span className="label">Integrity Score</span>
                <span className={`value integrity-badge ${predictedIntegrity.value.toLowerCase()}`}>
                    {predictedIntegrity.value} ({predictedIntegrity.score}%)
                </span>
            </div>
        </div>
        <div className="user-comment-preview">
            <small>Analyzing comment: "<strong>{userComment}</strong>"</small>
        </div>
      </div>

      <hr className="divider"/>

      {/* 3. Recommendations List */}
      <div className="recommendations-section">
        <h3>Similar Civic Comments</h3>
        <p className="subtitle">
            Found <strong>{recommendations.length}</strong> relevant comments from our database.
        </p>

        <div className="recommendations-grid">
            {recommendations.map((rec) => (
            <RecommendationCard
                key={rec.id}
                rec={rec}
                onShowModal={setSelectedRec}
            />
            ))}
        </div>
      </div>

      {/* 4. Footer Actions */}
      <div className="footer-actions">
        <button className="btn explore-btn" onClick={onExploreVisualizations}>
          Explore Visualizations <FaChartBar style={{marginLeft: '8px'}}/>
        </button>
      </div>

      {/* 5. Modal */}
      {selectedRec && (
        <WhyRecommendedModal
          recommendation={selectedRec}
          onClose={() => setSelectedRec(null)}
        />
      )}
    </div>
  );
};

export default RecommendationsScreen;

