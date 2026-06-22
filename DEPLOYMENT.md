# 🎮 מדריך פרישת משחק פוקימון ב-OpenShift

## 📋 תיאור הפרויקט

משחק פוקימון אינטראקטיבי פשוט שנבנה עם:
- **Frontend**: HTML5, CSS3, JavaScript (ללא תלויות)
- **Backend**: Node.js + Express.js
- **Container**: Docker
- **Orchestration**: OpenShift/Kubernetes

## 📁 מבנה הפרויקט

```
pokemon-game/
├── index.html                      # ממשק המשחק
├── style.css                       # עיצוב
├── script.js                       # לוגיקת המשחק
├── server.js                       # שרת Node.js
├── package.json                    # תלויות Node.js
├── Dockerfile                      # הגדרות Docker
├── .dockerignore                   # קבצים שלא יעלו ל-Docker
├── openshift-deployment.yaml       # הגדרות OpenShift
└── DEPLOYMENT.md                   # מדריך זה
```

---

## 🚀 שלבי הפרישה

### שלב 1️⃣: הכנה מקומית (Local Machine)

#### 1.1 בדיקת דרישות מוקדמות:
```bash
# בדיקת Node.js
node --version  # אמור להיות v14 לפחות
npm --version

# בדיקת Docker
docker --version

# בדיקת OpenShift CLI (אם פורסים ב-OpenShift)
oc version  # או: oc login <your-cluster-url>
```

#### 1.2 התקנת תלויות מקומיות:
```bash
# עבור לתיקיית הפרויקט
cd pokemon-game

# התקן תלויות
npm install
```

#### 1.3 בדיקה מקומית (ב-Local):
```bash
# הפעל את השרת
npm start

# בדוק ב-Browser:
# http://localhost:3000
# או בדיקת בריאות:
# http://localhost:3000/health
```

---

### שלב 2️⃣: בנייה של Docker Image

#### 2.1 בנייה ב-Local:
```bash
# בנה את ה-Image
docker build -t pokemon-game:latest .

# בדיקה:
docker run -p 3000:3000 pokemon-game:latest
```

#### 2.2 Push ל-Registry (Docker Hub או Private Registry):
```bash
# התחברות ל-Docker Hub
docker login

# תיוג ה-Image
docker tag pokemon-game:latest <your-docker-hub>/pokemon-game:latest

# Push ל-Registry
docker push <your-docker-hub>/pokemon-game:latest
```

---

### שלב 3️⃣: פרישה ב-OpenShift

#### 3.1 התחברות ל-OpenShift:
```bash
# התחבר לאשכול
oc login <cluster-url>

# או: oc login https://your-openshift-cluster.com:6443

# בדיקת התחברות
oc whoami
```

#### 3.2 בדיקה מה כבר קיים:
```bash
# רשימת Projects
oc projects

# בדיקה אם pokemon-game קיים
oc get ns pokemon-game 2>/dev/null || echo "Namespace לא קיים עדיין"
```

#### 3.3 יצירת Namespace (תמונה מבודדת):
```bash
# דרך 1: עם oc
oc create namespace pokemon-game

# או דרך 2: עם kubectl
kubectl create namespace pokemon-game

# דרך 3: עם yaml
oc apply -f - <<EOF
apiVersion: v1
kind: Namespace
metadata:
  name: pokemon-game
EOF
```

#### 3.4 בחירת ה-Namespace:
```bash
# שימוש ב-namespace
oc project pokemon-game

# או עבור כל פקודה:
# oc -n pokemon-game <command>
```

#### 3.5 העלאת ה-Docker Image ל-OpenShift Registry (אופציונלי):

**אם משתמשים ב-Private Registry:**
```bash
# קבל את ה-URL של OpenShift Registry
oc registry info

# התחבר ל-Registry
docker login <registry-url>

# Tag את ה-Image
docker tag pokemon-game:latest <registry-url>/pokemon-game/pokemon-game:latest

# Push
docker push <registry-url>/pokemon-game/pokemon-game:latest
```

---

### שלב 4️⃣: פריסת היישום

#### 4.1 בדרך אחת - עם YAML:
```bash
# בדיקה של YAML (Optional - רק לוודא שאין שגיאות)
oc apply -f openshift-deployment.yaml --dry-run=client

# פרוס את כל הקבצים
oc apply -f openshift-deployment.yaml

# בדיקה שהכל נוצר בהצלחה
oc get all -n pokemon-game
```

#### 4.2 בדרך שנייה - בנייה ישירה מ-GitHub (Build Strategy):

**אם החיבור מ-Git:**
```bash
oc new-app --docker-image=<your-registry>/pokemon-game:latest \
  --name=pokemon-game \
  -n pokemon-game

# או אם יש Dockerfile ב-Git:
oc new-app https://github.com/<your-user>/Pokemon-game.git \
  --strategy docker \
  --name pokemon-game \
  -n pokemon-game
```

---

### שלב 5️⃣: בדיקת הפרישה

#### 5.1 בדיקת ה-Pod:
```bash
# רשימת ה-Pods
oc get pods -n pokemon-game

# תיאור Pod מפורט
oc describe pod <pod-name> -n pokemon-game

# Log של ה-Pod
oc logs <pod-name> -n pokemon-game

# follow log (זמן אמת)
oc logs -f <pod-name> -n pokemon-game
```

#### 5.2 בדיקת ה-Service:
```bash
# רשימת Services
oc get svc -n pokemon-game

# פרטי Service
oc describe svc pokemon-game -n pokemon-game
```

#### 5.3 בדיקת ה-Route:
```bash
# רשימת Routes
oc get routes -n pokemon-game

# פרטי Route
oc describe route pokemon-game -n pokemon-game

# קבל את ה-URL הממש
oc get route pokemon-game -o jsonpath='{.spec.host}' -n pokemon-game
```

