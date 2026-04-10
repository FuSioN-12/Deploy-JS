const Todo = require('../../models/Todo');

module.exports = (app) => {

	app.get('/api/todos', async (req, res) => {

		if (!req.user) {
			return res.status(400).json({
				success: false,
				error: 'Unauthenticated',
			});
		}

		const todos = await Todo.find({ user: req.user._id });

		res.status(200).json({
			success: true,
			data: {
				todos,
			},
		});

	});

	app.post('/api/todos', async (req, res) => {

		if (!req.user) {
			return res.status(400).json({
				success: false,
				error: 'Unauthenticated',
			});
		}

		const {
			content,
		} = req.body;

		const validation = await req.validateInput({
			content: ['required', 'minLength:3', 'maxLength:128'],
		});

		if (validation.error) {
			return res.status(400).json({
				success: false,
				error: Object.values(validation.errors)[0].message,
			});
		}

		const todo = await Todo.create({
			content,
			user: req.user._id,
		});

		res.status(200).json({
			success: true,
			data: {
				todo,
			},
		});

	});
	
}