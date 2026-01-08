const bcrypt = require('bcryptjs');

const args = process.argv.slice(2);
const command = args[0];

if (!command) {
    console.log('Usage:');
    console.log('  node password_tool.js hash <password>');
    console.log('  node password_tool.js verify <password> <hash>');
    process.exit(1);
}

async function run() {
    if (command === 'hash') {
        const password = args[1];
        if (!password) {
            console.error('Please provide a password to hash.');
            process.exit(1);
        }
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(password, salt);
        console.log(`\nPassword: ${password}`);
        console.log(`Hash:     ${hashed}`);
    }
    else if (command === 'verify') {
        const password = args[1];
        const hash = args[2];
        if (!password || !hash) {
            console.error('Please provide both password and hash to verify.');
            process.exit(1);
        }
        const isMatch = await bcrypt.compare(password, hash);
        console.log(`\nPassword: ${password}`);
        console.log(`Hash:     ${hash}`);
        console.log(`Match:    ${isMatch ? 'YES' : 'NO'}`);
    }
    else {
        console.log('Unknown command. Use "hash" or "verify".');
    }
}

run();
