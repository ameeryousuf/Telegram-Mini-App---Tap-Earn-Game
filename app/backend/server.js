const express = require('express');
const cors = require('cors');
const { PORT, TELEGRAM_BOT_TOKEN } = require('./config/env');
const axios = require('axios');
const { Telegraf } = require("telegraf");

const bot = new Telegraf(TELEGRAM_BOT_TOKEN);

const app = express();

app.use(express.json());
app.use(cors());

app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`)
})


app.get('/', (req, res) => {
    return res.status(200).json({
        message: 'Server is running fine!'
    });
});

app.get('/check-premium/:telegramId', async (req, res) => {
    try {
        const { telegramId } = req.params;

        const chatMember = await bot.telegram.getChatMember(telegramId, telegramId);

        const isPremium = chatMember?.user?.is_premium || false;

        return res.status(200).json({
            status: 'success',
            telegramId,
            isPremium
        });
    } catch (error) {
        console.error('Error fetching user info:', error);
        return res.status(500).json({ success: false, message: 'Server error or user not found' });
    }
});

app.post('/get-profile-photo', async (req, res) => {
    try {
        const { userId } = req.body;
        const profilePhotosResponse = await axios.get(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUserProfilePhotos`, {
            params: {
                user_id: userId,
                limit: 1
            }
        });

        const photos = profilePhotosResponse.data.result.photos;

        if (photos.length > 0) {
            const fileId = photos[0][0].file_id;

            const fileResponse = await axios.get(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getFile`, {
                params: { file_id: fileId }
            });

            const filePath = fileResponse.data.result.file_path;

            const profilePhotoUrl = `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${filePath}`;

            const imageResponse = await axios.get(profilePhotoUrl, {
                responseType: 'arraybuffer'
            });

            const imageBase64 = Buffer.from(imageResponse.data, 'binary').toString('base64');

            const contentType = imageResponse.headers['content-type'];

            return res.status(200).json({
                status: 'success',
                image: `data:${contentType};base64,${imageBase64}`
            });
        } else {
            return res.status(200).json({
                status: 'failed',
                message: "No photo found!"
            });
        }
    } catch (error) {
        console.error("Internal Server Error!", error);
        return res.status(500).json({
            status: 'failed',
            message: 'Internal Server Error!'
        });
    }
});

app.get('/api/utc-time', (req, res) => {
    try {
        const currentUTCTime = new Date().toISOString();

        res.status(200).json({
            success: true,
            utcTime: currentUTCTime
        });
    } catch (error) {
        console.error('Internal Server Error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error!'
        });
    }
});