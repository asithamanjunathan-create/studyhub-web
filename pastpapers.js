// POST /uploadPastPaper (multipart/form-data: file, title, department, year, subject, uploadedBy)
app.post('/uploadPastPaper', upload.single('file'), (req, res) => {
    const { title, department, year, subject, uploadedBy } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const newPaper = {
        id: Date.now().toString(),
        title,
        department,
        year,
        subject,
        uploadedBy,
        fileUrl: `http://localhost:3000/${req.file.path.replace(/\\/g, '/')}`,
        timestamp: new Date().toISOString()
    };
    pastPapers.push(newPaper);

    const note = {
        id: Date.now().toString() + '-note',
        message: `New past paper uploaded: ${title} (${department} - ${year})`,
        type: 'pastPaper',
        meta: { pastPaperId: newPaper.id },
        timestamp: new Date().toISOString()
    };
    notifications.unshift(note);

    io.emit('pastPaperUploaded', newPaper);
    io.emit('notification', note);

    res.json({ message: 'Past paper uploaded', pastPaper: newPaper });
});
