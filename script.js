class Calculator {
  constructor(previousOperandElement, currentOperandElement, historyListElement) {
    this.previousOperandElement = previousOperandElement;
    this.currentOperandElement = currentOperandElement;
    this.historyListElement = historyListElement;
    this.history = [];
    this.clear();
  }

  clear() {
    this.currentOperand = '0';
    this.previousOperand = '';
    this.operation = undefined;
  }

  delete() {
    if (this.currentOperand === '0') return;
    if (this.currentOperand.length === 1) {
      this.currentOperand = '0';
    } else {
      this.currentOperand = this.currentOperand.toString().slice(0, -1);
    }
  }

  appendNumber(number) {
    if (number === '.' && this.currentOperand.includes('.')) return;
    if (this.currentOperand === '0' && number !== '.') {
      this.currentOperand = number.toString();
    } else {
      this.currentOperand = this.currentOperand.toString() + number.toString();
    }
  }

  chooseOperation(operation) {
    if (this.currentOperand === '') return;
    if (this.previousOperand !== '') {
      this.compute();
    }
    this.operation = operation;
    this.previousOperand = this.currentOperand;
    this.currentOperand = '';
  }

  compute() {
    let computation;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);
    if (isNaN(prev) || isNaN(current)) return;

    const calculationString = `${prev} ${this.operation} ${current}`;

    switch (this.operation) {
      case '+':
        computation = prev + current;
        break;
      case '-':
        computation = prev - current;
        break;
      case '*':
        computation = prev * current;
        break;
      case '÷':
        if (current === 0) {
          alert("Cannot divide by zero");
          this.clear();
          return;
        }
        computation = prev / current;
        break;
      default:
        return;
    }

    this.addHistory(calculationString, computation);
    this.currentOperand = computation;
    this.operation = undefined;
    this.previousOperand = '';
  }

  applySpecial(type) {
    let computation;
    const current = parseFloat(this.currentOperand);
    if (isNaN(current)) return;

    let calculationString = '';
    switch (type) {
      case 'sqrt':
        if (current < 0) {
          alert("Cannot calculate square root of negative number");
          return;
        }
        computation = Math.sqrt(current);
        calculationString = `√(${current})`;
        break;
      case 'percent':
        computation = current / 100;
        calculationString = `${current}%`;
        break;
      default:
        return;
    }

    this.addHistory(calculationString, computation);
    this.currentOperand = computation.toString();
  }

  addHistory(calculation, result) {
    const historyItem = {
      calculation: calculation,
      result: this.getDisplayNumber(result)
    };
    this.history.unshift(historyItem);
    this.updateHistoryUI();
  }

  updateHistoryUI() {
    this.historyListElement.innerHTML = '';
    this.history.forEach(item => {
      const div = document.createElement('div');
      div.classList.add('history-item');
      div.innerHTML = `
            <div class="history-item-calc">${item.calculation} =</div>
            <div class="history-item-result">${item.result}</div>
          `;
      this.historyListElement.appendChild(div);
    });
  }

  clearHistory() {
    this.history = [];
    this.updateHistoryUI();
  }

  getDisplayNumber(number) {
    const stringNumber = number.toString();
    const integerDigits = parseFloat(stringNumber.split('.')[0]);
    const decimalDigits = stringNumber.split('.')[1];
    let integerDisplay;
    if (isNaN(integerDigits)) {
      integerDisplay = '';
    } else {
      integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
    }
    if (decimalDigits != null) {
      return `${integerDisplay}.${decimalDigits}`;
    } else {
      return integerDisplay;
    }
  }

  updateDisplay() {
    this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand);
    if (this.operation != null) {
      this.previousOperandElement.innerText = `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
    } else {
      this.previousOperandElement.innerText = '';
    }
  }
}

const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-operation]');
const specialButtons = document.querySelectorAll('[data-special]');
const equalsButton = document.querySelector('[data-equals]');
const deleteButton = document.querySelector('[data-delete]');
const allClearButton = document.querySelector('[data-all-clear]');
const previousOperandElement = document.querySelector('[data-previous-operand]');
const currentOperandElement = document.querySelector('[data-current-operand]');
const historyListElement = document.querySelector('#history-list');

const calculator = new Calculator(previousOperandElement, currentOperandElement, historyListElement);

numberButtons.forEach(button => {
  button.addEventListener('click', () => {
    calculator.appendNumber(button.innerText);
    calculator.updateDisplay();
  });
});

operationButtons.forEach(button => {
  button.addEventListener('click', () => {
    calculator.chooseOperation(button.innerText);
    calculator.updateDisplay();
  });
});

specialButtons.forEach(button => {
  button.addEventListener('click', () => {
    calculator.applySpecial(button.dataset.special);
    calculator.updateDisplay();
  });
});

equalsButton.addEventListener('click', button => {
  calculator.compute();
  calculator.updateDisplay();
});

allClearButton.addEventListener('click', button => {
  calculator.clear();
  calculator.updateDisplay();
});

deleteButton.addEventListener('click', button => {
  calculator.delete();
  calculator.updateDisplay();
});

// UI Event Listeners for History
const historyPanel = document.getElementById('history-panel');
const historyToggle = document.getElementById('history-toggle');
const closeHistory = document.getElementById('close-history');
const clearHistoryBtn = document.getElementById('clear-history');

historyToggle.addEventListener('click', () => {
  historyPanel.classList.add('active');
});

closeHistory.addEventListener('click', () => {
  historyPanel.classList.remove('active');
});

clearHistoryBtn.addEventListener('click', () => {
  calculator.clearHistory();
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  if ((e.key >= 0 && e.key <= 9) || e.key === '.') {
    calculator.appendNumber(e.key);
  } else if (e.key === '+' || e.key === '-' || e.key === '*') {
    calculator.chooseOperation(e.key);
  } else if (e.key === '/') {
    calculator.chooseOperation('÷');
  } else if (e.key === 'Enter' || e.key === '=') {
    calculator.compute();
  } else if (e.key === 'Backspace') {
    calculator.delete();
  } else if (e.key === 'Escape') {
    calculator.clear();
  }
  calculator.updateDisplay();
});
