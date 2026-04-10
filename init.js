const express = require('express');
const nunjucks = require('nunjucks');
const cookieParser = require('cookie-parser');
const niv = require('node-input-validator');
const jwt = require('jsonwebtoken');
const klaw = require('klaw-sync');
const path = require('path');
const User = require('./models/User');

module.exports = (app) => {

	const nunjucksFileLoader = new nunjucks.FileSystemLoader('views', { noCache: true });
	const nunjucksEnvironment = new nunjucks.Environment(nunjucksFileLoader, { autoescape: true });
	nunjucksEnvironment.express(app);

	app.set('json spaces', 4);
	app.set('views', './views');
	app.set('view engine', 'njk');

	app.use(express.static('public'));
	app.use(express.json());
	app.use(express.urlencoded({ extended: true }));
	app.use(cookieParser());

	app.use(async (req, res, next) => {

		req.user = null;
		
		let authToken = req.cookies.authToken;
		if (!authToken) {
			const authHeader = req.headers['authorization'];
			authToken = authHeader && authHeader.split(' ')[1];
		}

		if (authToken) {
			let authTokenDecoded = null;
			try {
				authTokenDecoded = jwt.verify(authToken, process.env.JWT_SECRET);
				if (authTokenDecoded) {
					const authenticatedUser = await User.findById(authTokenDecoded.user);
					if (authenticatedUser) {
						req.user = authenticatedUser;
					}
				}
			} catch (err) { }
		}

		next();
		
	});

	app.use(async (req, res, next) => {

		res.context = {
			user: req.user,
		};

		res._render = res.render;
		
		res.render = (template) => {
			res._render(template + '.njk', res.context);
		}

		next();

	});

	app.use(async (req, res, next) => {

		req.validateInput = async (rules, messages = { }) => {

			const validation = new niv.Validator(req.body, rules, messages);
			await validation.check();

			validation.error = null;
			if (Object.values(validation.errors).length > 0) {
				validation.error = Object.values(validation.errors)[0].message;
			}

			return validation;

		}

		next();

	});

	// app.use(async (req, res, next) => {

	// 	if (!req.path.startsWith('/panel')) {
	// 		return next();
	// 	}

	// 	await require('./routes/panel/_init.js')(app, req, res, next);

	// });

	const routeFiles = klaw('./routes').map((file) => file.path);
	for (const file of routeFiles) {

		const fileName = path.basename(file);
		if (fileName.startsWith('_') || !fileName.endsWith('.js')) {
			continue;
		}

		try {
			require(`${file}`)(app);
		} catch (error) {
			console.log(error);
		}

	}

	// app.get('*', (req, res) => {
	// 	res.throw404();
	// });

	// const serviceFiles = klaw('./services').map((file) => file.path);
	// for (const file of serviceFiles) {

	// 	const fileName = path.basename(file);
	// 	if (fileName.startsWith('_') || !fileName.endsWith('.js')) {
	// 		continue;
	// 	}

	// 	try {
	// 		require(`${file}`)(app);
	// 	} catch (error) {
	// 		console.log(error);
	// 	}

	// }

}