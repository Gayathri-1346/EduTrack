import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// 3D Interactive Card Component
const TiltCard = ({ children, className = '', color = 'blue' }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    
    // Tilt limit (degrees)
    const factor = 12; 
    const tiltX = -(y / (box.height / 2)) * factor;
    const tiltY = (x / (box.width / 2)) * factor;
    
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      className={`card-3d card-3d-${color} ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(10px)`
      }}
    >
      <div className="card-3d-content">
        {children}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Retrieve auth data from local storage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDashboard = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/dashboard', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const resData = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.clear();
            navigate('/login');
            return;
          }
          throw new Error(resData.message || 'Failed to fetch dashboard data.');
        }

        setData(resData.data);
      } catch (err) {
        console.error('Error fetching dashboard:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading your academic profile...</p>
      </div>
    );
  }

  // Use state data or fallback to storage info
  const student = data?.student || user;
  const stats = data?.stats || { activeBacklogs: 0, clearedBacklogs: 0, semestersCount: 0, latestSgpa: null };
  const results = data?.results || [];
  const midMarks = data?.midMarks || [];
  const notifications = data?.notifications || [];

  return (
    <div className="dashboard-layout">
      {/* Sidebar Navigation */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <h2>🎓 EduTrack</h2>
        </div>
        <nav className="sidebar-menu">
          <a href="#" className="menu-item active">📊 Dashboard</a>
          <a href="#" className="menu-item disabled">📝 Results</a>
          <a href="#" className="menu-item disabled">🎯 Mid Marks</a>
          <a href="#" className="menu-item disabled">🔄 Backlogs</a>
          <a href="#" className="menu-item disabled">📈 Analytics</a>
        </nav>
        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        {/* Top Header */}
        <header className="dashboard-header">
          <div className="welcome-meta">
            <h1>Welcome back, <span className="highlight-text">{student.name}</span></h1>
            <p>Roll No: {student.roll_no} | Branch: {student.branch} | Year: {student.current_year}th Year</p>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
        </header>

        {/* 3D Isometric Stats Row */}
        <section className="stats-grid">
          <TiltCard color="indigo">
            <span className="card-label">🎯 Cumulative CGPA</span>
            <h3 className="card-value">{student.cgpa ? student.cgpa.toFixed(2) : 'N/A'}</h3>
            <div className="card-indicator">
              <span className="indicator-arrow">↑</span> Overall academic rating
            </div>
          </TiltCard>

          <TiltCard color="red">
            <span className="card-label">⚠️ Active Backlogs</span>
            <h3 className="card-value">{stats.activeBacklogs}</h3>
            <div className="card-indicator">
              {stats.activeBacklogs > 0 ? 'Action required' : 'Clear academic status'}
            </div>
          </TiltCard>

          <TiltCard color="green">
            <span className="card-label">📊 Semesters Completed</span>
            <h3 className="card-value">{stats.semestersCount}</h3>
            <div className="card-indicator">
              Latest SGPA: {stats.latestSgpa ? stats.latestSgpa.toFixed(2) : 'N/A'}
            </div>
          </TiltCard>
        </section>

        {/* Dynamic Detail Sections */}
        <div className="details-grid">
          {/* Recent Academic Grades */}
          <div className="detail-section card-flat">
            <h3 className="section-title">📝 Recent Academic Results</h3>
            <div className="table-responsive">
              <table className="flat-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Code</th>
                    <th>Marks</th>
                    <th>Grade</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.length > 0 ? (
                    results.map((res) => (
                      <tr key={res.id}>
                        <td>{res.subjects?.subject_name}</td>
                        <td>{res.subjects?.subject_code}</td>
                        <td>{res.marks}</td>
                        <td><span className={`badge-grade grade-${res.grade}`}>{res.grade}</span></td>
                        <td>
                          <span className={`badge-status status-${res.status.toLowerCase()}`}>
                            {res.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="empty-row">No semester results recorded.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Mid Marks & Notices */}
          <div className="side-panels">
            {/* Mid Marks Tracker */}
            <div className="detail-section card-flat">
              <h3 className="section-title">🎯 Mid Term Performance</h3>
              <div className="mid-marks-list">
                {midMarks.length > 0 ? (
                  midMarks.map((mid) => (
                    <div key={mid.id} className="mid-mark-item">
                      <div className="mid-subject-info">
                        <strong>{mid.subjects?.subject_name}</strong>
                        <span>Code: {mid.subjects?.subject_code}</span>
                      </div>
                      <div className="mid-score-values">
                        <span className="mid-score">Mid 1: <strong>{mid.mid1 !== null ? mid.mid1 : 'N/A'}</strong></span>
                        <span className="mid-score">Mid 2: <strong>{mid.mid2 !== null ? mid.mid2 : 'N/A'}</strong></span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-row">No mid marks details entered.</p>
                )}
              </div>
            </div>

            {/* Notifications panel */}
            <div className="detail-section card-flat">
              <h3 className="section-title">🔔 Recent Notifications</h3>
              <div className="notifications-list">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div key={notif.id} className="notification-item">
                      <h4>{notif.title}</h4>
                      <p>{notif.message}</p>
                      <span className="notif-time">
                        {new Date(notif.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="empty-row">No recent notices found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
