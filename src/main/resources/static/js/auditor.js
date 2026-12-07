(function () {
  const user = LMS.currentUser();
  
  // Dashboard mock data to match first screenshot
  const mockDashboardLogs = [
    { id: 1, auditNumber: 'AUD-2025-062', action: 'Monthly Stock Audit - May', eventType: 'Stock Audit', moduleName: 'Central Library', username: 'You', createdAt: '2025-05-28', severity: 'IN_PROGRESS' },
    { id: 2, auditNumber: 'AUD-2025-051', action: 'Member Access Audit', eventType: 'Access Audit', moduleName: 'All Branches', username: 'You', createdAt: '2025-05-25', severity: 'COMPLETED' },
    { id: 3, auditNumber: 'AUD-2025-050', action: 'Digital Resources Audit', eventType: 'Digital Audit', moduleName: 'Central Library', username: 'You', createdAt: '2025-05-20', severity: 'COMPLETED' },
    { id: 4, auditNumber: 'AUD-2025-049', action: 'Cash & Fine Collection Audit', eventType: 'Financial Audit', moduleName: 'All Branches', username: 'You', createdAt: '2025-05-15', severity: 'COMPLETED' },
    { id: 6, auditNumber: 'AUD-2025-047', action: 'Vendor & Procurement Audit', eventType: 'Compliance Audit', moduleName: 'All Branches', username: 'You', createdAt: '2025-05-05', severity: 'OVERDUE' }
  ];

  // Audit Logs mock data to match second screenshot
  const mockAuditLogs = [
    { auditNumber: 'LOG-2025-2218', createdAt: 'May 31, 2025 09:45:13 AM', userName: 'Arjun Mehta', userRole: 'Auditor', userInit: 'A', userColor: '#3b82f6', moduleName: 'Inventory Verification', action: 'Verify Inventory', resource: 'Books (ID: 97845)', ipAddress: '192.168.1.15', severity: 'Success' },
    { auditNumber: 'LOG-2025-2217', createdAt: 'May 31, 2025 09:32:47 AM', userName: 'Sneha Kapoor', userRole: 'Librarian', userInit: 'S', userColor: '#f59e0b', moduleName: 'Transactions', action: 'Issue Book', resource: 'Issue ID: TRX-5567', ipAddress: '192.168.1.22', severity: 'Success' },
    { auditNumber: 'LOG-2025-2216', createdAt: 'May 31, 2025 09:21:09 AM', userName: 'Rahul Verma', userRole: 'Librarian', userInit: 'R', userColor: '#a855f7', moduleName: 'Member Management', action: 'Update Member', resource: 'Member ID: MEM-221', ipAddress: '192.168.1.18', severity: 'Success' },
    { auditNumber: 'LOG-2025-2215', createdAt: 'May 31, 2025 09:15:34 AM', userName: 'Arjun Mehta', userRole: 'Auditor', userInit: 'A', userColor: '#3b82f6', moduleName: 'Compliance', action: 'Review Policy', resource: 'Policy ID: POL-09', ipAddress: '192.168.1.15', severity: 'Success' },
    { auditNumber: 'LOG-2025-2214', createdAt: 'May 31, 2025 09:08:12 AM', userName: 'Priya Nair', userRole: 'Library Admin', userInit: 'P', userColor: '#10b981', moduleName: 'Settings', action: 'Update Configuration', resource: 'System Settings', ipAddress: '192.168.1.10', severity: 'Success' },
    { auditNumber: 'LOG-2025-2213', createdAt: 'May 31, 2025 08:55:59 AM', userName: 'Amit Singh', userRole: 'Procurement', userInit: 'A', userColor: '#ec4899', moduleName: 'Procurement', action: 'Create Purchase Order', resource: 'PO ID: PO-3341', ipAddress: '192.168.1.12', severity: 'Success' },
    { auditNumber: 'LOG-2025-2212', createdAt: 'May 31, 2025 08:41:23 AM', userName: 'Vikram Joshi', userRole: 'Librarian', userInit: 'V', userColor: '#06b6d4', moduleName: 'Catalog', action: 'Add Book', resource: 'Book ID: BK-8892', ipAddress: '192.168.1.20', severity: 'Success' },
    { auditNumber: 'LOG-2025-2211', createdAt: 'May 31, 2025 08:30:02 AM', userName: 'Sneha Kapoor', userRole: 'Librarian', userInit: 'S', userColor: '#f59e0b', moduleName: 'Inventory', action: 'Mark Damaged', resource: 'Book ID: BK-77123', ipAddress: '192.168.1.22', severity: 'Failed' },
    { auditNumber: 'LOG-2025-2210', createdAt: 'May 31, 2025 08:18:44 AM', userName: 'Rahul Verma', userRole: 'Librarian', userInit: 'R', userColor: '#a855f7', moduleName: 'Transactions', action: 'Return Book', resource: 'Return ID: RTN-4451', ipAddress: '192.168.1.18', severity: 'Success' },
    { auditNumber: 'LOG-2025-2209', createdAt: 'May 31, 2025 08:05:11 AM', userName: 'Arjun Mehta', userRole: 'Auditor', userInit: 'A', userColor: '#3b82f6', moduleName: 'Audit Execution', action: 'Create Audit', resource: 'Audit ID: AUD-1056', ipAddress: '192.168.1.15', severity: 'Success' }
  ];

  // Audit Planning mock data to match third screenshot
  const mockPlanningData = [
    { planId: 'PLAN-2025-024', title: 'Monthly Stock Audit - May', scope: 'Inventory Verification', userName: 'Arjun Mehta', userRole: 'Auditor', plannedStart: 'May 02, 2025', plannedEnd: 'May 08, 2025', status: 'In Progress', priority: 'High' },
    { planId: 'PLAN-2025-023', title: 'Digital Resources Audit', scope: 'Digital Audit', userName: 'Sneha Kapoor', userRole: 'Librarian', plannedStart: 'May 05, 2025', plannedEnd: 'May 12, 2025', status: 'In Progress', priority: 'Medium' },
    { planId: 'PLAN-2025-022', title: 'Member Access Audit', scope: 'Access Audit', userName: 'Rahul Verma', userRole: 'Librarian', plannedStart: 'May 03, 2025', plannedEnd: 'May 10, 2025', status: 'Completed', priority: 'Medium' },
    { planId: 'PLAN-2025-021', title: 'Cash & Fine Collection Audit', scope: 'Financial Audit', userName: 'Arjun Mehta', userRole: 'Auditor', plannedStart: 'May 10, 2025', plannedEnd: 'May 15, 2025', status: 'Planned', priority: 'High' },
    { planId: 'PLAN-2025-020', title: 'Vendor & Procurement Audit', scope: 'Procurement Audit', userName: 'Priya Nair', userRole: 'Library Admin', plannedStart: 'May 12, 2025', plannedEnd: 'May 20, 2025', status: 'Planned', priority: 'High' },
    { planId: 'PLAN-2025-019', title: 'Policy Compliance Review', scope: 'Compliance Audit', userName: 'Amit Singh', userRole: 'Procurement', plannedStart: 'May 15, 2025', plannedEnd: 'May 22, 2025', status: 'Planned', priority: 'Medium' },
    { planId: 'PLAN-2025-018', title: 'Book Issue/Return Process Audit', scope: 'Transactions Audit', userName: 'Sneha Kapoor', userRole: 'Librarian', plannedStart: 'May 18, 2025', plannedEnd: 'May 25, 2025', status: 'Overdue', priority: 'Medium' },
    { planId: 'PLAN-2025-017', title: 'Data Privacy & Security Audit', scope: 'Risk Management', userName: 'Vikram Joshi', userRole: 'Librarian', plannedStart: 'Apr 25, 2025', plannedEnd: 'May 02, 2025', status: 'Completed', priority: 'High' }
  ];

  // Audit Execution mock data to match fourth screenshot
  const mockExecutionData = [
    { execId: 'EXEC-2025-009', title: 'Monthly Stock Audit - May', scope: 'Inventory Verification', auditor: 'Arjun Mehta', branch: 'Central Library', startDate: 'May 02, 2025', dueDate: 'May 08, 2025', progress: 75, status: 'In Progress', priority: 'High' },
    { execId: 'EXEC-2025-008', title: 'Digital Resources Audit', scope: 'Digital Audit', auditor: 'Sneha Kapoor', branch: 'All Branches', startDate: 'May 05, 2025', dueDate: 'May 12, 2025', progress: 40, status: 'In Progress', priority: 'Medium' },
    { execId: 'EXEC-2025-007', title: 'Member Access Audit', scope: 'Access Audit', auditor: 'Rahul Verma', branch: 'Central Library', startDate: 'May 03, 2025', dueDate: 'May 10, 2025', progress: 100, status: 'Completed', priority: 'Medium' },
    { execId: 'EXEC-2025-006', title: 'Cash & Fine Collection Audit', scope: 'Financial Audit', auditor: 'Arjun Mehta', branch: 'All Branches', startDate: 'May 10, 2025', dueDate: 'May 15, 2025', progress: 60, status: 'In Progress', priority: 'High' },
    { execId: 'EXEC-2025-005', title: 'Vendor & Procurement Audit', scope: 'Procurement Audit', auditor: 'Priya Nair', branch: 'Central Library', startDate: 'May 12, 2025', dueDate: 'May 20, 2025', progress: 25, status: 'In Progress', priority: 'High' }
  ];

  // Findings & Issues mock data to match fifth screenshot
  const mockFindingsData = [
    { id: 'FIN-2025-047', title: 'Stock mismatch in Section A - Shelf 3', category: 'Inventory Discrepancy', scope: 'Inventory Verification', severity: 'High', status: 'Open', auditor: 'Arjun Mehta', date: 'May 31, 2025', due: 'Jun 07, 2025' },
    { id: 'FIN-2025-046', title: 'Unreturned book count exceeds limit', category: 'Policy Violation', scope: 'Member Access', severity: 'Medium', status: 'In Progress', auditor: 'Sneha Kapoor', date: 'May 30, 2025', due: 'Jun 05, 2025' },
    { id: 'FIN-2025-045', title: 'Missing barcode labels on new arrivals', category: 'Data Integrity', scope: 'Catalog', severity: 'Low', status: 'Resolved', auditor: 'Rahul Verma', date: 'May 28, 2025', due: 'May 31, 2025' },
    { id: 'FIN-2025-044', title: 'Duplicate vendor entry detected', category: 'Process Gap', scope: 'Procurement', severity: 'Medium', status: 'Open', auditor: 'Priya Nair', date: 'May 27, 2025', due: 'Jun 03, 2025' },
    { id: 'FIN-2025-043', title: 'Overdue fines calculation mismatch', category: 'Financial', scope: 'Cash & Fine Collection', severity: 'High', status: 'In Progress', auditor: 'Amit Singh', date: 'May 26, 2025', due: 'Jun 02, 2025' }
  ];

  // Reports mock data to match sixth screenshot
  const mockReportsData = [
    { name: 'Monthly Audit Summary - May 2025', desc: 'Summary of all audit activities', type: 'Audit Summary', scope: 'All Modules', author: 'Arjun Mehta', role: 'Auditor', date: 'May 31, 2025 10:25 AM', status: 'Completed', format: 'PDF' },
    { name: 'Compliance Status Report', desc: 'Overall compliance status', type: 'Compliance', scope: 'Compliance', author: 'Amit Singh', role: 'Procurement', date: 'May 30, 2025 04:15 PM', status: 'Completed', format: 'PDF' },
    { name: 'Inventory Verification Report', desc: 'Inventory verification summary', type: 'Inventory', scope: 'Inventory Verification', author: 'Arjun Mehta', role: 'Auditor', date: 'May 30, 2025 11:40 AM', status: 'Completed', format: 'Excel' },
    { name: 'Member Activity Report', desc: 'Member activity and access', type: 'Audit Summary', scope: 'Member Management', author: 'Rahul Verma', role: 'Librarian', date: 'May 29, 2025 03:20 PM', status: 'Completed', format: 'PDF' }
  ];

  // Compliance requirements mock data to match seventh screenshot
  const mockComplianceRequirements = [
    { id: 'REQ-001', requirement: 'Access control policy enforcement', framework: 'ISO 27001:2022', scope: 'Access Management', status: 'Compliant', value: 100, date: 'May 30, 2025' },
    { id: 'REQ-002', requirement: 'Data backup and recovery testing', framework: 'ISO 27001:2022', scope: 'IT Operations', status: 'Compliant', value: 100, date: 'May 29, 2025' },
    { id: 'REQ-003', requirement: 'User privacy and data protection', framework: 'GDPR', scope: 'Data Privacy', status: 'Compliant', value: 100, date: 'May 28, 2025' },
    { id: 'REQ-004', requirement: 'Physical security of library assets', framework: 'ISO 27001:2022', scope: 'Physical Security', status: 'Non-Compliant', value: 40, date: 'May 27, 2025' }
  ];

  // Inventory verifications mock data to match eighth screenshot
  const mockInventoryVerifications = [
    { id: 'VER-2025-018', name: 'Stack Area - Level 3', location: 'Central Library', scope: 'Central Library', author: 'Arjun Mehta', start: 'May 27, 2025', end: 'May 30, 2025', rate: 97.8, status: 'Completed' },
    { id: 'VER-2025-017', name: 'Textbook Section', location: 'West Branch Library', scope: 'West Branch Library', author: 'Sneha Kapoor', start: 'May 25, 2025', end: 'May 28, 2025', rate: 95.2, status: 'Completed' },
    { id: 'VER-2025-016', name: 'New Arrivals - May 2025', location: 'Central Library', scope: 'Central Library', author: 'Rahul Verma', start: 'May 22, 2025', end: 'May 25, 2025', rate: 98.6, status: 'Completed' }
  ];

  // Transactions mock data to match ninth screenshot
  const mockTransactions = [
    { id: 'TXN-2025-09842', datetime: 'May 31, 2025 04:32 PM', type: 'Purchase Order', scope: 'Procurement', branch: 'Central Library', amount: 125430.00, mode: 'Bank Transfer', status: 'Reviewed', risk: 'Medium', reviewer: 'Arjun Mehta' },
    { id: 'TXN-2025-09841', datetime: 'May 31, 2025 03:18 PM', type: 'Vendor Payment', scope: 'Procurement', branch: 'Central Library', amount: 85000.00, mode: 'NEFT', status: 'Reviewed', risk: 'Low', reviewer: 'Amit Singh' },
    { id: 'TXN-2025-09840', datetime: 'May 31, 2025 02:45 PM', type: 'Book Stock Entry', scope: 'Inventory', branch: 'West Branch', amount: 62340.00, mode: 'Internal Transfer', status: 'Reviewed', risk: 'Low', reviewer: 'Rahul Verma' },
    { id: 'TXN-2025-09839', datetime: 'May 31, 2025 01:21 PM', type: 'Library Fee Collection', scope: 'Finance', branch: 'Central Library', amount: 48750.00, mode: 'UPI', status: 'Reviewed', risk: 'Low', reviewer: 'Sneha Kapoor' },
    { id: 'TXN-2025-09838', datetime: 'May 31, 2025 11:52 AM', type: 'Membership Fee', scope: 'Finance', branch: 'East Branch', amount: 12000.00, mode: 'Card', status: 'Approved', risk: 'Low', reviewer: 'Arjun Mehta' },
    { id: 'TXN-2025-09837', datetime: 'May 31, 2025 10:30 AM', type: 'Book Issue Fine', scope: 'Circulation', branch: 'Central Library', amount: 2350.00, mode: 'Cash', status: 'Approved', risk: 'Low', reviewer: 'Pooja Sharma' },
    { id: 'TXN-2025-09836', datetime: 'May 31, 2025 09:14 AM', type: 'Book Purchase', scope: 'Procurement', branch: 'West Branch', amount: 178600.00, mode: 'Bank Transfer', status: 'Reviewed', risk: 'High', reviewer: 'Vikram Joshi' },
    { id: 'TXN-2025-09835', datetime: 'May 30, 2025 06:40 PM', type: 'Subscription Renewal', scope: 'Digital Library', branch: 'Central Library', amount: 45000.00, mode: 'Online Payment', status: 'Reviewed', risk: 'Medium', reviewer: 'Amit Singh' },
    { id: 'TXN-2025-09834', datetime: 'May 30, 2025 04:05 PM', type: 'Refund', scope: 'Finance', branch: 'East Branch', amount: 5500.00, mode: 'NEFT', status: 'Flagged', risk: 'High', reviewer: 'Arjun Mehta' },
    { id: 'TXN-2025-09833', datetime: 'May 30, 2025 03:22 PM', type: 'Weeding Disposal', scope: 'Inventory', branch: 'Central Library', amount: 8750.00, mode: 'Internal Transfer', status: 'Approved', risk: 'Low', reviewer: 'Rahul Verma' }
  ];

  // Risk mock data to match tenth screenshot
  const mockRisks = [
    { id: 'RISK-2025-001', title: 'Unauthorized access to library system', category: 'Technology', level: 'High', impact: 5, likelihood: 4, score: 20, status: 'Open', owner: 'Arjun Mehta', lastAssessed: 'May 20, 2025', nextReview: 'Jun 20, 2025' },
    { id: 'RISK-2025-002', title: 'Loss or theft of physical books', category: 'Operational', level: 'High', impact: 4, likelihood: 4, score: 16, status: 'In Progress', owner: 'Rahul Verma', lastAssessed: 'May 18, 2025', nextReview: 'Jun 18, 2025' },
    { id: 'RISK-2025-003', title: 'Incorrect financial reporting', category: 'Financial', level: 'Medium', impact: 4, likelihood: 3, score: 12, status: 'Open', owner: 'Amit Singh', lastAssessed: 'May 15, 2025', nextReview: 'Jun 15, 2025' },
    { id: 'RISK-2025-004', title: 'System downtime and data unavailability', category: 'Technology', level: 'Medium', impact: 4, likelihood: 3, score: 12, status: 'Mitigated', owner: 'Vikram Joshi', lastAssessed: 'May 10, 2025', nextReview: 'Jun 10, 2025' },
    { id: 'RISK-2025-005', title: 'Non-compliance with library policies', category: 'Compliance', level: 'Medium', impact: 3, likelihood: 3, score: 9, status: 'In Progress', owner: 'Sneha Kapoor', lastAssessed: 'May 12, 2025', nextReview: 'Jun 12, 2025' },
    { id: 'RISK-2025-006', title: 'Vendor service failure', category: 'Operational', level: 'Low', impact: 3, likelihood: 2, score: 6, status: 'Open', owner: 'Priya Nair', lastAssessed: 'May 08, 2025', nextReview: 'Jun 08, 2025' },
    { id: 'RISK-2025-007', title: 'Data breach or information leakage', category: 'Technology', level: 'High', impact: 5, likelihood: 3, score: 15, status: 'In Progress', owner: 'Arjun Mehta', lastAssessed: 'May 05, 2025', nextReview: 'Jun 05, 2025' },
    { id: 'RISK-2025-008', title: 'Delay in procurement process', category: 'Operational', level: 'Low', impact: 2, likelihood: 2, score: 4, status: 'Mitigated', owner: 'Rahul Verma', lastAssessed: 'May 01, 2025', nextReview: 'Jun 01, 2025' }
  ];

  // Recommendations mock data to match eleventh screenshot
  const mockRecommendations = [
    { id: 'R-2025-001', title: 'Implement RFID for accurate inventory tracking', category: 'Inventory Management', priority: 'Critical', status: 'In Progress', owner: 'Arjun Mehta', targetDate: 'May 30, 2025', lastUpdated: 'May 28, 2025' },
    { id: 'R-2025-002', title: 'Restrict administrative access based on roles', category: 'Access Control', priority: 'Critical', status: 'Implemented', owner: 'Amit Singh', targetDate: 'May 20, 2025', lastUpdated: 'May 20, 2025' },
    { id: 'R-2025-003', title: 'Reconcile missing books in Block A', category: 'Inventory Management', priority: 'High', status: 'Overdue', owner: 'Rahul Verma', targetDate: 'May 10, 2025', lastUpdated: 'May 12, 2025' },
    { id: 'R-2025-004', title: 'Enable multi-factor authentication for staff', category: 'IT & Security', priority: 'High', status: 'In Progress', owner: 'Sneha Kapoor', targetDate: 'May 25, 2025', lastUpdated: 'May 24, 2025' },
    { id: 'R-2025-005', title: 'Standardize fine collection process', category: 'Financial Transactions', priority: 'Medium', status: 'Pending', owner: 'Priya Nair', targetDate: 'Jun 05, 2025', lastUpdated: 'May 21, 2025' },
    { id: 'R-2025-006', title: 'Update and publish library circulation policy', category: 'Policy & Process', priority: 'High', status: 'Overdue', owner: 'Vikram Joshi', targetDate: 'May 15, 2025', lastUpdated: 'May 18, 2025' },
    { id: 'R-2025-007', title: 'Conduct awareness training on data privacy', category: 'Data Management', priority: 'Medium', status: 'In Progress', owner: 'Pooja Sharma', targetDate: 'Jun 10, 2025', lastUpdated: 'May 26, 2025' },
    { id: 'R-2025-008', title: 'Review vendor contracts and SLAs', category: 'Vendor Management', priority: 'Medium', status: 'Pending', owner: 'Arjun Mehta', targetDate: 'Jun 15, 2025', lastUpdated: 'May 19, 2025' },
    { id: 'R-2025-009', title: 'Backup verification for digital resources', category: 'IT & Security', priority: 'Medium', status: 'Overdue', owner: 'Amit Singh', targetDate: 'May 20, 2025', lastUpdated: 'May 22, 2025' },
    { id: 'R-2025-010', title: 'Improve signage for emergency exits', category: 'Facilities Management', priority: 'Low', status: 'Implemented', owner: 'Rahul Verma', targetDate: 'May 18, 2025', lastUpdated: 'May 18, 2025' }
  ];

  // Notifications mock data to match twelfth screenshot
  const mockNotifications = [
    { id: '1', title: 'Overdue: Inventory Verification', content: 'Inventory verification for "Stack Area - Level 3" is overdue by 3 days.', category: 'Inventory', priority: 'High', relatedTo: 'VER-2025-018', receivedOn: '10 minutes ago', unread: true },
    { id: '2', title: 'New Finding Assigned', content: 'Finding #FIN-2025-042 has been assigned to you for review.', category: 'Findings', priority: 'High', relatedTo: 'FN-2025-042', receivedOn: '45 minutes ago', unread: true },
    { id: '3', title: 'Upcoming Audit Execution', content: 'Audit "Internal Compliance Review" is scheduled to start in 2 days.', category: 'Audit Execution', priority: 'Medium', relatedTo: 'AUD-2025-067', receivedOn: '1 hour ago', unread: true },
    { id: '4', title: 'Recommendation Implemented', content: 'Recommendation #REC-2025-021 has been marked as implemented.', category: 'Recommendations', priority: 'Medium', relatedTo: 'REC-2025-021', receivedOn: '2 hours ago', unread: false },
    { id: '5', title: 'New Compliance Requirement', content: 'A new requirement has been added to ISO 27001:2022 framework.', category: 'Compliance', priority: 'Medium', relatedTo: 'ISO 27001:2022', receivedOn: '3 hours ago', unread: false },
    { id: '6', title: 'Reminder: Audit Planning', content: 'Complete the audit planning for "Financial Transactions Audit".', category: 'Audit Planning', priority: 'Low', relatedTo: 'PLAN-2025-033', receivedOn: '5 hours ago', unread: false },
    { id: '7', title: 'Report Published', content: 'Audit report "Q1 Internal Audit Report" has been published.', category: 'Reports', priority: 'Low', relatedTo: 'RPT-2025-015', receivedOn: 'Yesterday, 4:30 PM', unread: false },
    { id: '8', title: 'System Maintenance', content: 'Scheduled system maintenance on May 25, 2025 from 12:00 AM to 2:00 AM.', category: 'System', priority: 'Low', relatedTo: 'System', receivedOn: 'Yesterday, 11:15 AM', unread: false }
  ];

  // Support mock data to match fifteenth screenshot
  const mockSupportTickets = [
    { id: 'SUP-2025-048', subject: 'Unable to export audit report', category: 'Reports', priority: 'High', status: 'In Progress', updatedOn: 'May 31, 2025 10:24 AM' },
    { id: 'SUP-2025-047', subject: 'Error while creating compliance policy', category: 'Compliance', priority: 'Medium', status: 'Open', updatedOn: 'May 30, 2025 04:18 PM' },
    { id: 'SUP-2025-046', subject: 'Need access to Inventory Verification module', category: 'Access & Permissions', priority: 'Medium', status: 'Open', updatedOn: 'May 29, 2025 11:05 AM' },
    { id: 'SUP-2025-045', subject: 'Failed login attempts notification', category: 'Account & Security', priority: 'Low', status: 'Resolved', updatedOn: 'May 27, 2025 03:40 PM' },
    { id: 'SUP-2025-044', subject: 'How to schedule recurring audits?', category: 'Audit Planning', priority: 'Low', status: 'Resolved', updatedOn: 'May 26, 2025 09:15 AM' }
  ];

  let state = {
    // Dashboard logs state
    dbLogs: [...mockDashboardLogs],
    filteredDbLogs: [...mockDashboardLogs],
    dbCurrentPage: 1,
    dbPageSize: 6,

    // Audit logs view state
    fullLogs: [...mockAuditLogs],
    filteredFullLogs: [...mockAuditLogs],
    fullCurrentPage: 1,
    fullPageSize: 10,
    sortAscending: false,

    // Audit planning view state
    plans: [...mockPlanningData],
    filteredPlans: [...mockPlanningData],
    planCurrentPage: 1,
    planPageSize: 8,

    // Audit execution view state
    executions: [...mockExecutionData],
    filteredExecutions: [...mockExecutionData],
    execCurrentPage: 1,
    execPageSize: 10,

    // Findings & Issues view state
    findings: [...mockFindingsData],
    filteredFindings: [...mockFindingsData],
    findingCurrentPage: 1,
    findingPageSize: 8,

    // Reports view state
    reports: [...mockReportsData],
    filteredReports: [...mockReportsData],
    selectedReportCategory: 'All',
    reportsCurrentPage: 1,
    reportsPageSize: 8,

    // Compliance requirements state
    requirements: [...mockComplianceRequirements],
    filteredRequirements: [...mockComplianceRequirements],
    reqCurrentPage: 1,
    reqPageSize: 8,

    // Inventory verifications state
    verifications: [...mockInventoryVerifications],
    filteredVerifications: [...mockInventoryVerifications],
    verifyCurrentPage: 1,
    verifyPageSize: 8,

    // Transactions state
    txns: [...mockTransactions],
    filteredTxns: [...mockTransactions],
    txnCurrentPage: 1,
    txnPageSize: 10,

    // Risk Management state
    risks: [...mockRisks],
    filteredRisks: [...mockRisks],
    riskCurrentPage: 1,
    riskPageSize: 8,

    // Recommendations state
    recs: [...mockRecommendations],
    filteredRecs: [...mockRecommendations],
    recsCurrentPage: 1,
    recsPageSize: 10,

    // Notifications state
    notifs: [...mockNotifications],
    filteredNotifs: [...mockNotifications],
    notifCurrentPage: 1,
    notifPageSize: 8,
    selectedNotifCategory: 'All',

    // Support state
    supportTickets: [...mockSupportTickets],
    filteredSupportTickets: [...mockSupportTickets],
    selectedSupportTicketCategory: 'All',

    // Chart.js references
    trendChartInstance: null,
    distributionChartInstance: null,
    gaugeChartInstance: null,
    planStatusChartInstance: null,
    execProgressChartInstance: null,
    findingSeverityChartInstance: null,
    findingStatusChartInstance: null,
    topModulesReportChartInstance: null,
    sparklineMostGeneratedInstance: null,
    sparklineMostDownloadedInstance: null,
    sparklineHighestComplianceInstance: null,
    sparklinePendingReportsInstance: null,
    complianceOverviewChartInstance: null,
    complianceHistoryChartInstance: null,
    verificationSummaryChartInstance: null,
    verificationHistoryChartInstance: null,
    transactionSummaryChartInstance: null,
    transactionsHistoryChartInstance: null,
    sparklineHighRiskInstance: null,
    sparklineMediumRiskInstance: null,
    sparklineLowRiskInstance: null,
    sparklineFlaggedTxnsInstance: null,
    riskByCategoryChartInstance: null,
    riskTreatmentChartInstance: null,
    recsPriorityChartInstance: null,
    recsStatusChartInstance: null,
    recsHistoryChartInstance: null,
    recsEffectivenessChartInstance: null,
    sparklineClosureRateInstance: null,
    notifOverviewChartInstance: null
  };

  document.addEventListener('DOMContentLoaded', () => {
    // Populate User info
    const displayName = (user?.fullName && user?.fullName !== 'john smith') ? user.fullName : 'Arjun Mehta';
    document.querySelectorAll('[data-user-name]').forEach(el => {
      el.textContent = displayName;
    });

    // Wire navigation and view toggling
    wireNavigation();
    
    // Wire search & filtering actions
    wireDashboardFilters();
    wireAuditLogsFilters();
    wireAuditPlanningFilters();
    wireAuditExecutionFilters();
    wireFindingsFilters();
    wireReportsFilters();
    wireComplianceFilters();
    wireInventoryVerificationFilters();
    wireTransactionsFilters();
    wireRiskFilters();
    wireRecsFilters();
    wireNotifFilters();
    
    // Populate Filter selectors dynamically
    populateFilterOptions();
    populatePlanningFilterOptions();
    populateExecutionFilterOptions();
    populateFindingsFilterOptions();
    populateReportsFilterOptions();
    populateComplianceFilterOptions();
    populateInventoryVerificationFilterOptions();
    populateTransactionsFilterOptions();
    populateRiskFilterOptions();
    populateRecsFilterOptions();

    // Initialize Charts
    initTrendChart();
    initDistributionChart();
    initGaugeChart();
    initPlanStatusChart();
    initExecProgressChart();
    initFindingsCharts();
    initReportsCharts();
    initComplianceCharts();
    initInventoryVerificationCharts();
    initTransactionsCharts();
    initRiskCharts();
    initRecsCharts();
    initNotifCharts();
    
    // Renders
    renderDashboardLogs();
    renderAuditLogsTable();
    renderPlanningTable();
    renderExecutionTable();
    renderFindingsTable();
    renderReportsTable();
    renderComplianceTable();
    renderInventoryVerificationTable();
    renderTransactionsTable();
    renderRiskTable();
    renderRecsTable();
    renderNotifTable();
    renderSupportTicketsTable();
    
    // Query stats and live data
    loadBackendStats();
  });

  function wireNavigation() {
    const burger = document.getElementById('auditMenu');
    const sidebar = document.getElementById('auditSidebar');
    if (burger && sidebar) {
      burger.addEventListener('click', (e) => {
        e.stopPropagation();
        sidebar.classList.toggle('is-open');
      });
      document.addEventListener('click', () => {
        sidebar.classList.remove('is-open');
      });
    }

    const navItems = document.querySelectorAll('[data-section-link]');
    navItems.forEach(btn => {
      btn.addEventListener('click', (e) => {
        navItems.forEach(i => i.classList.remove('active'));
        btn.classList.add('active');
        
        const link = btn.dataset.sectionLink;
        if (link === 'dashboard') {
          showView('dashboardView');
        } else if (link === 'audit-overview') {
          showView('auditLogsView');
        } else if (link === 'audit-planning') {
          showView('auditPlanningView');
        } else if (link === 'audit-execution') {
          showView('auditExecutionView');
        } else if (link === 'findings') {
          showView('findingsView');
        } else if (link === 'reports') {
          showView('reportsView');
        } else if (link === 'compliance') {
          showView('complianceView');
        } else if (link === 'inventory-verification') {
          showView('inventoryVerificationView');
        } else if (link === 'transactions') {
          showView('transactionsView');
        } else if (link === 'risk') {
          showView('riskManagementView');
        } else if (link === 'recommendations') {
          showView('recommendationsView');
        } else if (link === 'notifications') {
          showView('notificationsView');
        } else if (link === 'profile') {
          showView('profileView');
        } else if (link === 'support') {
          showView('supportView');
        } else {
          toast(`Navigating to ${link.replace('-', ' ')}`, 'good');
        }
      });
    });

    window.switchToDashboard = function () {
      navItems.forEach(i => i.classList.remove('active'));
      document.querySelector('[data-section-link="dashboard"]')?.classList.add('active');
      showView('dashboardView');
    };

    document.getElementById('exportReportBtn')?.addEventListener('click', () => {
      toast('Exporting Dashboard report...', 'good');
      exportReportData(state.filteredDbLogs, 'Dashboard_Audits');
    });

    document.getElementById('exportLogsBtn')?.addEventListener('click', () => {
      toast('Exporting full audit logs...', 'good');
      exportReportData(state.filteredFullLogs, 'Audit_Logs');
    });

    document.getElementById('exportFindingsBtn')?.addEventListener('click', () => {
      toast('Exporting findings & issues report...', 'good');
      exportReportData(state.filteredFindings, 'Audit_Findings');
    });

    document.getElementById('generateReportBtn')?.addEventListener('click', () => {
      toast('Generating new report...', 'good');
    });

    document.getElementById('exportComplianceBtn')?.addEventListener('click', () => {
      toast('Exporting compliance report...', 'good');
      exportReportData(state.filteredRequirements, 'Compliance_Requirements');
    });

    document.getElementById('startVerificationBtn')?.addEventListener('click', () => {
      toast('Starting new inventory verification...', 'good');
    });

    document.getElementById('newTransactionAuditBtn')?.addEventListener('click', () => {
      toast('Creating new transaction audit workflow...', 'good');
    });
  }

  function showView(viewId) {
    document.querySelectorAll('.auditor-view').forEach(view => {
      view.classList.remove('active');
    });
    const target = document.getElementById(viewId);
    if (target) {
      target.classList.add('active');
      toast(`Switched view`, 'good');
    }
  }

  // --- Dashboard Logs Handlers ---
  function wireDashboardFilters() {
    document.getElementById('logSearchInput')?.addEventListener('input', () => {
      state.dbCurrentPage = 1;
      applyDashboardFilters();
    });
    
    document.getElementById('logStatusFilter')?.addEventListener('change', () => {
      state.dbCurrentPage = 1;
      applyDashboardFilters();
    });

    document.getElementById('prevPageBtn')?.addEventListener('click', () => {
      if (state.dbCurrentPage > 1) {
        state.dbCurrentPage--;
        renderDashboardLogs();
      }
    });

    document.getElementById('nextPageBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredDbLogs.length / state.dbPageSize);
      if (state.dbCurrentPage < maxPage) {
        state.dbCurrentPage++;
        renderDashboardLogs();
      }
    });
  }

  function applyDashboardFilters() {
    const query = document.getElementById('logSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('logStatusFilter')?.value || '';

    state.filteredDbLogs = state.dbLogs.filter(log => {
      const matchesSearch = !query || 
        log.auditNumber.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.eventType.toLowerCase().includes(query) ||
        log.moduleName.toLowerCase().includes(query);
      const matchesStatus = !status || log.severity === status;
      return matchesSearch && matchesStatus;
    });

    renderDashboardLogs();
  }

  function renderDashboardLogs() {
    const tableBody = document.getElementById('auditLogRows');
    if (!tableBody) return;

    const startIndex = (state.dbCurrentPage - 1) * state.dbPageSize;
    const endIndex = startIndex + state.dbPageSize;
    const paginated = state.filteredDbLogs.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching audit logs found.</td></tr>`;
      renderDbPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(log => `
      <tr>
        <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(log.auditNumber)}</td>
        <td><strong>${escapeHtml(log.action)}</strong></td>
        <td>${escapeHtml(log.eventType)}</td>
        <td>${escapeHtml(log.moduleName)}</td>
        <td>${escapeHtml(log.username)}</td>
        <td>${escapeHtml(log.createdAt)}</td>
        <td>
          <span class="auditor-badge ${log.severity.toLowerCase().replace('_', '-')}">
            ${log.severity.replace('_', ' ')}
          </span>
        </td>
        <td>
          <button class="auditor-action-btn" onclick="viewAuditDetails('${log.auditNumber}', 'db')" title="View details">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </td>
      </tr>
    `).join('');

    renderDbPagination(state.filteredDbLogs.length);
  }

  function renderDbPagination(totalCount) {
    const container = document.getElementById('paginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.dbPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.dbCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.dbCurrentPage = i;
        renderDashboardLogs();
      });
      container.appendChild(btn);
    }
  }

  // --- Audit Logs View Handlers ---
  function wireAuditLogsFilters() {
    document.getElementById('fullLogSearch')?.addEventListener('input', () => {
      state.fullCurrentPage = 1;
      applyAuditLogsFilters();
    });
    
    document.getElementById('fullLogModule')?.addEventListener('change', () => {
      state.fullCurrentPage = 1;
      applyAuditLogsFilters();
    });

    document.getElementById('fullLogAction')?.addEventListener('change', () => {
      state.fullCurrentPage = 1;
      applyAuditLogsFilters();
    });

    document.getElementById('fullLogUser')?.addEventListener('change', () => {
      state.fullCurrentPage = 1;
      applyAuditLogsFilters();
    });

    document.getElementById('fullLogReset')?.addEventListener('click', () => {
      const search = document.getElementById('fullLogSearch');
      if (search) search.value = '';
      ['fullLogModule', 'fullLogAction', 'fullLogUser'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.fullCurrentPage = 1;
      applyAuditLogsFilters();
      toast('Filters reset successfully', 'good');
    });

    document.getElementById('fullLogPrev')?.addEventListener('click', () => {
      if (state.fullCurrentPage > 1) {
        state.fullCurrentPage--;
        renderAuditLogsTable();
      }
    });

    document.getElementById('fullLogNext')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredFullLogs.length / state.fullPageSize);
      if (state.fullCurrentPage < maxPage) {
        state.fullCurrentPage++;
        renderAuditLogsTable();
      }
    });

    // Sorting functionality
    document.getElementById('sortTimestamp')?.addEventListener('click', () => {
      state.sortAscending = !state.sortAscending;
      document.getElementById('sortDirArrow').textContent = state.sortAscending ? '↑' : '↓';
      
      state.filteredFullLogs.sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime();
        const timeB = new Date(b.createdAt).getTime();
        return state.sortAscending ? timeA - timeB : timeB - timeA;
      });
      
      state.fullCurrentPage = 1;
      renderAuditLogsTable();
    });
  }

  function populateFilterOptions() {
    const modules = new Set();
    const actions = new Set();
    const users = new Set();

    state.fullLogs.forEach(log => {
      if (log.moduleName) modules.add(log.moduleName);
      if (log.action) actions.add(log.action);
      if (log.userName) users.add(log.userName);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('fullLogModule', modules);
    populateSelect('fullLogAction', actions);
    populateSelect('fullLogUser', users);
  }

  function applyAuditLogsFilters() {
    const query = document.getElementById('fullLogSearch')?.value.toLowerCase().trim() || '';
    const module = document.getElementById('fullLogModule')?.value || '';
    const action = document.getElementById('fullLogAction')?.value || '';
    const userName = document.getElementById('fullLogUser')?.value || '';

    state.filteredFullLogs = state.fullLogs.filter(log => {
      const matchesSearch = !query || 
        log.auditNumber.toLowerCase().includes(query) ||
        log.action.toLowerCase().includes(query) ||
        log.moduleName.toLowerCase().includes(query) ||
        log.userName.toLowerCase().includes(query) ||
        log.ipAddress.toLowerCase().includes(query);
      
      const matchesModule = !module || log.moduleName === module;
      const matchesAction = !action || log.action === action;
      const matchesUser = !userName || log.userName === userName;

      return matchesSearch && matchesModule && matchesAction && matchesUser;
    });

    renderAuditLogsTable();
  }

  function renderAuditLogsTable() {
    const tableBody = document.getElementById('fullLogTableRows');
    const summary = document.getElementById('fullLogSummary');
    if (!tableBody) return;

    const startIndex = (state.fullCurrentPage - 1) * state.fullPageSize;
    const endIndex = startIndex + state.fullPageSize;
    const paginated = state.filteredFullLogs.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching audit logs found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderFullPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(log => `
      <tr>
        <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(log.auditNumber)}</td>
        <td style="color:var(--auditor-muted); font-size: 13px;">${escapeHtml(log.createdAt)}</td>
        <td>
          <div class="auditor-user-cell">
            <div class="auditor-user-avatar" style="background-color: ${escapeHtml(log.userColor)};">
              ${escapeHtml(log.userInit)}
            </div>
            <div class="auditor-user-info">
              <strong>${escapeHtml(log.userName)}</strong>
              <span>${escapeHtml(log.userRole)}</span>
            </div>
          </div>
        </td>
        <td>${escapeHtml(log.moduleName)}</td>
        <td><strong>${escapeHtml(log.action)}</strong></td>
        <td>${escapeHtml(log.resource)}</td>
        <td>${escapeHtml(log.ipAddress)}</td>
        <td>
          <span class="auditor-badge ${log.severity === 'Success' ? 'completed' : 'overdue'}">
            ${escapeHtml(log.severity)}
          </span>
        </td>
        <td>
          <button class="auditor-action-btn" onclick="viewAuditDetails('${log.auditNumber}', 'full')" title="View details">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </td>
      </tr>
    `).join('');

    const displayEnd = Math.min(endIndex, state.filteredFullLogs.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredFullLogs.length} entries`;
    }

    renderFullPagination(state.filteredFullLogs.length);
  }

  function renderFullPagination(totalCount) {
    const container = document.getElementById('fullLogPagination');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.fullPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    const maxVisibleButtons = 5;
    let startPage = Math.max(1, state.fullCurrentPage - 2);
    let endPage = Math.min(pageCount, startPage + maxVisibleButtons - 1);
    
    if (endPage - startPage + 1 < maxVisibleButtons) {
      startPage = Math.max(1, endPage - maxVisibleButtons + 1);
    }

    const createPageBtn = (pageNum, text = pageNum) => {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.fullCurrentPage === pageNum ? 'active' : ''}`;
      btn.textContent = text;
      btn.addEventListener('click', () => {
        state.fullCurrentPage = pageNum;
        renderAuditLogsTable();
      });
      return btn;
    };

    if (startPage > 1) {
      container.appendChild(createPageBtn(1));
      if (startPage > 2) {
        const dot = document.createElement('span');
        dot.style.padding = '0 4px';
        dot.textContent = '...';
        container.appendChild(dot);
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      container.appendChild(createPageBtn(i));
    }

    if (endPage < pageCount) {
      if (endPage < pageCount - 1) {
        const dot = document.createElement('span');
        dot.style.padding = '0 4px';
        dot.textContent = '...';
        container.appendChild(dot);
      }
      container.appendChild(createPageBtn(pageCount));
    }
  }

  // --- Audit Planning View Handlers ---
  function wireAuditPlanningFilters() {
    document.getElementById('planSearchInput')?.addEventListener('input', () => {
      state.planCurrentPage = 1;
      applyAuditPlanningFilters();
    });

    document.getElementById('planStatusFilter')?.addEventListener('change', () => {
      state.planCurrentPage = 1;
      applyAuditPlanningFilters();
    });

    document.getElementById('planModuleFilter')?.addEventListener('change', () => {
      state.planCurrentPage = 1;
      applyAuditPlanningFilters();
    });

    document.getElementById('planAuditorFilter')?.addEventListener('change', () => {
      state.planCurrentPage = 1;
      applyAuditPlanningFilters();
    });

    document.getElementById('planResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('planSearchInput');
      if (search) search.value = '';
      ['planStatusFilter', 'planModuleFilter', 'planAuditorFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.planCurrentPage = 1;
      applyAuditPlanningFilters();
      toast('Filters reset successfully', 'good');
    });

    document.getElementById('planFiltersBtn')?.addEventListener('click', () => {
      toast('Opening advanced planning filters...', 'good');
    });

    document.getElementById('planPrevBtn')?.addEventListener('click', () => {
      if (state.planCurrentPage > 1) {
        state.planCurrentPage--;
        renderPlanningTable();
      }
    });

    document.getElementById('planNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredPlans.length / state.planPageSize);
      if (state.planCurrentPage < maxPage) {
        state.planCurrentPage++;
        renderPlanningTable();
      }
    });
  }

  function populatePlanningFilterOptions() {
    const statuses = new Set();
    const modules = new Set();
    const auditors = new Set();

    state.plans.forEach(p => {
      if (p.status) statuses.add(p.status);
      if (p.scope) modules.add(p.scope);
      if (p.userName) auditors.add(p.userName);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('planStatusFilter', statuses);
    populateSelect('planModuleFilter', modules);
    populateSelect('planAuditorFilter', auditors);
  }

  function applyAuditPlanningFilters() {
    const query = document.getElementById('planSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('planStatusFilter')?.value || '';
    const scope = document.getElementById('planModuleFilter')?.value || '';
    const auditor = document.getElementById('planAuditorFilter')?.value || '';

    state.filteredPlans = state.plans.filter(p => {
      const matchesSearch = !query ||
        p.planId.toLowerCase().includes(query) ||
        p.title.toLowerCase().includes(query) ||
        p.scope.toLowerCase().includes(query) ||
        p.userName.toLowerCase().includes(query);
      
      const matchesStatus = !status || p.status === status;
      const matchesScope = !scope || p.scope === scope;
      const matchesAuditor = !auditor || p.userName === auditor;

      return matchesSearch && matchesStatus && matchesScope && matchesAuditor;
    });

    renderPlanningTable();
  }

  function renderPlanningTable() {
    const tableBody = document.getElementById('planningTableRows');
    const summary = document.getElementById('planSummaryText');
    if (!tableBody) return;

    const startIndex = (state.planCurrentPage - 1) * state.planPageSize;
    const endIndex = startIndex + state.planPageSize;
    const paginated = state.filteredPlans.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching audit plans found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderPlanPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(p => {
      let statusClass = 'planned';
      if (p.status === 'In Progress') statusClass = 'in-progress';
      if (p.status === 'Completed') statusClass = 'completed';
      if (p.status === 'Overdue') statusClass = 'overdue';

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(p.planId)}</td>
          <td><strong>${escapeHtml(p.title)}</strong></td>
          <td>${escapeHtml(p.scope)}</td>
          <td>
            <div class="auditor-user-info" style="gap:2px;">
              <strong style="font-size:13px; color:var(--auditor-text);">${escapeHtml(p.userName)}</strong>
              <span style="font-size:11px; color:var(--auditor-muted);">${escapeHtml(p.userRole)}</span>
            </div>
          </td>
          <td>${escapeHtml(p.plannedStart)}</td>
          <td>${escapeHtml(p.plannedEnd)}</td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(p.status)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${p.priority.toLowerCase()}">
              ${escapeHtml(p.priority)}
            </span>
          </td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewPlanDetails('${p.planId}')" title="View Details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Opening edit for ${p.planId}...', 'good')" title="Edit Plan">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredPlans.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredPlans.length} entries`;
    }

    renderPlanPagination(state.filteredPlans.length);
  }

  function renderPlanPagination(totalCount) {
    const container = document.getElementById('planPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.planPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.planCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.planCurrentPage = i;
        renderPlanningTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewPlanDetails = function(planId) {
    const plan = state.plans.find(p => p.planId === planId);
    if (!plan) return;
    
    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Audit Plan Details: ${escapeHtml(plan.planId)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(plan, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Audit Execution View Handlers ---
  function wireAuditExecutionFilters() {
    document.getElementById('execSearchInput')?.addEventListener('input', () => {
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
    });

    document.getElementById('execStatusFilter')?.addEventListener('change', () => {
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
    });

    document.getElementById('execModuleFilter')?.addEventListener('change', () => {
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
    });

    document.getElementById('execAuditorFilter')?.addEventListener('change', () => {
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
    });

    document.getElementById('execBranchFilter')?.addEventListener('change', () => {
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
    });

    document.getElementById('execResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('execSearchInput');
      if (search) search.value = '';
      ['execStatusFilter', 'execModuleFilter', 'execAuditorFilter', 'execBranchFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.execCurrentPage = 1;
      applyAuditExecutionFilters();
      toast('Execution filters reset', 'good');
    });

    document.getElementById('execPrevBtn')?.addEventListener('click', () => {
      if (state.execCurrentPage > 1) {
        state.execCurrentPage--;
        renderExecutionTable();
      }
    });

    document.getElementById('execNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredExecutions.length / state.execPageSize);
      if (state.execCurrentPage < maxPage) {
        state.execCurrentPage++;
        renderExecutionTable();
      }
    });
  }

  function populateExecutionFilterOptions() {
    const statuses = new Set();
    const modules = new Set();
    const auditors = new Set();
    const branches = new Set();

    state.executions.forEach(e => {
      if (e.status) statuses.add(e.status);
      if (e.scope) modules.add(e.scope);
      if (e.auditor) auditors.add(e.auditor);
      if (e.branch) branches.add(e.branch);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('execStatusFilter', statuses);
    populateSelect('execModuleFilter', modules);
    populateSelect('execAuditorFilter', auditors);
    populateSelect('execBranchFilter', branches);
  }

  function applyAuditExecutionFilters() {
    const query = document.getElementById('execSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('execStatusFilter')?.value || '';
    const scope = document.getElementById('execModuleFilter')?.value || '';
    const auditor = document.getElementById('execAuditorFilter')?.value || '';
    const branch = document.getElementById('execBranchFilter')?.value || '';

    state.filteredExecutions = state.executions.filter(e => {
      const matchesSearch = !query ||
        e.execId.toLowerCase().includes(query) ||
        e.title.toLowerCase().includes(query) ||
        e.scope.toLowerCase().includes(query) ||
        e.auditor.toLowerCase().includes(query);
      
      const matchesStatus = !status || e.status === status;
      const matchesScope = !scope || e.scope === scope;
      const matchesAuditor = !auditor || e.auditor === auditor;
      const matchesBranch = !branch || e.branch === branch;

      return matchesSearch && matchesStatus && matchesScope && matchesAuditor && matchesBranch;
    });

    renderExecutionTable();
  }

  function renderExecutionTable() {
    const tableBody = document.getElementById('executionTableRows');
    const summary = document.getElementById('execSummaryText');
    if (!tableBody) return;

    const startIndex = (state.execCurrentPage - 1) * state.execPageSize;
    const endIndex = startIndex + state.execPageSize;
    const paginated = state.filteredExecutions.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching execution logs found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderExecPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(e => {
      const statusClass = e.status === 'Completed' ? 'completed' : 'in-progress';
      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(e.execId)}</td>
          <td><strong>${escapeHtml(e.title)}</strong></td>
          <td>${escapeHtml(e.scope)}</td>
          <td>${escapeHtml(e.auditor)}</td>
          <td>${escapeHtml(e.branch)}</td>
          <td>${escapeHtml(e.startDate)}</td>
          <td>${escapeHtml(e.dueDate)}</td>
          <td>
            <div class="auditor-progress-bar-table-cell" style="min-width: 120px;">
              <div class="auditor-progress-track" style="height: 6px;">
                <div class="auditor-progress-bar" style="width: ${e.progress}%; background-color: var(--auditor-primary);"></div>
              </div>
              <span>${e.progress}%</span>
            </div>
          </td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(e.status)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${e.priority.toLowerCase()}">
              ${escapeHtml(e.priority)}
            </span>
          </td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewExecDetails('${e.execId}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Opening edit for ${e.execId}...', 'good')" title="Edit Execution">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredExecutions.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredExecutions.length} entries`;
    }

    renderExecPagination(state.filteredExecutions.length);
  }

  function renderExecPagination(totalCount) {
    const container = document.getElementById('execPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.execPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.execCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.execCurrentPage = i;
        renderExecutionTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewExecDetails = function (execId) {
    const exec = state.executions.find(e => e.execId === execId);
    if (!exec) return;
    
    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Audit Execution Details: ${escapeHtml(exec.execId)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(exec, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Findings & Issues View Handlers ---
  function wireFindingsFilters() {
    document.getElementById('findingSearchInput')?.addEventListener('input', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingStatusFilter')?.addEventListener('change', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingSeverityFilter')?.addEventListener('change', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingCategoryFilter')?.addEventListener('change', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingModuleFilter')?.addEventListener('change', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingAuditorFilter')?.addEventListener('change', () => {
      state.findingCurrentPage = 1;
      applyFindingsFilters();
    });

    document.getElementById('findingResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('findingSearchInput');
      if (search) search.value = '';
      ['findingStatusFilter', 'findingSeverityFilter', 'findingCategoryFilter', 'findingModuleFilter', 'findingAuditorFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.findingCurrentPage = 1;
      applyFindingsFilters();
      toast('Findings filters reset', 'good');
    });

    document.getElementById('findingPrevBtn')?.addEventListener('click', () => {
      if (state.findingCurrentPage > 1) {
        state.findingCurrentPage--;
        renderFindingsTable();
      }
    });

    document.getElementById('findingNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredFindings.length / state.findingPageSize);
      if (state.findingCurrentPage < maxPage) {
        state.findingCurrentPage++;
        renderFindingsTable();
      }
    });
  }

  function populateFindingsFilterOptions() {
    const statuses = new Set();
    const severities = new Set();
    const categories = new Set();
    const modules = new Set();
    const auditors = new Set();

    state.findings.forEach(f => {
      if (f.status) statuses.add(f.status);
      if (f.severity) severities.add(f.severity);
      if (f.category) categories.add(f.category);
      if (f.scope) modules.add(f.scope);
      if (f.auditor) auditors.add(f.auditor);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('findingStatusFilter', statuses);
    populateSelect('findingSeverityFilter', severities);
    populateSelect('findingCategoryFilter', categories);
    populateSelect('findingModuleFilter', modules);
    populateSelect('findingAuditorFilter', auditors);
  }

  // --- Transactions View Filters & Renders ---
  function wireTransactionsFilters() {
    document.getElementById('txnSearchInput')?.addEventListener('input', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnTypeFilter')?.addEventListener('change', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnStatusFilter')?.addEventListener('change', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnModuleFilter')?.addEventListener('change', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnBranchFilter')?.addEventListener('change', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnPaymentFilter')?.addEventListener('change', () => {
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
    });

    document.getElementById('txnResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('txnSearchInput');
      if (search) search.value = '';
      ['txnTypeFilter', 'txnStatusFilter', 'txnModuleFilter', 'txnBranchFilter', 'txnPaymentFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.txnCurrentPage = 1;
      applyTransactionsFilters();
      toast('Transactions filters reset', 'good');
    });

    document.getElementById('txnFiltersBtn')?.addEventListener('click', () => {
      toast('Opening detailed filters...', 'good');
    });

    document.getElementById('txnPrevBtn')?.addEventListener('click', () => {
      if (state.txnCurrentPage > 1) {
        state.txnCurrentPage--;
        renderTransactionsTable();
      }
    });

    document.getElementById('txnNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredTxns.length / state.txnPageSize);
      if (state.txnCurrentPage < maxPage) {
        state.txnCurrentPage++;
        renderTransactionsTable();
      }
    });
  }

  function populateTransactionsFilterOptions() {
    const types = new Set();
    const modules = new Set();
    const branches = new Set();
    const payments = new Set();

    state.txns.forEach(t => {
      if (t.type) types.add(t.type);
      if (t.scope) modules.add(t.scope);
      if (t.branch) branches.add(t.branch);
      if (t.mode) payments.add(t.mode);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('txnTypeFilter', types);
    populateSelect('txnModuleFilter', modules);
    populateSelect('txnBranchFilter', branches);
    populateSelect('txnPaymentFilter', payments);
  }

  function applyTransactionsFilters() {
    const query = document.getElementById('txnSearchInput')?.value.toLowerCase().trim() || '';
    const type = document.getElementById('txnTypeFilter')?.value || '';
    const status = document.getElementById('txnStatusFilter')?.value || '';
    const module = document.getElementById('txnModuleFilter')?.value || '';
    const branch = document.getElementById('txnBranchFilter')?.value || '';
    const mode = document.getElementById('txnPaymentFilter')?.value || '';

    state.filteredTxns = state.txns.filter(t => {
      const matchesSearch = !query ||
        t.id.toLowerCase().includes(query) ||
        t.type.toLowerCase().includes(query) ||
        t.scope.toLowerCase().includes(query) ||
        t.reviewer.toLowerCase().includes(query);
      
      const matchesType = !type || t.type === type;
      const matchesStatus = !status || t.status === status;
      const matchesModule = !module || t.scope === module;
      const matchesBranch = !branch || t.branch === branch;
      const matchesMode = !mode || t.mode === mode;

      return matchesSearch && matchesType && matchesStatus && matchesModule && matchesBranch && matchesMode;
    });

    renderTransactionsTable();
  }

  function renderTransactionsTable() {
    const tableBody = document.getElementById('txnTableRows');
    const summary = document.getElementById('txnSummaryText');
    if (!tableBody) return;

    const startIndex = (state.txnCurrentPage - 1) * state.txnPageSize;
    const endIndex = startIndex + state.txnPageSize;
    const paginated = state.filteredTxns.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching transactions found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderTransactionsPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(t => {
      let statusClass = 'completed';
      if (t.status === 'Flagged') statusClass = 'overdue';
      if (t.status === 'Reviewed') statusClass = 'in-progress';

      let riskColor = '#10b981';
      if (t.risk === 'High') riskColor = '#ef4444';
      else if (t.risk === 'Medium') riskColor = '#f59e0b';

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(t.id)}</td>
          <td style="font-size:12px; color:var(--auditor-muted);">${escapeHtml(t.datetime)}</td>
          <td><strong>${escapeHtml(t.type)}</strong></td>
          <td>${escapeHtml(t.scope)}</td>
          <td>${escapeHtml(t.branch)}</td>
          <td><strong>₹ ${t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong></td>
          <td>${escapeHtml(t.mode)}</td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(t.status)}
            </span>
          </td>
          <td>
            <strong style="color: ${riskColor}; font-size:12px;">${escapeHtml(t.risk)}</strong>
          </td>
          <td>${escapeHtml(t.reviewer)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewTxnDetails('${t.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Downloading receipt for ${t.id}...', 'good')" title="Download PDF">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredTxns.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredTxns.length} entries`;
    }

    renderTransactionsPagination(state.filteredTxns.length);
  }

  function renderTransactionsPagination(totalCount) {
    const container = document.getElementById('txnPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.txnPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.txnCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.txnCurrentPage = i;
        renderTransactionsTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewTxnDetails = function (txnId) {
    const txn = state.txns.find(t => t.id === txnId);
    if (!txn) return;

    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Transaction Details: ${escapeHtml(txn.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(txn, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  function applyFindingsFilters() {
    const query = document.getElementById('findingSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('findingStatusFilter')?.value || '';
    const severity = document.getElementById('findingSeverityFilter')?.value || '';
    const category = document.getElementById('findingCategoryFilter')?.value || '';
    const scope = document.getElementById('findingModuleFilter')?.value || '';
    const auditor = document.getElementById('findingAuditorFilter')?.value || '';

    state.filteredFindings = state.findings.filter(f => {
      const matchesSearch = !query ||
        f.id.toLowerCase().includes(query) ||
        f.title.toLowerCase().includes(query) ||
        f.category.toLowerCase().includes(query) ||
        f.scope.toLowerCase().includes(query) ||
        f.auditor.toLowerCase().includes(query);
      
      const matchesStatus = !status || f.status === status;
      const matchesSeverity = !severity || f.severity === severity;
      const matchesCategory = !category || f.category === category;
      const matchesScope = !scope || f.scope === scope;
      const matchesAuditor = !auditor || f.auditor === auditor;

      return matchesSearch && matchesStatus && matchesSeverity && matchesCategory && matchesScope && matchesAuditor;
    });

    renderFindingsTable();
  }

  function renderFindingsTable() {
    const tableBody = document.getElementById('findingsTableRows');
    const summary = document.getElementById('findingSummaryText');
    if (!tableBody) return;

    const startIndex = (state.findingCurrentPage - 1) * state.findingPageSize;
    const endIndex = startIndex + state.findingPageSize;
    const paginated = state.filteredFindings.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="10" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching findings found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderFindingsPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(f => {
      let severityClass = f.severity.toLowerCase();
      let statusClass = f.status.toLowerCase().replace(' ', '-');

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(f.id)}</td>
          <td><strong>${escapeHtml(f.title)}</strong></td>
          <td>${escapeHtml(f.category)}</td>
          <td>${escapeHtml(f.scope)}</td>
          <td>
            <span class="auditor-badge ${severityClass}">
              ${escapeHtml(f.severity)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(f.status)}
            </span>
          </td>
          <td>${escapeHtml(f.auditor)}</td>
          <td>${escapeHtml(f.date)}</td>
          <td>${escapeHtml(f.due)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewFindingDetails('${f.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Opening edit for ${f.id}...', 'good')" title="Edit Finding">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredFindings.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredFindings.length} entries`;
    }

    renderFindingsPagination(state.filteredFindings.length);
  }

  function renderFindingsPagination(totalCount) {
    const container = document.getElementById('findingPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.findingPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.findingCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.findingCurrentPage = i;
        renderFindingsTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewFindingDetails = function (findingId) {
    const finding = state.findings.find(f => f.id === findingId);
    if (!finding) return;
    
    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Finding Details: ${escapeHtml(finding.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(finding, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Reports View Handlers ---
  function wireReportsFilters() {
    document.getElementById('reportSearchInput')?.addEventListener('input', () => {
      state.reportsCurrentPage = 1;
      applyReportsFilters();
    });

    document.getElementById('reportTypeFilter')?.addEventListener('change', () => {
      state.reportsCurrentPage = 1;
      applyReportsFilters();
    });

    document.getElementById('reportModuleFilter')?.addEventListener('change', () => {
      state.reportsCurrentPage = 1;
      applyReportsFilters();
    });

    document.getElementById('reportStatusFilter')?.addEventListener('change', () => {
      state.reportsCurrentPage = 1;
      applyReportsFilters();
    });

    document.getElementById('reportResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('reportSearchInput');
      if (search) search.value = '';
      ['reportTypeFilter', 'reportModuleFilter', 'reportStatusFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.selectedReportCategory = 'All';
      state.reportsCurrentPage = 1;
      applyReportsFilters();
      toast('Reports filters reset', 'good');
    });

    document.getElementById('reportsPrevBtn')?.addEventListener('click', () => {
      if (state.reportsCurrentPage > 1) {
        state.reportsCurrentPage--;
        renderReportsTable();
      }
    });

    document.getElementById('reportsNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredReports.length / state.reportsPageSize);
      if (state.reportsCurrentPage < maxPage) {
        state.reportsCurrentPage++;
        renderReportsTable();
      }
    });
  }

  function populateReportsFilterOptions() {
    const modules = new Set();
    state.reports.forEach(r => {
      if (r.scope) modules.add(r.scope);
    });

    const select = document.getElementById('reportModuleFilter');
    if (!select) return;
    modules.forEach(val => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      select.appendChild(opt);
    });
  }

  window.selectReportCategory = function (category, element) {
    state.selectedReportCategory = category;
    state.reportsCurrentPage = 1;
    applyReportsFilters();

    const tabsBar = document.getElementById('reportsCategoryTabs');
    if (tabsBar) {
      tabsBar.querySelectorAll('.auditor-tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.fontWeight = '500';
        btn.style.color = 'var(--auditor-muted)';
        btn.style.borderBottom = 'none';
      });
      element.classList.add('active');
      element.style.fontWeight = '700';
      element.style.color = 'var(--auditor-primary)';
      element.style.borderBottom = '2px solid var(--auditor-primary)';
    }
  };

  function applyReportsFilters() {
    const query = document.getElementById('reportSearchInput')?.value.toLowerCase().trim() || '';
    const type = document.getElementById('reportTypeFilter')?.value || '';
    const scope = document.getElementById('reportModuleFilter')?.value || '';
    const status = document.getElementById('reportStatusFilter')?.value || '';
    const category = state.selectedReportCategory;

    state.filteredReports = state.reports.filter(r => {
      const matchesSearch = !query ||
        r.name.toLowerCase().includes(query) ||
        r.type.toLowerCase().includes(query) ||
        r.scope.toLowerCase().includes(query);
      
      const matchesType = !type || r.type === type;
      const matchesScope = !scope || r.scope === scope;
      const matchesStatus = !status || r.status === status;
      const matchesCategory = category === 'All' || r.type === category;

      return matchesSearch && matchesType && matchesScope && matchesStatus && matchesCategory;
    });

    renderReportsTable();
  }

  function renderReportsTable() {
    const tableBody = document.getElementById('reportsTableRows');
    const summary = document.getElementById('reportsSummaryText');
    if (!tableBody) return;

    const startIndex = (state.reportsCurrentPage - 1) * state.reportsPageSize;
    const endIndex = startIndex + state.reportsPageSize;
    const paginated = state.filteredReports.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching reports found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderReportsPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(r => {
      let typeClass = 'planned';
      if (r.type === 'Audit Summary') typeClass = 'planned';
      if (r.type === 'Compliance') typeClass = 'completed';
      if (r.type === 'Inventory') typeClass = 'in-progress';
      if (r.type === 'Procurement') typeClass = 'medium';
      if (r.type === 'Risk') typeClass = 'overdue';
      if (r.type === 'Security') typeClass = 'in-progress';
      if (r.type === 'Custom') typeClass = 'completed';

      let statusClass = 'completed';
      if (r.status === 'In Progress') statusClass = 'in-progress';
      if (r.status === 'Scheduled') statusClass = 'planned';

      let formatClass = r.format === 'PDF' ? 'overdue' : 'completed';

      return `
        <tr>
          <td>
            <div style="display:flex; flex-direction:column; gap:2px;">
              <strong>${escapeHtml(r.name)}</strong>
              <span style="font-size:11px; color:var(--auditor-muted);">${escapeHtml(r.desc)}</span>
            </div>
          </td>
          <td>
            <span class="auditor-badge ${typeClass}">
              ${escapeHtml(r.type)}
            </span>
          </td>
          <td>${escapeHtml(r.scope)}</td>
          <td>
            <div style="display:flex; flex-direction:column; gap:2px;">
              <strong>${escapeHtml(r.author)}</strong>
              <span style="font-size:11px; color:var(--auditor-muted);">${escapeHtml(r.role)}</span>
            </div>
          </td>
          <td style="font-size:12px; color:var(--auditor-muted);">${escapeHtml(r.date)}</td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(r.status)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${formatClass}" style="background:none; border: 1px solid currentColor; font-weight:700;">
              ${escapeHtml(r.format)}
            </span>
          </td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="toast('Downloading ${escapeHtml(r.name)}...', 'good')" title="Download">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="viewReportDetails('${escapeHtml(r.name)}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredReports.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredReports.length} entries`;
    }

    renderReportsPagination(state.filteredReports.length);
  }

  function renderReportsPagination(totalCount) {
    const container = document.getElementById('reportsPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.reportsPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.reportsCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.reportsCurrentPage = i;
        renderReportsTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewReportDetails = function (reportName) {
    const report = state.reports.find(r => r.name === reportName);
    if (!report) return;

    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Report Details: ${escapeHtml(report.name)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(report, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Compliance View Handlers ---
  function wireComplianceFilters() {
    document.getElementById('reqSearchInput')?.addEventListener('input', () => {
      state.reqCurrentPage = 1;
      applyComplianceFilters();
    });

    document.getElementById('reqFrameworkFilter')?.addEventListener('change', () => {
      state.reqCurrentPage = 1;
      applyComplianceFilters();
    });

    document.getElementById('reqStatusFilter')?.addEventListener('change', () => {
      state.reqCurrentPage = 1;
      applyComplianceFilters();
    });

    document.getElementById('reqModuleFilter')?.addEventListener('change', () => {
      state.reqCurrentPage = 1;
      applyComplianceFilters();
    });

    document.getElementById('reqResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('reqSearchInput');
      if (search) search.value = '';
      ['reqFrameworkFilter', 'reqStatusFilter', 'reqModuleFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.reqCurrentPage = 1;
      applyComplianceFilters();
      toast('Compliance filters reset', 'good');
    });
    
    document.getElementById('reqFiltersBtn')?.addEventListener('click', () => {
      toast('Opening compliance filters...', 'good');
    });

    document.getElementById('reqPrevBtn')?.addEventListener('click', () => {
      if (state.reqCurrentPage > 1) {
        state.reqCurrentPage--;
        renderComplianceTable();
      }
    });

    document.getElementById('reqNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredRequirements.length / state.reqPageSize);
      if (state.reqCurrentPage < maxPage) {
        state.reqCurrentPage++;
        renderComplianceTable();
      }
    });
  }

  function populateComplianceFilterOptions() {
    const frameworks = new Set();
    const modules = new Set();
    
    state.requirements.forEach(r => {
      if (r.framework) frameworks.add(r.framework);
      if (r.scope) modules.add(r.scope);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('reqFrameworkFilter', frameworks);
    populateSelect('reqModuleFilter', modules);
  }

  function applyComplianceFilters() {
    const query = document.getElementById('reqSearchInput')?.value.toLowerCase().trim() || '';
    const framework = document.getElementById('reqFrameworkFilter')?.value || '';
    const status = document.getElementById('reqStatusFilter')?.value || '';
    const module = document.getElementById('reqModuleFilter')?.value || '';

    state.filteredRequirements = state.requirements.filter(r => {
      const matchesSearch = !query ||
        r.id.toLowerCase().includes(query) ||
        r.requirement.toLowerCase().includes(query) ||
        r.scope.toLowerCase().includes(query);
      
      const matchesFramework = !framework || r.framework === framework;
      const matchesStatus = !status || r.status === status;
      const matchesModule = !module || r.scope === module;

      return matchesSearch && matchesFramework && matchesStatus && matchesModule;
    });

    renderComplianceTable();
  }

  function renderComplianceTable() {
    const tableBody = document.getElementById('requirementsTableRows');
    const summary = document.getElementById('reqSummaryText');
    if (!tableBody) return;

    const startIndex = (state.reqCurrentPage - 1) * state.reqPageSize;
    const endIndex = startIndex + state.reqPageSize;
    const paginated = state.filteredRequirements.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching requirements found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderCompliancePagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(r => {
      let statusClass = 'completed';
      if (r.status === 'Non-Compliant') statusClass = 'overdue';
      if (r.status === 'Under Review') statusClass = 'planned';

      let barColor = 'var(--auditor-success)';
      if (r.value < 50) barColor = 'var(--auditor-danger)';
      else if (r.value < 80) barColor = 'var(--auditor-primary)';

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(r.id)}</td>
          <td><strong>${escapeHtml(r.requirement)}</strong></td>
          <td>${escapeHtml(r.framework)}</td>
          <td>${escapeHtml(r.scope)}</td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(r.status)}
            </span>
          </td>
          <td>
            <div class="auditor-progress-bar-table-cell" style="min-width: 100px;">
              <div class="auditor-progress-track" style="height: 6px;">
                <div class="auditor-progress-bar" style="width: ${r.value}%; background-color: ${barColor};"></div>
              </div>
              <span>${r.value}%</span>
            </div>
          </td>
          <td style="font-size:12px; color:var(--auditor-muted);">${escapeHtml(r.date)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewReqDetails('${r.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Opening edit for ${r.id}...', 'good')" title="Edit Requirement">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredRequirements.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredRequirements.length} entries`;
    }

    renderCompliancePagination(state.filteredRequirements.length);
  }

  function renderCompliancePagination(totalCount) {
    const container = document.getElementById('reqPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.reqPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.reqCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.reqCurrentPage = i;
        renderComplianceTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewReqDetails = function (reqId) {
    const req = state.requirements.find(r => r.id === reqId);
    if (!req) return;
    
    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Requirement Details: ${escapeHtml(req.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(req, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Inventory Verification View Handlers ---
  function wireInventoryVerificationFilters() {
    document.getElementById('verifySearchInput')?.addEventListener('input', () => {
      state.verifyCurrentPage = 1;
      applyInventoryVerificationFilters();
    });

    document.getElementById('verifyStatusFilter')?.addEventListener('change', () => {
      state.verifyCurrentPage = 1;
      applyInventoryVerificationFilters();
    });

    document.getElementById('verifyLocationFilter')?.addEventListener('change', () => {
      state.verifyCurrentPage = 1;
      applyInventoryVerificationFilters();
    });

    document.getElementById('verifyModuleFilter')?.addEventListener('change', () => {
      state.verifyCurrentPage = 1;
      applyInventoryVerificationFilters();
    });

    document.getElementById('verifyResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('verifySearchInput');
      if (search) search.value = '';
      ['verifyStatusFilter', 'verifyLocationFilter', 'verifyModuleFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.verifyCurrentPage = 1;
      applyInventoryVerificationFilters();
      toast('Verification filters reset', 'good');
    });

    document.getElementById('verifyFiltersBtn')?.addEventListener('click', () => {
      toast('Opening verification filters...', 'good');
    });

    document.getElementById('verifyPrevBtn')?.addEventListener('click', () => {
      if (state.verifyCurrentPage > 1) {
        state.verifyCurrentPage--;
        renderInventoryVerificationTable();
      }
    });

    document.getElementById('verifyNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredVerifications.length / state.verifyPageSize);
      if (state.verifyCurrentPage < maxPage) {
        state.verifyCurrentPage++;
        renderInventoryVerificationTable();
      }
    });
  }

  function populateInventoryVerificationFilterOptions() {
    const locations = new Set();
    const modules = new Set();

    state.verifications.forEach(v => {
      if (v.location) locations.add(v.location);
      if (v.scope) modules.add(v.scope);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('verifyLocationFilter', locations);
    populateSelect('verifyModuleFilter', modules);
  }

  function applyInventoryVerificationFilters() {
    const query = document.getElementById('verifySearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('verifyStatusFilter')?.value || '';
    const location = document.getElementById('verifyLocationFilter')?.value || '';
    const module = document.getElementById('verifyModuleFilter')?.value || '';

    state.filteredVerifications = state.verifications.filter(v => {
      const matchesSearch = !query ||
        v.id.toLowerCase().includes(query) ||
        v.name.toLowerCase().includes(query) ||
        v.author.toLowerCase().includes(query);
      
      const matchesStatus = !status || v.status === status;
      const matchesLocation = !location || v.location === location;
      const matchesModule = !module || v.scope === module;

      return matchesSearch && matchesStatus && matchesLocation && matchesModule;
    });

    renderInventoryVerificationTable();
  }

  function renderInventoryVerificationTable() {
    const tableBody = document.getElementById('verificationTableRows');
    const summary = document.getElementById('verifySummaryText');
    if (!tableBody) return;

    const startIndex = (state.verifyCurrentPage - 1) * state.verifyPageSize;
    const endIndex = startIndex + state.verifyPageSize;
    const paginated = state.filteredVerifications.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching verifications found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderInventoryVerificationPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(v => {
      let statusClass = 'completed';
      if (v.status === 'In Progress') statusClass = 'in-progress';
      if (v.status === 'Overdue') statusClass = 'overdue';

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(v.id)}</td>
          <td><strong>${escapeHtml(v.name)}</strong></td>
          <td>${escapeHtml(v.location)}</td>
          <td>${escapeHtml(v.author)}</td>
          <td>${escapeHtml(v.start)}</td>
          <td>${escapeHtml(v.end)}</td>
          <td><strong>${v.rate}%</strong></td>
          <td>
            <span class="auditor-badge ${statusClass}">
              ${escapeHtml(v.status)}
            </span>
          </td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewVerificationDetails('${v.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Downloading verification report ${v.id}...', 'good')" title="Download PDF">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredVerifications.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredVerifications.length} entries`;
    }

    renderInventoryVerificationPagination(state.filteredVerifications.length);
  }

  function renderInventoryVerificationPagination(totalCount) {
    const container = document.getElementById('verifyPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.verifyPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.verifyCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.verifyCurrentPage = i;
        renderInventoryVerificationTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewVerificationDetails = function (verifyId) {
    const ver = state.verifications.find(v => v.id === verifyId);
    if (!ver) return;

    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Verification Details: ${escapeHtml(ver.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(ver, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  window.closeModal = function () {
    const root = document.getElementById('auditModalRoot');
    if (root) root.innerHTML = '';
  };

  // --- External API Stats Integrations ---
  async function loadBackendStats() {
    try {
      const stats = await LMS.request('/audit/statistics');
      if (stats) {
        document.getElementById('kpiTotalAudits').textContent = stats.totalAuditEvents || '218';
        document.getElementById('kpiCompletedAudits').textContent = stats.completedAudits || '113';
        document.getElementById('kpiOpenFindings').textContent = stats.openFindings || '9';
        
        // Audit Logs View stats
        document.getElementById('auditLogsKpiTotal').textContent = formatNumber(stats.totalAuditEvents || 2218);
        document.getElementById('auditLogsKpiSuccess').textContent = formatNumber(stats.successfulEvents || 2046);
        document.getElementById('auditLogsKpiFailed').textContent = formatNumber(stats.failedEvents || 113);
      }
    } catch (e) {
      console.log('Mocked stats fallback.', e.message);
    }
  }

  // --- Chart.js Graph Initializers ---
  function initTrendChart() {
    const ctx = document.getElementById('trendChart')?.getContext('2d');
    if (!ctx) return;

    const gradient = ctx.createLinearGradient(0, 0, 0, 240);
    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.3)');
    gradient.addColorStop(1, 'rgba(79, 70, 229, 0)');

    state.trendChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['May 1', 'May 8', 'May 15', 'May 22', 'May 29'],
        datasets: [{
          data: [12, 58, 30, 72, 60],
          borderColor: '#4f46e5',
          borderWidth: 3,
          pointBackgroundColor: '#4f46e5',
          pointHoverRadius: 6,
          fill: true,
          backgroundColor: gradient,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { min: 0, max: 100, ticks: { stepSize: 20 } }
        }
      }
    });
  }

  function initDistributionChart() {
    const ctx = document.getElementById('distributionChart')?.getContext('2d');
    if (!ctx) return;

    state.distributionChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [113, 78, 27, 0],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '80%',
        plugins: { legend: { display: false } }
      }
    });
  }

  function initGaugeChart() {
    const ctx = document.getElementById('complianceGauge')?.getContext('2d');
    if (!ctx) return;

    state.gaugeChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [47, 53],
          backgroundColor: ['#4f46e5', '#e2e8f0'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: -90,
        circumference: 180,
        cutout: '80%',
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    });
  }

  function initPlanStatusChart() {
    const ctx = document.getElementById('planStatusChart')?.getContext('2d');
    if (!ctx) return;

    state.planStatusChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [6, 8, 12, 2],
          backgroundColor: ['#3b82f6', '#fae8ff', '#10b981', '#ef4444'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: { legend: { display: false } }
      }
    });
  }

  function initExecProgressChart() {
    const ctx = document.getElementById('execProgressChart')?.getContext('2d');
    if (!ctx) return;

    state.execProgressChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        datasets: [{
          data: [2, 5, 0, 2],
          backgroundColor: ['#10b981', '#3b82f6', '#fae8ff', '#ef4444'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: { legend: { display: false } }
      }
    });
  }

  // Findings Charts
  function initFindingsCharts() {
    const ctxSev = document.getElementById('findingSeverityChart')?.getContext('2d');
    if (ctxSev) {
      state.findingSeverityChartInstance = new Chart(ctxSev, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [18, 17, 10, 2],
            backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'],
            borderWidth: 2,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxStat = document.getElementById('findingStatusChart')?.getContext('2d');
    if (ctxStat) {
      state.findingStatusChartInstance = new Chart(ctxStat, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [18, 12, 15, 2],
            backgroundColor: ['#ef4444', '#3b82f6', '#10b981', '#86198f'],
            borderWidth: 2,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  // Reports Charts
  function initReportsCharts() {
    const ctxModules = document.getElementById('topModulesReportChart')?.getContext('2d');
    if (ctxModules) {
      state.topModulesReportChartInstance = new Chart(ctxModules, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [20, 14, 12, 10, 8, 14],
            backgroundColor: ['#4f46e5', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#94a3b8'],
            borderWidth: 2,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const initSparkline = (id, data, color) => {
      const ctx = document.getElementById(id)?.getContext('2d');
      if (!ctx) return null;
      return new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['', '', '', '', '', '', ''],
          datasets: [{
            data: data,
            borderColor: color,
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { display: false },
            y: { display: false }
          }
        }
      });
    };

    state.sparklineMostGeneratedInstance = initSparkline('sparklineMostGenerated', [10, 15, 12, 18, 16, 20, 18], '#4f46e5');
    state.sparklineMostDownloadedInstance = initSparkline('sparklineMostDownloaded', [12, 18, 15, 22, 17, 24, 20], '#10b981');
    state.sparklineHighestComplianceInstance = initSparkline('sparklineHighestCompliance', [8, 11, 9, 14, 12, 16, 14], '#f59e0b');
    state.sparklinePendingReportsInstance = initSparkline('sparklinePendingReports', [4, 7, 5, 8, 6, 9, 6], '#ef4444');
  }

  // Compliance Charts
  function initComplianceCharts() {
    const ctxOverview = document.getElementById('complianceOverviewChart')?.getContext('2d');
    if (ctxOverview) {
      state.complianceOverviewChartInstance = new Chart(ctxOverview, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [122, 16, 4, 0],
            backgroundColor: ['#10b981', '#ef4444', '#3b82f6', '#94a3b8'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxTrend = document.getElementById('complianceHistoryChart')?.getContext('2d');
    if (ctxTrend) {
      const gradient = ctxTrend.createLinearGradient(0, 0, 0, 160);
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');

      state.complianceHistoryChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: ["Dec '24", "Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25"],
          datasets: [{
            data: [70, 75, 75, 80, 82, 86],
            borderColor: '#10b981',
            borderWidth: 2.5,
            pointBackgroundColor: '#10b981',
            pointRadius: 4,
            pointHoverRadius: 6,
            fill: true,
            backgroundColor: gradient,
            tension: 0.3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 100, ticks: { stepSize: 25 } }
          }
        }
      });
    }
  }

  // Inventory Verification Charts
  function initInventoryVerificationCharts() {
    const ctxSummary = document.getElementById('verificationSummaryChart')?.getContext('2d');
    if (ctxSummary) {
      state.verificationSummaryChartInstance = new Chart(ctxSummary, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [11992, 228, 86, 152],
            backgroundColor: ['#10b981', '#f59e0b', '#ef4444', '#a855f7'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxTrend = document.getElementById('verificationHistoryChart')?.getContext('2d');
    if (ctxTrend) {
      const gradient = ctxTrend.createLinearGradient(0, 0, 0, 110);
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.2)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0)');

      state.verificationHistoryChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: ["Dec '24", "Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25"],
          datasets: [{
            data: [92.4, 93.1, 94.0, 94.8, 95.2, 96.3],
            borderColor: '#10b981',
            borderWidth: 2,
            pointBackgroundColor: '#10b981',
            pointRadius: 3,
            fill: true,
            backgroundColor: gradient,
            tension: 0.2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 100, ticks: { stepSize: 25 } }
          }
        }
      });
    }
  }

  // Transactions Charts
  function initTransactionsCharts() {
    const ctxSummary = document.getElementById('transactionSummaryChart')?.getContext('2d');
    if (ctxSummary) {
      state.transactionSummaryChartInstance = new Chart(ctxSummary, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [2950, 2420, 1890, 1560, 780, 242],
            backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#a855f7', '#94a3b8'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxTrend = document.getElementById('transactionsHistoryChart')?.getContext('2d');
    if (ctxTrend) {
      const gradient = ctxTrend.createLinearGradient(0, 0, 0, 110);
      gradient.addColorStop(0, 'rgba(79, 70, 229, 0.2)');
      gradient.addColorStop(1, 'rgba(79, 70, 229, 0)');

      state.transactionsHistoryChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: ["Dec '24", "Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25"],
          datasets: [{
            data: [6.2, 7.1, 7.8, 8.4, 8.9, 9.8],
            borderColor: '#4f46e5',
            borderWidth: 2,
            pointBackgroundColor: '#4f46e5',
            pointRadius: 3,
            fill: true,
            backgroundColor: gradient,
            tension: 0.2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 12, ticks: { stepSize: 2 } }
          }
        }
      });
    }

    const initSparkline = (id, data, color) => {
      const ctx = document.getElementById(id)?.getContext('2d');
      if (!ctx) return null;
      return new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['', '', '', '', '', '', ''],
          datasets: [{
            data: data,
            borderColor: color,
            borderWidth: 1.2,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { display: false },
            y: { display: false }
          }
        }
      });
    };

    state.sparklineHighRiskInstance = initSparkline('sparklineHighRisk', [12, 19, 14, 21, 17, 24, 21], '#ef4444');
    state.sparklineMediumRiskInstance = initSparkline('sparklineMediumRisk', [250, 310, 280, 330, 290, 340, 321], '#f59e0b');
    state.sparklineLowRiskInstance = initSparkline('sparklineLowRisk', [8200, 8500, 8400, 8700, 8600, 8937, 8937], '#10b981');
    state.sparklineFlaggedTxnsInstance = initSparkline('sparklineFlaggedTxns', [310, 340, 320, 350, 330, 360, 342], '#f59e0b');
  }

  // --- Risk Management View Handlers ---
  function wireRiskFilters() {
    document.getElementById('riskSearchInput')?.addEventListener('input', () => {
      state.riskCurrentPage = 1;
      applyRiskFilters();
    });

    document.getElementById('riskCategoryFilter')?.addEventListener('change', () => {
      state.riskCurrentPage = 1;
      applyRiskFilters();
    });

    document.getElementById('riskLevelFilter')?.addEventListener('change', () => {
      state.riskCurrentPage = 1;
      applyRiskFilters();
    });

    document.getElementById('riskStatusFilter')?.addEventListener('change', () => {
      state.riskCurrentPage = 1;
      applyRiskFilters();
    });

    document.getElementById('riskOwnerFilter')?.addEventListener('change', () => {
      state.riskCurrentPage = 1;
      applyRiskFilters();
    });

    document.getElementById('riskResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('riskSearchInput');
      if (search) search.value = '';
      ['riskCategoryFilter', 'riskLevelFilter', 'riskStatusFilter', 'riskOwnerFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.riskCurrentPage = 1;
      applyRiskFilters();
      toast('Risk filters reset', 'good');
    });

    document.getElementById('riskFiltersBtn')?.addEventListener('click', () => {
      toast('Opening risk filters...', 'good');
    });

    document.getElementById('newRiskAssessmentBtn')?.addEventListener('click', () => {
      toast('Creating new risk assessment...', 'good');
    });

    document.getElementById('riskPrevBtn')?.addEventListener('click', () => {
      if (state.riskCurrentPage > 1) {
        state.riskCurrentPage--;
        renderRiskTable();
      }
    });

    document.getElementById('riskNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredRisks.length / state.riskPageSize);
      if (state.riskCurrentPage < maxPage) {
        state.riskCurrentPage++;
        renderRiskTable();
      }
    });
  }

  function populateRiskFilterOptions() {
    const categories = new Set();
    const owners = new Set();

    state.risks.forEach(r => {
      if (r.category) categories.add(r.category);
      if (r.owner) owners.add(r.owner);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      // Preserve first option
      const firstOpt = select.options[0];
      select.innerHTML = '';
      select.appendChild(firstOpt);
      
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('riskCategoryFilter', categories);
    populateSelect('riskOwnerFilter', owners);
  }

  function applyRiskFilters() {
    const query = document.getElementById('riskSearchInput')?.value.toLowerCase().trim() || '';
    const category = document.getElementById('riskCategoryFilter')?.value || '';
    const level = document.getElementById('riskLevelFilter')?.value || '';
    const status = document.getElementById('riskStatusFilter')?.value || '';
    const owner = document.getElementById('riskOwnerFilter')?.value || '';

    state.filteredRisks = state.risks.filter(r => {
      const matchesSearch = !query ||
        r.id.toLowerCase().includes(query) ||
        r.title.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.owner.toLowerCase().includes(query);
      
      const matchesCategory = !category || r.category === category;
      const matchesLevel = !level || r.level === level;
      const matchesStatus = !status || r.status === status;
      const matchesOwner = !owner || r.owner === owner;

      return matchesSearch && matchesCategory && matchesLevel && matchesStatus && matchesOwner;
    });

    renderRiskTable();
  }

  function renderRiskTable() {
    const tableBody = document.getElementById('riskTableRows');
    const summary = document.getElementById('riskSummaryText');
    if (!tableBody) return;

    const startIndex = (state.riskCurrentPage - 1) * state.riskPageSize;
    const endIndex = startIndex + state.riskPageSize;
    const paginated = state.filteredRisks.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="12" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching risks found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderRiskPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(r => {
      let levelBadge = 'planned'; // orange
      if (r.level === 'High') levelBadge = 'overdue'; // red
      if (r.level === 'Low') levelBadge = 'completed'; // green

      let statusBadge = 'in-progress'; // blue
      if (r.status === 'Open') statusBadge = 'overdue'; // red
      if (r.status === 'Mitigated') statusBadge = 'completed'; // green

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(r.id)}</td>
          <td><strong>${escapeHtml(r.title)}</strong></td>
          <td>${escapeHtml(r.category)}</td>
          <td>
            <span class="auditor-badge ${levelBadge}">
              ${escapeHtml(r.level)}
            </span>
          </td>
          <td>${r.impact}</td>
          <td>${r.likelihood}</td>
          <td><strong>${r.score}</strong></td>
          <td>
            <span class="auditor-badge ${statusBadge}">
              ${escapeHtml(r.status)}
            </span>
          </td>
          <td>${escapeHtml(r.owner)}</td>
          <td>${escapeHtml(r.lastAssessed)}</td>
          <td>${escapeHtml(r.nextReview)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewRiskDetails('${r.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Editing risk assessment ${r.id}...', 'good')" title="Edit">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredRisks.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredRisks.length} entries`;
    }

    renderRiskPagination(state.filteredRisks.length);
  }

  function renderRiskPagination(totalCount) {
    const container = document.getElementById('riskPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.riskPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.riskCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.riskCurrentPage = i;
        renderRiskTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewRiskDetails = function (riskId) {
    const risk = state.risks.find(r => r.id === riskId);
    if (!risk) return;

    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Risk Details: ${escapeHtml(risk.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(risk, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Risk Charts ---
  function initRiskCharts() {
    const ctxCat = document.getElementById('riskByCategoryChart')?.getContext('2d');
    if (ctxCat) {
      state.riskByCategoryChartInstance = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [47, 32, 28, 21, 14, 14],
            backgroundColor: ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#94a3b8'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxTreat = document.getElementById('riskTreatmentChart')?.getContext('2d');
    if (ctxTreat) {
      state.riskTreatmentChartInstance = new Chart(ctxTreat, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [46, 63, 47],
            backgroundColor: ['#10b981', '#3b82f6', '#ef4444'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  // --- Recommendations View Handlers ---
  function wireRecsFilters() {
    document.getElementById('recsSearchInput')?.addEventListener('input', () => {
      state.recsCurrentPage = 1;
      applyRecsFilters();
    });

    document.getElementById('recsStatusFilter')?.addEventListener('change', () => {
      state.recsCurrentPage = 1;
      applyRecsFilters();
    });

    document.getElementById('recsPriorityFilter')?.addEventListener('change', () => {
      state.recsCurrentPage = 1;
      applyRecsFilters();
    });

    document.getElementById('recsCategoryFilter')?.addEventListener('change', () => {
      state.recsCurrentPage = 1;
      applyRecsFilters();
    });

    document.getElementById('recsOwnerFilter')?.addEventListener('change', () => {
      state.recsCurrentPage = 1;
      applyRecsFilters();
    });

    document.getElementById('recsResetBtn')?.addEventListener('click', () => {
      const search = document.getElementById('recsSearchInput');
      if (search) search.value = '';
      ['recsStatusFilter', 'recsPriorityFilter', 'recsCategoryFilter', 'recsOwnerFilter'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.selectedIndex = 0;
      });
      state.recsCurrentPage = 1;
      applyRecsFilters();
      toast('Recommendations filters reset', 'good');
    });

    document.getElementById('recsFiltersBtn')?.addEventListener('click', () => {
      toast('Opening recommendation filters...', 'good');
    });

    document.getElementById('newRecommendationBtn')?.addEventListener('click', () => {
      toast('Creating new recommendation audit entry...', 'good');
    });

    document.getElementById('recsPrevBtn')?.addEventListener('click', () => {
      if (state.recsCurrentPage > 1) {
        state.recsCurrentPage--;
        renderRecsTable();
      }
    });

    document.getElementById('recsNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredRecs.length / state.recsPageSize);
      if (state.recsCurrentPage < maxPage) {
        state.recsCurrentPage++;
        renderRecsTable();
      }
    });
  }

  function populateRecsFilterOptions() {
    const categories = new Set();
    const owners = new Set();

    state.recs.forEach(r => {
      if (r.category) categories.add(r.category);
      if (r.owner) owners.add(r.owner);
    });

    const populateSelect = (id, set) => {
      const select = document.getElementById(id);
      if (!select) return;
      const firstOpt = select.options[0];
      select.innerHTML = '';
      select.appendChild(firstOpt);
      
      set.forEach(val => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    };

    populateSelect('recsCategoryFilter', categories);
    populateSelect('recsOwnerFilter', owners);
  }

  function applyRecsFilters() {
    const query = document.getElementById('recsSearchInput')?.value.toLowerCase().trim() || '';
    const status = document.getElementById('recsStatusFilter')?.value || '';
    const priority = document.getElementById('recsPriorityFilter')?.value || '';
    const category = document.getElementById('recsCategoryFilter')?.value || '';
    const owner = document.getElementById('recsOwnerFilter')?.value || '';

    state.filteredRecs = state.recs.filter(r => {
      const matchesSearch = !query ||
        r.id.toLowerCase().includes(query) ||
        r.title.toLowerCase().includes(query) ||
        r.category.toLowerCase().includes(query) ||
        r.owner.toLowerCase().includes(query);
      
      const matchesStatus = !status || r.status === status;
      const matchesPriority = !priority || r.priority === priority;
      const matchesCategory = !category || r.category === category;
      const matchesOwner = !owner || r.owner === owner;

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesOwner;
    });

    renderRecsTable();
  }

  function renderRecsTable() {
    const tableBody = document.getElementById('recsTableRows');
    const summary = document.getElementById('recsSummaryText');
    if (!tableBody) return;

    const startIndex = (state.recsCurrentPage - 1) * state.recsPageSize;
    const endIndex = startIndex + state.recsPageSize;
    const paginated = state.filteredRecs.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching recommendations found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderRecsPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(r => {
      let priorityBadge = 'planned'; // yellow (medium)
      if (r.priority === 'Critical') priorityBadge = 'overdue'; // red
      if (r.priority === 'High') priorityBadge = 'planned'; // orange/yellow (using planned or overdue or Custom inline style)
      if (r.priority === 'Low') priorityBadge = 'completed'; // green

      let statusBadge = 'in-progress'; // blue
      if (r.status === 'Overdue') statusBadge = 'overdue'; // red
      if (r.status === 'Pending') statusBadge = 'planned'; // yellow
      if (r.status === 'Implemented') statusBadge = 'completed'; // green

      // Custom priority badge classes overrides
      let priorityStyle = '';
      if (r.priority === 'High') {
        priorityStyle = 'style="background-color:#f97316; color:#fff;"';
      }

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(r.id)}</td>
          <td><strong>${escapeHtml(r.title)}</strong></td>
          <td>${escapeHtml(r.category)}</td>
          <td>
            <span class="auditor-badge ${priorityBadge}" ${priorityStyle}>
              ${escapeHtml(r.priority)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${statusBadge}">
              ${escapeHtml(r.status)}
            </span>
          </td>
          <td>${escapeHtml(r.owner)}</td>
          <td>${escapeHtml(r.targetDate)}</td>
          <td>${escapeHtml(r.lastUpdated)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="viewRecDetails('${r.id}')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="toast('Actions menu...', 'good')" title="More Actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredRecs.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredRecs.length} entries`;
    }

    renderRecsPagination(state.filteredRecs.length);
  }

  function renderRecsPagination(totalCount) {
    const container = document.getElementById('recsPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.recsPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.recsCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.recsCurrentPage = i;
        renderRecsTable();
      });
      container.appendChild(btn);
    }
  }

  window.viewRecDetails = function (recId) {
    const rec = state.recs.find(r => r.id === recId);
    if (!rec) return;

    const root = document.getElementById('auditModalRoot');
    if (root) {
      root.innerHTML = `
        <div class="auditor-modal-backdrop" onclick="closeModal()">
          <div class="auditor-modal" onclick="event.stopPropagation()">
            <div class="auditor-modal-header">
              <h3>Recommendation Details: ${escapeHtml(rec.id)}</h3>
              <button class="auditor-modal-close" onclick="closeModal()">×</button>
            </div>
            <div class="auditor-modal-body">
              <pre>${escapeHtml(JSON.stringify(rec, null, 2))}</pre>
            </div>
          </div>
        </div>
      `;
    }
  };

  // --- Recommendations Charts ---
  function initRecsCharts() {
    const ctxPri = document.getElementById('recsPriorityChart')?.getContext('2d');
    if (ctxPri) {
      state.recsPriorityChartInstance = new Chart(ctxPri, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [21, 45, 53, 23],
            backgroundColor: ['#ef4444', '#f97316', '#eab308', '#10b981'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxStat = document.getElementById('recsStatusChart')?.getContext('2d');
    if (ctxStat) {
      state.recsStatusChartInstance = new Chart(ctxStat, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [58, 47, 32, 5],
            backgroundColor: ['#10b981', '#3b82f6', '#eab308', '#ef4444'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const ctxTrend = document.getElementById('recsHistoryChart')?.getContext('2d');
    if (ctxTrend) {
      state.recsHistoryChartInstance = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: ["Dec '24", "Jan '25", "Feb '25", "Mar '25", "Apr '25", "May '25"],
          datasets: [
            {
              label: 'Total',
              data: [72, 85, 98, 110, 125, 142],
              borderColor: '#a855f7',
              borderWidth: 1.5,
              pointRadius: 2,
              fill: false,
              tension: 0.2
            },
            {
              label: 'Implemented',
              data: [20, 28, 35, 42, 50, 58],
              borderColor: '#10b981',
              borderWidth: 1.5,
              pointRadius: 2,
              fill: false,
              tension: 0.2
            },
            {
              label: 'In Progress',
              data: [25, 30, 38, 40, 43, 47],
              borderColor: '#3b82f6',
              borderWidth: 1.5,
              pointRadius: 2,
              fill: false,
              tension: 0.2
            },
            {
              label: 'Pending',
              data: [20, 22, 21, 23, 27, 32],
              borderColor: '#eab308',
              borderWidth: 1.5,
              pointRadius: 2,
              fill: false,
              tension: 0.2
            },
            {
              label: 'Overdue',
              data: [7, 5, 4, 5, 5, 5],
              borderColor: '#ef4444',
              borderWidth: 1.5,
              pointRadius: 2,
              fill: false,
              tension: 0.2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false } },
            y: { min: 0, max: 150, ticks: { stepSize: 25 } }
          }
        }
      });
    }

    const ctxEff = document.getElementById('recsEffectivenessChart')?.getContext('2d');
    if (ctxEff) {
      state.recsEffectivenessChartInstance = new Chart(ctxEff, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [118, 13, 3],
            backgroundColor: ['#10b981', '#3b82f6', '#ef4444'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }

    const initSparkline = (id, data, color) => {
      const ctx = document.getElementById(id)?.getContext('2d');
      if (!ctx) return null;
      return new Chart(ctx, {
        type: 'line',
        data: {
          labels: ['', '', '', '', '', '', ''],
          datasets: [{
            data: data,
            borderColor: color,
            borderWidth: 1.2,
            pointRadius: 0,
            fill: false,
            tension: 0.4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { enabled: false } },
          scales: {
            x: { display: false },
            y: { display: false }
          }
        }
      });
    };

    state.sparklineClosureRateInstance = initSparkline('sparklineClosureRate', [10, 12, 11, 14, 13, 16, 18], '#10b981');
  }

  // --- Notifications View Handlers ---
  function wireNotifFilters() {
    document.getElementById('notifPriorityFilter')?.addEventListener('change', () => {
      state.notifCurrentPage = 1;
      applyNotifFilters();
    });

    document.getElementById('notifSortOrder')?.addEventListener('change', () => {
      applyNotifFilters();
    });

    document.getElementById('notificationSettingsBtn')?.addEventListener('click', () => {
      toast('Opening notification settings...', 'good');
    });

    document.getElementById('notifPrevBtn')?.addEventListener('click', () => {
      if (state.notifCurrentPage > 1) {
        state.notifCurrentPage--;
        renderNotifTable();
      }
    });

    document.getElementById('notifNextBtn')?.addEventListener('click', () => {
      const maxPage = Math.ceil(state.filteredNotifs.length / state.notifPageSize);
      if (state.notifCurrentPage < maxPage) {
        state.notifCurrentPage++;
        renderNotifTable();
      }
    });
  }

  window.selectNotificationCategory = function (category, element) {
    state.selectedNotifCategory = category;
    state.notifCurrentPage = 1;

    // Toggle active tab classes
    const tabFilters = document.getElementById('notificationTabFilters');
    if (tabFilters) {
      tabFilters.querySelectorAll('.auditor-tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.fontWeight = '500';
        btn.style.color = 'var(--auditor-muted)';
        btn.style.borderBottom = 'none';
      });
      element.classList.add('active');
      element.style.fontWeight = '700';
      element.style.color = 'var(--auditor-primary)';
      element.style.borderBottom = '2px solid var(--auditor-primary)';
    }

    applyNotifFilters();
  };

  window.toggleSelectAllNotifications = function (source) {
    const checkboxes = document.querySelectorAll('#notifTableRows input[type="checkbox"]');
    checkboxes.forEach(cb => {
      cb.checked = source.checked;
    });
  };

  window.deleteNotification = function (id) {
    state.notifs = state.notifs.filter(n => n.id !== id);
    applyNotifFilters();
    toast('Notification deleted successfully!', 'good');
  };

  window.markAsReadNotification = function (id) {
    const notif = state.notifs.find(n => n.id === id);
    if (notif) {
      notif.unread = false;
      applyNotifFilters();
      toast('Marked notification as read.', 'good');
    }
  };

  function applyNotifFilters() {
    const priority = document.getElementById('notifPriorityFilter')?.value || '';
    const category = state.selectedNotifCategory;
    const sortOrder = document.getElementById('notifSortOrder')?.value || 'newest';

    state.filteredNotifs = state.notifs.filter(n => {
      const matchesPriority = !priority || n.priority === priority;
      
      let matchesCategory = true;
      if (category === 'Unread') {
        matchesCategory = n.unread;
      } else if (category === 'Alerts') {
        matchesCategory = n.category === 'System' || n.priority === 'High';
      } else if (category === 'Reminders') {
        matchesCategory = n.title.toLowerCase().includes('reminder') || n.title.toLowerCase().includes('upcoming');
      } else if (category === 'System') {
        matchesCategory = n.category === 'System';
      } else if (category === 'Updates') {
        matchesCategory = n.category === 'Compliance' || n.category === 'Reports';
      }

      return matchesPriority && matchesCategory;
    });

    // Sorting
    if (sortOrder === 'newest') {
      state.filteredNotifs.sort((a, b) => b.id.localeCompare(a.id));
    } else {
      state.filteredNotifs.sort((a, b) => a.id.localeCompare(b.id));
    }

    renderNotifTable();
  }

  function renderNotifTable() {
    const tableBody = document.getElementById('notifTableRows');
    const summary = document.getElementById('notifSummaryText');
    if (!tableBody) return;

    const startIndex = (state.notifCurrentPage - 1) * state.notifPageSize;
    const endIndex = startIndex + state.notifPageSize;
    const paginated = state.filteredNotifs.slice(startIndex, endIndex);

    if (paginated.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:30px; color:var(--auditor-muted);">No matching notifications found.</td></tr>`;
      if (summary) summary.textContent = 'Showing 0 to 0 of 0 entries';
      renderNotifPagination(0);
      return;
    }

    tableBody.innerHTML = paginated.map(n => {
      let priorityBadge = 'planned'; // yellow (medium)
      if (n.priority === 'High') priorityBadge = 'overdue'; // red
      if (n.priority === 'Low') priorityBadge = 'completed'; // green

      let categoryBadge = 'planned';
      if (n.category === 'Inventory') categoryBadge = 'planned'; // purple/blue overlay in browser
      if (n.category === 'Compliance') categoryBadge = 'completed';
      if (n.category === 'Findings') categoryBadge = 'overdue';
      if (n.category === 'Reports') categoryBadge = 'in-progress';

      let unreadDot = n.unread ? '<span style="display:inline-block; width:6px; height:6px; background-color:#3b82f6; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>' : '';

      return `
        <tr style="${n.unread ? 'background-color:#f8fafc;' : ''}">
          <td><input type="checkbox" value="${n.id}"></td>
          <td>
            <div style="display:flex; align-items:center; gap:8px;">
              ${unreadDot}
              <div style="display:flex; flex-direction:column; gap:2px;">
                <strong>${escapeHtml(n.title)}</strong>
                <span style="font-size:11px; color:var(--auditor-muted);">${escapeHtml(n.content)}</span>
              </div>
            </div>
          </td>
          <td>
            <span class="auditor-badge ${categoryBadge}">
              ${escapeHtml(n.category)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${priorityBadge}">
              ${escapeHtml(n.priority)}
            </span>
          </td>
          <td><strong>${escapeHtml(n.relatedTo)}</strong></td>
          <td style="font-size:12px; color:var(--auditor-muted);">${escapeHtml(n.receivedOn)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="markAsReadNotification('${n.id}')" title="Mark as read" ${!n.unread ? 'disabled' : ''}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button class="auditor-action-btn" onclick="deleteNotification('${n.id}')" title="Delete">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    const displayEnd = Math.min(endIndex, state.filteredNotifs.length);
    if (summary) {
      summary.textContent = `Showing ${startIndex + 1} to ${displayEnd} of ${state.filteredNotifs.length} notifications`;
    }

    renderNotifPagination(state.filteredNotifs.length);
  }

  function renderNotifPagination(totalCount) {
    const container = document.getElementById('notifPaginationContainer');
    if (!container) return;

    container.innerHTML = '';
    const pageCount = Math.ceil(totalCount / state.notifPageSize);
    if (pageCount <= 1) {
      container.parentElement.style.display = 'none';
      return;
    }
    container.parentElement.style.display = 'flex';

    for (let i = 1; i <= pageCount; i++) {
      const btn = document.createElement('button');
      btn.className = `auditor-page-btn ${state.notifCurrentPage === i ? 'active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        state.notifCurrentPage = i;
        renderNotifTable();
      });
      container.appendChild(btn);
    }
  }

  // --- Notifications Charts ---
  function initNotifCharts() {
    const ctxOverview = document.getElementById('notifOverviewChart')?.getContext('2d');
    if (ctxOverview) {
      state.notifOverviewChartInstance = new Chart(ctxOverview, {
        type: 'doughnut',
        data: {
          datasets: [{
            data: [5, 48, 57, 18],
            backgroundColor: ['#ef4444', '#f97316', '#10b981', '#3b82f6'],
            borderWidth: 1,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '75%',
          plugins: { legend: { display: false } }
        }
      });
    }
  }

  // --- Settings View Handlers ---
  window.selectSettingsTab = function (tabName, element) {
    // Toggle active tab classes
    const tabsBar = document.getElementById('settingsTabsBar');
    if (tabsBar) {
      tabsBar.querySelectorAll('.auditor-tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.fontWeight = '500';
        btn.style.color = 'var(--auditor-muted)';
        btn.style.borderBottom = 'none';
      });
      element.classList.add('active');
      element.style.fontWeight = '700';
      element.style.color = 'var(--auditor-primary)';
      element.style.borderBottom = '2px solid var(--auditor-primary)';
    }

    toast(`Switched settings view to ${tabName}`, 'good');
  };

  // --- Support View Handlers ---
  window.selectSupportTicketCategory = function (category, element) {
    state.selectedSupportTicketCategory = category;

    // Toggle active tab classes
    const tabFilters = document.getElementById('supportTicketsTabFilters');
    if (tabFilters) {
      tabFilters.querySelectorAll('.auditor-tab-btn').forEach(btn => {
        btn.classList.remove('active');
        btn.style.fontWeight = '500';
        btn.style.color = 'var(--auditor-muted)';
        btn.style.borderBottom = 'none';
      });
      element.classList.add('active');
      element.style.fontWeight = '700';
      element.style.color = 'var(--auditor-primary)';
      element.style.borderBottom = '2px solid var(--auditor-primary)';
    }

    applySupportTicketFilters();
  };

  function applySupportTicketFilters() {
    const category = state.selectedSupportTicketCategory;

    state.filteredSupportTickets = state.supportTickets.filter(t => {
      if (category === 'All') return true;
      return t.status === category;
    });

    renderSupportTicketsTable();
  }

  function renderSupportTicketsTable() {
    const tableBody = document.getElementById('supportTicketsTableRows');
    if (!tableBody) return;

    if (state.filteredSupportTickets.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:20px; color:var(--auditor-muted);">No support tickets found.</td></tr>`;
      return;
    }

    tableBody.innerHTML = state.filteredSupportTickets.map(t => {
      let priorityBadge = 'planned'; // yellow (medium)
      if (t.priority === 'High') priorityBadge = 'overdue'; // red
      if (t.priority === 'Low') priorityBadge = 'completed'; // green

      let statusBadge = 'in-progress'; // blue
      if (t.status === 'Open') statusBadge = 'overdue'; // red
      if (t.status === 'Resolved') statusBadge = 'completed'; // green

      return `
        <tr>
          <td style="font-weight:600; color:var(--auditor-text);">${escapeHtml(t.id)}</td>
          <td><strong>${escapeHtml(t.subject)}</strong></td>
          <td>${escapeHtml(t.category)}</td>
          <td>
            <span class="auditor-badge ${priorityBadge}">
              ${escapeHtml(t.priority)}
            </span>
          </td>
          <td>
            <span class="auditor-badge ${statusBadge}">
              ${escapeHtml(t.status)}
            </span>
          </td>
          <td style="font-size:12px; color:var(--auditor-muted);">${escapeHtml(t.updatedOn)}</td>
          <td>
            <div style="display:flex; gap:4px;">
              <button class="auditor-action-btn" onclick="toast('Viewing ticket details...', 'good')" title="View details">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  function exportReportData(logsList, title) {
    if (!logsList.length) return toast('No logs to export.', 'bad');
    const headers = ['Audit ID', 'Timestamp', 'User', 'Module', 'Action', 'Resource', 'Status'];
    const rows = logsList.map(l => [
      l.auditNumber || l.planId || l.execId || l.id || l.name, 
      l.createdAt || l.plannedStart || l.startDate || l.date || l.start || l.datetime, 
      l.username || l.userName || l.auditor || l.author || l.reviewer, 
      l.moduleName || l.scope, 
      l.action || l.title || l.name || l.requirement || l.type, 
      l.resource || '', 
      l.severity || l.status
    ]);
    
    const csvContent = [headers, ...rows]
      .map(row => row.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title}_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('Audit log exported successfully!', 'good');
  }

  function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d3)+(?!\d))/g, ",");
  }

  // Basic HTML Escaper
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[c]));
  }

  function toast(message, tone = '') {
    const host = document.getElementById('auditToasts');
    if (!host) return;
    const node = document.createElement('div');
    node.className = `auditor-toast ${tone}`;
    node.textContent = message;
    host.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateY(10px)';
      setTimeout(() => node.remove(), 300);
    }, 3000);
  }
})();
