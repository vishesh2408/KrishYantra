const fs = require('fs');
const content = fs.readFileSync('c:/Users/hp/Desktop/KrisYantra/frontend_web/src/context/LanguageContext.jsx', 'utf8');

let braceCount = 0;
for (let i = 0; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') braceCount--;
}

console.log('Brace sum:', braceCount);
if (braceCount !== 0) {
    console.log('UNBALANCED BRACES!');
} else {
    console.log('Braces are balanced.');
}
