module.exports = (app) => {

	app.get('/api/user', async (req, res) => {

		if (!req.user) {
			return res.status(400).json({
				success: false,
				error: 'Unauthenticated',
			});
		}

		res.status(200).json({
			success: true,
			data: {
				user: req.user,
			},
		});

	});
	
}