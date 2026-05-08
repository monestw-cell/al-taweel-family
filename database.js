const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'family.db');
const db = new sqlite3.Database(dbPath);

// تهيئة جداول قاعدة البيانات
db.serialize(() => {
    // 1. جدول معلومات العائلة
    db.run(`CREATE TABLE IF NOT EXISTS about (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        history TEXT,
        origin TEXT,
        distribution TEXT
    )`);

    // 2. جدول أفراد العائلة (شجرة ودليل)
    db.run(`CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        details TEXT,
        parentId INTEGER,
        job TEXT,
        city TEXT,
        birthDateGregorian TEXT,
        birthDateHijri TEXT,
        age TEXT,
        birthPlace TEXT,
        wifeName TEXT,
        views INTEGER DEFAULT 0,
        image TEXT,
        FOREIGN KEY(parentId) REFERENCES members(id)
    )`);

    // 3. جدول الأخبار
    db.run(`CREATE TABLE IF NOT EXISTS news (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT,
        content TEXT,
        type TEXT,
        image TEXT
    )`, () => {
        db.run(`ALTER TABLE news ADD COLUMN image TEXT`, (err) => {});
        
        // حقن 10 أخبار وهمية لملء التصميم
        db.get("SELECT COUNT(*) as count FROM news", (err, row) => {
            if (row && row.count < 10) {
                const dummyNews = [
                    { t: "عقد قران الشاب أحمد محمد الطويل", ty: "congrats", i: "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600&q=80" },
                    { t: "حفل تخرج المهندس خالد الطويل من الجامعة", ty: "congrats", i: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&q=80" },
                    { t: "تجمع عائلي بمناسبة عيد الفطر المبارك", ty: "event", i: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=600&q=80" },
                    { t: "إطلاق الموقع الرسمي الجديد لعائلة الطويل", ty: "general", i: "https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?w=600&q=80" },
                    { t: "تكريم الحاج أبو محمد لجهوده في الإصلاح", ty: "general", i: "https://images.unsplash.com/photo-1473186505569-9c61870c11f9?w=600&q=80" },
                    { t: "رحلة شباب العائلة السنوية إلى العقبة", ty: "event", i: "https://images.unsplash.com/photo-1506869640319-fea1a2ab8e9d?w=600&q=80" },
                    { t: "بِسْمِ اللَّـهِ الرَّحْمَـٰنِ الرَّحِيمِ (يَا أَيَّتُهَا النَّفْسُ الْمُطْمَئِنَّةُ)", ty: "obituary", i: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=600&q=80" },
                    { t: "اجتماع اللجنة التحضيرية لصندوق العائلة", ty: "general", i: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&q=80" },
                    { t: "نجاح وتفوق أبناء العائلة في الثانوية العامة", ty: "congrats", i: "https://images.unsplash.com/photo-1494809610410-160faaed4de0?w=600&q=80" },
                    { t: "مشاركة العائلة في فعاليات المجتمع المحلي", ty: "general", i: "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=600&q=80" }
                ];
                
                const stmt = db.prepare("INSERT INTO news (title, date, content, type, image) VALUES (?, ?, ?, ?, ?)");
                dummyNews.forEach(n => {
                    stmt.run(n.t, "2023-10-15", "تفاصيل الخبر...", n.ty, n.i);
                });
                stmt.finalize();
            }
        });
    });

    // 4. جدول الصور
    db.run(`CREATE TABLE IF NOT EXISTS gallery (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        title TEXT
    )`);

    // إدخال البيانات الافتراضية إذا كانت الجداول فارغة
    db.get("SELECT COUNT(*) as count FROM about", (err, row) => {
        if (!err && row.count === 0) {
            console.log("إدخال البيانات الافتراضية...");
            
            // About
            db.run(`INSERT INTO about (history, origin, distribution) VALUES (?, ?, ?)`, 
                ["تعتبر عائلة الطويل من العائلات العريقة التي تمتد جذورها في المنطقة منذ مئات السنين. عرفت العائلة بالكرم والشجاعة وحسن الجوار.", 
                 "يعود أصل العائلة إلى شبه الجزيرة العربية، وتفرعت لاحقاً لتستقر في عدة دول عربية.", 
                 "تتواجد العائلة حالياً بشكل رئيسي في السعودية، الأردن، فلسطين، ومصر."]);

            // Members
            const stmt = db.prepare(`INSERT INTO members (id, name, details, parentId, job, city, birthDateGregorian, birthDateHijri, age, birthPlace, wifeName, views, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
            
            stmt.run(1, "الجد الأكبر: محمد الطويل", "مؤسس فرع العائلة، ولد عام ١٨٥٠ في نجد، وعُرف بالحكمة.", null, null, null, null, null, null, null, null, 0, null);
            stmt.run(2, "عبدالله بن محمد", "توفي عام ١٩٢٠ - كان تاجراً معروفاً", 1, null, null, null, null, null, null, null, 0, null);
            stmt.run(3, "أحمد بن محمد", "انتقل للعيش في الشام عام ١٩٠٠", 1, null, null, null, null, null, null, null, 0, null);
            
            stmt.run(4, "سالم بن عبدالله الطويل", "عميد العائلة حالياً - يقيم في الرياض", 2, "متقاعد", "الرياض", null, null, null, null, null, 150, null);
            stmt.run(5, "عمر بن عبدالله الطويل", "رجل أعمال - يقيم في جدة", 2, "رجل أعمال", "جدة", null, null, null, null, null, 120, null);
            stmt.run(6, "يوسف بن أحمد الطويل", "طبيب جراح - يقيم في عمان", 3, "طبيب جراح", "عمان", null, null, null, null, null, 200, null);
            stmt.run(7, "صالح بن أحمد الطويل", "أستاذ جامعي - يقيم في القدس", 3, "أستاذ جامعي", "القدس", null, null, null, null, null, 180, null);
            
            stmt.run(8, "السيد أبوالحمد مصطفى ناصر عطية", null, null, "مشرف ضباط جهاز الشيخ زايد", "مصر", "1976-9-9م", "الخميس 15 رمضان 1396", "49 عاماً 7 شهراً 22 يوماً", "مصر", "[1]السيدة نزهة أحمد حاسي أحمد الأغا 6:7-", 1268, "https://randomuser.me/api/portraits/men/32.jpg");
            
            stmt.finalize();

            // News
            db.run(`INSERT INTO news (title, date, content, type) VALUES ('تخرج الشاب خالد الطويل', '١٥ مايو ٢٠٢٤', 'نهنئ ابننا خالد بمناسبة تخرجه بتفوق.', 'congrats')`);
            db.run(`INSERT INTO news (title, date, content, type) VALUES ('الاجتماع العائلي السنوي', '١٠ يونيو ٢٠٢٤', 'سيقام الاجتماع السنوي في مدينة الرياض يوم الجمعة.', 'event')`);
            
            // Gallery
            db.run(`INSERT INTO gallery (url, title) VALUES ('https://images.unsplash.com/photo-1511895426328-dc8714191300?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 'الاجتماع السنوي')`);
        }
    });
});

module.exports = db;
