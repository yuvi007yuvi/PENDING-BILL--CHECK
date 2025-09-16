import React from 'react';
import { Users, UserCheck, UserX, DollarSign, RefreshCw, BarChart3 } from 'lucide-react';
import { getAnalyticsData } from '../utils/dataProcessor';

const Dashboard = ({ totalCustomers, paidUsers, unpaidCustomers, onReset }) => {
  const analytics = getAnalyticsData(totalCustomers, paidUsers, unpaidCustomers);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-IN').format(num);
  };

  return (
    <div className="dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div>
          <h2>KYC Customer Analytics</h2>
          <p>Overview of customer payment status and revenue collection</p>
        </div>
        <button onClick={onReset} className="btn btn-secondary">
          <RefreshCw size={16} />
          Upload New Files
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-4 summary-cards">
        <div className="card metric-card">
          <div className="metric-header">
            <Users size={24} color="#667eea" />
            <span className="metric-label">Total Customers</span>
          </div>
          <div className="metric-value">{formatNumber(analytics.summary.totalCustomers)}</div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <UserCheck size={24} color="#10b981" />
            <span className="metric-label">Paid KYC</span>
          </div>
          <div className="metric-value">{formatNumber(analytics.summary.paidCustomers)}</div>
          <div className="metric-percentage success">
            {analytics.summary.collectionRate}% collection rate
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <UserX size={24} color="#ef4444" />
            <span className="metric-label">Unpaid KYC</span>
          </div>
          <div className="metric-value">{formatNumber(analytics.summary.unpaidCustomers)}</div>
          <div className="metric-percentage danger">
            {(100 - analytics.summary.collectionRate).toFixed(1)}% pending
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <DollarSign size={24} color="#f59e0b" />
            <span className="metric-label">Total Revenue</span>
          </div>
          <div className="metric-value revenue">{formatCurrency(analytics.summary.totalRevenue)}</div>
        </div>
      </div>

      {/* Additional Revenue Metrics */}
      <div className="grid grid-2 revenue-metrics">
        <div className="card metric-card">
          <div className="metric-header">
            <DollarSign size={24} color="#ef4444" />
            <span className="metric-label">Potential Revenue Loss</span>
          </div>
          <div className="metric-value revenue danger-text">{formatCurrency(analytics.summary.potentialRevenueLoss || 0)}</div>
          <div className="metric-description">
            Expected revenue from unpaid customers
          </div>
        </div>

        <div className="card metric-card">
          <div className="metric-header">
            <DollarSign size={24} color="#10b981" />
            <span className="metric-label">Collection Efficiency</span>
          </div>
          <div className="metric-value">
            {analytics.summary.totalRevenue > 0 && analytics.summary.potentialRevenueLoss > 0 
              ? ((analytics.summary.totalRevenue / (analytics.summary.totalRevenue + analytics.summary.potentialRevenueLoss)) * 100).toFixed(1)
              : '0'
            }%
          </div>
          <div className="metric-description">
            Revenue collected vs potential total
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-2 quick-stats">
        {/* Property Type Distribution */}
        <div className="card">
          <div className="card-header">
            <BarChart3 size={20} />
            <h3>Unpaid by Property Type</h3>
          </div>
          <div className="stats-list">
            {Object.entries(analytics.distributions.propertyType)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([type, count]) => (
                <div key={type} className="stat-item">
                  <span className="stat-label">{type}</span>
                  <span className="stat-value">{formatNumber(count)}</span>
                </div>
              ))
            }
          </div>
        </div>

        {/* Ward-wise Distribution */}
        <div className="card">
          <div className="card-header">
            <BarChart3 size={20} />
            <h3>Top Wards with Unpaid</h3>
          </div>
          <div className="stats-list">
            {Object.entries(analytics.distributions.ward)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 5)
              .map(([ward, count]) => (
                <div key={ward} className="stat-item">
                  <span className="stat-label">{ward}</span>
                  <span className="stat-value">{formatNumber(count)}</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;