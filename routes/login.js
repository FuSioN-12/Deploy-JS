module.exports = (app) => {

	app.get('/login', async (req, res) => {

		if (req.user) {
			return res.redirect('/');
		}

		res.render('login');

	});
	
}