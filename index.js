/**
 *  MADE BY XEMAH
 *  https://xemah.com
 * 
**/

require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');

process.on('uncaughtException', console.error);
process.on('unhandledRejection', console.error);

mongoose.connect(process.env.MONGO_URI, {
	useNewUrlParser: true,
	useUnifiedTopology: true,
});

const app = express();
require('./init')(app);

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}...`));