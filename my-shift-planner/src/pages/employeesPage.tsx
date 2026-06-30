import React, { useState, useMemo, useContext } from 'react';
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
  Avatar,
  Button,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Card,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip
} from '@mui/material';
import { 
  Search as SearchIcon, 
  Person as PersonIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  Add as AddIcon,
  ArrowUpward as ArrowUpwardIcon,
  ArrowDownward as ArrowDownwardIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useEmployees } from '../hooks/useEmployees';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { Employee, Role } from '../types/types';
import './employeesPage.scss';
import PayrollReport from '../components/payroll/PayrollReport';

const EmployeesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [payrollDialogOpen, setPayrollDialogOpen] = useState<boolean>(false);

  const { data: rawEmployees = [], isLoading: empLoading } = useEmployees();
  const { data: rawRoles = [] } = useQuery({ queryKey: ['roles'], queryFn: () => api.get('/roles').then(r => r.data) });

  // Normalise API shape to what the rest of this page expects
  const employees = rawEmployees.map((e: any) => ({
      id: e._id,
      name: [e.firstName, e.middleName, e.lastName].filter(Boolean).join(' '),
      roles: e.jobRoles?.map((r: any) => r._id) ?? [],
      payrate: e.payrate,
      minHours: e.minHoursPerWeek,
      profilePicture: e.profilePicture || '',
      status: e.status,
  }));
  const roles = rawRoles.map((r: any) => ({ id: r._id, name: r.name, color: r.color }));

  // Handle search input change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  // Handle role filter change
  const handleRoleFilterChange = (value: string) => {
    setRoleFilter(value);
  };

  // Handle sort change
  const handleSortChange = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection('asc');
    }
  };

  // Filter and sort employees
  const filteredAndSortedEmployees = useMemo(() => {
    // Filter by search term and role
    let filtered = employees.filter(employee => {
      const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = roleFilter === 'all' || employee.roles.includes(parseInt(roleFilter));
      return matchesSearch && matchesRole;
    });

    // Sort by selected column
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      if (sortBy === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortBy === 'payrate') {
        comparison = a.payrate - b.payrate;
      } else if (sortBy === 'minHours') {
        comparison = a.minHours - b.minHours;
      }
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return sorted;
  }, [employees, searchTerm, roleFilter, sortBy, sortDirection]);



  // Navigate to employee profile
  const navigateToProfile = (employeeId: string | number) => {
    navigate(`/employees/${employeeId}`);
  };

  // Render role chips
  const renderRoleChips = (roleIds: (string | number)[]) => {
    return roleIds.map(roleId => {
      const role = roles.find((r: any) => String(r.id) === String(roleId));
      return (
        <Chip 
          key={roleId}
          label={role?.name}
          size="small"
          style={{ 
            backgroundColor: role?.color || '#eee',
            margin: '0 4px 4px 0',
            fontWeight: 500
          }}
        />
      );
    });
  };

  // Render sort indicator
  const renderSortIcon = (column: string) => {
    if (sortBy !== column) return null;
    return sortDirection === 'asc' ? <ArrowUpwardIcon fontSize="small" /> : <ArrowDownwardIcon fontSize="small" />;
  };

  return (
    <Box className="employees-page">
      <Box className="employees-header">
        <Typography variant="h5" component="h1" fontWeight="bold">
          Employees
        </Typography>
        <Box display="flex" gap={2}>
          <Button 
            variant="outlined" 
            color="primary" 
            startIcon={<MoneyIcon />}
            onClick={() => setPayrollDialogOpen(true)}
          >
            Payroll Report
          </Button>
          <Button 
            variant="contained" 
            color="primary" 
            startIcon={<AddIcon />}
            onClick={() => navigate('/employees/new')}
          >
            Add Employee
          </Button>
        </Box>
      </Box>

      <Paper elevation={2} className="filters-container">
        <Box display="flex" alignItems="center" flexWrap="wrap" gap={2}>
          <TextField
            placeholder="Search employees..."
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
            <InputLabel id="role-filter-label">Filter by Role</InputLabel>
            <Select
              labelId="role-filter-label"
              value={roleFilter}
              label="Filter by Role"
              onChange={(event) => {
                const value = typeof event.target.value === 'string' ? event.target.value : 'all';
                handleRoleFilterChange(value);
              }}
            >
              <MenuItem value="all">All Roles</MenuItem>
              {roles.map(role => (
                <MenuItem key={role.id} value={role.id.toString()}>
                  <Box 
                    component="span" 
                    sx={{ 
                      display: 'inline-block', 
                      width: 12, 
                      height: 12, 
                      borderRadius: '50%', 
                      bgcolor: role.color || '#ccc',
                      mr: 1
                    }} 
                  />
                  {role.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {filteredAndSortedEmployees.length > 0 ? (
        <Card variant="outlined" className="employees-table-container">
          <TableContainer sx={{ padding: '16px' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width="60px" sx={{ padding: '8px' }}></TableCell>
                  <TableCell 
                    onClick={() => handleSortChange('name')}
                    className="sortable-header"
                  >
                    <Box display="flex" alignItems="center">
                      Employee {renderSortIcon('name')}
                    </Box>
                  </TableCell>
                  <TableCell>Roles</TableCell>
                  <TableCell 
                    onClick={() => handleSortChange('payrate')}
                    className="sortable-header"
                    align="right"
                  >
                    <Box display="flex" alignItems="center">
                      Pay Rate (£) {renderSortIcon('payrate')}
                    </Box>
                  </TableCell>
                  <TableCell 
                    onClick={() => handleSortChange('minHours')}
                    className="sortable-header"
                    align="right"
                  >
                    <Box display="flex" alignItems="center">
                      Min Hours {renderSortIcon('minHours')}
                    </Box>
                  </TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedEmployees.map((employee) => (
                  <TableRow 
                    key={employee.id}
                    hover
                    onClick={() => navigateToProfile(employee.id)}
                    className="employee-row"
                  >
                    <TableCell sx={{ padding: '8px', width: '60px' }}>
                      <Avatar
                        src={employee.profilePicture || undefined}
                        alt={employee.name}
                        sx={{ width: 40, height: 40 }}
                      >
                        {!employee.profilePicture && employee.name.charAt(0)}
                      </Avatar>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body1" fontWeight={500}>
                        {employee.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" flexWrap="wrap">
                        {renderRoleChips(employee.roles)}
                      </Box>
                    </TableCell>
                    <TableCell align="right">£{employee.payrate.toFixed(2)}</TableCell>
                    <TableCell align="right">{employee.minHours}</TableCell>
                    <TableCell align="right">
                      <IconButton 
                        size="small" 
                        color="primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/employees/${employee.id}/edit`);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm(`Are you sure you want to delete ${employee.name}?`)) {
                            console.log("Delete employee:", employee.id);
                            // Delete functionality would go here
                          }
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      ) : (
        <Box className="no-results">
          <Typography variant="h6" color="textSecondary" align="center">
            No employees found
          </Typography>
          <Typography variant="body2" color="textSecondary" align="center">
            Try adjusting your search or filters
          </Typography>
        </Box>
      )}

      {/* Payroll Report Dialog */}
      <Dialog
        open={payrollDialogOpen}
        onClose={() => setPayrollDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center">
            <MoneyIcon sx={{ mr: 1 }} />
            Payroll Report
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <PayrollReport />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPayrollDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default EmployeesPage; 