const fs = require('fs');
const path = require('path');

const deleteFile = filename => {
  if (!filename) {
    return;
  }
  const filePath = path.join(__dirname, '..', '..', 'uploads', 'students', filename);
  fs.promises.unlink(filePath).catch(() => {});
};

module.exports = { deleteFile };
