import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  Tabs,
  Tab,
  Tooltip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Avatar,
  Badge,
  Stack,
  Divider,
  FormControlLabel,
  Switch,
  Card,
  CardContent
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  Person as PersonIcon,
  EventBusy as EventBusyIcon,
  Info as InfoIcon,
  CalendarToday as CalendarTodayIcon,
  AccessTime as AccessTimeIcon,
  Comment as CommentIcon,
  ArrowBack as ArrowBackIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Unavailability } from '../types/types';
import { useUnavailabilities, useApproveUnavailability } from '../hooks/useUnavailability';
import { useEmployees } from '../hooks/useEmployees';
import { format } from 'date-fns';
import './unavailabilityPage.scss';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`unavailability-tabpanel-${index}`}
      aria-labelledby={`unavailability-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 2 }}>{children}</Box>}
    </div>
  );
};

const UnavailabilityPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('requestedOn');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [tabValue, setTabValue] = useState(0);
  const [selectedRequest, setSelectedRequest] = useState<Unavailability | null>(null);
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'approve' | 'reject' | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showColorLegend, setShowColorLegend] = useState(false);

  const approveMutation = useApproveUnavailability();
  const { data: rawUnavailability = [] } = useUnavailabilities();
  const { data: rawEmployees = [] } = useEmployees();

  // Normalise API shapes
  const unavailabilityRequests: Unavailability[] = rawUnavailability.map((u: any) => ({
    _id: u._id,
    employeeId: u.employee?._id ?? '',
    reason: u.reason ?? '',
    status: u.status,
    requestedOn: u.requestedOn?.slice(0, 10) ?? '',
    approvedOn: u.approvedOn?.slice(0, 10),
    approvedBy: u.approvedBy?._id,
    type: u.type,
    unavailableDays: u.unavailableDays,
    date: u.date?.slice(0, 10),
    dateRange: u.dateRange ? { from: u.dateRange.from?.slice(0,10), to: u.dateRange.to?.slice(0,10) } : undefined,
    time: u.time,
  }));

  const employees = rawEmployees.map((e: any) => ({
    id: e._id,
    name: [e.firstName, e.middleName, e.lastName].filter(Boolean).join(' '),
  }));

  // Handle search input change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  // Handle status filter change
  const handleStatusFilterChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setStatusFilter(event.target.value as string);
  };

  // Handle type filter change
  const handleTypeFilterChange = (event: React.ChangeEvent<{ value: unknown }>) => {
    setTypeFilter(event.target.value as string);
  };

  // Handle sort change
  const handleSortChange = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('desc');
    }
  };

  // Handle tab change
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Open details dialog
  const handleOpenDetails = (request: Unavailability) => {
    setSelectedRequest(request);
    setDetailsDialogOpen(true);
  };

  // Close details dialog
  const handleCloseDetails = () => {
    setDetailsDialogOpen(false);
  };

  // Open confirm dialog for approve/reject
  const handleConfirmDialogOpen = (action: 'approve' | 'reject', request: Unavailability) => {
    setSelectedRequest(request);
    setConfirmAction(action);
    setConfirmDialogOpen(true);
  };

  // Close confirm dialog
  const handleConfirmDialogClose = () => {
    setConfirmDialogOpen(false);
  };

  const handleApprove = (request: Unavailability) => {
    if (!request._id) return;
    approveMutation.mutate({ id: request._id, action: 'approved' });
    handleConfirmDialogClose();
  };

  const handleReject = (request: Unavailability) => {
    if (!request._id) return;
    approveMutation.mutate({ id: request._id, action: 'rejected' });
    handleConfirmDialogClose();
  };

  // Function to get employee name by ID
  const getEmployeeName = (id: string | number): string => {
    const employee = employees.find((emp: any) => emp.id === id || emp.id === String(id));
    return employee ? (employee as any).name : 'Unknown';
  };

  // Function to determine status color
  const getStatusColor = (status: string): 'success' | 'error' | 'warning' | 'default' => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Function to format unavailable days for display
  const formatUnavailableDays = (unavailableDays: { day: string; time: string }[]): string => {
    return unavailableDays.map(day => `${day.day} (${day.time})`).join(', ');
  };

  // Filter and sort unavailability requests
  const filteredAndSortedRequests = unavailabilityRequests.filter(request => {
    const matchesSearch = 
      getEmployeeName(request.employeeId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.reason.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesType = typeFilter === 'all' || request.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  }).sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'employeeId':
        comparison = getEmployeeName(a.employeeId).localeCompare(getEmployeeName(b.employeeId));
        break;
      case 'requestedOn':
        comparison = new Date(a.requestedOn).getTime() - new Date(b.requestedOn).getTime();
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'type':
        comparison = a.type.localeCompare(b.type);
        break;
      default:
        comparison = 0;
    }
    
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  // Group requests by status for tabs
  const pendingRequests = filteredAndSortedRequests.filter(req => req.status === 'pending');
  const approvedRequests = filteredAndSortedRequests.filter(req => req.status === 'approved');
  const rejectedRequests = filteredAndSortedRequests.filter(req => req.status === 'rejected');

  // Function to render sort icon
  const renderSortIcon = (column: string) => {
    if (sortBy !== column) return null;
    return sortDirection === 'asc' ? 
      <ArrowUpwardIcon fontSize="small" /> : 
      <ArrowDownwardIcon fontSize="small" />;
  };

  // Bulk approve selected items
  const handleBulkApprove = () => {
    console.log('Bulk approving:', selectedItems);
    // Implementation would go here
    setSelectedItems([]);
  };

  // Bulk reject selected items
  const handleBulkReject = () => {
    console.log('Bulk rejecting:', selectedItems);
    // Implementation would go here
    setSelectedItems([]);
  };

  // Handle selection toggle for an item
  const handleSelectItem = (requestId: string) => {
    if (selectedItems.includes(requestId)) {
      setSelectedItems(selectedItems.filter(id => id !== requestId));
    } else {
      setSelectedItems([...selectedItems, requestId]);
    }
  };

  // Handle selection of all visible items
  const handleSelectAll = (requests: Unavailability[]) => {
    if (selectedItems.length === requests.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(requests.map(req => `${req.employeeId}-${req.requestedOn}`));
    }
  };

  // Render request table
  const renderRequestTable = (requests: Unavailability[]) => {
    return (
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Tooltip title="Select All">
                  <Chip 
                    label={selectedItems.length === 0 ? 'All' : `${selectedItems.length}`}
                    onClick={() => handleSelectAll(requests)}
                    color={selectedItems.length > 0 ? 'primary' : 'default'}
                    size="small"
                  />
                </Tooltip>
              </TableCell>
              <TableCell 
                onClick={() => handleSortChange('employeeId')}
                className="sortable-header"
              >
                <Box display="flex" alignItems="center">
                  Employee {renderSortIcon('employeeId')}
                </Box>
              </TableCell>
              <TableCell>Details</TableCell>
              <TableCell 
                onClick={() => handleSortChange('requestedOn')}
                className="sortable-header"
              >
                <Box display="flex" alignItems="center">
                  Requested On {renderSortIcon('requestedOn')}
                </Box>
              </TableCell>
              <TableCell 
                onClick={() => handleSortChange('status')}
                className="sortable-header"
              >
                <Box display="flex" alignItems="center">
                  Status {renderSortIcon('status')}
                </Box>
              </TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.map(request => {
              const employee = employees.find(emp => emp.id === request.employeeId);
              const requestId = `${request.employeeId}-${request.requestedOn}`;
              const isSelected = selectedItems.includes(requestId);
              
              return (
                <TableRow 
                  key={requestId}
                  selected={isSelected}
                  className={`unavailability-row ${request.status}`}
                  onClick={() => handleOpenDetails(request)}
                  hover
                >
                  <TableCell padding="checkbox">
                    <IconButton 
                      size="small" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectItem(requestId);
                      }}
                      color={isSelected ? 'primary' : 'default'}
                    >
                      {isSelected ? <CheckCircleIcon /> : <RadioButtonUncheckedIcon />}
                    </IconButton>
                  </TableCell>
                  <TableCell>
                    <Box display="flex" alignItems="center">
                      <Avatar
                        src={employee?.profilePicture || undefined}
                        sx={{ width: 40, height: 40, mr: 2 }}
                      >
                        {!employee?.profilePicture && employee?.name.charAt(0)}
                      </Avatar>
                      <Typography variant="body1">
                        {getEmployeeName(request.employeeId)}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      <strong>Type:</strong> {request.type === 'recurring' ? 'Recurring' : 'One-time'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 200 }}>
                      {request.reason ? request.reason : 'No reason provided'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {format(new Date(request.requestedOn), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <Chip 
                      label={request.status.charAt(0).toUpperCase() + request.status.slice(1)} 
                      color={getStatusColor(request.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {request.status === 'pending' && (
                      <>
                        <Tooltip title="Approve">
                          <IconButton 
                            color="success" 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmDialogOpen('approve', request);
                            }}
                          >
                            <CheckCircleIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Reject">
                          <IconButton 
                            color="error" 
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleConfirmDialogOpen('reject', request);
                            }}
                          >
                            <CancelIcon />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                    <Tooltip title="View Details">
                      <IconButton 
                        color="primary" 
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetails(request);
                        }}
                      >
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box className="unavailability-page">
      <Box className="page-header" mb={3}>
        <Box display="flex" alignItems="center">
          <IconButton 
            onClick={() => navigate(-1)} 
            sx={{ mr: 2 }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h5" component="h1" fontWeight="bold">
              Unavailability Requests
            </Typography>
            <Typography variant="subtitle2" color="text.secondary">
              Manage employee unavailability requests
            </Typography>
          </Box>
        </Box>
      </Box>

      <Paper elevation={2} className="filters-container" sx={{ mb: 3, p: 2 }}>
        <Box display="flex" alignItems="flex-start" flexWrap="wrap" gap={2}>
          <TextField
            placeholder="Search by employee or reason..."
            value={searchTerm}
            onChange={handleSearchChange}
            variant="outlined"
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1, minWidth: '200px' }}
          />
          
          <FormControl size="small" sx={{ minWidth: '150px' }}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              value={statusFilter}
              label="Status"
              onChange={handleStatusFilterChange}
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: '150px' }}>
            <InputLabel id="type-filter-label">Type</InputLabel>
            <Select
              labelId="type-filter-label"
              value={typeFilter}
              label="Type"
              onChange={handleTypeFilterChange}
            >
              <MenuItem value="all">All Types</MenuItem>
              <MenuItem value="recurring">Recurring</MenuItem>
              <MenuItem value="one-off">One-time</MenuItem>
            </Select>
          </FormControl>

          <FormControlLabel
            control={
              <Switch
                checked={showColorLegend}
                onChange={(e) => setShowColorLegend(e.target.checked)}
                size="small"
              />
            }
            label="Show legend"
          />
        </Box>

        {showColorLegend && (
          <Box mt={2} display="flex" flexWrap="wrap" gap={2}>
            <Chip 
              label="Pending" 
              color="warning" 
              size="small" 
              variant="outlined"
            />
            <Chip 
              label="Approved" 
              color="success" 
              size="small" 
              variant="outlined"
            />
            <Chip 
              label="Rejected" 
              color="error" 
              size="small" 
              variant="outlined"
            />
          </Box>
        )}
      </Paper>

      {selectedItems.length > 0 && (
        <Box mb={3} p={2} bgcolor="action.hover" borderRadius={1}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="body2">
              {selectedItems.length} items selected
            </Typography>
            <Button 
              variant="outlined" 
              size="small" 
              color="success"
              startIcon={<CheckCircleIcon />}
              onClick={handleBulkApprove}
            >
              Approve Selected
            </Button>
            <Button 
              variant="outlined" 
              size="small" 
              color="error"
              startIcon={<CancelIcon />}
              onClick={handleBulkReject}
            >
              Reject Selected
            </Button>
            <Button 
              variant="outlined" 
              size="small" 
              onClick={() => setSelectedItems([])}
            >
              Clear Selection
            </Button>
          </Stack>
        </Box>
      )}

      <Paper elevation={2} className="tabs-container">
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab 
            label={
              <Badge badgeContent={pendingRequests.length} color="warning">
                <Box pr={pendingRequests.length > 0 ? 2 : 0}>Pending</Box>
              </Badge>
            } 
          />
          <Tab 
            label={
              <Badge badgeContent={approvedRequests.length} color="success">
                <Box pr={approvedRequests.length > 0 ? 2 : 0}>Approved</Box>
              </Badge>
            } 
          />
          <Tab 
            label={
              <Badge badgeContent={rejectedRequests.length} color="error">
                <Box pr={rejectedRequests.length > 0 ? 2 : 0}>Rejected</Box>
              </Badge>
            } 
          />
          <Tab label="All Requests" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          {pendingRequests.length > 0 ? (
            renderRequestTable(pendingRequests)
          ) : (
            <Box p={3} textAlign="center">
              <Typography variant="body1">No pending requests found.</Typography>
            </Box>
          )}
        </TabPanel>
        
        <TabPanel value={tabValue} index={1}>
          {approvedRequests.length > 0 ? (
            renderRequestTable(approvedRequests)
          ) : (
            <Box p={3} textAlign="center">
              <Typography variant="body1">No approved requests found.</Typography>
            </Box>
          )}
        </TabPanel>
        
        <TabPanel value={tabValue} index={2}>
          {rejectedRequests.length > 0 ? (
            renderRequestTable(rejectedRequests)
          ) : (
            <Box p={3} textAlign="center">
              <Typography variant="body1">No rejected requests found.</Typography>
            </Box>
          )}
        </TabPanel>
        
        <TabPanel value={tabValue} index={3}>
          {filteredAndSortedRequests.length > 0 ? (
            renderRequestTable(filteredAndSortedRequests)
          ) : (
            <Box p={3} textAlign="center">
              <Typography variant="body1">No requests found matching your filters.</Typography>
            </Box>
          )}
        </TabPanel>
      </Paper>

      {/* Details Dialog */}
      <Dialog 
        open={detailsDialogOpen} 
        onClose={handleCloseDetails}
        fullWidth
        maxWidth="sm"
      >
        {selectedRequest && (
          <>
            <DialogTitle>
              <Box display="flex" alignItems="center">
                <EventBusyIcon sx={{ mr: 1 }} />
                Unavailability Request Details
              </Box>
            </DialogTitle>
            <DialogContent>
              <Box mb={3}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Avatar
                    src={employees.find(emp => emp.id === selectedRequest.employeeId)?.profilePicture}
                    sx={{ width: 50, height: 50, mr: 2 }}
                  >
                    {getEmployeeName(selectedRequest.employeeId).charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{getEmployeeName(selectedRequest.employeeId)}</Typography>
                    <Chip 
                      label={selectedRequest.status.charAt(0).toUpperCase() + selectedRequest.status.slice(1)} 
                      color={getStatusColor(selectedRequest.status)}
                      size="small"
                    />
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Stack spacing={2}>
                  <Box display="flex">
                    <CalendarTodayIcon sx={{ mr: 1 }} />
                    <Box>
                      <Typography variant="subtitle2">Request Type</Typography>
                      <Typography variant="body1">
                        {selectedRequest.type === 'recurring' ? 'Recurring' : 'One-time'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box display="flex">
                    <AccessTimeIcon sx={{ mr: 1 }} />
                    <Box>
                      <Typography variant="subtitle2">Requested On</Typography>
                      <Typography variant="body1">
                        {format(new Date(selectedRequest.requestedOn), 'MMMM d, yyyy')}
                      </Typography>
                    </Box>
                  </Box>

                  {selectedRequest.reason && (
                    <Box display="flex">
                      <CommentIcon sx={{ mr: 1 }} />
                      <Box>
                        <Typography variant="subtitle2">Reason</Typography>
                        <Typography variant="body1">{selectedRequest.reason}</Typography>
                      </Box>
                    </Box>
                  )}

                  {selectedRequest.approvedOn && (
                    <Box display="flex">
                      <CheckCircleIcon sx={{ mr: 1 }} />
                      <Box>
                        <Typography variant="subtitle2">
                          {selectedRequest.status === 'approved' ? 'Approved On' : 'Rejected On'}
                        </Typography>
                        <Typography variant="body1">
                          {format(new Date(selectedRequest.approvedOn), 'MMMM d, yyyy')}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  {selectedRequest.approvedBy && (
                    <Box display="flex">
                      <PersonIcon sx={{ mr: 1 }} />
                      <Box>
                        <Typography variant="subtitle2">
                          {selectedRequest.status === 'approved' ? 'Approved By' : 'Rejected By'}
                        </Typography>
                        <Typography variant="body1">
                          {getEmployeeName(selectedRequest.approvedBy)}
                        </Typography>
                      </Box>
                    </Box>
                  )}

                  <Divider />

                  <Typography variant="subtitle1" fontWeight="bold">Unavailable Times</Typography>
                  
                  {selectedRequest.type === 'recurring' && selectedRequest.unavailableDays && (
                    <Box>
                      {selectedRequest.unavailableDays.map((day, index) => (
                        <Card variant="outlined" sx={{ mb: 1 }} key={index}>
                          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                            <Box display="flex" justifyContent="space-between">
                              <Typography variant="body1">{day.day}</Typography>
                              <Typography variant="body2">{day.time}</Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  )}

                  {selectedRequest.type === 'one-off' && selectedRequest.date && (
                    <Box>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body1">
                              {format(new Date(selectedRequest.date), 'EEEE, MMMM d, yyyy')}
                            </Typography>
                            <Typography variant="body2">
                              {selectedRequest.time || 'All Day'}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box>
                  )}

                  {selectedRequest.type === 'one-off' && selectedRequest.dateRange && (
                    <Box>
                      <Card variant="outlined">
                        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                          <Typography variant="body1">
                            From: {format(new Date(selectedRequest.dateRange.from), 'MMMM d, yyyy')}
                          </Typography>
                          <Typography variant="body1">
                            To: {format(new Date(selectedRequest.dateRange.to), 'MMMM d, yyyy')}
                          </Typography>
                          <Typography variant="body2">
                            {selectedRequest.time || 'All Day'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Box>
                  )}
                </Stack>
              </Box>
            </DialogContent>
            <DialogActions>
              {selectedRequest.status === 'pending' && (
                <>
                  <Button onClick={() => handleConfirmDialogOpen('reject', selectedRequest)} color="error">
                    Reject
                  </Button>
                  <Button onClick={() => handleConfirmDialogOpen('approve', selectedRequest)} color="success">
                    Approve
                  </Button>
                </>
              )}
              <Button onClick={handleCloseDetails}>Close</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onClose={handleConfirmDialogClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {confirmAction === 'approve' ? 'Approve Request' : 'Reject Request'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to {confirmAction === 'approve' ? 'approve' : 'reject'} this unavailability request from {selectedRequest && getEmployeeName(selectedRequest.employeeId)}?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleConfirmDialogClose}>Cancel</Button>
          <Button 
            onClick={() => confirmAction === 'approve' && selectedRequest ? handleApprove(selectedRequest) : selectedRequest && handleReject(selectedRequest)} 
            color={confirmAction === 'approve' ? 'success' : 'error'} 
            autoFocus
          >
            {confirmAction === 'approve' ? 'Approve' : 'Reject'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UnavailabilityPage; 