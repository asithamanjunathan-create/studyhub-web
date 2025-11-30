app.get('/syllabi', (req, res) => {
    // optional ?department=CSE returns only that department
    const { department } = req.query;
    if (department) return res.json(syllabi.filter(s => s.department === department));
    res.json(syllabi);
});

app.get('/pastPapers', (req, res) => {
    const { department } = req.query;
    if (department) return res.json(pastPapers.filter(p => p.department === department));
    res.json(pastPapers);
});

app.get('/notifications', (req, res) => {
    // return recent notifications
    res.json(notifications.slice(0, 50));
});
