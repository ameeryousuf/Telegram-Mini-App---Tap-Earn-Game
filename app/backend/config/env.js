const dotenv = require('dotenv');
dotenv.config();

const PORT = process.env.PORT;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;



module.exports = {
    PORT,
    TELEGRAM_BOT_TOKEN
}
