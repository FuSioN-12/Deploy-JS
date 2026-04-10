const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
	content: {
		type: String,
		required: true,
	},
	user: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User',
		required: true,
	},
	isDone: {
		type: Boolean,
		default: false,
	}
},
{
	timestamps: true
});

module.exports = mongoose.model('Todo', todoSchema);