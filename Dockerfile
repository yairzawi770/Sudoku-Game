# שלב בנייה
FROM node:18-alpine

# הגדרת ספריית העבודה
WORKDIR /app

# העתקת package.json ו-package-lock.json (אם קיים)
COPY package*.json ./

# התקנת תלויות
RUN npm install --production

# העתקת כל קבצי הפרויקט
COPY . .

# חשיפת פורט
EXPOSE 3000

# בדיקת בריאות
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# הפעלת המשחק
CMD ["npm", "start"]
