const output = document.getElementById("output");
const buttons = document.querySelectorAll('.num-btn');
const operatorButtons = document.querySelectorAll('.operator-btn');
const equals = document.getElementById("equals-btn");
const clear = document.getElementById("clear-btn");
const allButtons = document.querySelectorAll('button');
const grayOutput = document.getElementById('gray-output');

let runningTotal = null;
let lastOperation = null;
let waitingForNextNumber = false;
let currentDigits = 0;

const operations = {
  add: (a, b) => a + b,
  subtract: (a, b) => a - b,
  multiply: (a, b) => a * b,
  divide: (a, b) => a / b,
};

function resizeOutput() {
  const container = output.parentElement; // Assumes output is inside #calculator-container
  let fontSize = 80; // Start with your default font size
  let paddingTop = 0;
  output.style.fontSize = fontSize + 'px';
  output.style.paddingTop = paddingTop + 'px';
  output.style.whiteSpace = 'nowrap'; // Ensure single line

  // Reduce font size until text fits or minimum font size is reached
  while (output.scrollWidth > container.clientWidth - 40 && fontSize > 20) {
    fontSize -= 2;
    paddingTop += 2;
    output.style.fontSize = fontSize + 'px';
    output.style.paddingTop = paddingTop + 'px';
  }
}

async function flashWhite(input) {
  const originalColor = input.style.backgroundColor;
  input.style.backgroundColor = 'white';
  setTimeout(() => {
    input.style.backgroundColor = originalColor || '';
  }, 70);
}

allButtons.forEach(button => {
  button.addEventListener('click', () => {
    flashWhite(button);
  })
})

buttons.forEach(button => {
  button.addEventListener('click', () => {
    const value = button.textContent;

    // Prevent multiple decimals
    if (value === '.' && output.textContent.includes('.')) return;

    // Prevent multiple plus-or-minus (if you want to toggle sign, handle separately)
    if (value === '⁺⁄₋' && output.textContent.startsWith('-')) return;

    // Only allow up to 7 digits (excluding decimal and sign)
    if (currentDigits < 7 || value === '.' || value === '⁺⁄₋') {
      // Handle plus-or-minus toggle
      if (value === '⁺⁄₋') {
        if (output.textContent.startsWith('-')) {
          output.textContent = output.textContent.slice(1);
          grayOutput.textContent = grayOutput.textContent.slice(1);
        } else {
          output.textContent = '-' + (output.textContent !== '0' ? output.textContent : '');
          grayOutput.textContent = '-' + (grayOutput.textContent !== '0' ? grayOutput.textContent : '');
        }
        resizeOutput();
        output.style.fontSize = '80px';
        output.style.paddingTop = '0px';
        return;
      }

      // If starting new number or after operator, replace output
      if (output.textContent === "0") {
        output.textContent = value;
        grayOutput.textContent = value;
      } else if (waitingForNextNumber) {
        output.textContent = value;
        grayOutput.textContent += value;
        grayOutput.style.top = 201 - grayOutput.offsetHeight + 'px';
        waitingForNextNumber = false;
      } else {
        output.textContent += value;
        grayOutput.textContent += value;
        grayOutput.style.top = 201 - grayOutput.offsetHeight + 'px';
      }

      // Only increment digit count for numbers
      if (!isNaN(value)) {
        currentDigits++;
      }
      resizeOutput();
    }

    output.style.fontSize = '80px';
    output.style.paddingTop = '0px';
  });
});

operatorButtons.forEach(button => {
  button.addEventListener('click', () => {
    grayOutput.textContent += button.textContent
    grayOutput.style.top = 201 - grayOutput.offsetHeight + 'px';
    currentDigits = 0;
    const currentValue = Number(output.textContent);
    if (runningTotal === null) {
      runningTotal = currentValue;
    } else if (lastOperation) {
      runningTotal = operations[lastOperation](runningTotal, currentValue);
    }
    lastOperation = button.dataset.operation;
    output.textContent = runningTotal;
    waitingForNextNumber = true;
    resizeOutput();
  });
});

equals.addEventListener('click', () => {
  currentDigits = 0;
  if (lastOperation !== null && runningTotal !== null) {
    const currentValue = Number(output.textContent);
    runningTotal = operations[lastOperation](runningTotal, currentValue);
    output.textContent = runningTotal;
    lastOperation = null;
    waitingForNextNumber = true;
    resizeOutput();
  }
});

clear.addEventListener('click', () => {
  runningTotal = null;
  lastOperation = null;
  output.textContent = "0";
  grayOutput.textContent = '0';
  waitingForNextNumber = false;
  currentDigits = 0;
  output.style.fontSize = '80px';
  output.style.paddingTop = '0px';
  grayOutput.style.top = '165px'
});