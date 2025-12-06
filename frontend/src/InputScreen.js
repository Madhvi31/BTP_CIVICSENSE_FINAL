// import React, { useState } from "react";
// import { FaCheckCircle } from "react-icons/fa";

// const InputScreen = ({ onAnalyze }) => {
//   const [comment, setComment] = useState("");
//   const [predictedTopic, setPredictedTopic] = useState("");
//   const [predictedIntegrity, setPredictedIntegrity] = useState(null);

//   // This function would be updated to call your FastAPI endpoint for initial predictions
//   const handleInputChange = (e) => {
//     const newComment = e.target.value;
//     setComment(newComment);

//     // --- MOCK LOGIC for live preview ---
//     if (
//       newComment.toLowerCase().includes("urban planning") ||
//       newComment.toLowerCase().includes("green spaces")
//     ) {
//       setPredictedTopic("#UrbanPolicy");
//       setPredictedIntegrity({ value: "Trusted", score: 91 });
//     } else if (newComment.length > 5) {
//       setPredictedTopic("#Community");
//       setPredictedIntegrity({ value: "Uncertain", score: 65 });
//     } else {
//       setPredictedTopic("");
//       setPredictedIntegrity(null);
//     }
//     // ---------------------------------
//   };

//   const handleAnalyzeClick = () => {
//     if (comment.trim()) {
//       onAnalyze(comment.trim());
//     } else {
//       alert("Please enter a comment to analyze.");
//     }
//   };

//   return (
//     <div className="screen input-screen">
//       <h2>Share Your Civic Insight</h2>

//       <div className="input-field">
//         <textarea
//           placeholder={`Type your comment here... e.g.,\n"The new urban planning policy has reduced green spaces in our neighborhood."`}
//           value={comment}
//           onChange={handleInputChange}
//           rows="4"
//         ></textarea>
//       </div>

//       <div className="model-predictions">
//         <div className="prediction-box topic">
//           <div className="label">Predicted Topic</div>
//           <div className="value">{predictedTopic || "..."}</div>
//         </div>

//         <div className="prediction-box integrity">
//           <div className="label">Predicted Integrity</div>
//           <div className="value">
//             {predictedIntegrity ? (
//               <>
//                 <FaCheckCircle className="check-icon" />
//                 <strong>{predictedIntegrity.value}</strong>
//                 <span className="score">{predictedIntegrity.score}%</span>
//               </>
//             ) : (
//               "..."
//             )}
//           </div>
//         </div>
//       </div>

//       <button
//         className="btn analyze-btn"
//         onClick={handleAnalyzeClick}
//         disabled={!comment.trim()}
//       >
//         Analyze & Get Recommendations
//       </button>
//     </div>
//   );
// };

// export default InputScreen;
// import React, { useState, useEffect } from "react";
// import { FaCheckCircle } from "react-icons/fa";
// // Import the API helper to talk to your backend
// import { analyzeComment } from "./api"; 

// const InputScreen = ({ onAnalyze }) => {
//   const [comment, setComment] = useState("");
//   const [predictedTopic, setPredictedTopic] = useState("");
//   const [predictedIntegrity, setPredictedIntegrity] = useState(null);

//   // --- REAL-TIME ANALYSIS LOGIC (Debounced) ---
//   useEffect(() => {
//     // We set a timer to wait for the user to stop typing for 600ms
//     const delayDebounceFn = setTimeout(async () => {
//       // Only query backend if comment is substantial
//       if (comment.trim().length > 3) {
//         try {
//           // 1. Call Backend
//           const result = await analyzeComment(comment);
          
//           // 2. Update Topic UI
//           setPredictedTopic(`#${result.topic}`);

//           // 3. Update Integrity UI (Map Backend Labels to UI Labels)
//           let uiLabel = "Uncertain";
//           if (result.integrity === "Clean") uiLabel = "Trusted";
//           else if (result.integrity === "Abusive" || result.integrity === "Spam") uiLabel = "Low";

//           setPredictedIntegrity({
//             value: uiLabel,
//             score: Math.round(result.integrity_confidence * 100)
//           });

