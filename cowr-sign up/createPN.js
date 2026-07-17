const createInputs = [
    document.getElementById('pinNo1'),
    document.getElementById('pinNo2'),
    document.getElementById('pinNo3'),
    document.getElementById('pinNo4')
];

// Group all the "Confirm PIN" inputs together
const confirmInputs = [
    document.getElementById('CpinNo1'),
    document.getElementById('CpinNo2'),
    document.getElementById('CpinNo3'),
    document.getElementById('CpinNo4')
];

const errorDisplay = document.getElementById('errMSG');

// --- 2. AUTO-FOCUS & BACKSPACE LOGIC ---
// Helper function to handle focus movement for any group of boxes
function setupPinAutoForward(inputsGroup) {
    inputsGroup.forEach((input, index) => {
        
        // STAGE 1: HARD BLOCK ON KEYDOWN (Stops non-numbers before they show up)
        input.addEventListener('keydown', (e) => {
            // Allow essential control keys (Backspace, Delete, Tab, Arrow keys)
            const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight'];
            if (allowedKeys.includes(e.key)) {
                // If it's backspace, keep your custom backward focus logic intact
                if (e.key === 'Backspace') {
                    errorDisplay.innerText = "";
                    if (input.value === "" && index > 0) {
                        inputsGroup[index - 1].value = "";
                        inputsGroup[index - 1].focus();
                    } else {
                        input.value = "";
                    }
                }
                return; // Let these keys work normally
            }

            // If the key pressed is NOT a number between 0 and 9, KILL the event completely
            if (!/[0-9]/.test(e.key)) {
                e.preventDefault(); 
            }
        });

        // STAGE 2: CLEANUP ON INPUT (Safety net for mobile auto-fills or pastes)
        input.addEventListener('input', () => {
            errorDisplay.innerText = ""; // Clear errors while they type
            
            // Instantly strip out any non-digits that managed to bypass keydown
            input.value = input.value.replace(/[^0-9]/g, '');

            // If a valid single digit is there, move focus forward smoothly
            if (input.value.length === 1 && index < inputsGroup.length - 1) {
                inputsGroup[index + 1].focus();
            }
        });
    });
}

// Apply the auto-focus logic to both sets of inputs
setupPinAutoForward(createInputs);
setupPinAutoForward(confirmInputs);


// --- 3. SUBMIT & VALIDATE PIN ACTION ---
window.btnCreatePin = function() {
    errorDisplay.innerText = ""; // Reset error message state

    // Gather the digits from the Create boxes and combine them into one string
    let createPinValue = "";
    createInputs.forEach(input => createPinValue += input.value.trim());

    // Gather the digits from the Confirm boxes
    let confirmPinValue = "";
    confirmInputs.forEach(input => confirmPinValue += input.value.trim());

    // Validation Check 1: Ensure all 4 digits are filled out in the first group
    if (createPinValue.length < 4) {
        errorDisplay.innerText = "Please complete your 4-digit PIN setup.";
        createInputs[0].focus();
        return;
    }

    // Validation Check 2: Ensure all 4 digits are filled out in the confirmation group
    if (confirmPinValue.length < 4) {
        errorDisplay.innerText = "Please confirm your PIN configuration.";
        confirmInputs[0].focus();
        return;
    }

    // Validation Check 3: Check if both PIN string sequences match perfectly
    if (createPinValue !== confirmPinValue) {
        errorDisplay.innerText = "PINs do not match. Please re-enter them.";
        
        // Clear out the confirmation boxes so they can try again easily
        confirmInputs.forEach(input => input.value = "");
        confirmInputs[0].focus();
        return;
    }

    // --- 4. SUCCESS HANDLING & LOCALSTORAGE ---
    const userEmail = localStorage.getItem('userEmail') || 'anonymous_user';

    const userProfile = {
        email: userEmail,
        securePin: createPinValue,
        createdAt: new Date().toISOString()
    };

    localStorage.setItem(userEmail, JSON.stringify(userProfile));
    localStorage.setItem('currentUser', JSON.stringify(userProfile));

    alert("🎉 PIN created successfully! Welcome to Cowrywise.");
};