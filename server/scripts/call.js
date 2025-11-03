const fs = require('fs');
const path = require('path');
const http = require('http');

const url = process.argv[2];
if (!url) {
  console.error('Usage: node scripts/call.js <url>');
  process.exit(1);
}

http.get(url, res => {
  let data = '';
  res.on('data', chunk => {
    data += chunk;
  });
  res.on('end', () => {
    const output = {
      status: res.statusCode,
      headers: res.headers,
      body: data,
    };
    const file = path.join(__dirname, '..', 'api-response.json');
    fs.writeFileSync(file, JSON.stringify(output, null, 2));
    console.log(`Wrote response to ${file}`);
  });
}).on('error', err => {
  console.error('Error:', err.message);
});
