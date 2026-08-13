const bcrypt = require('bcrypt');
const User = require('../models/userModel');

// Password validation
function isValidPassword(password) {

    // 6 characters
    if (password.length !== 6) {
        return false;
    }
    //one uppercase letter
    if (!/[A-Z]/.test(password)) {
        return false;
    }
    // one number
    if (!/[0-9]/.test(password)) {
        return false;
    }
    // At least one special character
    if (!/[^A-Za-z0-9]/.test(password)) {
        return false;
    }

    return true;
}

// Rwandan phone number validation
function isValidRwandaPhone(phone) {
    return /^07[89][0-9]{7}$/.test(phone);
}

// signup
exports.signup = async (req, res) => {
    try {
        const { name, phone, password, confirmPassword } = req.body;

        // Check fields
        if (!name || !phone || !password || !confirmPassword) {
            return res.send('Please fill in all fields.');
        }
        // Remove spaces from phone number
        const cleanPhone = phone.replace(/\s/g, '');

        // Validate phone
        if (!isValidRwandaPhone(cleanPhone)) {
            return res.send(
                'Invalid phone number. Please use a Rwandan number starting with 078 or 079.'
            );
        }

        // Validate password
        if (!isValidPassword(password)) {
            return res.send(
                'Password must be exactly 6 characters and contain at least one capital letter, one number and one special character.'
            );
        }

        // Confirm password
        if (password !== confirmPassword) {
            return res.send('Passwords do not match.');
        }

        // Check whether phone already exists
        User.findByPhone(cleanPhone, async (err, existingUser) => {

            if (err) {
                console.error(err);
                return res.send('Something went wrong.');
            }

            if (existingUser) {
                return res.send(
                    'An account with this phone number already exists.'
                );
            }

            // password
            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = {
                name: name,
                phone: cleanPhone,
                password: hashedPassword
            };

            User.create(newUser, (err) => {

                if (err) {
                    console.error(err);
                    return res.send('Could not create your account.');
                }

                // Log user in immediately
                req.session.user = {
                    name: name,
                    phone: cleanPhone
                };

                res.send('Account created successfully!');

            });

        });

    } catch (error) {

        console.error(error);
        res.send('Something went wrong.');

    }
};

// login
exports.login = async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.json({ success: false, message: 'Please enter your phone number and password.' });
        }

        const cleanPhone = phone.replace(/\s/g, '');

        if (!isValidRwandaPhone(cleanPhone)) {
            return res.json({ success: false, message: 'Invalid Rwandan phone number.' });
        }

        User.findByPhone(cleanPhone, async (err, user) => {
            if (err) {
                console.error(err);
                return res.json({ success: false, message: 'Something went wrong.' });
            }
            if (!user) {
                return res.json({ success: false, message: 'No account was found with this phone number.' });
            }

            const passwordMatch = await bcrypt.compare(password, user.password);
            if (!passwordMatch) {
                return res.json({ success: false, message: 'Incorrect password.' });
            }

            req.session.user = { name: user.name, phone: user.phone };
            res.json({ success: true, message: 'Login successful!', redirect: '/dashboard' });
        });

    } catch (error) {
        console.error(error);
        res.json({ success: false, message: 'Something went wrong.' });
    }
};

// forgot
exports.forgotPassword = async (req, res) => {

    try {
        const {
            phone,
            newPassword,
            confirmPassword
        } = req.body;

        if (!phone || !newPassword || !confirmPassword) {
            return res.send('Please fill in all fields.');
        }

        const cleanPhone = phone.replace(/\s/g, '');

        // Validate phone
        if (!isValidRwandaPhone(cleanPhone)) {
            return res.send(
                'Invalid Rwandan phone number.'
            );
        }

        // Validate new password
        if (!isValidPassword(newPassword)) {
            return res.send(
                'Password must be exactly 6 characters and contain at least one capital letter, one number and one special character.'
            );
        }

        // Confirm password
        if (newPassword !== confirmPassword) {
            return res.send('Passwords do not match.');
        }

        // Find account
        User.findByPhone(cleanPhone, async (err, user) => {

            if (err) {
                console.error(err);
                return res.send('Something went wrong.');
            }

            if (!user) {
                return res.send(
                    'No account was found with this phone number.'
                );
            }
            //  new password
            const hashedPassword = await bcrypt.hash(
                newPassword,
                10
            );

            User.updatePassword(
                cleanPhone,
                hashedPassword,
                (err) => {

                    if (err) {
                        console.error(err);
                        return res.send(
                            'Could not update your password.'
                        );
                    }

                    res.send(
                        'Password updated successfully. You can now login.'
                    );
                }
            );
        });

    } catch (error) {
        console.error(error);
        res.send('Something went wrong.');
    }
};