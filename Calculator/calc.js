const readline = require('readline');

// Store history & variables
const history = [];
const variables = {};

// Safer calculator function
function Calculator(expr) {
  // allow digits, space, parentheses, decimal, + - * /, variables, and assignment
  if (!/^[0-9+\-*/().\s=a-zA-Z_]+$/.test(expr)) {
    throw new Error('Expression contains invalid characters.');
  }

  // Handle variable assignment (e.g., x = 5+2)
  if (expr.includes('=')) {
    const [varName, valueExpr] = expr.split('=').map(s => s.trim());
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(varName)) {
      throw new Error('Invalid variable name.');
    }
    const val = Calculator(valueExpr);
    variables[varName] = val;
    return val;
  }

  // Replace variables with their values
  let replaced = expr.replace(/[a-zA-Z_][a-zA-Z0-9_]*/g, (name) => {
    if (variables.hasOwnProperty(name)) {
      return variables[name];
    }
    throw new Error(`Unknown variable: ${name}`);
  });

  // Basic parentheses check
  let stack = [];
  for (let char of replaced) {
    if (char === '(') stack.push('(');
    else if (char === ')') {
      if (!stack.length) throw new Error('Mismatched parentheses.');
      stack.pop();
    }
  }
  if (stack.length) throw new Error('Mismatched parentheses.');

  // Evaluate without eval
  const result = Function(`"use strict"; return (${replaced})`)();

  // Handle invalid results
  if (!isFinite(result)) throw new Error('Invalid mathematical operation.');

  // Fix floating point precision (round to 6 decimals)
  return Math.round(result * 1e6) / 1e6;
}

// Create readline interface
const read = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: 'calc> '
});

console.log('Enhanced Calculator. Type an expression and press Enter.');
console.log('Commands: "history" (view past), "exit"/"quit" (leave)\n');
read.prompt();

read.on('line', (line) => {
  const input = line.trim();

  if (!input) { read.prompt(); return; }

  // Exit
  if (['exit', 'quit'].includes(input.toLowerCase())) {
    read.close();
    return;
  }

  // Show history
  if (input.toLowerCase() === 'history') {
    if (history.length === 0) console.log('No history yet.');
    else history.forEach((h, i) => console.log(`${i + 1}: ${h.expr} = ${h.result}`));
    read.prompt();
    return;
  }

  try {
    const result = Calculator(input);
    history.push({ expr: input, result });
    console.log('= ' + result);
  } catch (err) {
    console.log('Error: ' + err.message);
  }

  read.prompt();
}).on('close', () => {
  console.log('Ending! Goodbye.');
  process.exit(0);
});
