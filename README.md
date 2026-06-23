# משחק סודוקו

אפליקציית סודוקו פשוטה בעברית עם שלוש רמות קושי: קל, בינוני וקשה.

## מה יש במשחק

- לוח סודוקו 9x9.
- בחירת רמת קושי.
- טיימר וספירת טעויות.
- בדיקת פתרון.
- כפתור רמז.
- תמיכה בהקלדה מהמקלדת ובכפתורי מספרים במסך.

## הרצה מקומית

אפשר לפתוח את `index.html` ישירות בדפדפן.

אם רוצים להריץ דרך Docker:

```bash
docker build -t sudoku-game .
docker run --rm -p 8080:8080 sudoku-game
```

לאחר מכן פותחים:

```text
http://localhost:8080
```

## פריסה ל-OpenShift

### בנייה

```bash
oc project YOUR_NAMESPACE
oc apply -f openshift/buildconfig.yaml
oc start-build sudoku-game --from-dir=. --follow
```

### פריסה

```bash
oc apply -f openshift/deployment.yaml
oc get route sudoku-game
```

הפקודה האחרונה תחזיר את כתובת המשחק.

## מבנה קבצים

```text
.
|-- app.js
|-- Dockerfile
|-- index.html
|-- nginx.conf
|-- openshift/
|   |-- buildconfig.yaml
|   `-- deployment.yaml
|-- README.md
`-- styles.css
```
