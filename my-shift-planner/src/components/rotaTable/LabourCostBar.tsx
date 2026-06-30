import React, { useState } from 'react';
import {
    Box, Typography, LinearProgress, TextField, InputAdornment,
    Tooltip, Chip, Stack,
} from '@mui/material';
import { TrendingUp as TrendIcon } from '@mui/icons-material';

interface LabourCostBarProps {
    weeklyCost: number;
    revenueTarget: number;
    onRevenueChange: (value: number) => void;
}

const LabourCostBar: React.FC<LabourCostBarProps> = ({ weeklyCost, revenueTarget, onRevenueChange }) => {
    const [editing, setEditing] = useState(false);
    const [inputVal, setInputVal] = useState(String(revenueTarget));

    const pct = revenueTarget > 0 ? (weeklyCost / revenueTarget) * 100 : 0;

    const colour = pct < 28 ? 'success' : pct < 35 ? 'warning' : 'error';
    const label  = pct < 28 ? 'On target' : pct < 35 ? 'Approaching limit' : 'Over budget';

    const handleBlur = () => {
        const n = parseFloat(inputVal);
        if (!isNaN(n) && n > 0) onRevenueChange(n);
        setEditing(false);
    };

    return (
        <Box
            sx={{
                px: 2, py: 1,
                borderBottom: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
            }}
        >
            <TrendIcon color={colour} fontSize="small" />

            <Stack direction="row" spacing={0.5} alignItems="baseline">
                <Typography variant="body2" fontWeight="bold">
                    Labour cost:
                </Typography>
                <Typography variant="body2" color={`${colour}.main`} fontWeight="bold">
                    £{weeklyCost.toFixed(2)}
                </Typography>
            </Stack>

            <Box sx={{ flex: 1, minWidth: 120, maxWidth: 260 }}>
                <Tooltip title={`${pct.toFixed(1)}% of revenue target — ${label}`}>
                    <LinearProgress
                        variant="determinate"
                        value={Math.min(pct, 100)}
                        color={colour}
                        sx={{ height: 8, borderRadius: 4 }}
                    />
                </Tooltip>
                <Typography variant="caption" color="text.secondary">
                    {pct.toFixed(1)}% labour
                </Typography>
            </Box>

            <Chip
                label={label}
                color={colour}
                size="small"
                variant="outlined"
            />

            <Stack direction="row" spacing={0.5} alignItems="center">
                <Typography variant="caption" color="text.secondary">vs target revenue</Typography>
                {editing ? (
                    <TextField
                        size="small"
                        autoFocus
                        value={inputVal}
                        onChange={e => setInputVal(e.target.value)}
                        onBlur={handleBlur}
                        onKeyDown={e => e.key === 'Enter' && handleBlur()}
                        InputProps={{ startAdornment: <InputAdornment position="start">£</InputAdornment> }}
                        sx={{ width: 110 }}
                        inputProps={{ style: { padding: '2px 4px', fontSize: '0.8rem' } }}
                    />
                ) : (
                    <Tooltip title="Click to edit revenue target">
                        <Typography
                            variant="body2"
                            fontWeight="bold"
                            sx={{ cursor: 'pointer', textDecoration: 'underline dotted' }}
                            onClick={() => { setInputVal(String(revenueTarget)); setEditing(true); }}
                        >
                            £{revenueTarget.toLocaleString()}
                        </Typography>
                    </Tooltip>
                )}
            </Stack>
        </Box>
    );
};

export default LabourCostBar;
