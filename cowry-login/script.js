
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

// Your verified Firebase configuration keys
const firebaseConfig = {
  apiKey: "AIzaSyDin_imbxscsw4LO0CqzUaP9BSG-jYAWG8",
  authDomain: "cowry-projectl2.firebaseapp.com",
  projectId: "cowry-projectl2",
  storageBucket: "cowry-projectl2.firebasestorage.app",
  messagingSenderId: "1083618525790",
  appId: "1:1083618525790:web:80d234edc963cf11ca6acf"
};

// Initialize Firebase Core & Auth services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ⚠️ Path from cowry-login/ up and over to cowr-sign up/dashboard.html

const DASHBOARD_URL = "../cowr-sign up/dashboard.html";

// Select DOM HTML Elements
const emailInput = document.getElementById('emailInput');
const passwordInput = document.getElementById('passwordInput');
const btnSignin = document.getElementById('btnSignin');
const btnGoogle = document.getElementById('btnGoogle');
const btnApple = document.getElementById('btnApple');
const messageBox = document.getElementById('messageBox');

// Helper function to update the screen status messages smoothly
function showMessage(text, isError = true) {
  messageBox.textContent = text;
  messageBox.style.color = isError ? "#dc2626" : "#16a34a"; // Red for error, Green for success
}

// Saves the user's identity so the dashboard's "Welcome" and avatar work,
// then redirects to the dashboard.
function saveIdentityAndRedirect(name, email) {
  localStorage.setItem('userName', name || (email ? email.split('@')[0] : 'User'));
  localStorage.setItem('userEmail', email || '');
  setTimeout(() => { window.location.href = DASHBOARD_URL; }, 1200);
}

// ==========================================
// ONCLICK: Email & Password Sign In
// ==========================================
btnSignin.addEventListener('click', () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage("Please fill out both email and password fields.");
    return;
  }

  btnSignin.textContent = "Signing In...";
  btnSignin.disabled = true;

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      showMessage("Welcome back! Redirecting...", false);
      saveIdentityAndRedirect(userCredential.user.displayName, userCredential.user.email);
    })
    .catch((error) => {
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        showMessage("Incorrect email or password credentials.");
      } else if (error.code === 'auth/invalid-email') {
        showMessage("Please provide a properly formatted email address.");
      } else {
        showMessage(`Error: ${error.message}`);
      }
    })
    .finally(() => {
      btnSignin.textContent = "Sign in";
      btnSignin.disabled = false;
    });
});

// ==========================================
// ONCLICK: Google Provider Sign In
// ==========================================
btnGoogle.addEventListener('click', () => {
  const googleProvider = new GoogleAuthProvider();

  signInWithPopup(auth, googleProvider)
    .then((result) => {
      showMessage(`Signed in successfully as ${result.user.displayName}!`, false);
      saveIdentityAndRedirect(result.user.displayName, result.user.email);
    })
    .catch((error) => {
      showMessage(`Google Sign-In Failed: ${error.message}`);
    });
});

// ==========================================
// ONCLICK: Apple Provider Sign In
// ==========================================
btnApple.addEventListener('click', () => {
  const appleProvider = new OAuthProvider('apple.com');
  appleProvider.addScope('email');
  appleProvider.addScope('name');

  signInWithPopup(auth, appleProvider)
    .then((result) => {
      showMessage("Signed in safely via Apple Authentication!", false);
      saveIdentityAndRedirect(result.user.displayName, result.user.email);
    })
    .catch((error) => {
      showMessage(`Apple Sign-In Failed: ${error.message}`);
    });
});