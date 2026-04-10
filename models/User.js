const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
	username: {
		type: String,
		required: true,
	},
	password: {
		type: String,
		required: true,
	},
},
{
	timestamps: true
});

userSchema.pre('save', async function(next) {
	if (this.isModified('password')) {
		const salt = bcrypt.genSaltSync(16);
		this.password = bcrypt.hashSync(this.password, salt);
	}

	next();
});

userSchema.methods.comparePassword = async function (password) {
	return bcrypt.compareSync(password, this.password);
};

userSchema.methods.getAuthToken = function () {
	return jwt.sign({
		user: this._id.toString(),
	}, process.env.JWT_SECRET, {
		expiresIn: '24h',
	});
};

module.exports = mongoose.model('User', userSchema);