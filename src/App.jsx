import React, { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import Charts from './components/Charts';
import UnpaidCustomersTable from './components/UnpaidCustomersTable';
import { processCustomerData } from './utils/dataProcessor';
import './App.css';

function App() {
  const [totalCustomers, setTotalCustomers] = useState([]);
  const [paidUsers, setPaidUsers] = useState([]);
  const [unpaidCustomers, setUnpaidCustomers] = useState([]);
  const [isDataProcessed, setIsDataProcessed] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const handleFileUpload = async (totalData, paidData) => {
    setLoading(true);
    try {
      setTotalCustomers(totalData);
      setPaidUsers(paidData);
      
      const unpaidData = processCustomerData(totalData, paidData);
      setUnpaidCustomers(unpaidData);
      setIsDataProcessed(true);
    } catch (error) {
      console.error('Error processing data:', error);
    } finally {
      setLoading(false);
    }
  };

  const resetData = () => {
    setTotalCustomers([]);
    setPaidUsers([]);
    setUnpaidCustomers([]);
    setIsDataProcessed(false);
  };

  return (
    <div className="App">
      <Header />
      
      <main className="main-content">
        {!isDataProcessed ? (
          <div className="upload-section">
            <div className="container">
              <div className="upload-header">
                <h2>Upload Customer Data Files</h2>
                <p>Upload your Total Customer Data and Paid Users Data CSV files to analyze unpaid KYC customers</p>
              </div>
              <FileUpload onFileUpload={handleFileUpload} loading={loading} />
            </div>
          </div>
        ) : (
          <div className="dashboard-section">
            <div className="container">
              <Dashboard 
                totalCustomers={totalCustomers}
                paidUsers={paidUsers}
                unpaidCustomers={unpaidCustomers}
                onReset={resetData}
              />
              <Charts 
                totalCustomers={totalCustomers}
                paidUsers={paidUsers}
                unpaidCustomers={unpaidCustomers}
              />
              <UnpaidCustomersTable unpaidCustomers={unpaidCustomers} />
            </div>
          </div>
        )}
      </main>
      
      <Footer />
    </div>
  );
}

export default App;