const User = require('../../models/User');

module.exports = (app) => {

	app.post('/api/register', async (req, res) => {

		const {
			username,
			password,
			passwordAgain,
		} = req.body;

		const validation = await req.validateInput({
			username: ['required', 'minLength:3', 'maxLength:16'],
			password: ['required', 'minLength:8', 'regex:(?=.*[a-z])(?=.*[A-Z])'],
			passwordAgain: ['required', 'same:password'],
		}, {
			'password.regex': 'The password must contain atleast one capital & one small letter.'
		});

		if (validation.error) {
			return res.status(400).json({
				success: false,
				error: Object.values(validation.errors)[0].message,
			});
		}

		const userWithSameUsername = await User.findOne({ username });
		if (userWithSameUsername) {
			return res.status(400).json({
				success: false,
				error: 'That username is already in use.',
			});
		}
		
		const user = await User.create({
			username,
			password,
		});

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