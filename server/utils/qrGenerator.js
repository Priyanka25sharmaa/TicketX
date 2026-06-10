const QRCode = require('qrcode');

const generateQRString = (ticketData) => {
  // We simply return the JSON stringified data to be used in the frontend's qrcode.react
  return JSON.stringify(ticketData);
};

module.exports = { generateQRString };
