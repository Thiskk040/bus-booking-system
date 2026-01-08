const fs = require('fs');
const path = require('path');
const axios = require('axios');

const images = [
    { name: 'chiangmai.jpg', url: 'https://picsum.photos/800/600' },
    { name: 'khonkaen.jpg', url: 'https://picsum.photos/800/600' },
    { name: 'chonburi.jpg', url: 'https://picsum.photos/800/600' },
    { name: 'korat.jpg', url: 'https://picsum.photos/800/600' }
];

const targetDir = path.join(__dirname, '../frontend/public/img');

if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

async function downloadImage(url, filename) {
    const filePath = path.join(targetDir, filename);
    const writer = fs.createWriteStream(filePath);

    try {
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'stream',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });

        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', resolve);
            writer.on('error', reject);
        });
    } catch (error) {
        console.error(`Error downloading ${filename}:`, error.message);
    }
}

async function main() {
    console.log('Downloading images to:', targetDir);
    for (const img of images) {
        console.log(`Downloading ${img.name}...`);
        await downloadImage(img.url, img.name);
    }
    console.log('Done.');
}

main();
