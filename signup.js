// Signup functionality
document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const signupBtn = document.getElementById('signupBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    // Check if user is already logged in
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            window.location.href = '/dashboard';
        }
    });

    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        // Hide previous messages
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        // Validate passwords match
        if (password !== confirmPassword) {
            errorMessage.textContent = 'Passwords do not match!';
            errorMessage.style.display = 'block';
            return;
        }

        // Validate password length
        if (password.length < 6) {
            errorMessage.textContent = 'Password must be at least 6 characters!';
            errorMessage.style.display = 'block';
            return;
        }

        // Disable button
        signupBtn.disabled = true;
        signupBtn.textContent = 'Creating Account...';

        try {
            // Create user with Firebase
            const userCredential = await firebase.auth().createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update profile with display name
            await user.updateProfile({
                displayName: name
            });

            // Save user to backend
            await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    uid: user.uid,
                    email: user.email,
                    displayName: name
                })
            });

            successMessage.textContent = 'Account created successfully! Redirecting...';
            successMessage.style.display = 'block';

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1500);

        } catch (error) {
            console.error('Signup error:', error);
            
            let errorText = 'Signup failed. Please try again.';
            
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorText = 'An account with this email already exists.';
                    break;
                case 'auth/invalid-email':
                    errorText = 'Invalid email address.';
                    break;
                case 'auth/weak-password':
                    errorText = 'Password is too weak. Use at least 6 characters.';
                    break;
            }
            
            errorMessage.textContent = errorText;
            errorMessage.style.display = 'block';
            
            signupBtn.disabled = false;
            signupBtn.textContent = 'Create Account';
        }
    });
});
