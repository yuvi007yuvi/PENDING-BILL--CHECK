import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getAnalyticsData } from '../utils/dataProcessor';

const Charts = ({ totalCustomers, paidUsers, unpaidCustomers }) => {
  const analytics = getAnalyticsData(totalCustomers, paidUsers, unpaidCustomers);

  // Data for Paid vs Unpaid pie chart
  const paymentStatusData = [
    { name: 'Paid KYC', value: analytics.summary.paidCustomers, color: '#10b981' },
    { name: 'Unpaid KYC', value: analytics.summary.unpaidCustomers, color: '#ef4444' }
  ];

  // Data for property type distribution
  const propertyTypeData = Object.entries(analytics.distributions.propertyType)
    .map(([type, count]) => ({ name: type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Data for payment mode distribution
  const paymentModeData = Object.entries(analytics.distributions.paymentMode)
    .map(([mode, count]) => ({ name: mode, count }))
    .sort((a, b) => b.count - a.count);

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{label}</p>
          <p className="tooltip-value">
            Count: {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="chart-tooltip">
          <p className="tooltip-label">{data.name}</p>
          <p className="tooltip-value">
            Count: {data.value.toLocaleString()}
          </p>
          <p className="tooltip-percentage">
            {((data.value / analytics.summary.totalCustomers) * 100).toFixed(1)}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="charts-section">
      <div className="section-header">
        <h3>Data Visualization</h3>
        <p>Visual representation of customer payment status and distributions</p>
      </div>

      <div className="grid grid-2 charts-grid">
        {/* Paid vs Unpaid Pie Chart */}
        <div className="card chart-card">
          <div className="chart-header">
            <h4>Payment Status Distribution</h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={paymentStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {paymentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Property Type Distribution Bar Chart */}
        <div className="card chart-card">
          <div className="chart-header">
            <h4>Unpaid Customers by Property Type</h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={propertyTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={60}
                fontSize={12}
              />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Mode Distribution */}
      {paymentModeData.length > 0 && (
        <div className="card chart-card full-width">
          <div className="chart-header">
            <h4>Payment Mode Distribution (Paid Customers)</h4>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={paymentModeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Charts;