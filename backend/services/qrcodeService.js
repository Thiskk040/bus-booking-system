const generatePayload = require('promptpay-qr');
const qrcode = require('qrcode');

exports.generatePromptPayQR = async (amount) => {
    const mobileNumber = '099-999-9999'; // Mock recipient
    const payload = generatePayload(mobileNumber, { amount });

    try {
        const qrImage = await qrcode.toDataURL(payload);
        return qrImage;
    } catch (err) {
        console.error('QR Code generation error:', err);
        throw err;
    }
};
