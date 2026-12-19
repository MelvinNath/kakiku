// Crossword puzzle data 
// ===========================================
// HOW TO MODIFY THIS PUZZLE:
// 1. To change clues: Edit the text in clues.across and clues.down objects
// 2. To change answers: Edit the text in answers.across and answers.down objects
//    (make sure answers match the grid layout)
// 3. To change the grid layout: Modify the grid and cellFilled arrays
//    - Numbers in grid represent the clue numbers
//    - Empty strings ('') mean the cell has no number
//    - true/false in cellFilled indicate whether a cell should be filled or empty
// ===========================================
// ini khusus lvl 1 

const T = true;
const F = false;

const puzzleData = {
  // Core puzzle data (grid layout with clue numbers)
  
  grid: [
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', 2, '', '', '', '', 6, '', '', '','','','',  '','','',  '', '', '',  ],
    ['',    1, '', '', '', 3, '', '', '', '', '','','','',  '','','',  '', '', '',   ],
    ['',    '','', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '',  ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  14,'','',  '', '', '', ],
    ['',    '', '', '', 7, '', '', '', 10 , '', 8, '','','',  '','','',  '', '', '', ],
    [ '',   '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', 11,'','','',  15,'','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    4, '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', 13,'','',12,  '','','',  '', '', '',  ],
    ['',    '', 5, '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', 9, '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
    ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],
     ['',    '', '', '', '', '', '', '', '', '', '','','','',  '','','',  '', '', '', ],

  ],
  
  // Whether each cell is filled or empty
  cellFilled: [
    [F,F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F],
    [F,F, T, F, F, F, F, T, F, F, F, F, F, F, F, F, F, F, F],
    [F,T, T, T, T, T, T, T, T, T, T, T, T, F, F, F, F, F, F],
    [F,F, T, F, F, T, F, T, F, F, F, F, F, F, F, F, F, F, F],
    [F,F, T, F, F, T, F, T, F, F, F, F, F, F, F, F, F, F, F],
    [F,F, T, F, F, T, F, F, F, F, F, F, F, F, T, F, F, F, F],
    [F,F, T, F, T, T, T, T, T, T, T, T, T, F, T, F, F, F, F],
    [F,F, F, F, F, T, F, F, T, F, T, F, F, F, T, F, F, F, F],
    [F,F, F, F, F, T, F, F, T, F, T, T, T, F, T, T, T, T, F],
    [F,F, F, F, F, F, F, F, T, F, T, F, F, F, T, F, F, F, F],
    [F,F, F, F, F, F, F, F, T, F, T, F, F, F, T, F, F, F, F],
    [F,T, T, T, T, T, T, T, T, F, T, F, F, F, T, F, F, F, F],
    [F,F, F, F, F, F, F, F, T, F, T, T, T, T, T, T, F, F, F],
    [F,F, T, T, T, T, T, T, T, F, T, F, F, T, F, F, F, F, F],
    [F,F, F, F, F, F, F, F, T, F, F, F, F, T, F, F, F, F, F],
    [F,F, T, T, T, T, T, T, T, T, T, T, F, T, F, F, F, F, F],
    [F,F, F, F, F, F, F, F, F, F, F, F, F, T, F, F, F, F, F],
    [F,F, F, F, F, F, F, F, F, F, F, F, F, T, F, F, F, F, F],
    [F,F, F, F, F, F, F, F, F, F, F, F, F, T, F, F, F, F, F],
  ],
  
  // The answers for each clue
  answers: {
    across: {
      1 : 'TRANSPARENCY',
      4 : 'DISCOUNT',
      5 :'PAYABLE',
      7 : 'LIABILITY',
      9 : 'ACCOUNTANT',
      11:'TAX',
      13:'SALARY',
      15:'DEBT',
    },
    down: {
       3: 'SERVICE',
       2: 'PROFIT',
       6: 'CASH',
       8: 'INTEREST', 
      10:'INVESTMENT',
      12:'ASSETS',
      14:'CREDITOR',
    }
  },
  
  // The clues for each answer
  clues: {
    across: {
      1: 'The principle requiring all parties in reconciliation to present data openly and honestly',
      7: 'An obligation that a company owes to someone else.',
      4:'A lower price given to a customer.',
      5:'Money that a company must pay to its suppliers.',
      9: 'The person responsible for keeping financial records of a business.',
      11:'Money paid to the government based on income or sales.',
      13:'Money paid regularly to employees for their work.',
      15:'Something that is borrowed, either money or goods.',
    },
    down: {
      2:'The amount of money left after paying all costs.',
      6 : 'Money and savings in the bank.',
      3 : 'A fee charged by the bank for processing account transactions',
      8 : 'The cost of borrowing money, usually shown as a percentage.',
      10 : 'allocation of resources, typically money, in order to generate income or profit over time',
      12: 'Owned items or property.',
      14:'A person or company that a business owes money to.',
    }
  }
};



