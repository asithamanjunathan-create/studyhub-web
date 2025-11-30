// POST /uploadMaterial (multipart/form-data: file, title, groupId, uploadedBy, version (optional))
app.post('/uploadMaterial', upload.single('file'), (req, res) => {
    const { title, groupId, uploadedBy, version } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const newMaterial = {
        id: Date.now().toString(),
        title,
        groupId,
        version: version || '1.0',
        uploadedBy,
        fileUrl: `http://localhost:3000/${req.file.path.replace(/\\/g, '/')}`,
        timestamp: new Date().toISOString()
    };
    materials.push(newMaterial);

    const note = {
        id: Date.now().toString() + '-note',
        message: `New material uploaded: ${title}`,
        type: 'material',
        meta: { materialId: newMaterial.id, groupId },
        timestamp: new Date().toISOString()
    };
    notifications.unshift(note);

    io.emit('materialUploaded', newMaterial);
    io.emit('notification', note);

    res.json({ message: 'Material uploaded successfully', material: newMaterial });
});
