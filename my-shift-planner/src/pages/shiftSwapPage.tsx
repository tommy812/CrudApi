import React, { useState } from 'react';
import {
    Box, Typography, Tab, Tabs, Chip, Stack, Alert, CircularProgress,
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper,
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, IconButton, Tooltip,
} from '@mui/material';
import {
    SwapHoriz as SwapIcon,
    CheckCircle as ApproveIcon,
    Cancel as RejectIcon,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
import { useRestaurantContext } from '../context/RestaurantContext';
import { useAuth } from '../context/AuthContext';
import { useShiftSwaps, useRespondSwap, useReviewSwap } from '../hooks/useShiftSwaps';
import { ShiftSwap } from '../services/shiftSwapService';

const STATUS_COLOUR: Record<string, 'warning' | 'success' | 'error' | 'info' | 'default'> = {
    pending_target:  'warning',
    pending_manager: 'info',
    approved:        'success',
    rejected:        'error',
};

const STATUS_LABEL: Record<string, string> = {
    pending_target:  'Awaiting colleague',
    pending_manager: 'Awaiting manager',
    approved:        'Approved',
    rejected:        'Rejected',
};

const fmtShift = (s: ShiftSwap['requesterShift']) =>
    `${format(parseISO(s.shiftDate), 'EEE dd MMM')}  ${s.startTime}–${s.endTime}${s.jobRole ? ` (${s.jobRole.name})` : ''}`;

const ShiftSwapPage: React.FC = () => {
    const { activeRestaurant } = useRestaurantContext();
    const { user, canManage } = useAuth();
    const [tab, setTab] = useState(0);
    const [respondTarget, setRespondTarget] = useState<ShiftSwap | null>(null);
    const [respondAccept, setRespondAccept] = useState(true);
    const [respondNote, setRespondNote] = useState('');
    const [reviewTarget, setReviewTarget] = useState<ShiftSwap | null>(null);
    const [reviewApprove, setReviewApprove] = useState(true);
    const [reviewNote, setReviewNote] = useState('');

    const { data: swaps = [], isLoading } = useShiftSwaps({ restaurant: activeRestaurant?._id });
    const respondMut = useRespondSwap();
    const reviewMut  = useReviewSwap();

    const mySwaps      = swaps.filter(s => s.requesterEmployee._id === user?._id || s.targetEmployee._id === user?._id);
    const incomingPending = swaps.filter(s => s.targetEmployee._id === user?._id && s.status === 'pending_target');
    const managerPending  = swaps.filter(s => s.status === 'pending_manager');

    const handleRespond = async () => {
        if (!respondTarget) return;
        await respondMut.mutateAsync({ id: respondTarget._id, payload: { accept: respondAccept, targetNote: respondNote } });
        setRespondTarget(null);
        setRespondNote('');
    };

    const handleReview = async () => {
        if (!reviewTarget) return;
        await reviewMut.mutateAsync({ id: reviewTarget._id, payload: { approve: reviewApprove, managerNote: reviewNote } });
        setReviewTarget(null);
        setReviewNote('');
    };

    if (!activeRestaurant) {
        return <Box p={4}><Alert severity="info">Please select a restaurant first.</Alert></Box>;
    }

    const SwapTable = ({ rows }: { rows: ShiftSwap[] }) => (
        rows.length === 0
            ? <Alert severity="info">No swap requests here.</Alert>
            : (
                <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Requester</TableCell>
                                <TableCell>Their shift</TableCell>
                                <TableCell>Target</TableCell>
                                <TableCell>Their shift</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Notes</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map(s => (
                                <TableRow key={s._id} hover>
                                    <TableCell>{s.requesterEmployee.firstName} {s.requesterEmployee.lastName}</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtShift(s.requesterShift)}</TableCell>
                                    <TableCell>{s.targetEmployee.firstName} {s.targetEmployee.lastName}</TableCell>
                                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtShift(s.targetShift)}</TableCell>
                                    <TableCell>
                                        <Chip label={STATUS_LABEL[s.status]} color={STATUS_COLOUR[s.status]} size="small" />
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption">{s.managerNote || s.targetNote || s.requesterNote}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={0.5}>
                                            {/* Target employee can respond */}
                                            {s.status === 'pending_target' && s.targetEmployee._id === user?._id && (
                                                <>
                                                    <Tooltip title="Accept swap">
                                                        <IconButton size="small" color="success" onClick={() => { setRespondTarget(s); setRespondAccept(true); }}>
                                                            <ApproveIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Decline swap">
                                                        <IconButton size="small" color="error" onClick={() => { setRespondTarget(s); setRespondAccept(false); }}>
                                                            <RejectIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            )}
                                            {/* Manager can approve/reject once target accepted */}
                                            {s.status === 'pending_manager' && canManage && (
                                                <>
                                                    <Tooltip title="Approve">
                                                        <IconButton size="small" color="success" onClick={() => { setReviewTarget(s); setReviewApprove(true); }}>
                                                            <ApproveIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Reject">
                                                        <IconButton size="small" color="error" onClick={() => { setReviewTarget(s); setReviewApprove(false); }}>
                                                            <RejectIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            )}
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )
    );

    return (
        <Box p={3}>
            <Stack direction="row" alignItems="center" spacing={1} mb={3}>
                <SwapIcon color="primary" />
                <Typography variant="h5" fontWeight="bold">Shift Swaps</Typography>
                {incomingPending.length > 0 && (
                    <Chip label={`${incomingPending.length} awaiting your response`} color="warning" size="small" />
                )}
            </Stack>

            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                <Tab label="My Swaps" />
                {canManage && (
                    <Tab label={`Pending Approval${managerPending.length > 0 ? ` (${managerPending.length})` : ''}`} />
                )}
                {canManage && <Tab label="All Swaps" />}
            </Tabs>

            {isLoading ? (
                <CircularProgress />
            ) : (
                <>
                    {tab === 0 && <SwapTable rows={mySwaps} />}
                    {tab === 1 && canManage && <SwapTable rows={managerPending} />}
                    {tab === 2 && canManage && <SwapTable rows={swaps} />}
                </>
            )}

            {/* Respond dialog (target employee) */}
            <Dialog open={!!respondTarget} onClose={() => setRespondTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{respondAccept ? 'Accept' : 'Decline'} Swap Request</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {respondTarget && (
                        <Typography variant="body2" mb={2}>
                            {respondTarget.requesterEmployee.firstName} wants to swap:<br />
                            <strong>Their shift:</strong> {fmtShift(respondTarget.requesterShift)}<br />
                            <strong>Your shift:</strong> {fmtShift(respondTarget.targetShift)}
                        </Typography>
                    )}
                    <TextField
                        label="Note (optional)" multiline rows={2} size="small" fullWidth
                        value={respondNote} onChange={e => setRespondNote(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRespondTarget(null)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={respondAccept ? 'success' : 'error'}
                        onClick={handleRespond}
                        disabled={respondMut.isPending}
                    >
                        {respondAccept ? 'Accept' : 'Decline'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Review dialog (manager) */}
            <Dialog open={!!reviewTarget} onClose={() => setReviewTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>{reviewApprove ? 'Approve' : 'Reject'} Swap</DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    {reviewTarget && (
                        <Typography variant="body2" mb={2}>
                            <strong>{reviewTarget.requesterEmployee.firstName} {reviewTarget.requesterEmployee.lastName}</strong>{' '}
                            ↔ <strong>{reviewTarget.targetEmployee.firstName} {reviewTarget.targetEmployee.lastName}</strong><br />
                            {fmtShift(reviewTarget.requesterShift)} ↔ {fmtShift(reviewTarget.targetShift)}
                        </Typography>
                    )}
                    <TextField
                        label="Note (optional)" multiline rows={2} size="small" fullWidth
                        value={reviewNote} onChange={e => setReviewNote(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setReviewTarget(null)}>Cancel</Button>
                    <Button
                        variant="contained"
                        color={reviewApprove ? 'success' : 'error'}
                        onClick={handleReview}
                        disabled={reviewMut.isPending}
                    >
                        {reviewApprove ? 'Approve Swap' : 'Reject'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ShiftSwapPage;
