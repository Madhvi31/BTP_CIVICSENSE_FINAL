// import React, { useState } from "react";
// import "./App.css";
// import InputScreen from "./InputScreen";
// import RecommendationsScreen from "./RecommendationsScreen";
// import VisualizationsScreen from "./VisualizationsScreen";

// function App() {
//   const [screen, setScreen] = useState("input"); // 'input' or 'recommendations'
//   const [commentData, setCommentData] = useState(null);

//   // MOCK function to simulate the backend API call
//   const analyzeComment = async (comment) => {
//     // In a real app, you would make a fetch call to your FastAPI backend here.
//     // e.g., const response = await fetch('YOUR_FASTAPI_URL/analyze', { ... });

//     // Mock Model Output
//     const mockModelOutput = {
//       predictedTopic: "#UrbanPolicy",
//       predictedIntegrity: {
//         value: "Trusted",
//         score: 91,
//       },
//       // Mock Recommendations (Based on your image)
//       recommendations: [
//         {
//           id: 1,
//           integrity: "Trusted",
//           relevance: 92,
//           text: "The city council's latest green initiative aims to combat urban islands and increase community parks.",
//           topic: "#UrbanPolicyHigh",
//           whyRecommended: {
//             semanticSimilarity: 92,
//             source: "trusted user",
//             recency: "recent & relevant",
//           },
//         },
//         {
//           id: 2,
//           integrity: "Trusted",
//           relevance: 88,
//           text: "I've noticed a significant gardens since free a community tefck", // Text slightly garbled from image
//           topic: "#LocalImpactHigh",
//         },
//         {
//           id: 3,
//           integrity: "Trusted",
//           relevance: 88,
//           text: "I've noticed aily gardens sinca tol tefck", // Text slightly garbled from image
//           topic: "#LocalImpactHigh",
//         },
//         {
//           id: 4,
//           integrity: "Low",
//           relevance: null, // Relevance not shown for low integrity
//           text: "All politicians a corrupt, corrupt itisien policy a scam scam io money", // Text slightly garbled from image
//           topic: "#CivicEngagement",
//           whyNot: "Low Community score",
//         },
//       ],
//     };

//     // Store the results and switch to the recommendations screen
//     setCommentData({
//       userComment: comment,
//       ...mockModelOutput,
//     });
//     setScreen("recommendations");
//   };

//   return (
//     <div className="App">
//       <div className="app-container">
//         <header className="app-header">
//           <div className="logo-text">
//             <span role="img" aria-label="leaf">
//               🌿
//             </span>{" "}
//             CivicSense
//           </div>
//           <div className="menu-icon">☰</div>
//         </header>

//         <div className="content-box">
//           {screen === "input" && <InputScreen onAnalyze={analyzeComment} />}

//           {screen === "recommendations" && commentData && (
//             <RecommendationsScreen
//               data={commentData}
//               onGoBack={() => setScreen("input")}
//               onExploreVisualizations={() => setScreen("visualizations")}
//             />
//           )}

//           {screen === "visualizations" && (
//             <VisualizationsScreen
//               onGoBack={() => setScreen("recommendations")}
//             />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default App;
import React, { useState } from "react";
import "./App.css";
import InputScreen from "./InputScreen";
import RecommendationsScreen from "./RecommendationsScreen";
import VisualizationsScreen from "./VisualizationsScreen";

// Import the API functions
import { analyzeComment, getRecommendations } from "./api";

function App() {
  const [screen, setScreen] = useState("input"); // 'input', 'recommendations', 'visualizations'
  const [commentData, setCommentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // REAL function to call the FastAPI backend
  const handleAnalyzeComment = async (commentText) => {
    if (!commentText.trim()) return;

    setLoading(true);
    setError(null);

    try {
      console.log("1. Sending comment to backend:", commentText);

      // --- STEP 1: Get Topic & Integrity Analysis ---
      const analysisResult = await analyzeComment(commentText);
      console.log("Analysis Result:", analysisResult);

      // --- STEP 2: Get Recommendations ---
      const recsResponse = await getRecommendations(commentText);
      console.log("Recommendations Result:", recsResponse);

      // --- STEP 3: Map Backend Data to Frontend UI Structure ---
      // The backend returns raw data; we format it to match what RecommendationsScreen expects.
      
      const formattedData = {
        userComment: commentText,
        predictedTopic: `#${analysisResult.topic}`, // Add hashtag
        predictedIntegrity: {
          value: mapIntegrityLabel(analysisResult.integrity), // Map 'Clean' -> 'Trusted'
          score: Math.round(analysisResult.integrity_confidence * 100),
        },
        recommendations: recsResponse.recommendations.map((rec) => ({
          id: rec.comment_id,
          integrity: rec.integrity_label, // 'Trusted' or 'Low' from backend
          relevance: Math.round(rec.similarity_score * 100),
          text: rec.comment_text,
          topic: `#${rec.topic}`,
          // Map the explanation object
          whyRecommended: rec.integrity_label === 'Trusted' ? {
            semanticSimilarity: rec.explanation.user_similarity, // e.g., "92%"
            source: rec.explanation.source_user_integrity,       // e.g., "trusted"
            recency: rec.explanation.review_time                 // e.g., "2023-10-12"
          } : null,
          whyNot: rec.integrity_label !== 'Trusted' ? "Low Source Integrity" : null
        })),
      };

      // Store results and switch screen
      setCommentData(formattedData);
      setScreen("recommendations");

    } catch (err) {
      console.error("Full Error Object:", err);
      setError("Failed to connect to the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  // Helper to map backend labels (Clean/Abusive) to UI labels (Trusted/Low)
  const mapIntegrityLabel = (label) => {
    if (label === 'Clean') return 'Trusted';
    if (label === 'Abusive' || label === 'Spam') return 'Low';
    return label;
  };

  return (
    <div className="App">
      <div className="app-container">
        <header className="app-header">
          <div className="logo-text">
            <span role="img" aria-label="leaf">
              🌿
            </span>{" "}
            CivicSense
          </div>
          <div className="menu-icon">☰</div>
        </header>

        <div className="content-box">
          {/* Show Error if any */}
          {error && <div className="error-banner" style={{backgroundColor: '#ffebee', color: '#c62828', padding: '10px', textAlign: 'center'}}>{error}</div>}

          {/* INPUT SCREEN */}
          {screen === "input" && (
            <InputScreen 
              onAnalyze={handleAnalyzeComment} 
              isLoading={loading} // Pass loading state to InputScreen if it supports it
            />
          )}

          {/* LOADING OVERLAY (Optional, if InputScreen doesn't handle loading UI) */}
          {loading && screen === "input" && (
            <div style={{textAlign: 'center', padding: '20px', color: '#666'}}>
              <p>Analyzing civic data...</p>
            </div>
          )}

          {/* RECOMMENDATIONS SCREEN */}
          {screen === "recommendations" && commentData && (
            <RecommendationsScreen
              data={commentData}
              onGoBack={() => setScreen("input")}
              onExploreVisualizations={() => setScreen("visualizations")}
            />
          )}

          {/* VISUALIZATIONS SCREEN */}
          {screen === "visualizations" && (
            <VisualizationsScreen
              onGoBack={() => setScreen("recommendations")}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;