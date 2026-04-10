module.exports = (app) => {

	app.get('/register', async (req, res) => {

		if (req.user) {
			return res.redirect('/');
		}

		res.render('register');

	});
	
}