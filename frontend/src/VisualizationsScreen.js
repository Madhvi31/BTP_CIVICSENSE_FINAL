import React, { useEffect, useState } from "react";
import axios from "axios";
import { Scatter, Bar, Doughnut } from "react-chartjs-2";
import "chart.js/auto";
import "./VisualizationsScreen.css";


export default function VisualizationsScreen({ onGoBack, userComment }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("embeddings");

  useEffect(() => {
    fetchVisualizations();
  }, []);

  const fetchVisualizations = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8000/visualizations");
      setData(response.data);
    } catch (err) {
      console.error("Visualization fetch error:", err);
      alert("Failed to load visualizations");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="screen viz-screen">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Generating visualizations from real embeddings...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="screen viz-screen">
        <p>No visualization data available.</p>
        <button className="btn" onClick={onGoBack}>Go Back</button>
      </div>
    );
  }

  // ============ TOPIC COLORS ============
  const topicColors = {
    UrbanPolicy: "#4CAF50",
    Healthcare: "#2196F3",
    Education: "#FF9800",
    Environment: "#8BC34A",
    Transport: "#9C27B0"
  };

  const integrityColors = {
    Trusted: "#4CAF50",
    Clean: "#4CAF50",
    Low: "#f44336",
    Spam: "#ff9800",
    Abusive: "#f44336"
  };

  // ============ 1. COMMENT EMBEDDINGS SCATTER PLOT ============
  const commentData = data.comment_embeddings;
  
  // Group points by topic for colored clusters
  const topicDatasets = Object.keys(topicColors).map(topic => {
    const indices = commentData.topics
      .map((t, i) => (t === topic ? i : -1))
      .filter(i => i !== -1);
    
    return {
      label: topic,
      data: indices.map(i => ({
        x: commentData.points_2d[i][0],
        y: commentData.points_2d[i][1],
        text: commentData.texts[i],
        integrity: commentData.integrity[i]
      })),
      backgroundColor: topicColors[topic],
      pointRadius: 5,
      pointHoverRadius: 8
    };
  });

  const scatterData = {
    datasets: topicDatasets
  };

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "Comment Embeddings by Topic (PCA Projection)",
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        display: true,
        position: 'right'
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const point = context.raw;
            return [
              `Topic: ${context.dataset.label}`,
              `Integrity: ${point.integrity}`,
              `Text: ${point.text.substring(0, 50)}...`
            ];
          }
        }
      }
    },
    scales: {
      x: { title: { display: true, text: 'PC1' } },
      y: { title: { display: true, text: 'PC2' } }
    }
  };

  // ============ 2. USER EMBEDDINGS SCATTER PLOT ============
  const userData = data.user_embeddings;
  
  const userDatasets = [
    {
      label: 'Trusted Users',
      data: userData.points_2d
        .map((point, i) => userData.integrity[i] === 'Trusted' ? { x: point[0], y: point[1] } : null)
        .filter(p => p !== null),
      backgroundColor: integrityColors.Trusted,
      pointRadius: 6
    },
    {
      label: 'Low Integrity Users',
      data: userData.points_2d
        .map((point, i) => userData.integrity[i] === 'Low' ? { x: point[0], y: point[1] } : null)
        .filter(p => p !== null),
      backgroundColor: integrityColors.Low,
      pointRadius: 6
    }
  ];

  const userScatterData = {
    datasets: userDatasets
  };

  const userScatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: "User Embeddings by Integrity Level",
        font: { size: 16, weight: 'bold' }
      },
      legend: { position: 'right' }
    },
    scales: {
      x: { title: { display: true, text: 'PC1' } },
      y: { title: { display: true, text: 'PC2' } }
    }
  };

  // ============ 3. TOPIC DISTRIBUTION BAR CHART ============
  const stats = data.statistics;
  const topicLabels = Object.keys(stats.topic_distribution);
  const topicValues = Object.values(stats.topic_distribution);

  const topicBarData = {
    labels: topicLabels,
    datasets: [{
      label: 'Number of Comments',
      data: topicValues,
      backgroundColor: topicLabels.map(t => topicColors[t] || '#999'),
      borderWidth: 1
    }]
  };

  const topicBarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: 'Topic Distribution',
        font: { size: 16, weight: 'bold' }
      },
      legend: { display: false }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Count' }
      }
    }
  };

  // ============ 4. INTEGRITY DOUGHNUT CHART ============
  const integrityLabels = Object.keys(stats.integrity_distribution);
  const integrityValues = Object.values(stats.integrity_distribution);

  const integrityDoughnutData = {
    labels: integrityLabels,
    datasets: [{
      data: integrityValues,
      backgroundColor: integrityLabels.map(l => integrityColors[l] || '#999'),
      borderWidth: 2,
      borderColor: '#fff'
    }]
  };

  const integrityDoughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: 'Comment Integrity Distribution',
        font: { size: 16, weight: 'bold' }
      },
      legend: {
        position: 'bottom'
      }
    }
  };

  // ============ 5. STATISTICS CARDS ============
  const StatCard = ({ title, value, icon, color }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon" style={{ color }}>{icon}</div>
      <div className="stat-content">
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );

  return (
    <div className="screen viz-screen">
      <div className="viz-header">
        <h2>Embedding Space Visualizations</h2>
        <button className="btn back-btn" onClick={onGoBack}>
          ← Back to Recommendations
        </button>
      </div>

      {/* Statistics Summary */}
      <div className="stats-grid">
        <StatCard
          title="Comments Analyzed"
          value={stats.total_comments_analyzed}
          icon="📝"
          color="#2196F3"
        />
        <StatCard
          title="Users Analyzed"
          value={stats.total_users_analyzed}
          icon="👤"
          color="#4CAF50"
        />
        <StatCard
          title="Variance Explained"
          value={`${(stats.pca_variance_explained * 100).toFixed(1)}%`}
          icon="📈"
          color="#FF9800"
        />
        <StatCard
          title="Trusted Users"
          value={`${(stats.trusted_user_ratio * 100).toFixed(1)}%`}
          icon="✓"
          color="#8BC34A"
        />
      </div>

      {/* Tab Navigation */}
      <div className="viz-tabs">
        <button
          className={`tab-btn ${activeTab === 'embeddings' ? 'active' : ''}`}
          onClick={() => setActiveTab('embeddings')}
        >
          Comment Embeddings
        </button>
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          User Integrity
        </button>
        <button
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Statistics
        </button>
      </div>

      {/* Visualization Content */}
      <div className="viz-content">
        {activeTab === 'embeddings' && (
          <div className="viz-panel">
            <div className="chart-container large">
              <Scatter data={scatterData} options={scatterOptions} />
            </div>
            <div className="viz-description">
              <p>
                <strong>How to read:</strong> Each point represents a comment in 2D space
                after dimensionality reduction (PCA). Comments with similar meanings cluster together.
                Colors represent different civic topics.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="viz-panel">
            <div className="chart-container large">
              <Scatter data={userScatterData} options={userScatterOptions} />
            </div>
            <div className="viz-description">
              <p>
                <strong>How to read:</strong> Each point represents a user's aggregated embedding.
                Green points are trusted users, red points are low-integrity users.
                Spatial proximity indicates similar commenting patterns.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="viz-panel">
            <div className="charts-grid">
              <div className="chart-container medium">
                <Bar data={topicBarData} options={topicBarOptions} />
              </div>
              <div className="chart-container medium">
                <Doughnut data={integrityDoughnutData} options={integrityDoughnutOptions} />
              </div>
            </div>
            <div className="insights-section">
              <h3>Key Insights</h3>
              <ul>
                <li>
                  <strong>Topic Diversity:</strong> {stats.topic_diversity.toFixed(2)} entropy score
                  (higher = more diverse topics)
                </li>
                <li>
                  <strong>Most Common Topic:</strong> {topicLabels[topicValues.indexOf(Math.max(...topicValues))]}
                  with {Math.max(...topicValues)} comments
                </li>
                <li>
                  <strong>Integrity Ratio:</strong> {((stats.trusted_user_ratio) * 100).toFixed(1)}%
                  of users are classified as trusted
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="viz-footer">
        <small>
          Visualizations generated from {stats.total_comments_analyzed} comments and {stats.total_users_analyzed} users
          • Last updated: {new Date(data.metadata.timestamp).toLocaleString()}
        </small>
      </div>
    </div>
  );
}
