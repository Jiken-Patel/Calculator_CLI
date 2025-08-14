
const readline = require('readline');  

function Calculator(expr) {
  // allow digits, space, parentheses, decimal and + - * /
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) {
    throw new Error('Expression contains invalid characters.');
  }
  // Evaluate like Eval() but without using eval
  return Function(`"use strict"; return (${expr})`)();
}

// Create a readline interface for user input/output in the terminal.
const read= readline.createInterface({    
  input: process.stdin,
  output: process.stdout,
  prompt: 'calc> '
});

console.log('Simple Calculator. Type an expression and press Enter.');
read.prompt();

read.on('line', (line) => {
  // Remove leading whitespace from user input
  const input = line.trim();

  // If input is empty, prompt again
  if (!input) { read.prompt(); return; }

  // user types 'exit' or 'quit', close the interface and end program
  if (input.toLowerCase() === 'exit' || input.toLowerCase() === 'quit') {
    read.close();
    return;
  }

  try {
    // Try to evaluate the user's expression safely
    const result = Calculator(input);
    // Print the result
    console.log('= ' + result);
  } catch (err) {
    // If evaluation fails, print error message
    console.log('Error:', err.message);
  }

  // Prompt for next input
  read.prompt();
}).on('close', () => {
  console.log('Ending!');
  process.exit(0);
}); 
