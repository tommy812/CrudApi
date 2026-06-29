import React from "react";
import ReactDOM from "react-dom";
import "./rotaTable.scss";
import { Employee, Shift, Role } from "../../types/types";

interface ShiftModalProps {
  shift: Shift;
  employees?: Employee[];
  roles: Role[];
  onSave: (updatedShift: Shift) => void;
  onClose: () => void;
  onRemove: (shiftToRemove: Shift) => void;
}

const ShiftModal: React.FC<ShiftModalProps> = ({
  shift,
  employees = [],
  roles = [],
  onSave,
  onClose,
  onRemove,
}) => {
  // Find the employee for this shift
  const employee = employees.find((e) => e.id === shift.employeeId);
  const employeeRoles = employee?.roles || [];

  const getFormValues = () => ({
    ...shift,
    employeeRole: Number(
      (document.getElementById("employeeRole") as HTMLSelectElement)?.value ||
        shift.employeeRole
    ),
    startTime:
      (document.getElementById("startTime") as HTMLInputElement)?.value ||
      shift.startTime,
    endTime:
      (document.getElementById("endTime") as HTMLInputElement)?.value ||
      shift.endTime,
    breakDuration: parseInt(
      (document.getElementById("breakDuration") as HTMLInputElement)?.value ||
        String(shift.breakDuration),
      10
    ),
    notes:
      (document.getElementById("notes") as HTMLTextAreaElement)?.value ||
      shift.notes,
  });

  const handleUpdate = () => {
    const updatedShift = {
      ...getFormValues(),
      id: shift.id,
      originalEmployeeId: shift.originalEmployeeId ?? shift.employeeId,
      originalShiftDate: shift.originalShiftDate ?? shift.shiftDate,
      originalStartTime: shift.originalStartTime ?? shift.startTime,
    };
    onSave(updatedShift);
    onClose();
  };

  const handleSaveAsNew = () => {
    const newShift = {
      ...getFormValues(),
      id: Date.now() + Math.floor(Math.random() * 10000),
      originalEmployeeId: undefined,
      originalShiftDate: undefined,
      originalStartTime: undefined,
      isNew: true,
    };
    onSave(newShift);
    onClose();
  };

  const handleRemove = () => {
    if (window.confirm("Are you sure you want to remove this shift?")) {
      onRemove(shift);
      onClose();
    }
  };

  const title = shift.isNew ? "Add New Shift" : "Edit Shift";

  return ReactDOM.createPortal(
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">{title}</div>
        <div className="modal-body">
          <div className="modal-section">
            <p>
              <strong>Date:</strong> {new Date(shift.shiftDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
            <p>
              <strong>Employee:</strong> {shift.employeeName}
            </p>
          </div>
          
          <label>
            <strong>Role:</strong>
            <select
              id="employeeRole"
              defaultValue={shift.employeeRole}
              className="modal-input"
            >
              {employeeRoles.map((roleId) => {
                const role = roles.find((r) => r.id === roleId);
                return (
                  <option key={roleId} value={roleId}>
                    {role ? role.name : `Role ${roleId}`}
                  </option>
                );
              })}
            </select>
          </label>
          
          <div className="input-row">
            <label className="half-width">
              <strong>Start Time:</strong>
              <input
                id="startTime"
                type="time"
                defaultValue={shift.startTime}
                className="modal-input"
              />
            </label>
            <label className="half-width">
              <strong>End Time:</strong>
              <input
                id="endTime"
                type="time"
                defaultValue={shift.endTime}
                className="modal-input"
              />
            </label>
          </div>
          
          <label>
            <strong>Break Duration (minutes):</strong>
            <input
              id="breakDuration"
              type="number"
              defaultValue={shift.breakDuration}
              className="modal-input"
              min="0"
              step="5"
            />
          </label>
          
          <label>
            <strong>Notes:</strong>
            <textarea
              id="notes"
              defaultValue={shift.notes}
              className="modal-textarea"
              placeholder="Add any important details about this shift..."
            ></textarea>
          </label>
        </div>
        <div className="modal-footer">
          <div className="button-group">
            <button className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button className="remove-button" onClick={handleRemove}>
              Remove
            </button>
          </div>
          <div className="button-group">
            {!shift.isNew && (
              <button className="save-button" onClick={handleUpdate}>
                Update
              </button>
            )}
            <button className="save-button" onClick={handleSaveAsNew}>
              {shift.isNew ? "Create" : "Save as New"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ShiftModal;