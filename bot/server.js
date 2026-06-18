const { Telegraf } = require("telegraf");
const dotenv = require('dotenv');
dotenv.config();

const TOKEN = process.env.BOT_TOKEN;
const bot = new Telegraf(TOKEN);
const express = require("express");
const app = express();
app.use(express.json());

const web_link = "https://kvantsarcadeappfrontend.vercel.app"; 
const community_link = "https://t.me/kvantsarcadetask"; 

bot.start(async (ctx) => {
  const chatId = ctx.message.chat.id;
  const userId = ctx.message.from.id;
  const startPayload = ctx.startPayload;

  const urlSent = `${web_link}`;
  console.log("I am 2", urlSent);

  ctx.replyWithMarkdown(`*Hey, Welcome to Kvants Mini App!*`, {
    reply_markup: {
      inline_keyboard: [
        [
          { 
            text: "👋 Start now!", 
            web_app: { url: web_link }
          }
        ],
        [
          { text: "Join our Community", url: community_link }
        ]
      ]
    }
  });
});

bot.launch();

// Express server for health check
app.get('/', (req, res) => {
  res.send('Bot is running');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
