// Data processing utilities for customer matching and analysis

export const processCustomerData = (totalCustomers, paidUsers) => {
  // Create a set of paid customer IDs for faster lookup
  const paidCustomerIds = new Set();
  const paidCustomerNumbers = new Set();
  const paidMobileNumbers = new Set();

  // Calculate average amount by property type from paid users
  const avgAmountByPropertyType = {};
  const propertyTypeCounts = {};
  
  paidUsers.forEach(user => {
    const propertyType = user['Property Type Name'] || 'Unknown';
    const amount = parseFloat(user['Amount Collected']) || 0;
    
    if (!avgAmountByPropertyType[propertyType]) {
      avgAmountByPropertyType[propertyType] = 0;
      propertyTypeCounts[propertyType] = 0;
    }
    
    avgAmountByPropertyType[propertyType] += amount;
    propertyTypeCounts[propertyType]++;
  });
  
  // Calculate averages
  Object.keys(avgAmountByPropertyType).forEach(type => {
    if (propertyTypeCounts[type] > 0) {
      avgAmountByPropertyType[type] = avgAmountByPropertyType[type] / propertyTypeCounts[type];
    }
  });
  
  // Set default amounts if no data available for certain property types
  const defaultAmounts = {
    'Residential': 2500,
    'Commercial': 5000,
    'Industrial': 7500,
    'Institutional': 3000,
    'Unknown': 2000
  };
  
  // Fill in missing property types with defaults
  Object.keys(defaultAmounts).forEach(type => {
    if (!avgAmountByPropertyType[type] || avgAmountByPropertyType[type] === 0) {
      avgAmountByPropertyType[type] = defaultAmounts[type];
    }
  });

  // Build lookup sets from paid users data
  paidUsers.forEach(user => {
    if (user['Customer ID']) {
      paidCustomerIds.add(user['Customer ID'].toString().trim());
    }
    if (user['Customer Number']) {
      paidCustomerNumbers.add(user['Customer Number'].toString().trim());
    }
    if (user['Mobile Number']) {
      paidMobileNumbers.add(user['Mobile Number'].toString().trim());
    }
  });

  // Find unpaid customers
  const unpaidCustomers = [];

  totalCustomers.forEach((customer, index) => {
    const customerId = customer['Customer ID']?.toString().trim();
    const customerNumber = customer['Customer Number']?.toString().trim();
    const mobileNumber = customer['Mobile Number']?.toString().trim();

    // Check if customer is paid using multiple criteria
    let isPaid = false;

    // Primary match: Customer ID
    if (customerId && paidCustomerIds.has(customerId)) {
      isPaid = true;
    }
    // Fallback match: Customer Number
    else if (customerNumber && paidCustomerNumbers.has(customerNumber)) {
      isPaid = true;
    }
    // Fallback match: Mobile Number
    else if (mobileNumber && paidMobileNumbers.has(mobileNumber)) {
      isPaid = true;
    }

    // If customer is not paid, add to unpaid list
    if (!isPaid) {
      const propertyType = customer['Property Type Name'] || 'Unknown';
      let expectedAmount = avgAmountByPropertyType[propertyType];
      
      // If no data for this property type, use a sensible default
      if (!expectedAmount || expectedAmount === 0) {
        expectedAmount = defaultAmounts[propertyType] || defaultAmounts['Unknown'];
      }
      
      // Use Customer Pending Dues if available, otherwise use calculated amount
      const pendingDues = parseFloat(customer['Customer Pending Dues']) || 0;
      const finalPendingAmount = pendingDues > 0 ? pendingDues : expectedAmount;
      
      unpaidCustomers.push({
        ...customer,
        'S.No.': unpaidCustomers.length + 1,
        'Expected Amount': expectedAmount,
        'Pending Amount': finalPendingAmount
      });
    }
  });

  return unpaidCustomers;
};

export const getUniquePropertyTypes = (customers) => {
  const propertyTypes = new Set();
  customers.forEach(customer => {
    if (customer['Property Type Name']) {
      propertyTypes.add(customer['Property Type Name'].trim());
    }
  });
  return Array.from(propertyTypes).sort();
};

export const filterCustomersByPropertyType = (customers, propertyType) => {
  if (!propertyType || propertyType === 'All') {
    return customers;
  }
  return customers.filter(customer => 
    customer['Property Type Name']?.trim() === propertyType
  );
};

export const searchCustomers = (customers, searchTerm) => {
  if (!searchTerm.trim()) {
    return customers;
  }

  const searchLower = searchTerm.toLowerCase();
  return customers.filter(customer => {
    const customerName = customer['Customer Name']?.toLowerCase() || '';
    const mobileNumber = customer['Mobile Number']?.toString() || '';
    const customerId = customer['Customer ID']?.toString() || '';
    
    return customerName.includes(searchLower) || 
           mobileNumber.includes(searchLower) ||
           customerId.includes(searchLower);
  });
};

