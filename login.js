// Login functionality
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    // Check if user is already logged in
    firebase.auth().onAuthStateChanged((user) => {
        if (user) {
            window.location.href = '/dashboard';
        }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Hide previous messages
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';
        
        // Disable button
        loginBtn.disabled = true;
        loginBtn.textContent = 'Logging in...';

        try {
            // Sign in with Firebase
            const userCredential = await firebase.auth().signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Save user to backend
            await fetch('/api/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName
                })
            });

            successMessage.textContent = 'Login successful! Redirecting...';
            successMessage.style.display = 'block';

            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1500);

        } catch (error) {
            console.error('Login error:', error);
            
            let errorText = 'Login failed. Please try again.';
            
            switch (error.code) {
                case 'auth/user-not-found':
                    errorText = 'No account found with this email.';
                    break;
                case 'auth/wrong-password':
                    errorText = 'Incorrect password.';
                    break;
                case 'auth/invalid-email':
                    errorText = 'Invalid email address.';
                    break;
                case 'auth/user-disabled':
                    errorText = 'This account has been disabled.';
                    break;
            }
            
            errorMessage.textContent = errorText;
            errorMessage.style.display = 'block';
            
            loginBtn.disabled = false;
            loginBtn.textContent = 'Login';
        }
    });
});
