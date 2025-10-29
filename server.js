const express = require("express");
const path = require("path");
const fs = require("fs");
const Database = require("better-sqlite3");

const app = express();
const PORT = process.env.PORT || 3000;

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "pollock-gallery.db");
const db = new Database(dbPath);

db.exec(`
    CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
`);

const insertMessage = db.prepare(`
    INSERT INTO contact_messages (name, email, message)
    VALUES (@name, @email, @message)
`);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname)));

app.post("/api/contact", (req, res) => {
    const { name, email, message } = req.body || {};

    if (!name || !email || !message) {
        return res.status(422).json({
            success: false,
            error: "Все поля формы обязательны для заполнения.",
        });
    }

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedMessage = String(message).trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
        return res.status(422).json({
            success: false,
            error: "Пожалуйста, заполните все поля перед отправкой.",
        });
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
        return res.status(422).json({
            success: false,
            error: "Введите корректный email.",
        });
    }

    try {
        insertMessage.run({
            name: trimmedName,
            email: trimmedEmail,
            message: trimmedMessage,
        });
    } catch (error) {
        console.error("Не удалось сохранить сообщение:", error);
        return res.status(500).json({
            success: false,
            error: "Произошла ошибка при сохранении. Попробуйте позже.",
        });
    }

    if (req.headers.accept && req.headers.accept.includes("text/html")) {
        res.redirect("/?status=success");
    } else {
        res.json({ success: true, message: "Сообщение сохранено. Спасибо!" });
    }
});

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