#### 5.4 בדיקת בריאות היישום:
```bash
# תוך-Pod Port Forward לבדיקה מקומית
oc port-forward svc/pokemon-game 3000:80 -n pokemon-game

# בטאב אחר:
curl http://localhost:3000/health

# ב-Browser: http://localhost:3000
```

---

### שלב 6️⃣: גישה לאפליקציה

#### דרך 1: דרך ה-Route (ממש!)
```bash
# קבל את ה-hostname
oc get route pokemon-game -o jsonpath='{.spec.host}' -n pokemon-game

# עבור ל-Browser:
# http://<hostname-from-above>
```

#### דרך 2: Port-Forward (לבדיקה):
```bash
oc port-forward svc/pokemon-game 3000:80 -n pokemon-game
# http://localhost:3000
```

#### דרך 3: SSH לתוך Pod:
```bash
oc rsh <pod-name> -n pokemon-game
# בתוך ה-Pod:
curl http://localhost:3000
```

---

## 🔧 פעולות נוספות

### 3️⃣ עדכון הקוד ופרישה חדשה

```bash
# 1. עדכן את הקוד
# (עדכן את ה-files)

# 2. בנה Docker Image חדש
docker build -t pokemon-game:v2 .

# 3. Push ל-Registry
docker push <your-registry>/pokemon-game:v2

# 4. עדכן את Deployment ב-OpenShift
oc set image deployment/pokemon-game \
  pokemon-game=<your-registry>/pokemon-game:v2 \
  -n pokemon-game

# 5. בדוק את ה-Rollout
oc rollout status deployment/pokemon-game -n pokemon-game
```

### 🗑️ מחיקת הפרישה

```bash
# מחק את כל ה-Resources
oc delete namespace pokemon-game

# או מחק רק את ה-Deployment
oc delete deployment pokemon-game -n pokemon-game

# או פשוט מחק את ה-YAML
oc delete -f openshift-deployment.yaml
```

### 📊 ניטור ביצועים

```bash
# ראה CPU/Memory
oc top pods -n pokemon-game

# צפה בתיאור מלא
oc describe node <node-name>
```

### 🔍 Debug

```bash
# ראה Events
oc get events -n pokemon-game

# Log מפורט של Pod
oc logs <pod-name> -n pokemon-game --all-containers=true

# מה קרה בלפני זמן?
oc logs <pod-name> -n pokemon-game --previous

# Exec command בתוך Pod
oc exec <pod-name> -n pokemon-game -- cat /var/log/app.log
```

---

## 🎮 איך משחקים

1. **פתח את ה-Browser** לכתובת של המשחק
2. **בחר התקפה** מאחד מ-4 הכפתורים:
   - 💧 **מימי** (25 נזק)
   - 🔥 **אש** (20 נזק)
   - 🌿 **דשא** (22 נזק)
   - ⚡ **חשמל** (28 נזק)
3. **היריב תוקף** בחזרה באופן אוטומטי
4. **ניצחון** כשה-HP של היריב מגיע ל-0
5. **משחק חדש** - לחץ על "🔄 משחק חדש"

---

## 📝 הערות חשובות

| נושא | הערה |
|------|------|
| **Port** | ברירת מחדל הוא 3000, אך OpenShift יכול לשנות לכל port |
| **Replicas** | עכשיו יש 1 עותק, אפשר להגביר ב-openshift-deployment.yaml |
| **Resources** | זיכרון 128Mi-256Mi מספיק למשחק זה |
| **Health Check** | בדוק `/health` כדי לנטר תקינות |
| **Image Pull** | אם Pull fail, בדוק את הRegistry ו-Credentials |

---

## 🆘 בעיות נפוצות ופתרונות

### בעיה 1: ImagePullBackOff
```
פתרון:
- בדוק שה-Image קיים ב-Registry
- בדוק את Credentials
- בדוק ש-Image name נכון

oc describe pod <pod-name> -n pokemon-game  # לראות את השגיאה המלאה
```

### בעיה 2: Pod לא מתחיל
```
פתרון:
oc logs <pod-name> -n pokemon-game
oc describe pod <pod-name> -n pokemon-game
# בדוק שה-Port נכון, שה-resources מספיקים
```

### בעיה 3: Route לא נגיש
```
פתרון:
- בדוק ש-Route נוצר: oc get routes -n pokemon-game
- בדוק ש-Service קשור: oc describe route pokemon-game -n pokemon-game
- בדוק firewall/network policies
```

### בעיה 4: Service Connection Refused
```
פתרון:
# בדוק שה-Service מפנה לפוד הנכון
oc get endpoints -n pokemon-game

# בדוק שה-Pod מקשיב לפורט הנכון
oc port-forward pod/<pod-name> 3000:3000 -n pokemon-game
curl http://localhost:3000/health
```

---

## ✅ Checklist סיום

- [ ] Node.js modules התקינו בהצלחה
- [ ] המשחק רץ מקומית
- [ ] Docker Image נבנה בהצלחה
- [ ] התחברתי ל-OpenShift
- [ ] Namespace נוצר
- [ ] Deployment נוצר
- [ ] Pod רץ בהצלחה
- [ ] Service נוצר
- [ ] Route נוצר
- [ ] אני יכול לגשת למשחק דרך ה-URL

---

## 📚 קישורים שימושיים

- [OpenShift Documentation](https://docs.openshift.com)
- [Kubernetes Documentation](https://kubernetes.io/docs)
- [Node.js Documentation](https://nodejs.org/docs)
- [Docker Documentation](https://docs.docker.com)

---

## 🎉 סיום

כעת המשחק שלך רץ ב-OpenShift! 
משחק טוב! 🎮🐢🔥
