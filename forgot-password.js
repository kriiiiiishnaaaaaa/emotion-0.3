// Forgot Password functionality
document.addEventListener('DOMContentLoaded', () => {
    const forgotForm = document.getElementById('forgotForm');
    const resetBtn = document.getElementById('resetBtn');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;

        // Hide previous messages
        errorMessage.style.display = 'none';
        successMessage.style.display = 'none';

        // Disable button
        resetBtn.disabled = true;
        resetBtn.textContent = 'Sending...';

        try {
            // Send password reset email
            await firebase.auth().sendPasswordResetEmail(email);

            successMessage.textContent = 'Password reset email sent! Check your inbox.';
            successMessage.style.display = 'block';

            // Clear form
            forgotForm.reset();

            // Re-enable button after delay
            setTimeout(() => {
                resetBtn.disabled = false;
                resetBtn.textContent = 'Send Reset Link';
            }, 3000);

        } catch (error) {
            console.error('Password reset error:', error);
            
            let errorText = 'Failed to send reset email. Please try again.';
            
            switch (error.code) {
                case 'auth/user-not-found':
                    errorText = 'No account found with this email address.';
                    break;
                case 'auth/invalid-email':
                    errorText = 'Invalid email address.';
                    break;
            }
            
            errorMessage.textContent = errorText;
            errorMessage.style.display = 'block';
            
            resetBtn.disabled = false;
            resetBtn.textContent = 'Send Reset Link';
        }
    });
});
