import React, { useState, useMemo } from 'react';
import { Search, Filter, Download, ChevronUp, ChevronDown, FileText, DollarSign } from 'lucide-react';
import { getUniquePropertyTypes, filterCustomersByPropertyType, filterCustomersByAmount, getAmountFilterOptions, searchCustomers, exportToCSV } from '../utils/dataProcessor';

const UnpaidCustomersTable = ({ unpaidCustomers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPropertyType, setSelectedPropertyType] = useState('All');
  const [selectedAmountFilter, setSelectedAmountFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const propertyTypes = useMemo(() => getUniquePropertyTypes(unpaidCustomers), [unpaidCustomers]);
  const amountFilterOptions = useMemo(() => getAmountFilterOptions(), []);

  const filteredCustomers = useMemo(() => {
    let filtered = filterCustomersByPropertyType(unpaidCustomers, selectedPropertyType);
    filtered = filterCustomersByAmount(filtered, selectedAmountFilter);
    return searchCustomers(filtered, searchTerm);
  }, [unpaidCustomers, selectedPropertyType, selectedAmountFilter, searchTerm]);

  const sortedCustomers = useMemo(() => {
    if (!sortConfig.key) return filteredCustomers;
    return [...filteredCustomers].sort((a, b) => {
      const aValue = a[sortConfig.key] || '';
      const bValue = b[sortConfig.key] || '';
      return sortConfig.direction === 'asc' 
        ? aValue.toString().localeCompare(bValue.toString())
        : bValue.toString().localeCompare(aValue.toString());
    });
  }, [filteredCustomers, sortConfig]);

  const totalPages = Math.ceil(sortedCustomers.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const currentCustomers = sortedCustomers.slice(startIndex, startIndex + recordsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleExport = () => {
    const filterSuffix = selectedPropertyType !== 'All' ? `_${selectedPropertyType}` : '';
    const amountSuffix = selectedAmountFilter !== 'All' ? `_${selectedAmountFilter}` : '';
    const filename = `unpaid_customers${filterSuffix}${amountSuffix}_${new Date().toISOString().split('T')[0]}.csv`;
    exportToCSV(sortedCustomers, filename);
  };

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) return <ChevronUp size={14} style={{ opacity: 0.3 }} />;
    return sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  const columns = [
    { key: 'S.No.', label: 'S.No.', sortable: false },
    { key: 'Customer ID', label: 'Customer ID', sortable: true },
    { key: 'Customer Name', label: 'Customer Name', sortable: true },
    { key: 'Mobile Number', label: 'Mobile Number', sortable: true },
    { key: 'Property Type Name', label: 'Property Type', sortable: true },
    { key: 'Ward Name', label: 'Ward Name', sortable: true },
    { key: 'Pending Amount', label: 'Pending Amount', sortable: true }
  ];

  return (
    <div className="unpaid-customers-section">
      <div className="section-header">
        <h3>Unpaid KYC Customers</h3>
        <p>Detailed list of customers who haven't completed their KYC payments</p>
      </div>

      <div className="card table-card">
        <div className="table-controls">
          <div className="table-controls-left">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name, mobile, or customer ID..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="form-input search-input"
              />
            </div>
            
            <div className="filter-box">
              <Filter size={18} />
              <select
                value={selectedPropertyType}
                onChange={(e) => { setSelectedPropertyType(e.target.value); setCurrentPage(1); }}
                className="form-select filter-select"
              >
                <option value="All">All Property Types</option>
                {propertyTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            
            <div className="filter-box">
              <DollarSign size={18} />
              <select
                value={selectedAmountFilter}
                onChange={(e) => { setSelectedAmountFilter(e.target.value); setCurrentPage(1); }}
                className="form-select filter-select"
              >
                {amountFilterOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="table-controls-right">
            <div className="records-info">
              Showing {startIndex + 1}-{Math.min(startIndex + recordsPerPage, sortedCustomers.length)} of {sortedCustomers.length} records
            </div>
            <button onClick={handleExport} className="btn btn-primary export-btn">
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </div>

        <div className="table-container">
          {currentCustomers.length > 0 ? (
            <table className="table">
              <thead>
                <tr>
                  {columns.map(column => (
                    <th
                      key={column.key}
                      onClick={() => column.sortable && handleSort(column.key)}
                      className={column.sortable ? 'sortable' : ''}
                    >
                      <div className="th-content">
                        <span>{column.label}</span>
                        {column.sortable && getSortIcon(column.key)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currentCustomers.map((customer, index) => (
                  <tr key={customer['Customer ID'] || startIndex + index}>
                    <td>{startIndex + index + 1}</td>
                    <td>{customer['Customer ID'] || '-'}</td>
                    <td>{customer['Customer Name'] || '-'}</td>
                    <td>{customer['Mobile Number'] || '-'}</td>
                    <td>
                      <span className="property-type-badge">
                        {customer['Property Type Name'] || '-'}
                      </span>
                    </td>
                    <td>{customer['Ward Name'] || '-'}</td>
                    <td>
                      <span className="amount-badge">
                        ₹{parseFloat(customer['Pending Amount'] || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-data">
              <FileText size={48} color="#ccc" />
              <h4>No unpaid customers found</h4>
              <p>All customers matching your criteria have completed their KYC payments.</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <div className="pagination-info">
              <label>
                Show
                <select
                  value={recordsPerPage}
                  onChange={(e) => { setRecordsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                  className="form-select pagination-select"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                records per page
              </label>
            </div>

            <div className="pagination-controls">
              <button
                onClick={() => setCurrentPage(prev => prev - 1)}
                disabled={currentPage === 1}
                className="btn btn-secondary pagination-btn"
              >
                Previous
              </button>
              
              <div className="pagination-numbers">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = currentPage <= 3 ? i + 1 : currentPage - 2 + i;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`btn pagination-btn ${currentPage === pageNum ? 'btn-primary' : 'btn-secondary'}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => prev + 1)}
                disabled={currentPage === totalPages}
                className="btn btn-secondary pagination-btn"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnpaidCustomersTable;