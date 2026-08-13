const Datastore = require('nedb');

const db = new Datastore({
    filename: 'healthData.db',
    autoload: true
});

const Health = {

    // Find health information for a user
    findByUserId: function(userId, callback) {
        db.findOne({ userId: userId }, callback);
    },

    // Create a new health record
    create: function(healthData, callback) {
        db.insert(healthData, callback);
    },

    // Update a user's health record.
    update: function(userId, healthData, callback) {
        db.update(
            { userId: userId },
            { $set: healthData },
            { upsert: true },
            callback
        );
    },

    // Delete a user's health record (optional — handy if you ever
    deleteByUserId: function(userId, callback) {
        db.remove({ userId: userId }, {}, callback);
    }
};

module.exports = Health;