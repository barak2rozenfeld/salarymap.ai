# 05 · SEO — מנוע הצמיחה

> 40% מהמאמץ. בלי תנועה אין צפיות, בלי צפיות אין פרסום, בלי פרסום אין עסק. **זה החלק הכי חשוב בפרויקט.**

## 1. האסטרטגיה בשורה אחת

לבנות **אלפי עמודים ממוקדי-כוונה (programmatic SEO)**, כל אחד עונה על שאילתה אמיתית שאנשים מחפשים בגוגל.

## 2. מיפוי כוונות חיפוש → עמודים

| מה אנשים מחפשים | תבנית URL | H1 |
|------------------|-----------|-----|
| "mechanical engineer salary" | `/salary/mechanical-engineer` | Mechanical Engineer Salary Around the World |
| "software engineer salary germany" | `/salary/software-engineer/germany` | Software Engineer Salary in Germany |
| "doctor vs teacher salary" | `/compare/doctor-vs-teacher` | Doctor vs Teacher: Salary Comparison |
| "cost of living switzerland" | `/cost-of-living/switzerland` | Cost of Living in Switzerland |
| "best country for nurses" | `/salary/nurse` (hero: quality of life) | Where Should a Nurse Live? |

> **כפל קומבינטורי:** N מקצועות × M מדינות × K מדדים = עשרות אלפי עמודים לגיטימיים — כל אחד דף נחיתה.

## 3. On-page SEO לכל עמוד

- **H1 כשאלה אנושית** (תואם לכותרת בגרף).
- **Title + meta description** ייחודיים ומתבניתיים.
- **פסקת סיכום טקסטואלית** שנוצרת אוטומטית מהנתונים (גוגל אוהב טקסט, לא רק גרף/תמונה).
- **טבלת נתונים** מתחת לגרף — תוכן אמיתי לאינדוקס.
- **Structured data (JSON-LD)** — סכמות `Dataset` / `FAQPage` / `Table` → סיכוי ל-rich results.
- **קישורים פנימיים** — "Explore other professions" + מדינות/מקצועות קשורים = חיזוק זחילה.
- **Canonical, hreflang** (אם יהיו שפות), **breadcrumbs**.

## 4. ביצועים = דירוג (Core Web Vitals)

- **SSG / סטטי** — העמודים נבנים מראש, נטענים מיידית. קריטי.
- יחידות פרסום עם מקום שמור → **CLS ≈ 0**.
- גרף קל, בלי ספריות ענק → **LCP/INP** מהירים.
- תמונות/פונטים מותאמים, lazy-load מתחת לקיפול.

## 5. תשתית אינדוקס

- `sitemap.xml` שנוצר אוטומטית מכל העמודים (מתעדכן ב-build).
- `robots.txt` תקין.
- Google Search Console מחובר מהיום הראשון.
- עמודים חדשים → הגשה אוטומטית ל-sitemap.

## 6. תנועה חברתית (הזרז)

כל גרף = **תמונת OG יפה שנוצרת אוטומטית** (Open Graph image per page). כשמשתפים ב-X/LinkedIn/Reddit → התמונה מושכת קליקים. ויזואליזציה יפה = viral-friendly = קישורים חוזרים (backlinks) = דירוג.

## 7. סיכונים לשים לב אליהם

- **Thin content / doorway pages** — גוגל מעניש עמודים ריקים. כל עמוד חייב ערך אמיתי (נתון ייחודי + תובנה), לא רק תבנית ריקה.
- **איכות נתונים** — נתון שגוי מתפשט לאלפי עמודים. הבדיקות ב-[04-data.md](./04-data.md) קריטיות.
- להתחיל ממוקד (נישה/מקצוע אחד מצוין) ולהתרחב — לא לשפוך 50K עמודים ריקים ביום הראשון.
