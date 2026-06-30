import React, { useRef, useState } from 'react';
import {
  Box, Card, CardHeader, CardContent, Divider, List, ListItem, ListItemText,
  ListItemIcon, IconButton, Typography, Button, Chip, FormControl, InputLabel,
  Select, MenuItem, TextField, Stack, Alert, CircularProgress,
} from '@mui/material';
import {
  InsertDriveFile as FileIcon,
  Delete as DeleteIcon,
  UploadFile as UploadIcon,
  Download as DownloadIcon,
} from '@mui/icons-material';
import { useDocuments, useUploadDocument, useDeleteDocument } from '../../hooks/useDocuments';
import { getDocumentUrl } from '../../services/documentService';
import { useRestaurantContext } from '../../context/RestaurantContext';

const TYPE_LABELS: Record<string, string> = {
  contract: 'Contract',
  visa: 'Visa',
  certificate: 'Certificate',
  id: 'ID',
  other: 'Other',
};

interface DocumentsPanelProps {
  employeeId: string;
}

const DocumentsPanel: React.FC<DocumentsPanelProps> = ({ employeeId }) => {
  const { activeRestaurant } = useRestaurantContext();
  const { data: documents = [], isLoading } = useDocuments({ employee: employeeId });
  const uploadDocument = useUploadDocument();
  const deleteDocument = useDeleteDocument();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [docType, setDocType] = useState('other');
  const [docName, setDocName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    if (file && !docName) setDocName(file.name);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setError('');
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('employee', employeeId);
    if (activeRestaurant?._id) formData.append('restaurant', activeRestaurant._id);
    formData.append('name', docName || selectedFile.name);
    formData.append('type', docType);
    try {
      await uploadDocument.mutateAsync(formData);
      setSelectedFile(null);
      setDocName('');
      setDocType('other');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setError('Failed to upload document.');
    }
  };

  const handleDelete = async (id: string) => {
    await deleteDocument.mutateAsync(id);
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card variant="outlined">
      <CardHeader title="Documents" />
      <Divider />
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="flex-start" mb={3}>
          <Button variant="outlined" component="label" startIcon={<UploadIcon />}>
            Choose File
            <input
              ref={fileInputRef}
              type="file"
              hidden
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
            />
          </Button>
          {selectedFile && (
            <>
              <TextField
                label="Document Name"
                size="small"
                value={docName}
                onChange={e => setDocName(e.target.value)}
                sx={{ minWidth: 200 }}
              />
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Type</InputLabel>
                <Select value={docType} label="Type" onChange={e => setDocType(e.target.value)}>
                  {Object.entries(TYPE_LABELS).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={handleUpload}
                disabled={uploadDocument.isPending}
                startIcon={uploadDocument.isPending ? <CircularProgress size={16} color="inherit" /> : <UploadIcon />}
              >
                Upload
              </Button>
            </>
          )}
        </Stack>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {isLoading ? (
          <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
        ) : documents.length > 0 ? (
          <List>
            {documents.map(doc => (
              <ListItem
                key={doc._id}
                divider
                secondaryAction={
                  <Stack direction="row" spacing={1}>
                    <IconButton
                      edge="end"
                      component="a"
                      href={getDocumentUrl(doc.filename)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <DownloadIcon />
                    </IconButton>
                    <IconButton edge="end" onClick={() => handleDelete(doc._id)} color="error">
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                }
              >
                <ListItemIcon><FileIcon /></ListItemIcon>
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight="medium">{doc.name}</Typography>
                      <Chip size="small" label={TYPE_LABELS[doc.type] || doc.type} />
                    </Box>
                  }
                  secondary={`${formatSize(doc.sizeBytes)} • Uploaded ${new Date(doc.createdAt).toLocaleDateString('en-GB')}`}
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body1" color="text.secondary" textAlign="center" py={4}>
            No documents uploaded yet
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default DocumentsPanel;
