const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ASSETS_DIR = path.join(__dirname, "assets");
const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);

(async () => {
    const entries = await fs.promises.readdir(ASSETS_DIR, { withFileTypes: true });
    const sources = entries
        .filter((entry) => entry.isFile() && SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
        .map((entry) => entry.name);

    if (sources.length === 0) {
        console.log("Нет изображений формата jpg/png для конвертации — просто добавьте файлы в папку assets.");
        return;
    }

    for (const fileName of sources) {
        const absPath = path.join(ASSETS_DIR, fileName);
        const baseName = path.basename(fileName, path.extname(fileName));
        const outputPath = path.join(ASSETS_DIR, `${baseName}.webp`);

        try {
            await sharp(absPath)
                .rotate()
                .resize({ width: 1600, withoutEnlargement: true })
                .webp({ quality: 82 })
                .toFile(outputPath);

            console.log(`Сконвертировано: assets/${fileName} -> ${outputPath}`);
        } catch (error) {
            console.error(`Ошибка при обработке assets/${fileName}:`, error);
        }
    }
})();
