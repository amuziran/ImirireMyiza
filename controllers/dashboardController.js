const User = require('../models/userModel');
const Health = require('../models/healthModel');

// Calculate BMI from stored weight/height
function calculateBMI(weight, height) {

    const w = parseFloat(weight);
    const h = parseFloat(height);

    if (!w || !h || w <= 0 || h <= 0) {
        return null;
    }

    const bmiValue = w / (h * h);
    const roundedBMI = bmiValue.toFixed(1);

    let category = '';
    let message = '';

    if (bmiValue < 18.5) {
        category = 'Underweight';
        message = 'Your BMI is below the normal adult range.';
    }
    else if (bmiValue < 25) {
        category = 'Normal weight';
        message = 'Your BMI is within the normal adult range.';
    }
    else if (bmiValue < 30) {
        category = 'Overweight';
        message = 'Your BMI is above the normal adult range.';
    }
    else if (bmiValue < 35) {
        category = 'Obesity Class I';
        message = 'Your BMI falls within the obesity range.';
    }
    else {
        category = 'Obesity Class II/III';
        message = 'Your BMI falls within a higher obesity range.';
    }

    return {
        bmi: roundedBMI,
        category: category,
        message: message
    };
}

// Display dashboard
exports.dashboard = (req, res) => {

    if (!req.session.user) { return res.redirect('/'); }

    User.findByPhone(req.session.user.phone, (err, user) => {
        if (err) {
            console.error(err);
            return res.send('Something went wrong.');
        }
        if (!user) {
            return res.redirect('/');
        }

        // Health data lives in its own collection (healthData.db),
        // separate from login credentials, keyed by phone (userId).
        Health.findByUserId(user.phone, (err, health) => {
            if (err) {
                console.error(err);
                return res.send('Something went wrong.');
            }

            // Attach onto user so the mustache template's
            // {{user.healthData.*}} references keep working
            // without any changes to the view.
            user.healthData = health || {};

            // Compute BMI here so it's available right away on login,
            // not only after the form is submitted client-side.
            let bmiData = null;
            if (user.healthData.weight && user.healthData.height) {
                bmiData = calculateBMI(user.healthData.weight, user.healthData.height);
            }

            res.render('dashboard', {
                user: user,
                bmiData: bmiData
            });
        });
    });
};

// Save health information
exports.saveHealthData = (req, res) => {

    if (!req.session.user) {
        return res.redirect('/');
    }

    const phone = req.session.user.phone;

    const healthData = {
        userId: phone,
        weight: req.body.weight || '',
        height: req.body.height || '',
        bloodPressure: req.body.bloodPressure || '',
        vitaminD: req.body.vitaminD || '',
        vitaminB12: req.body.vitaminB12 || '',
        iron: req.body.iron || '',
        cholesterol: req.body.cholesterol || '',
        fpg: req.body.fpg || '',
        calcium: req.body.calcium || '',
        magnesium: req.body.magnesium || '',
        rbc: req.body.rbc || '',
        rbs: req.body.rbs || ''
    };

    Health.update(
        phone,
        healthData,
        (err) => {
            if (err) {
                console.error(err);
                return res.send('Could not save your information.');
            }
            res.redirect('/dashboard');
        }
    );
};

// Logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error(err);
        }
        res.redirect('/');
    });
};