export const getAnalyticsData = (totalCustomers, paidUsers, unpaidCustomers) => {
  const totalCount = totalCustomers.length;
  const paidCount = paidUsers.length;
  const unpaidCount = unpaidCustomers.length;

  // Calculate revenue statistics
  const totalRevenue = paidUsers.reduce((sum, user) => {
    const amount = parseFloat(user['Amount Collected']) || 0;
    return sum + amount;
  }, 0);

  // Calculate average amount by property type from paid users
  const avgAmountByPropertyType = {};
  const propertyTypeCounts = {};
  
  paidUsers.forEach(user => {
    const propertyType = user['Property Type Name'] || 'Unknown';
    const amount = parseFloat(user['Amount Collected']) || 0;
    
    if (!avgAmountByPropertyType[propertyType]) {
      avgAmountByPropertyType[propertyType] = 0;
      propertyTypeCounts[propertyType] = 0;
    }
    
    avgAmountByPropertyType[propertyType] += amount;
    propertyTypeCounts[propertyType]++;
  });
  
  // Calculate averages
  Object.keys(avgAmountByPropertyType).forEach(type => {
    avgAmountByPropertyType[type] = avgAmountByPropertyType[type] / propertyTypeCounts[type];
  });

  // Property type distribution for unpaid customers
  const propertyTypeDistribution = {};
  unpaidCustomers.forEach(customer => {
    const propertyType = customer['Property Type Name'] || 'Unknown';
    propertyTypeDistribution[propertyType] = (propertyTypeDistribution[propertyType] || 0) + 1;
  });

  // Payment mode distribution
  const paymentModeDistribution = {};
  paidUsers.forEach(user => {
    const paymentMode = user['Payment Mode'] || 'Unknown';
    paymentModeDistribution[paymentMode] = (paymentModeDistribution[paymentMode] || 0) + 1;
  });

  // Ward-wise statistics
  const wardStats = {};
  unpaidCustomers.forEach(customer => {
    const ward = customer['Ward Name'] || 'Unknown';
    wardStats[ward] = (wardStats[ward] || 0) + 1;
  });

  // Calculate potential revenue loss from unpaid customers
  const potentialRevenueLoss = unpaidCustomers.reduce((sum, customer) => {
    const propertyType = customer['Property Type Name'] || 'Unknown';
    const avgAmount = avgAmountByPropertyType[propertyType] || 0;
    return sum + avgAmount;
  }, 0);

  return {
    summary: {
      totalCustomers: totalCount,
      paidCustomers: paidCount,
      unpaidCustomers: unpaidCount,
      collectionRate: totalCount > 0 ? ((paidCount / totalCount) * 100).toFixed(1) : 0,
      totalRevenue: totalRevenue,
      potentialRevenueLoss: potentialRevenueLoss
    },
    distributions: {
      propertyType: propertyTypeDistribution,
      paymentMode: paymentModeDistribution,
      ward: wardStats
    },
    avgAmountByPropertyType: avgAmountByPropertyType
  };
};

export const filterCustomersByAmount = (customers, amountFilter) => {
  if (!amountFilter || amountFilter === 'All') {
    return customers;
  }

  return customers.filter(customer => {
    const pendingAmount = parseFloat(customer['Pending Amount']) || 0;
    
    switch (amountFilter) {
      case 'less_than_1000':
        return pendingAmount < 1000;
      case 'between_1000_5000':
        return pendingAmount >= 1000 && pendingAmount <= 5000;
      case 'between_5000_10000':
        return pendingAmount > 5000 && pendingAmount <= 10000;
      case 'greater_than_10000':
        return pendingAmount > 10000;
      case 'greater_than_1000':
        return pendingAmount > 1000;
      case 'greater_than_5000':
        return pendingAmount > 5000;
      default:
        return true;
    }
  });
};

export const getAmountFilterOptions = () => {
  return [
    { value: 'All', label: 'All Amount Ranges' },
    { value: 'less_than_1000', label: 'Less than ₹1,000' },
    { value: 'between_1000_5000', label: '₹1,000 - ₹5,000' },
    { value: 'between_5000_10000', label: '₹5,000 - ₹10,000' },
    { value: 'greater_than_10000', label: 'Greater than ₹10,000' },
    { value: 'greater_than_1000', label: 'Greater than ₹1,000' },
    { value: 'greater_than_5000', label: 'Greater than ₹5,000' }
  ];
};

export const exportToCSV = (data, filename = 'unpaid_customers.csv') => {
  if (data.length === 0) {
    alert('No data to export');
    return;
  }

  // Get headers from the first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','), // Header row
    ...data.map(row => 
      headers.map(header => {
        const value = row[header] || '';
        // Escape commas and quotes in CSV
        return typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
      }).join(',')
    )
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};