import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const image = file => fileURLToPath(new URL('../public/images/' + file, import.meta.url));
const heading = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#f8f9fb"/>
<g font-family="Arial, sans-serif" font-weight="bold" fill="#11141b">
<text x="66" y="100" font-size="30">Вадим Родберг</text>
<text x="60" y="253" font-size="74" letter-spacing="-3">ИИ-ассистенты</text>
<text x="60" y="336" font-size="74" letter-spacing="-3">и интеграции</text>
<text x="60" y="419" font-size="74" letter-spacing="-3" fill="#204df5">для бизнеса</text>
<text x="66" y="551" font-size="27" font-weight="normal">Разработка и поддержка под ключ</text>
</g></svg>`);
const cube = await sharp(image('modules-1400.webp')).resize(548).png().toBuffer();
await sharp(heading).composite([{ input: cube, left: 615, top: 41 }]).png({ palette:true, colours:256 }).toFile(image('og.png'));
console.log('Open Graph preview updated.');