//         } catch (error) {
//           console.error("Live preview failed:", error);
//           // Optionally handle error, or just leave previous prediction
//         }
//       } else {
//         // Clear if input is empty
//         setPredictedTopic("");
//         setPredictedIntegrity(null);
//       }
//     }, 600); // Wait 600ms after last keystroke

//     // Cleanup function to cancel the timer if user types again
//     return () => clearTimeout(delayDebounceFn);
//   }, [comment]);

//   const handleInputChange = (e) => {
//     setComment(e.target.value);
//     // Removed MOCK LOGIC - functionality is now handled by useEffect above
//   };

//   const handleAnalyzeClick = () => {
//     if (comment.trim()) {
//       onAnalyze(comment.trim());
//     } else {
//       alert("Please enter a comment to analyze.");
//     }
//   };

//   return (
//     <div className="screen input-screen">
//       <h2>Share Your Civic Insight</h2>

//       <div className="input-field">
//         <textarea
//           placeholder={`Type your comment here... e.g.,\n"The new urban planning policy has reduced green spaces in our neighborhood."`}
//           value={comment}
//           onChange={handleInputChange}
//           rows="4"
//         ></textarea>
//       </div>

//       <div className="model-predictions">
//         <div className="prediction-box topic">
//           <div className="label">Predicted Topic</div>
//           {/* This will now show the REAL topic from your BERT model */}
//           <div className="value">{predictedTopic || "..."}</div>
//         </div>

//         <div className="prediction-box integrity">
//           <div className="label">Predicted Integrity</div>
//           <div className="value">
//             {predictedIntegrity ? (
//               <>
//                 <FaCheckCircle className="check-icon" />
//                 {/* This will now show the REAL score from your classifier */}
//                 <strong>{predictedIntegrity.value}</strong>
//                 <span className="score">{predictedIntegrity.score}%</span>
//               </>
//             ) : (
//               "..."
//             )}
//           </div>
//         </div>
//       </div>

//       <button
//         className="btn analyze-btn"
//         onClick={handleAnalyzeClick}
//         disabled={!comment.trim()}
//       >
//         Analyze & Get Recommendations
//       </button>
//     </div>
//   );
// };

// export default InputScreen;

// import React, { useState, useEffect } from "react";
// import { FaCheckCircle } from "react-icons/fa";
// // Import the API helper to talk to your backend
// import { analyzeComment } from "./api"; 

// const InputScreen = ({ onAnalyze }) => {
//   const [comment, setComment] = useState("");
//   const [predictedTopic, setPredictedTopic] = useState("");
//   const [predictedIntegrity, setPredictedIntegrity] = useState(null);
//   const [isTyping, setIsTyping] = useState(false);

//   // --- REAL-TIME ANALYSIS LOGIC (Debounced) ---
//   useEffect(() => {
//     let isCancelled = false; // Flag to prevent race conditions

//     // We set a timer to wait for the user to stop typing for 600ms
//     const delayDebounceFn = setTimeout(async () => {
//       // Only query backend if comment is substantial
//       if (comment.trim().length > 3) {
//         setIsTyping(true); // Visual indicator (optional)
//         try {
//           console.log(`📡 Sending to backend: "${comment}"`);
          
//           // 1. Call Backend
//           const result = await analyzeComment(comment);
          
//           // If the component unmounted or effect re-ran, ignore this result
//           if (isCancelled) return;

//           console.log("✅ Received from backend:", result);

//           // 2. Update Topic UI
//           setPredictedTopic(`#${result.topic}`);

//           // 3. Update Integrity UI (Map Backend Labels to UI Labels)
//           let uiLabel = "Uncertain";
//           if (result.integrity === "Clean") uiLabel = "Trusted";
//           else if (result.integrity === "Abusive" || result.integrity === "Spam") uiLabel = "Low";

//           setPredictedIntegrity({
//             value: uiLabel,
//             score: Math.round(result.integrity_confidence * 100)
//           });

//         } catch (error) {
//           if (!isCancelled) {
//             console.error("❌ Live preview failed:", error);
//             // Optional: Set a visual error state if needed
//           }
//         } finally {
//             if (!isCancelled) setIsTyping(false);
//         }
//       } else {
//         // Clear if input is empty
//         if (!isCancelled) {
//             setPredictedTopic("");
//             setPredictedIntegrity(null);
//         }
//       }
//     }, 600); // Wait 600ms after last keystroke

