const UserModel = require('../models/user.model');
const bcrypt = require('bcrypt');

module.exports = {

	findByEmail: (email) => {
		return UserModel.findOne({ email: email.toLowerCase().trim() });
	},


	createUser: async ({ email, password, name }) => {
		const saltRounds = 10;
		const passwordHash = await bcrypt.hash(password, saltRounds);
		const user = new UserModel({ email: email.toLowerCase().trim(), passwordHash, name });
		return user.save();
	},

	
	verifyPassword: async (user, password) => {
		if (!user || !user.passwordHash) return false;
		return bcrypt.compare(password, user.passwordHash);
	}
};
