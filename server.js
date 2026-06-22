const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// הגשת קבצים סטטיים מתיקיית ה-root
app.use(express.static(path.join(__dirname, '/')));

// מסלול ראשי
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// בדיקת בריאות עבור OpenShift
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', message: 'משחק פוקימון פעיל' });
});

// הפעלת השרת
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🎮 משחק פוקימון רץ על http://localhost:${PORT}`);
    console.log(`בדיקת בריאות: http://localhost:${PORT}/health`);
});

// טיפול בשגיאות
process.on('SIGTERM', () => {
    console.log('תהליך הופסק בנעימות');
    process.exit(0);
});
