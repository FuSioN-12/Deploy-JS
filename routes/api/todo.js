const Todo = require('../../models/Todo');

module.exports = (app) => {

	app.patch('/api/todo/:id', async (req, res) => {

		const todoId = req.params.id;

		if (!req.user) {
			return res.status(400).json({
				success: false,
				error: 'Unauthenticated',
			});
		}

		let todo = null;
		try {
			todo = await Todo.findById(todoId);
		} catch (err) { }
		
		if (!todo) {
			return res.status(400).json({
				success: false,
				error: 'Todo not found.',
			});
		}
		
		const {
			content,
			isDone,
		} = req.body;

		const validation = await req.validateInput({
			content: ['minLength:3', 'maxLength:128'],
			isDone: ['boolean'],
		});

		if (validation.error) {
			return res.status(400).json({
				success: false,
				error: Object.values(validation.errors)[0].message,
			});
		}

		if (content) todo.content = content;
		if (isDone) todo.isDone = isDone;
		await todo.save();

		res.status(200).json({
			success: true,
			data: {
				todo,
			},
		});

	});

	app.delete('/api/todo/:id', async (req, res) => {

		const todoId = req.params.id;

		if (!req.user) {
			return res.status(400).json({
				success: false,
				error: 'Unauthenticated',
			});
		}

		let todo = null;
		try {
			todo = await Todo.findById(todoId);
		} catch (err) { }
		
		if (!todo) {
			return res.status(400).json({
				success: false,
				error: 'Todo not found.',
			});
		}

		await todo.delete();

		res.status(200).json({
			success: true,
			data: {
				todo,
			},
		});

	});
	
}