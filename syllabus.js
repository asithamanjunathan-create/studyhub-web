// POST /uploadSyllabus  (multipart/form-data: file, title, department, version, uploadedBy)
app.post('/uploadSyllabus', upload.single('file'), (req, res) => {
    const { title, department, version, uploadedBy } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const newSyllabus = {
        id: Date.now().toString(),
        title,
        department,
        version: version || '1.0',
        uploadedBy,
        fileUrl: `http://localhost:3000/${req.file.path.replace(/\\/g, '/')}`,
        timestamp: new Date().toISOString()
    };
    syllabi.push(newSyllabus);

    // Create a notification
    const note = {
        id: Date.now().toString() + '-note',
        message: `New syllabus uploaded: ${title} (${department})`,
        type: 'syllabus',
        meta: { syllabusId: newSyllabus.id },
        timestamp: new Date().toISOString()
    };
    notifications.unshift(note); // store newest first

    // Emit real-time
    io.emit('syllabusUploaded', newSyllabus);
    io.emit('notification', note);

    res.json({ message: 'Syllabus uploaded', syllabus: newSyllabus });
});
