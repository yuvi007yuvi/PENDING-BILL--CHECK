import React, { useState } from 'react';
import Papa from 'papaparse';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';

const FileUpload = ({ onFileUpload, loading }) => {
  const [totalCustomersFile, setTotalCustomersFile] = useState(null);
  const [paidUsersFile, setPaidUsersFile] = useState(null);
  const [totalCustomersData, setTotalCustomersData] = useState(null);
  const [paidUsersData, setPaidUsersData] = useState(null);
  const [validationErrors, setValidationErrors] = useState([]);
  const [uploadStatus, setUploadStatus] = useState({
    totalCustomers: null,
    paidUsers: null
  });

  const requiredColumns = {
    totalCustomers: ['Customer ID', 'Customer Name', 'Mobile Number', 'Property Type Name'],
    paidUsers: ['Customer ID', 'Customer Name', 'Customer Number', 'Property Type Name', 'Amount Collected', 'Payment Mode']
  };
  
  const optionalColumns = {
    totalCustomers: ['Customer Pending Dues', 'Ward Name', 'Property Number', 'House Number', 'Area'],
    paidUsers: ['Ward Name']
  };

  const validateHeaders = (headers, type) => {
    const required = requiredColumns[type];
    const missing = required.filter(col => !headers.includes(col));
    return missing;
  };

  const parseCSV = (file, type) => {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          if (results.errors.length > 0) {
            reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
            return;
          }

          const headers = Object.keys(results.data[0] || {});
          const missingColumns = validateHeaders(headers, type);

          if (missingColumns.length > 0) {
            reject(new Error(`Missing required columns: ${missingColumns.join(', ')}`));
            return;
          }

          resolve(results.data);
        },
        error: (error) => {
          reject(new Error(`File parsing error: ${error.message}`));
        }
      });
    });
  };

  const handleFileChange = async (event, type) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setValidationErrors(prev => [...prev, 'Please select a CSV file']);
      return;
    }

    try {
      setValidationErrors([]);
      const data = await parseCSV(file, type);
      
      if (type === 'totalCustomers') {
        setTotalCustomersFile(file);
        setTotalCustomersData(data);
        setUploadStatus(prev => ({ ...prev, totalCustomers: 'success' }));
      } else {
        setPaidUsersFile(file);
        setPaidUsersData(data);
        setUploadStatus(prev => ({ ...prev, paidUsers: 'success' }));
      }
    } catch (error) {
      setValidationErrors(prev => [...prev, `${type === 'totalCustomers' ? 'Total Customers' : 'Paid Users'} file: ${error.message}`]);
      setUploadStatus(prev => ({ ...prev, [type]: 'error' }));
    }
  };

  const handleSubmit = () => {
    if (!totalCustomersData || !paidUsersData) {
      setValidationErrors(['Please upload both CSV files']);
      return;
    }

    setValidationErrors([]);
    onFileUpload(totalCustomersData, paidUsersData);
  };

  const resetFiles = () => {
    setTotalCustomersFile(null);
    setPaidUsersFile(null);
    setTotalCustomersData(null);
    setPaidUsersData(null);
    setValidationErrors([]);
    setUploadStatus({ totalCustomers: null, paidUsers: null });
  };

  const getStatusIcon = (status) => {
    if (status === 'success') return <CheckCircle size={20} color="#10b981" />;
    if (status === 'error') return <AlertCircle size={20} color="#ef4444" />;
    return null;
  };

  return (
    <div className="card">
      <div className="grid grid-2">
        {/* Total Customers Upload */}
        <div className="upload-card">
          <div className="upload-header-card">
            <FileText size={24} color="#667eea" />
            <h3>Total Customer Data</h3>
            {getStatusIcon(uploadStatus.totalCustomers)}
          </div>
          
          <div className="file-upload-area">
            <input
              type="file"
              id="totalCustomers"
              accept=".csv"
              onChange={(e) => handleFileChange(e, 'totalCustomers')}
              style={{ display: 'none' }}
            />
            <label htmlFor="totalCustomers" className="file-upload-label">
              <Upload size={32} />
              <span>Click to upload CSV file</span>
              <small>Required columns: Customer ID, Customer Name, Mobile Number, Property Type Name<br/>Optional: Customer Pending Dues, Ward Name</small>
            </label>
          </div>
          
          {totalCustomersFile && (
            <div className="file-info">
              <p><strong>File:</strong> {totalCustomersFile.name}</p>
              <p><strong>Records:</strong> {totalCustomersData?.length || 0}</p>
            </div>
          )}
        </div>

        {/* Paid Users Upload */}
        <div className="upload-card">
          <div className="upload-header-card">
            <FileText size={24} color="#667eea" />
            <h3>Paid Users Data</h3>
            {getStatusIcon(uploadStatus.paidUsers)}
          </div>
          
          <div className="file-upload-area">
            <input
              type="file"
              id="paidUsers"
              accept=".csv"
              onChange={(e) => handleFileChange(e, 'paidUsers')}
              style={{ display: 'none' }}
            />
            <label htmlFor="paidUsers" className="file-upload-label">
              <Upload size={32} />
              <span>Click to upload CSV file</span>
              <small>Required columns: Customer ID, Customer Name, Customer Number, Property Type Name, Amount Collected, Payment Mode</small>
            </label>
          </div>
          
          {paidUsersFile && (
            <div className="file-info">
              <p><strong>File:</strong> {paidUsersFile.name}</p>
              <p><strong>Records:</strong> {paidUsersData?.length || 0}</p>
            </div>
          )}
        </div>
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="error-messages">
          {validationErrors.map((error, index) => (
            <div key={index} className="error-message">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          ))}
        </div>
      )}

      {/* Action Buttons */}
      <div className="upload-actions">
        <button
          onClick={handleSubmit}
          disabled={!totalCustomersData || !paidUsersData || loading}
          className="btn btn-primary"
        >
          {loading ? (
            <>
              <div className="loading-spinner"></div>
              Processing...
            </>
          ) : (
            'Process Data'
          )}
        </button>
        
        <button onClick={resetFiles} className="btn btn-secondary">
          Reset Files
        </button>
      </div>
    </div>
  );
};

export default FileUpload;