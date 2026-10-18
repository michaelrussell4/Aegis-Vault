const fs = require('fs');

const html = fs.readFileSync('c:/Users/Mike/Documents/GitHub/Aegis Vault/index.html', 'utf8');

// Find LEVELS definition
const startIdx = html.indexOf('const LEVELS = [');
const endIdx = html.indexOf('// ============================================================================', startIdx);
const code = html.substring(startIdx, endIdx);

// Evaluate code in safe function
const fn = new Function(code + '\nreturn LEVELS;');
const levels = fn();

fs.writeFileSync('c:/Users/Mike/Documents/GitHub/Aegis Vault/tools/levels.json', JSON.stringify(levels, null, 2));
console.log('Successfully extracted ' + levels.length + ' levels.');
