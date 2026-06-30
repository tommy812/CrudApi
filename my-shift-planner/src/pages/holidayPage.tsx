import React, { useState } from 'react';
import {
    Box, Typography, Tab, Tabs, Card, CardContent, Button, Chip,
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem,
    LinearProgress, Stack, Alert, CircularProgress, IconButton, Tooltip,
} from '@mui/material';
import {
    BeachAccess as HolidayIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
    Delete as DeleteIcon,
    Add as AddIcon,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useAuth } from '../context/AuthContext';
import {
    useHolidays, useHolidayBalance, useRequestHoliday, useReviewHoliday, useDeleteHoliday,
} from '../hooks/useHolidays';
import { HolidayRequest } from '../services/holidayService';

const STATUS_COLOUR: Record<string, 'warning' | 'success' | 'error' | 'default'> = {
    pending:  'warning',
    approved: 'success',
    rejected: 'error',
};

const HolidayPage: React.FC = () => {
    const { activeRestaurant } = useRestaurantContext();
    const { user, canManage } = useAuth();
    const [tab, setTab] = useState(0);
    const [requestOpen, setRequestOpen] = useState(false);
    const [reviewTarget, setReviewTarget] = useState<HolidayRequest | null>(null);
    const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected'>('approved');
    const [reviewNote, setReviewNote] = useState('');

    // Form state
    const [form, setForm] = useState({ startDate: '', endDate: '', type: 'annual', notes: '' });

    const { data: holidays = [], isLoading } = useHolidays({ restaurant: activeRestaurant?._id });
    const { data: balance } = useHolidayBalance(user?._id ?? '');
    const requestMut   = useRequestHoliday();
    const reviewMut    = useReviewHoliday();
    const deleteMut    = useDeleteHoliday();

    const myHolidays      = holidays.filter(h => h.employee._id === user?._id);
    const pendingForReview = holidays.filter(h => h.status === 'pending');

    const handleSubmitRequest = async () => {
        if (!activeRestaurant || !form.startDate || !form.endDate) return;
        await requestMut.mutateAsync({
            restaurant: activeRestaurant._id,
            startDate:  form.startDate,
            endDate:    form.endDate,
            type:       form.type,
            notes:      form.notes,
        });
        setRequestOpen(false);
        setForm({ startDate: '', endDate: '', type: 'annual', notes: '' });
    };

    const handleReview = async () => {
        if (!reviewTarget) return;
        await reviewMut.mutateAsync({ id: reviewTarget._id, payload: { status: reviewStatus, managerNote: reviewNote } });
        setReviewTarget(null);
        setReviewNote('');
    };

    const fmtDate = (d: string) => format(parseISO(d), 'dd MMM yyyy');

    if (!activeRestaurant) {
        return <Box p={4}><Alert severity="info">Please select a restaurant first.</Alert></Box>;
    }

    return (
        <Box p={3}>
            <Stack direction="row" alignItems="center" spacing={1} mb={3}>
                <HolidayIcon color="primary" />
                <Typography variant="h5" fontWeight="bold">Holiday Management</Typography>
            </Stack>

            {/* Balance card */}
            {balance && (
                <Card variant="outlined" sx={{ mb: 3, maxWidth: 480 }}>
                    <CardContent>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            My Holiday Balance — {fmtDate(balance.leaveYearStart)} to {fmtDate(balance.leaveYearEnd)}
                        </Typography>
                        <Stack direction="row" spacing={3} mb={1}>
                            <Box>
                                <Typography variant="h4" fontWeight="bold" color="success.main">
                                    {balance.remaining}
                                </Typography>
                                <Typography variant="caption">days remaining</Typography>
                            </Box>
                            <Box>
                                <Typography variant="h4" fontWeight="bold" color="text.secondary">
                                    {balance.used}
                                </Typography>
                                <Typography variant="caption">days used</Typography>
                            </Box>
                            <Box>
                                <Typography variant="h4" fontWeight="bold">
                                    {balance.entitlement}
                                </Typography>
                                <Typography variant="caption">days entitlement</Typography>
                            </Box>
                        </Stack>
                        <LinearProgress
                            variant="determinate"
                            value={Math.min(100, (balance.used / balance.entitlement) * 100)}
                            color={balance.remaining < 5 ? 'warning' : 'success'}
                            sx={{ height: 8, borderRadius: 4 }}
                        />
                    </CardContent>
                </Card>
            )}

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="My Requests" />
                {canManage && <Tab label={`Manage Requests${pendingForReview.length > 0 ? ` (${pendingForReview.length})` : ''}`} />}
            </Tabs>

            {/* My Requests tab */}
            {tab === 0 && (
                <>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setRequestOpen(true)}
                        sx={{ mb: 2 }}
                    >
                        Request Holiday
                    </Button>

                    {isLoading ? (
                        <CircularProgress />
                    ) : myHolidays.length === 0 ? (
                        <Alert severity="info">You have no holiday requests yet.</Alert>
                    ) : (
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>From</TableCell>
                                        <TableCell>To</TableCell>
                                        <TableCell>Days</TableCell>
                                        <TableCell>Type</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Notes</TableCell>
                                        <TableCell />
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {myHolidays.map(h => (
                                        <TableRow key={h._id} hover>
                                            <TableCell>{fmtDate(h.startDate)}</TableCell>
                                            <TableCell>{fmtDate(h.endDate)}</TableCell>
                                            <TableCell>{h.totalDays}</TableCell>
                                            <TableCell sx={{ textTransform: 'capitalize' }}>{h.type}</TableCell>
                                            <TableCell>
                                                <Chip label={h.status} color={STATUS_COLOUR[h.status]} size="small" />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="caption">{h.managerNote || h.notes}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                {h.status === 'pending' && (
                                                    <Tooltip title="Cancel request">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => deleteMut.mutate(h._id)}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </>
            )}

            {/* Manager tab */}
            {tab === 1 && canManage && (
                isLoading ? (
                    <CircularProgress />
                ) : holidays.length === 0 ? (
                    <Alert severity="info">No holiday requests for this venue.</Alert>
                ) : (
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Employee</TableCell>
                                    <TableCell>From</TableCell>
                                    <TableCell>To</TableCell>
                                    <TableCell>Days</TableCell>
                                    <TableCell>Type</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Notes</TableCell>
                                    <TableCell>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {holidays.map(h => (
                                    <TableRow key={h._id} hover>
                                        <TableCell>{h.employee.firstName} {h.employee.lastName}</TableCell>
                                        <TableCell>{fmtDate(h.startDate)}</TableCell>
                                        <TableCell>{fmtDate(h.endDate)}</TableCell>
                                        <TableCell>{h.totalDays}</TableCell>
                                        <TableCell sx={{ textTransform: 'capitalize' }}>{h.type}</TableCell>
                                        <TableCell>
                                            <Chip label={h.status} color={STATUS_COLOUR[h.status]} size="small" />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="caption">{h.notes}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            {h.status === 'pending' && (
                                                <Stack direction="row" spacing={0.5}>
                                                    <Tooltip title="Approve">
                                                        <IconButton size="small" color="success" onClick={() => { setReviewTarget(h); setReviewStatus('approved'); }}>
                                                            <ApproveIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Reject">
                                                        <IconButton size="small" color="error" onClick={() => { setReviewTarget(h); setReviewStatus('rejected'); }}>
                                                            <RejectIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )
            )}

            {/* Request dialog */}
            <Dialog open={requestOpen} onClose={() => setRequestOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Request Holiday</DialogTitle>
                <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                    <TextField
                        label="Start Date" type="date" size="small"
                        value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                        InputLabelProps={{ shrink: true }} fullWidth
                    />
                    <TextField
                        label="End Date" type="date" size="small"
                        value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                        InputLabelProps={{ shrink: true }} fullWidth
                    />
                    <TextField
                        label="Type" select size="small"
                        value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                        fullWidth
                    >
                        <MenuItem value="annual">Annual Leave</MenuItem>
                        <MenuItem value="sick">Sick Leave</MenuItem>
                        <MenuItem value="unpaid">Unpaid Leave</MenuItem>
                    </TextField>
                    <TextField
                        label="Notes (optional)" multiline rows={2} size="small"
                        value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        fullWidth
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRequestOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSubmitRequest}
                        disabled={!form.startDate || !form.endDate || requestMut.isPending}
                    >
                        {requestMut.isPending ? 'Submitting…' : 'Submit Request'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Review dialog */}
            <Dialog open={!!reviewTarget} onClose={() => setReviewTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{reviewStatus === 'approved' ? 'Approve' : 'Reject'} Holiday Request</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {reviewTarget && (
                        <Typography variant="body2" mb={2}>
                            {reviewTarget.employee.firstName} {reviewTarget.employee.lastName} —{' '}
                            {fmtDate(reviewTarget.startDate)} to {fmtDate(reviewTarget.endDate)} ({reviewTarget.totalDays} days)
                        </Typography>
                    )}
                    <TextField
                        label="Note to employee (optional)" multiline rows={2} size="small" fullWidth
                        value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setReviewTarget(null)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={reviewStatus === 'approved' ? 'success' : 'error'}
                        onClick={handleReview}
                        disabled={reviewMut.isPending}
                    >
                        {reviewStatus === 'approved' ? 'Approve' : 'Reject'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default HolidayPage;
