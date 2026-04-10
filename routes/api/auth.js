const User = require('../../models/User');

module.exports = (app) => {

	app.post('/api/auth', async (req, res) => {

		const {
			username,
			password,
		} = req.body;

		const validation = await req.validateInput({
			username: ['required'],
			password: ['required'],
		});

		if (validation.error) {
			return res.status(400).json({
				success: false,
				error: Object.values(validation.errors)[0].message,
			});
		}

		const user = await User.findOne({ username });
		if (!user) {
			return res.status(400).json({
				success: false,
				error: 'The username is invalid.',
			});
		}
		
		if (!await user.comparePassword(password)) {
			return res.status(400).json({
				success: false,
				error: 'The password is invalid.',
			});
		}

		const token = user.getAuthToken();

		res.status(200).json({
			success: true,
			data: {
				user,
				token,
			},
		});

	});
	
}