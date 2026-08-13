const Datastore = require('nedb');

const db = new Datastore({
    filename: 'users.db',
    autoload: true
});

const User = {

    // Create a new user
    create: function(user, callback) {
        db.insert(user, callback);
    },

    // Find a user using their phone number
    findByPhone: function(phone, callback) {
        db.findOne({ phone: phone }, callback);
    },

    // Update a user's password
    updatePassword: function(phone, newPassword, callback) {
        db.update(
            { phone: phone },
            { $set: { password: newPassword } },
            {},
            callback
        );
    }
};

module.exports = User;