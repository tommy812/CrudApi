import React, { useState } from "react";
import Popover from "@mui/material/Popover";
import ButtonBase from "@mui/material/ButtonBase";
import { Unavailability } from "../../types/types";
import "./rotaTable.scss";
import { Clear as ClearIcon } from "@mui/icons-material";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

interface UnavailabilityPopoverProps {
    ua: Unavailability;
    date: Date;
    onApprove?: (ua: Unavailability) => void;
    onReject?: (ua: Unavailability) => void;
    onRemove?: (ua: Unavailability) => void;
}

// This would normally come from your authentication context
// For now we'll just mock it as true
const isManager = true;

const UnavailabilityPopover: React.FC<UnavailabilityPopoverProps> = ({ 
    ua, 
    date, 
    onApprove = () => {},
    onReject = () => {},
    onRemove = () => {}
}) => {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [visible, setVisible] = useState(true);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        setAnchorEl(event.currentTarget);
    };

    const handlePopoverClose = () => {
        setAnchorEl(null);
    };

    const handleApprove = () => {
        onApprove({
            ...ua,
            status: "approved",
            approvedOn: new Date().toISOString().split('T')[0],
            approvedBy: "Current User", // This would come from your auth context
        });
        handlePopoverClose();
    };

    const handleReject = () => {
        onReject({
            ...ua,
            status: "rejected",
            approvedOn: new Date().toISOString().split('T')[0],
            approvedBy: "Current User", // This would come from your auth context
        });
        handlePopoverClose();
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        setVisible(false);
        onRemove(ua);
        handlePopoverClose();
    };

    const open = Boolean(anchorEl);

    // Determine the colors based on status
    const getStatusStyles = () => {
        switch(ua.status) {
            case "approved":
                return {
                    background: "#ffebee", // Light red
                    color: "#c62828", // Dark red
                    border: "1px solid #ffcdd2" // Red border
                };
            case "rejected":
                return {
                    background: "#e8f5e9", // Light green
                    color: "#2e7d32", // Dark green
                    border: "1px solid #c8e6c9" // Green border
                };
            default: // pending
                return {
                    background: "#fffde7", // Light yellow
                    color: "#f57f17", // Amber
                    border: "1px solid #fff9c4" // Yellow border
                };
        }
    };

    const statusStyles = getStatusStyles();

    if (!visible) return null;

    return (
        <div style={{ display: "inline-block", width: "100%", position: "relative" }}>
            <ButtonBase
                onClick={handleClick}
                className="unavailability-popover"
                style={{
                    ...statusStyles,
                    marginBottom: "2px",
                    padding: "4px 8px",
                    borderRadius: "4px",
                    fontSize: "0.85em",
                    width: "100%",
                    justifyContent: "flex-start",
                }}
            >
                {(() => {
                    if (ua.type === "recurring" && ua.unavailableDays) {
                        const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
                        const dayObj = ua.unavailableDays.find((d) => d.day === weekday);
                        return `Unavailable: ${dayObj?.time || "All Day"}`;
                    }
                    if (ua.type === "one-off") {
                        return `Unavailable: ${ua.time || "All Day"}`;
                    }
                    return "Unavailable";
                })()}
            </ButtonBase>
            {ua.status === "rejected" && (
                <Tooltip title="Remove from view">
                    <IconButton 
                        onClick={handleRemove}
                        size="small"
                        style={{
                            position: "absolute",
                            right: 2,
                            top: 2,
                            backgroundColor: "rgba(255,255,255,0.8)",
                            padding: 2,
                            width: 18,
                            height: 18
                        }}
                    >
                        <ClearIcon fontSize="small" style={{ fontSize: '0.8rem' }} />
                    </IconButton>
                </Tooltip>
            )}
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handlePopoverClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                }}
                PaperProps={{
                    style: { 
                        padding: 16, 
                        maxWidth: 300, 
                        lineHeight: 1.6,
                        borderRadius: 8,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
                    },
                }}
            >
                <div>
                    <div style={{ marginBottom: 8 }}>
                        <strong>Reason:</strong> {ua.reason}
                    </div>
                    <div style={{ 
                        marginBottom: 8, 
                        padding: "4px 8px", 
                        borderRadius: 4,
                        backgroundColor: statusStyles.background,
                        color: statusStyles.color,
                        display: "inline-block"
                    }}>
                        <strong>Status:</strong> {ua.status}
                    </div>
                    <div style={{ marginBottom: 8 }}>
                        <strong>Requested On:</strong> {ua.requestedOn}
                    </div>
                    {ua.approvedOn && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Approved On:</strong> {ua.approvedOn}
                        </div>
                    )}
                    {ua.approvedBy && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Approved By:</strong> {ua.approvedBy}
                        </div>
                    )}
                    <div style={{ marginBottom: 8 }}>
                        <strong>Type:</strong> {ua.type}
                    </div>
                    {ua.type === "recurring" && ua.unavailableDays && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Recurring:</strong>{" "}
                            {ua.unavailableDays.map((d) => `${d.day} ${d.time}`).join(", ")}
                        </div>
                    )}
                    {ua.type === "one-off" && ua.date && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Date:</strong> {ua.date}
                        </div>
                    )}
                    {ua.type === "one-off" && ua.dateRange && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Date Range:</strong> {ua.dateRange.from} to {ua.dateRange.to}
                        </div>
                    )}
                    {ua.time && ua.type === "one-off" && (
                        <div style={{ marginBottom: 8 }}>
                            <strong>Time:</strong> {ua.time}
                        </div>
                    )}

                    {/* Show approval buttons only for managers and pending requests */}
                    {isManager && ua.status === "pending" && (
                        <div className="unavailability-actions">
                            <button 
                                className="approve-button"
                                onClick={handleApprove}
                            >
                                Approve
                            </button>
                            <button 
                                className="reject-button"
                                onClick={handleReject}
                            >
                                Reject
                            </button>
                        </div>
                    )}
                    
                    {/* Show remove button for rejected unavailabilities */}
                    {isManager && ua.status === "rejected" && (
                        <div className="unavailability-actions">
                            <button 
                                className="remove-button"
                                onClick={handleRemove}
                                style={{
                                    backgroundColor: "#f5f5f5",
                                    color: "#757575",
                                    border: "1px solid #e0e0e0",
                                    padding: "0.4rem 0.8rem",
                                    borderRadius: "4px",
                                    fontSize: "0.85rem",
                                    fontWeight: 500,
                                    cursor: "pointer",
                                    transition: "all 0.2s ease"
                                }}
                            >
                                Remove from View
                            </button>
                        </div>
                    )}
                </div>
            </Popover>
        </div>
    );
};

export default UnavailabilityPopover;