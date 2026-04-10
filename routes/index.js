const Todo = require('../models/Todo');

module.exports = (app) => {

	app.get('/', async (req, res) => {

		if (req.user) {
			const todos = await Todo.find({ user: req.user._id });
			res.context.todos = todos;
		}
		
		res.render('index');

	});
	
}