//     // Cleanup function: runs if user types again or component unmounts
//     return () => {
//         isCancelled = true;
//         clearTimeout(delayDebounceFn);
//     };
//   }, [comment]);

//   const handleInputChange = (e) => {
//     setComment(e.target.value);
//     // Removed MOCK LOGIC - functionality is now handled by useEffect above
//   };

//   const handleAnalyzeClick = () => {
//     if (comment.trim()) {
//       onAnalyze(comment.trim());
//     } else {
//       alert("Please enter a comment to analyze.");
//     }
//   };

//   return (
//     <div className="screen input-screen">
//       <h2>Share Your Civic Insight</h2>

//       <div className="input-field">
//         <textarea
//           placeholder={`Type your comment here... e.g.,\n"The new urban planning policy has reduced green spaces in our neighborhood."`}
//           value={comment}
//           onChange={handleInputChange}
//           rows="4"
//         ></textarea>
//       </div>

//       <div className="model-predictions">
//         <div className="prediction-box topic">
//           <div className="label">Predicted Topic</div>
//           {/* This will now show the REAL topic from your BERT model */}
//           <div className="value" style={{ opacity: isTyping ? 0.5 : 1 }}>
//             {predictedTopic || "..."}
//           </div>
//         </div>

//         <div className="prediction-box integrity">
//           <div className="label">Predicted Integrity</div>
//           <div className="value" style={{ opacity: isTyping ? 0.5 : 1 }}>
//             {predictedIntegrity ? (
//               <>
//                 <FaCheckCircle className="check-icon" />
//                 {/* This will now show the REAL score from your classifier */}
//                 <strong>{predictedIntegrity.value}</strong>
//                 <span className="score">{predictedIntegrity.score}%</span>
//               </>
//             ) : (
//               "..."
//             )}
//           </div>
//         </div>
//       </div>

//       <button
//         className="btn analyze-btn"
//         onClick={handleAnalyzeClick}
//         disabled={!comment.trim()}
//       >
//         Analyze & Get Recommendations
//       </button>
//     </div>
//   );
// };

// export default InputScreen;

import React, { useState, useEffect } from "react";
import { FaCheckCircle, FaSpinner } from "react-icons/fa";
import { analyzeComment } from "./api";

