import React, { useState } from 'react';
import {
    Box, Typography, Stack, Button, Chip, Alert, CircularProgress,
    Table, TableHead, TableBody, TableRow, TableCell, TableContainer, Paper,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, IconButton,
    Tooltip, Select, MenuItem, InputLabel, FormControl, Divider,
} from '@mui/material';
import {
    Store as StoreIcon,
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    People as PeopleIcon,
} from '@mui/icons-material';
import { useRestaurants, useCreateRestaurant, useUpdateRestaurant, useDeleteRestaurant } from '../hooks/useRestaurants';
import { ApiRestaurant } from '../services/restaurantService';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

interface Employee { _id: string; firstName: string; lastName: string; email: string; restaurants: string[]; }

const EMPTY_FORM: Partial<ApiRestaurant> = {
    name: '', status: 'active',
    address: { line1: '', city: '', postcode: '', country: 'UK' },
    phone: '', email: '',
};

const RestaurantsPage: React.FC = () => {
    const { data: restaurants = [], isLoading } = useRestaurants();
    const createMut  = useCreateRestaurant();
    const updateMut  = useUpdateRestaurant();
    const deleteMut  = useDeleteRestaurant();
    const qc = useQueryClient();

    const { data: allEmployees = [] } = useQuery<Employee[]>({
        queryKey: ['employees-all'],
        queryFn: () => api.get('/users').then(r => r.data),
    });

    const assignMut = useMutation({
        mutationFn: ({ empId, restaurantIds }: { empId: string; restaurantIds: string[] }) =>
            api.put(`/users/${empId}`, { restaurants: restaurantIds }).then(r => r.data),
        onSuccess: () => qc.invalidateQueries({ queryKey: ['employees-all'] }),
    });

    const [formOpen, setFormOpen]     = useState(false);
    const [editing, setEditing]       = useState<ApiRestaurant | null>(null);
    const [form, setForm]             = useState<Partial<ApiRestaurant>>(EMPTY_FORM);
    const [deleteTarget, setDeleteTarget] = useState<ApiRestaurant | null>(null);
    const [assignTarget, setAssignTarget] = useState<ApiRestaurant | null>(null);
    const [assignIds, setAssignIds]   = useState<string[]>([]);

    const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setFormOpen(true); };
    const openEdit   = (r: ApiRestaurant) => { setEditing(r); setForm(r); setFormOpen(true); };
    const openAssign = (r: ApiRestaurant) => {
        setAssignTarget(r);
        setAssignIds(allEmployees.filter(e => e.restaurants?.includes(r._id)).map(e => e._id));
    };

    const handleSave = async () => {
        if (editing) {
            await updateMut.mutateAsync({ id: editing._id, payload: form });
        } else {
            await createMut.mutateAsync(form);
        }
        setFormOpen(false);
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        await deleteMut.mutateAsync(deleteTarget._id);
        setDeleteTarget(null);
    };

    const handleAssignSave = async () => {
        if (!assignTarget) return;
        // For each employee, update their restaurants list
        const prev = allEmployees.filter(e => e.restaurants?.includes(assignTarget._id)).map(e => e._id);
        const toAdd    = assignIds.filter(id => !prev.includes(id));
        const toRemove = prev.filter(id => !assignIds.includes(id));
        await Promise.all([
            ...toAdd.map(empId => {
                const emp = allEmployees.find(e => e._id === empId)!;
                const newList = [...(emp.restaurants || []), assignTarget._id];
                return assignMut.mutateAsync({ empId, restaurantIds: newList });
            }),
            ...toRemove.map(empId => {
                const emp = allEmployees.find(e => e._id === empId)!;
                const newList = (emp.restaurants || []).filter(rid => rid !== assignTarget._id);
                return assignMut.mutateAsync({ empId, restaurantIds: newList });
            }),
        ]);
        setAssignTarget(null);
    };

    const setAddr = (field: string, val: string) =>
        setForm(f => ({ ...f, address: { ...f.address, [field]: val } as ApiRestaurant['address'] }));

    if (isLoading) return <Box p={4}><CircularProgress /></Box>;

    return (
        <Box p={3}>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <StoreIcon color="primary" />
                    <Typography variant="h5" fontWeight="bold">Restaurants</Typography>
                </Stack>
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                    Add Restaurant
                </Button>
            </Stack>

            <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Name</TableCell>
                            <TableCell>City</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Employees</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {restaurants.map(r => {
                            const count = allEmployees.filter(e => e.restaurants?.includes(r._id)).length;
                            return (
                                <TableRow key={r._id} hover>
                                    <TableCell><strong>{r.name}</strong></TableCell>
                                    <TableCell>{r.address?.city || '—'}</TableCell>
                                    <TableCell>{r.phone || '—'}</TableCell>
                                    <TableCell>{r.email || '—'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={r.status}
                                            color={r.status === 'active' ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>{count}</TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                            <Tooltip title="Assign employees">
                                                <IconButton size="small" onClick={() => openAssign(r)}>
                                                    <PeopleIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <IconButton size="small" onClick={() => openEdit(r)}>
                                                    <EditIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Deactivate">
                                                <IconButton size="small" color="error" onClick={() => setDeleteTarget(r)}>
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Create / Edit dialog */}
            <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{editing ? 'Edit Restaurant' : 'Add Restaurant'}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} mt={1}>
                        <TextField
                            label="Name" required fullWidth size="small"
                            value={form.name || ''}
                            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                        />
                        <Divider textAlign="left"><Typography variant="caption">Address</Typography></Divider>
                        <TextField label="Line 1" fullWidth size="small" value={form.address?.line1 || ''} onChange={e => setAddr('line1', e.target.value)} />
                        <Stack direction="row" spacing={1}>
                            <TextField label="City" fullWidth size="small" value={form.address?.city || ''} onChange={e => setAddr('city', e.target.value)} />
                            <TextField label="Postcode" fullWidth size="small" value={form.address?.postcode || ''} onChange={e => setAddr('postcode', e.target.value)} />
                        </Stack>
                        <Divider />
                        <Stack direction="row" spacing={1}>
                            <TextField label="Phone" fullWidth size="small" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                            <TextField label="Email" fullWidth size="small" value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                        </Stack>
                        <FormControl size="small" fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                label="Status"
                                value={form.status || 'active'}
                                onChange={e => setForm(f => ({ ...f, status: e.target.value as 'active' | 'inactive' }))}
                            >
                                <MenuItem value="active">Active</MenuItem>
                                <MenuItem value="inactive">Inactive</MenuItem>
                            </Select>
                        </FormControl>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setFormOpen(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={!form.name || createMut.isPending || updateMut.isPending}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Deactivate Restaurant?</DialogTitle>
                <DialogContent>
                    <Alert severity="warning">
                        <strong>{deleteTarget?.name}</strong> will be marked inactive. Existing data is preserved.
                    </Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteTarget(null)}>Cancel</Button>
                    <Button variant="contained" color="error" onClick={handleDelete} disabled={deleteMut.isPending}>
                        Deactivate
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Assign employees dialog */}
            <Dialog open={!!assignTarget} onClose={() => setAssignTarget(null)} maxWidth="sm" fullWidth>
                <DialogTitle>Assign Employees — {assignTarget?.name}</DialogTitle>
                <DialogContent>
                    <FormControl fullWidth size="small" sx={{ mt: 1 }}>
                        <InputLabel>Employees</InputLabel>
                        <Select
                            multiple
                            label="Employees"
                            value={assignIds}
                            onChange={e => setAssignIds(e.target.value as string[])}
                            renderValue={selected =>
                                (selected as string[]).map(id => {
                                    const e = allEmployees.find(emp => emp._id === id);
                                    return e ? `${e.firstName} ${e.lastName}` : id;
                                }).join(', ')
                            }
                        >
                            {allEmployees.map(emp => (
                                <MenuItem key={emp._id} value={emp._id}>
                                    {emp.firstName} {emp.lastName} — {emp.email}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setAssignTarget(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleAssignSave} disabled={assignMut.isPending}>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default RestaurantsPage;