const InputScreen = ({ onAnalyze }) => {
  const [comment, setComment] = useState("");
  const [predictedTopic, setPredictedTopic] = useState("");
  const [predictedIntegrity, setPredictedIntegrity] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // Generate or retrieve user ID
  const [userId] = useState(() => {
    let id = localStorage.getItem('civicsense_user_id');
    if (!id) {
      id = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('civicsense_user_id', id);
    }
    return id;
  });

  // Topic color mapping for better UX
  const topicColors = {
    UrbanPolicy: "#4CAF50",
    Healthcare: "#2196F3",
    Education: "#FF9800",
    Environment: "#8BC34A",
    Transport: "#9C27B0"
  };

  // Integrity icon and color mapping
  const getIntegrityStyle = (value) => {
    switch(value) {
      case "Trusted": return { color: "#4CAF50", icon: "✓" };
      case "Uncertain": return { color: "#FF9800", icon: "⚠" };
      case "Low": return { color: "#f44336", icon: "✗" };
      default: return { color: "#999", icon: "?" };
    }
  };

  // --- REAL-TIME ANALYSIS with Debouncing ---
  useEffect(() => {
    let isCancelled = false;

    const delayDebounceFn = setTimeout(async () => {
      const trimmedComment = comment.trim();
      
      // Only analyze if substantial input
      if (trimmedComment.length > 10) {
        setIsAnalyzing(true);
        setError(null);
        
        try {
          console.log(`📡 Analyzing: "${trimmedComment.substring(0, 50)}..."`);
          
          const result = await analyzeComment(trimmedComment);
          
          if (isCancelled) return;

          console.log("✅ Backend response:", result);
          
          // Validate response
          if (!result || !result.topic || !result.integrity) {
            throw new Error("Invalid response from backend");
          }

          // Update Topic (remove # if backend returns it)
          const topicName = result.topic.replace('#', '');
          setPredictedTopic(topicName);

          // Map Backend Integrity Labels to UI Labels
          const integrityMapping = {
            "Clean": "Trusted",
            "Abusive": "Low",
            "Spam": "Low",
            "Trusted": "Trusted",
            "Low": "Low"
          };

          const uiLabel = integrityMapping[result.integrity] || "Uncertain";
          const confidence = Math.round(result.integrity_confidence * 100);

          setPredictedIntegrity({
            value: uiLabel,
            score: confidence
          });

          console.log(`🎯 Predicted: Topic=${topicName}, Integrity=${uiLabel} (${confidence}%)`);

        } catch (err) {
          if (!isCancelled) {
            console.error("❌ Analysis failed:", err);
            setError("Could not analyze comment. Please try again.");
            setPredictedTopic("");
            setPredictedIntegrity(null);
          }
        } finally {
          if (!isCancelled) setIsAnalyzing(false);
        }
      } else if (trimmedComment.length === 0) {
        // Clear predictions if input is cleared
        if (!isCancelled) {
          setPredictedTopic("");
          setPredictedIntegrity(null);
          setError(null);
        }
      }
    }, 800); // Increased to 800ms for better UX

    return () => {
      isCancelled = true;
      clearTimeout(delayDebounceFn);
    };
  }, [comment]);

  const handleInputChange = (e) => {
    setComment(e.target.value);
    if (error) setError(null); // Clear error on new input
  };

  const handleAnalyzeClick = () => {
    const trimmedComment = comment.trim();
    if (trimmedComment.length > 10) {
      // Pass both comment and userId to parent
      onAnalyze(trimmedComment, userId);
    } else {
      alert("Please enter a meaningful comment (at least 10 characters).");
    }
  };

  const integrityStyle = predictedIntegrity ? getIntegrityStyle(predictedIntegrity.value) : {};

  return (
    <div className="screen input-screen">
      <h2>Share Your Civic Insight</h2>

      <div className="input-field">
        <textarea
          placeholder={`Type your comment here... e.g.,\n"The new urban planning policy has reduced green spaces in our neighborhood."`}
          value={comment}
          onChange={handleInputChange}
          rows="5"
          maxLength={500}
        ></textarea>
        <div className="char-count">
          {comment.length}/500 characters
        </div>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="model-predictions">
        <div className="prediction-box topic">
          <div className="label">Predicted Topic</div>
          <div 
            className="value" 
            style={{ 
              opacity: isAnalyzing ? 0.5 : 1,
              color: predictedTopic ? topicColors[predictedTopic] || "#333" : "#999"
            }}
          >
            {isAnalyzing && <FaSpinner className="spinner" />}
            {predictedTopic ? `#${predictedTopic}` : "Type to analyze..."}
          </div>
        </div>

        <div className="prediction-box integrity">
          <div className="label">Predicted Integrity</div>
          <div 
            className="value" 
            style={{ opacity: isAnalyzing ? 0.5 : 1 }}
          >
            {predictedIntegrity ? (
              <>
                <FaCheckCircle 
                  className="check-icon" 
                  style={{ color: integrityStyle.color }}
                />
                <strong style={{ color: integrityStyle.color }}>
                  {predictedIntegrity.value}
                </strong>
                <span className="score">{predictedIntegrity.score}%</span>
              </>
            ) : (
              <>
                {isAnalyzing && <FaSpinner className="spinner" />}
                {!isAnalyzing && "Type to analyze..."}
              </>
            )}
          </div>
        </div>
      </div>

      <button
        className="btn analyze-btn"
        onClick={handleAnalyzeClick}
        disabled={!comment.trim() || comment.trim().length < 10 || isAnalyzing}
      >
        {isAnalyzing ? (
          <>
            <FaSpinner className="spinner" /> Analyzing...
          </>
        ) : (
          "Analyze & Get Recommendations"
        )}
      </button>

      {/* Debug Info (Remove in production) */}
      {process.env.NODE_ENV === 'development' && predictedTopic && (
        <div className="debug-info">
          <small>
            User ID: {userId} | 
            Raw Topic: {predictedTopic} | 
            Confidence: {predictedIntegrity?.score}%
          </small>
        </div>
      )}
    </div>
  );
};

export default InputScreen;