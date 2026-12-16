import type { TopView } from '../../store/usePatternForgeStore';
import type { LearningReference, ConceptDefinition } from '../../../shared/unifiedLearningContract';

export interface Lesson {
  id: string;
  title: string;
  requires: string[];
  view: TopView;
  goal: string;
  definition: ConceptDefinition;
  why: string;
  desi: string;
  example: string;
  language: 'Python' | 'SQL' | 'Terminal' | 'Model' | 'JavaScript';
  prediction: string;
  // Each frame explains one line or one state transition in the worked example.
  frames: [line: string, explanation: string][];
  result: string;
  deeper: string;
  debug: string;
  practice: string;
  transfer: string;
  reading: LearningReference;
}

const python = 'https://docs.python.org/3.12/';
const mdn = 'https://developer.mozilla.org/en-US/docs/';
const source = (title: string, url: string, guide: string): LearningReference => ({ title, url, guide });
export const lessons: Lesson[] = [
  {
    id: 'computer',
    title: 'How a computer runs a program',
    requires: [],
    view: 'os-internals',
    goal: 'Follow a saved instruction from a file to the screen.',
    definition: { term: 'Program', meaning: 'A sequence of instructions a computer can carry out.' },
    why: 'A calculator can add two numbers because software tells the physical parts, called hardware, what to do. Storage holds saved files even with the power off. Working memory (RAM) holds information in use. The processor (CPU) carries out machine instructions.',
    desi: 'Think of a dosa stall. The recipe book is storage, the counter is working space and the cook does the work. Unlike the cook, a processor needs exact instructions.',
    example: 'You open a saved calculator and enter 4 + 3. Follow the work through the computer.',
    language: 'Model',
    prediction: 'Which part can keep the saved calculator when power is off?',
    frames: [
      [
        'Storage → RAM',
        'The operating system, the software managing the machine, makes the needed program instructions available in working memory.',
      ],
      ['Input → 4, 3', 'The application reads two numbers and the addition sign.'],
      ['CPU → 4 + 3', 'The processor performs the requested addition.'],
      [
        'Display → 7',
        'The application asks the system to draw the answer. Displaying a result does not automatically save it.',
      ],
    ],
    result: 'Storage keeps the saved program. The calculated answer is 7.',
    deeper:
      'This is a simplified path. An operating system can load only the parts it needs. A processor also keeps small amounts of data very close by for fast access.',
    debug:
      'A file survives a restart but an unsaved edit disappears. The edit was only in working memory. Save it and reopen the file to check.',
    practice: 'Draw the same journey for 12 minus 5. Mark where 7 first appears and where you see it.',
    transfer:
      'A photo viewer shows an image after opening a file. Explain why closing the viewer leaves the file intact.',
    reading: source(
      'University of Wisconsin · Operating Systems, chapter 2',
      'https://pages.cs.wisc.edu/~remzi/OSTEP/intro.pdf',
      'Read the introduction about fetching and executing instructions. Save the examples in C for later.',
    ),
  },
  {
    id: 'files',
    title: 'Files, folders and the terminal',
    requires: ['computer'],
    view: 'languages',
    goal: 'Locate a file and explain a path without guessing.',
    definition: { term: 'Path', meaning: 'Directions to a file or folder, starting from a known location.' },
    why: 'A folder groups files. A terminal lets you give written instructions to a command reader called a shell. Like opening a folder in a window, the shell has a current location.',
    desi: 'A postal address names a city, a street and a house. A relative path is more like directions from a known chai shop. Change the starting point and the directions may fail.',
    language: 'Terminal',
    example:
      'In a fresh practice folder on macOS, Linux or Git Bash, run one line at a time. Use a new folder name if shop already exists.',
    prediction: 'Where will the final command say you are?',
    frames: [
      ['pwd', 'Print the current folder. Suppose it is /home/learner.'],
      ['mkdir shop', 'Make a folder called shop. Creating it does not move you inside.'],
      ['cd shop', 'Change your current location to that folder.'],
      ['pwd', 'Print the location again. Notice the extra part at the end.'],
    ],
    result: '/home/learner/shop in this example. Your starting path may differ.',
    deeper:
      'An absolute path starts from a root. A relative path starts here. A dot means the current folder and two dots mean its parent. The ending .py is a filename extension often used for Python source.',
    debug:
      'If cd reports no such folder, run pwd and ls to inspect your location and names. Check spelling and capital letters.',
    practice: 'Make a folder called receipts inside shop. Move into it and use cd .. to return.',
    transfer: 'From shop, describe the relative path to a file named april.txt inside receipts.',
    reading: source(
      'Software Carpentry · Navigating files and directories',
      'https://swcarpentry.github.io/shell-novice/02-filedir.html',
      'Follow the directory diagram and compare relative and absolute paths.',
    ),
  },
  {
    id: 'bits',
    title: 'Bits, bytes and text',
    requires: ['computer'],
    view: 'os-internals',
    goal: 'Decode four binary digits and explain how a letter becomes bytes.',
    definition: { term: 'Bit', meaning: 'A digit with two possibilities, 0 or 1. Eight bits form a byte.' },
    why: 'A device can represent information with two distinguishable states. In decimal, moving a digit left multiplies its place value by ten. In binary it multiplies it by two. A code called Unicode assigns numbers to text characters. UTF-8 is a rule for writing these numbers as bytes.',
    desi: 'Imagine coupons worth ₹8, ₹4, ₹2 and ₹1. Mark each used coupon with 1. Here you may use each coupon only once.',
    language: 'Model',
    example: 'Read 1011 as four switches. Start with a total of zero.',
    prediction: 'Which place contributes nothing?',
    frames: [
      ['1 × 8', 'Add eight. Total 8.'],
      ['0 × 4', 'Skip the fours place. Total 8.'],
      ['1 × 2', 'Add two. Total 10.'],
      ['1 × 1', 'Add one. Total 11.'],
    ],
    result: 'The fours place contributes zero. Binary 1011 equals decimal 11.',
    deeper:
      'Hexadecimal uses sixteen digits, 0–9 followed by A–F. Four bits fit one hexadecimal digit, so 1011 is B. The letter A has Unicode number 65 and the UTF-8 byte 01000001. Other characters can take several bytes.',
    debug:
      'The text “11” contains two characters. Its UTF-8 bytes are 49 and 49. A numeric value of eleven can fit in a single byte.',
    practice: 'Use the four place values to make 6 and 15. Check by adding the selected values.',
    transfer: 'Explain why limiting a message to ten bytes can allow fewer than ten visible characters.',
    reading: source(
      'Python · Unicode HOWTO',
      python + 'howto/unicode.html',
      'Read the introduction and UTF-8 section. Find the difference between a code point and an encoding.',
    ),
  },
  {
    id: 'hello',
    title: 'Write your first Python program',
    requires: ['files'],
    view: 'languages',
    goal: 'Run a file and predict two lines of output.',
    definition: {
      term: 'Interpreter',
      meaning: 'Software that runs instructions written in a programming language.',
    },
    why: 'Source code is text you can read and edit. An interpreter lets you run that text. A compiler translates code into another form. Python implementations can use both techniques.',
    desi: 'Imagine an announcer reading two train notices in order. Python also follows an order, but expects precise punctuation.',
    example:
      'Install Python 3.12 from python.org or use an existing installation. Open IDLE, choose File → New File, type these lines, save as welcome.py and select Run → Run Module (F5).',
    language: 'Python',
    prediction: 'Which marks around the words will appear in the output?',
    frames: [
      [
        'print("Welcome")',
        'Quotes enclose a string, a piece of text. The parentheses give that text to print, which displays it and moves to a new line.',
      ],
      [
        'print(4 + 3)',
        'Without quotes, the numbers and plus sign mean a calculation. Python adds first, then displays the result.',
      ],
    ],
    result: 'Welcome\n7',
    deeper:
      'You can also run python3 welcome.py from the same folder, or py -3.12 welcome.py on Windows. CPython translates the file to a simpler instruction form called bytecode and runs it.',
    debug:
      'If Python reports an unterminated string, match the opening quotation mark with a closing one. Use straight quotes in code.',
    practice: 'Put quotes around 4 + 3 and run again. Explain why you now see the plus sign.',
    transfer: 'Make a two-line receipt with a shop name and the sum of three prices.',
    reading: source(
      'Python 3.12 · IDLE',
      python + 'library/idle.html#run-menu-editor-window-only',
      'Look for Run Module. It checks the file before executing it.',
    ),
  },
  {
    id: 'variables',
    title: 'Variables, values and prices',
    requires: ['hello'],
    view: 'languages',
    goal: 'Calculate a subtotal and explain what the equals sign does.',
    definition: { term: 'Variable', meaning: 'A name that lets you refer to a value again.' },
    why: 'Writing a price once gives you one place to update it. A value has a type that determines the operations it supports. Here we use whole numbers, called integers.',
    desi: 'A kirana shop has a label for the price per packet. Changing that label affects the next calculation. It does not rewrite a receipt already printed.',
    example: 'Three notebooks cost 20 each. Work through the calculation in order.',
    language: 'Python',
    prediction: 'If the price changes after computing total, what prints?',
    frames: [
      ['price = 20', 'Give the number 20 the name price. Read the right side first.'],
      ['count = 3', 'Remember the number of notebooks separately.'],
      ['total = price * count', 'The star means multiply. Store the result of 20 times 3.'],
      ['price = 25', 'Reassign price. Python does not repeat earlier instructions.'],
      ['print(total)', 'Read the result already stored.'],
    ],
    result: '60',
    deeper:
      'Python evaluates the expression on the right, then binds the name on the left to the result. Spreadsheets can recalculate formulas automatically. An ordinary assignment runs only when execution reaches it.',
    debug:
      'Using "20" gives text. Multiplying it by 3 repeats the text as 202020. Remove the quotes to do arithmetic.',
    practice: 'Move the new price above the calculation and check that the result becomes 75.',
    transfer:
      'Write a fare calculator using a fixed fee of 10 plus 4 per kilometre. Check journeys of zero and five kilometres.',
    reading: source(
      'Python · Numbers and assignment',
      python + 'tutorial/introduction.html#numbers',
      'Try the width and height example, then change one value.',
    ),
  },
  {
    id: 'choices',
    title: 'Conditions and decisions',
    requires: ['variables'],
    view: 'languages',
    goal: 'Choose a delivery fee and test the exact boundary.',
    definition: { term: 'Boolean', meaning: 'A value with two possibilities, True or False.' },
    why: 'A program can follow different instructions depending on a comparison. The comparison produces a Boolean. An if statement uses it to choose a branch.',
    desi: 'A shop promises free delivery from ₹100. A ₹100 basket qualifies. A ₹99 basket misses by one rupee.',
    example: 'Orders of at least 100 ship free. Smaller orders cost 10 to ship.',
    language: 'Python',
    prediction: 'Which fee applies at exactly 100?',
    frames: [
      ['subtotal = 100', 'Start on the boundary so we can check the rule.'],
      [
        'if subtotal >= 100:',
        'Greater than or equal includes 100. The colon introduces the instructions for this branch.',
      ],
      ['    fee = 0', 'Indentation marks which lines belong inside a branch. This line runs.'],
      ['else:', 'The alternative applies only when the test is false.'],
      ['    fee = 10', 'Skip this line because the test was true.'],
      ['print(fee)', 'Back at the left margin, this runs after either branch.'],
    ],
    result: '0',
    deeper:
      'Use == to compare two values and = to assign. Combine rules with and when both must hold, or when either is enough. With an if/elif/else chain the first matching branch wins.',
    debug: 'Replacing >= with > charges a fee at 100. Check 99, 100 and 101 to catch the difference.',
    practice: 'Charge 5 for orders from 50 through 99 using elif. Predict the fees for 49, 50 and 100.',
    transfer: 'Make a ticket price rule for children under twelve and test ages 11, 12 and 13.',
    reading: source(
      'Python · if statements',
      python + 'tutorial/controlflow.html#if-statements',
      'Follow the indentation and find which cases use elif.',
    ),
  },
  {
    id: 'loops',
    title: 'Loops and a running total',
    requires: ['choices'],
    view: 'languages',
    goal: 'Trace the total after each visit to a price.',
    definition: { term: 'Loop', meaning: 'Instructions that repeat. One trip through them is an iteration.' },
    why: 'A receipt can have any number of lines. Square brackets hold an ordered list. A for loop gives each item a temporary name so one instruction can process the entire list.',
    desi: 'At a vegetable market, add each purchase to a running bill. Keep the subtotal from the previous stall.',
    example: 'A cart contains prices 20, 5 and 10. Write down the subtotal before you move to the next item.',
    language: 'Python',
    prediction: 'What is the subtotal just before the last item?',
    frames: [
      ['total = 0', 'Zero is the right sum when nothing has been processed.'],
      ['for price in [20, 5, 10]:', 'In turn, price means 20, then 5, then 10.'],
      [
        '    total = total + price',
        'Read the old total before replacing it. The three updates are 0 + 20, 20 + 5 and 25 + 10.',
      ],
      ['print(total)', 'The print is outside the loop, so only the final sum appears.'],
    ],
    result: '35',
    deeper:
      'Before the final item the subtotal is 25. After each iteration the total equals the sum of all items visited so far. Such a fact that stays true across iterations is a loop invariant.',
    debug:
      'Putting total = 0 inside the loop erases earlier purchases. Print inside the loop to see whether each subtotal includes the previous one.',
    practice: 'Change the list to [] and then [8, 8]. Check that the answers are 0 and 16.',
    transfer: 'Add only items priced at least 10. Combine a comparison inside the loop with a running sum.',
    reading: source(
      'Python · for statements',
      python + 'tutorial/controlflow.html#for-statements',
      'Watch how the name in the loop takes each value in order.',
    ),
  },
  {
    id: 'functions',
    title: 'Functions and the call stack',
    requires: ['loops'],
    view: 'languages',
    goal: 'Trace a call, its temporary names and its returned value.',
    definition: {
      term: 'Function',
      meaning: 'A named set of instructions that you can call with different inputs.',
    },
    why: 'A checkout and a receipt should calculate a line price in the same way. Define that operation once. Parameters are local names inside the definition. Arguments are the values you pass in.',
    desi: 'A tailor takes a measurement slip and returns a quote. Each order has its own slip. A computer also remembers where to continue when a call finishes.',
    example: 'Calculate the cost of three pens at 5 each, then add a delivery fee of 2.',
    language: 'Python',
    prediction: 'Does the function include the delivery fee?',
    frames: [
      ['def cost(price, count):', 'Define a function. The body waits for a call.'],
      ['    return price * count', 'When called, send the multiplication result to the caller.'],
      [
        'bill = cost(5, 3)',
        'Pause this line, create a temporary workspace with price 5 and count 3, return 15 and assign it to bill.',
      ],
      ['print(bill + 2)', 'The caller adds delivery after the call finishes.'],
    ],
    result: '17',
    deeper:
      'Each active call gets a frame holding local names and a place to resume. Frames form a stack. The most recent unfinished call returns first. The region where a name is visible is its scope.',
    debug:
      'Printing inside cost without returning leaves the caller with None. Adding 2 to None fails. Return the value and print at the outer level.',
    practice: 'Call cost twice and add the results. Explain why the second call can use a different price.',
    transfer:
      'Create a function that returns the delivery fee from the earlier lesson. Use it to calculate a complete bill.',
    reading: source(
      'Python · Defining functions',
      python + 'tutorial/controlflow.html#defining-functions',
      'Read how arguments enter a local scope and how return sends a value back.',
    ),
  },
  {
    id: 'collections',
    title: 'Lists, arrays and dictionaries',
    requires: ['loops'],
    view: 'languages',
    goal: 'Choose between finding a value by position and looking it up by name.',
    definition: { term: 'Index', meaning: 'A position number. In a Python list the first item is at index zero.' },
    why: 'Use a list to keep things in order. An array also lets you look up a position. A Python list can grow and hold different types. A dictionary associates a key with a value, such as a product name with a price.',
    desi: 'A numbered train seat suggests an index, while looking up a passenger by ticket number suggests a dictionary. Seat 1 corresponds to index 0 in this model.',
    language: 'Python',
    example: 'A cart stores product names in order. The price list stores a price for each name.',
    prediction: 'What name will cart[1] select?',
    frames: [
      ['cart = ["tea", "bread", "tea"]', 'The positions are 0, 1 and 2. Repeated values are allowed.'],
      ['prices = {"tea": 4, "bread": 8}', 'Each colon connects one key to its value.'],
      ['item = cart[1]', 'Position one is the second item, bread.'],
      ['print(prices[item])', 'Look up the key bread and display its price.'],
    ],
    result: '8',
    deeper:
      'An array of equal-size slots can locate a slot by multiplying its index by the slot size. A dictionary uses a computed number called a hash to narrow the search and checks equality to identify the key.',
    debug:
      'cart[3] goes past the last position. prices["milk"] raises a missing-key error. Use prices.get("milk") if a missing entry is expected and handle None.',
    practice: 'Loop over cart and add prices[item]. You should count tea twice and obtain 16.',
    transfer: 'Represent a contact directory. Explain what changes if two people share the same name.',
    reading: source(
      'Python · Data structures',
      python + 'tutorial/datastructures.html',
      'Compare the examples under lists and dictionaries. Find where each uses square brackets.',
    ),
  },
  {
    id: 'debug',
    title: 'Errors and small tests',
    requires: ['functions', 'collections'],
    view: 'languages',
    goal: 'Reproduce a failure, choose a policy and test the fix.',
    definition: {
      term: 'Test',
      meaning: 'An input, a result you expect and a comparison with what actually happened.',
    },
    why: 'An average is the sum divided by the number of observations. With an empty list the count is zero. Division by zero raises an error. Decide what a missing answer should mean before writing the fix.',
    desi: 'A class with no marks recorded has no average yet. A class where every student scored zero really has an average of zero.',
    example: 'Accept a list of numbers. Return None, a special missing value, when the list is empty.',
    language: 'Python',
    prediction: 'Which input should give zero, [] or [0]?',
    frames: [
      ['def mean(values):', 'Name the group of numbers values.'],
      ['    if len(values) == 0:', 'Count the values before dividing.'],
      ['        return None', 'Leave early for an empty list.'],
      ['    return sum(values) / len(values)', 'Only nonempty lists reach this division.'],
      ['assert mean([]) is None', 'In a normal test run, assert stops here if the condition fails.'],
      ['assert mean([0]) == 0', 'Test a real zero separately.'],
      ['print(mean([10, 20]))', 'Thirty divided by two is fifteen. Python / returns a decimal result here.'],
    ],
    result: '15.0',
    deeper:
      'When an unexpected error occurs, read the final line of the traceback for its type and message, then find the line in your code where it happened. Reduce the input until the problem is easy to see.',
    debug:
      'Checking if sum(values) == 0 confuses [0] with []. Check the count. Assertions can be disabled, so keep real input validation in ordinary code.',
    practice: 'Add a test for [-5, 5]. Work out why the expected result is zero.',
    transfer:
      'Design a policy for missing prices in [100, None, 200]. Explain why replacing None with zero changes the average.',
    reading: source(
      'Python · Errors and exceptions',
      python + 'tutorial/errors.html#exceptions',
      'Read the division-by-zero example from the last line upward.',
    ),
  },
  {
    id: 'memory',
    title: 'Two names, one object',
    requires: ['collections'],
    view: 'languages',
    goal: 'Predict which edits a second name can see.',
    definition: {
      term: 'Reference',
      meaning: 'A way to reach an object. Several names can refer to the same object.',
    },
    why: 'A list is mutable, meaning it can change after creation. Assigning that list to another name shares the object. Creating a separate list makes independent edits possible.',
    desi: 'Two friends share a link to a wedding guest list. A photocopy is a different list. Sharing a link does not produce a photocopy.',
    language: 'Python',
    example: 'Make a shopping list, give it a second name and save a copy.',
    prediction: 'Which list will still contain only tea?',
    frames: [
      ['cart = ["tea"]', 'Create the first list.'],
      ['other = cart', 'Both names now reach the same list.'],
      ['saved = cart.copy()', 'Create a new outer list containing the same item.'],
      ['other.append("rice")', 'Add rice to the shared list.'],
      ['print(cart, saved)', 'Read both lists side by side.'],
    ],
    result: "['tea', 'rice'] ['tea']",
    deeper:
      'A shallow copy shares nested objects. In CPython 3.12, losing the last strong reference often allows prompt cleanup. Cycles and other implementations can delay collection. Use a with block to close files at a known point.',
    debug:
      'Removing a name with del cart leaves the shared list reachable through other. Delete a label and trace all remaining references before assuming the object disappeared.',
    practice: 'Replace other = cart with other = cart.copy(). Predict both printed lists.',
    transfer:
      'Try copying a list containing another list. Change an inner element and draw which objects are shared.',
    reading: source(
      'Python · Objects, values and types',
      python + 'reference/datamodel.html#objects-values-and-types',
      'Find the CPython implementation detail about collection timing.',
    ),
  },
  {
    id: 'recursion',
    title: 'Recursion and stopping safely',
    requires: ['functions'],
    view: 'workspace',
    goal: 'Explain how a problem gets smaller and when the calls stop.',
    definition: {
      term: 'Recursion',
      meaning: 'A function solving a smaller version of its own problem by calling itself.',
    },
    why: 'To sum 1 through 3, keep 3 and ask for the sum through 2. Eventually there are no numbers left. The smallest case with a direct answer is the base case.',
    desi: 'Count a queue at a ticket counter by asking the next person how many are behind them. Everyone adds one while passing back the reply. The last person must know when to stop.',
    language: 'Python',
    example: 'For a small nonnegative whole number n, calculate the sum from 1 to n.',
    prediction: 'What must the call with zero return?',
    frames: [
      ['def total(n):', 'Each call remembers a different n.'],
      ['    if n == 0:', 'Check whether there is anything left to add.'],
      ['        return 0', 'The empty sum is zero. This stops the calls.'],
      [
        '    return n + total(n - 1)',
        'For 3, wait for 2, then 1, then 0. On return the partial sums are 0, 1, 3 and 6.',
      ],
      ['print(total(3))', 'The outer call receives the answer.'],
    ],
    result: '6',
    deeper:
      'Each call reduces n by one. There are n + 1 calls and up to n + 1 active frames. A loop can do the same additions without accumulating frames.',
    debug:
      'A negative input moves away from zero. Reject it before calling. Even valid large inputs can exceed the Python recursion limit.',
    practice: 'Draw the waiting calls and returned values for total(4).',
    transfer: 'Write a loop that returns the same result. Compare the amount of working space needed.',
    reading: source(
      'Harvard CS50 · Recursion',
      'https://cs50.harvard.edu/x/2025/notes/3/',
      'Find the recursion section. Draw one frame for each smaller call.',
    ),
  },
  {
    id: 'git',
    title: 'Save a project history with Git',
    requires: ['files', 'hello'],
    view: 'devops-cloud',
    goal: 'Distinguish editing, staging and committing a file.',
    definition: {
      term: 'Commit',
      meaning: 'A named point in a project’s history containing a snapshot and a message.',
    },
    why: 'Saving a file changes the working copy. Git lets you select a set of changes for one historical snapshot. GitHub hosts copies of repositories for collaboration.',
    desi: 'Imagine selecting photos for a family album. The selection is the staging area. A finished edition is a commit. Printing an edition does not send it to relatives.',
    example:
      'In a new practice folder containing only welcome.py, use an installed Git with your local author identity already configured.',
    language: 'Terminal',
    prediction: 'Will committing upload the file to GitHub?',
    frames: [
      ['git init', 'Start a local repository in this practice folder.'],
      ['git status', 'Check that welcome.py is untracked.'],
      ['git add welcome.py', 'Stage this version of the file.'],
      ['git diff --cached', 'Inspect the staged text. Press q if a viewer opens.'],
      ['git commit -m "Print a welcome message"', 'Save the staged version with a short explanation.'],
      ['git log -1', 'Display the newest local commit.'],
    ],
    result: 'One local commit. Nothing has been uploaded.',
    deeper:
      'A branch names a line of work. A remote is a named connection to another repository. A push updates a remote. A pull request on GitHub invites review.',
    debug:
      'If you edit after staging, the commit still contains the staged version. Use git diff to inspect later edits and deliberately stage the changes you want.',
    practice: 'Edit the greeting, inspect git diff and stage it. Compare the two diff commands.',
    transfer:
      'Plan two independent commits for a price calculator and its instructions. Explain what a reviewer would see.',
    reading: source(
      'Software Carpentry · Tracking changes',
      'https://swcarpentry.github.io/git-novice/04-changes.html',
      'Compare the three file states in the lifecycle diagram.',
    ),
  },
  {
    id: 'math',
    title: 'Growth, percentages and probability',
    requires: ['bits', 'variables'],
    view: 'ai-engineering',
    goal: 'Distinguish doubling, a percentage increase and a chance.',
    definition: {
      term: 'Logarithm',
      meaning: 'A question about powers. For example, how many times must you double 1 to reach 8?',
    },
    why: 'A graph shows how one quantity changes with another. Draw the day across the page and the number of purchases up the page. A percentage describes a share out of a hundred. Probability measures how likely an event is under a stated model.',
    desi: 'A stall starts with one customer. If every day brings twice as many customers, the counts go 1, 2, 4, 8. Real shops rarely keep doubling forever.',
    example:
      'On day three there are 8 customers. Two choose tea. Imagine choosing one customer uniformly, so each is equally likely.',
    language: 'Python',
    prediction: 'How many doublings are needed and what percentage chose tea?',
    frames: [
      ['customers = 2 ** 3', 'The double star means a power. Multiply 2 by itself three times to get 8.'],
      ['share = 2 / customers', 'Two of eight customers give a probability of 0.25 for this draw.'],
      ['print(share * 100)', 'Express the share per hundred.'],
    ],
    result: '25.0',
    deeper:
      'The base-two logarithm of 8 is 3. A rise from 4 to 8 is a 100% increase because the gain of 4 is divided by the starting 4. The observed tea share alone cannot guarantee the same share tomorrow.',
    debug:
      'The final count is 200% of the original count. The increase is only 100%. Subtract the original before dividing.',
    practice: 'Plot 1, 2, 4, 8 and 16. Label the number of doublings below each point.',
    transfer: 'If a search halves 16 possibilities each time, how many halvings leave one possibility?',
    reading: source(
      'OpenStax · Logarithmic functions',
      'https://openstax.org/books/college-algebra-2e/pages/6-3-logarithmic-functions',
      'Start with the conversion between exponential and logarithmic forms.',
    ),
  },
  {
    id: 'binary',
    title: 'Binary search',
    requires: ['collections', 'math', 'functions'],
    view: 'algorithms',
    goal: 'Find a target in sorted numbers by discarding impossible positions.',
    definition: {
      term: 'Search interval',
      meaning: 'The positions where the target might still be, including both ends in this example.',
    },
    why: 'Look in the middle of a dictionary. If your word comes later, everything up to that point is too early. The same logic works for numbers sorted from smallest to largest.',
    desi: 'A roll-number register sorted by number lets you skip whole pages. If it is sorted by name instead, a roll number tells you nothing about which way to turn.',
    language: 'Python',
    example:
      'Find 23 in [3, 7, 11, 15, 19, 23, 27]. Index 3 holds 15. Only indices 4 through 6 remain. Their middle is index 5.',
    prediction: 'Which index will you check after 3?',
    frames: [
      ['def find(values, target):', 'Use only sorted inputs. Return one matching index or −1 for a miss.'],
      ['    left = 0', 'Begin at the first index.'],
      ['    right = len(values) - 1', 'The final index is one less than the count.'],
      ['    while left <= right:', 'Repeat while at least one candidate remains.'],
      ['        mid = left + (right - left) // 2', 'Use whole-number division to choose the lower middle.'],
      ['        if values[mid] == target:', 'Compare the value at this index with the target.'],
      ['            return mid', 'Stop when they match.'],
      ['        if values[mid] < target:', 'When the middle is too small, earlier values are too small too.'],
      ['            left = mid + 1', 'Skip the checked middle and everything before it.'],
      ['        else:', 'The remaining possibility is a middle value above the target.'],
      ['            right = mid - 1', 'Exclude that position and all later ones.'],
      ['    return -1', 'An empty interval means every possible position was ruled out.'],
      ['print(find([3, 7, 11, 15, 19, 23, 27], 23))', 'Index 5 is the sixth item.'],
    ],
    result: '5',
    deeper:
      'If a match exists, a match remains inside the interval after each unsuccessful check. Each check at least halves the number of candidates. One million items need at most 20 checks. This is O(log n) time with constant-time indexing and O(1) extra space. For one query on unsorted data, a linear scan may be cheaper than sorting first.',
    debug:
      'Using left = mid may repeat the same index forever with two candidates. Always remove the position you just ruled out.',
    practice:
      'Try 18 and an empty list. Then find 7 in [7, 7, 7]. Explain why this version can return a later match.',
    transfer:
      'Modify the search to locate the first matching seat number. What must you remember when a match is found?',
    reading: source(
      'CP-Algorithms · Binary search',
      'https://cp-algorithms.com/num_methods/binary_search.html',
      'Compare the interval convention in the article with the inclusive boundaries here.',
    ),
  },
  {
    id: 'hash',
    title: 'Hash maps and repeat purchases',
    requires: ['collections', 'functions'],
    view: 'pattern-forge',
    goal: 'Count repeated values in one pass.',
    definition: {
      term: 'Hash map',
      meaning: 'A collection that uses a function of a key to help locate its associated value.',
    },
    why: 'Recounting every item for each purchase repeats work. Keep the count already seen for each name. A Python dictionary is one implementation of this idea.',
    desi: 'A tiffin service keeps one tally per customer. Two customers sharing a first name need distinct account IDs. A hash map also checks the actual key when two hashes lead to the same place.',
    example: 'Count products in the order tea, rice, tea.',
    language: 'Python',
    prediction: 'What is the old count just before the second tea?',
    frames: [
      ['counts = {}', 'An empty dictionary means no products have been seen.'],
      ['for item in ["tea", "rice", "tea"]:', 'Read each purchase once.'],
      [
        '    old = counts.get(item, 0)',
        'Get the previous count or use zero for a new item. The old counts are 0, 0 and 1.',
      ],
      ['    counts[item] = old + 1', 'Write the updated count back under the same key.'],
      ['print(counts)', 'The values count exactly the purchases processed so far.'],
    ],
    result: "{'tea': 2, 'rice': 1}",
    deeper:
      'With well-distributed hashes and bounded key costs, a lookup takes expected constant time. For n purchases and k distinct names this takes expected O(n) time and O(k) extra storage. A set suffices if you only need to know whether a name appeared.',
    debug:
      'Setting counts[item] = 1 every time loses repeats. In a duplicate detector, test membership before inserting the new value.',
    practice: 'Trace ["a", "a", "b", "a"] and check the counts add to four.',
    transfer: 'Find the first product bought twice. Return its name as soon as a previous count exists.',
    reading: source(
      'Python · Dictionaries',
      python + 'tutorial/datastructures.html#dictionaries',
      'Compare direct lookup with get when a key is absent.',
    ),
  },
  {
    id: 'objects',
    title: 'Objects and a shopping cart',
    requires: ['functions', 'memory'],
    view: 'ood',
    goal: 'Keep two carts independent and explain what a method changes.',
    definition: {
      term: 'Class',
      meaning: 'A definition for a kind of object. Each instance can keep its own data.',
    },
    why: 'An online shop needs many carts with the same operations. A method is a function associated with an object. Here add changes only the cart on which you call it.',
    desi: 'Each customer carries a separate basket at the bazaar. Sharing the design of the basket does not mean sharing its contents.',
    language: 'Python',
    example: 'Create two empty carts. Add a price of 8 to the first.',
    prediction: 'What will the second cart contain?',
    frames: [
      ['class Cart:', 'Define the kind of object.'],
      [
        '    def __init__(self):',
        'Python calls this method to initialize each new cart. self means that instance.',
      ],
      ['        self.total = 0', 'Give this instance a starting total.'],
      ['    def add(self, price):', 'Accept a new price.'],
      ['        self.total += price', 'Add to this instance’s previous total.'],
      ['a, b = Cart(), Cart()', 'Create separate objects.'],
      ['a.add(8)', 'Change only a.'],
      ['print(a.total, b.total)', 'Compare the two totals.'],
    ],
    result: '8 0',
    deeper:
      'Encapsulation groups data with the operations that maintain its rules. Keep validation in one place. If totals must stay nonnegative, check every operation that can change them.',
    debug:
      'Replacing b = Cart() with b = a shares one cart. A mutable list defined once on the class can also be shared unexpectedly.',
    practice: 'Add 2 to b and 3 to a. Predict both totals before printing.',
    transfer:
      'Design a library account with borrow and return methods. Which rule prevents returning a book twice?',
    reading: source(
      'Python · Classes',
      python + 'tutorial/classes.html#class-and-instance-variables',
      'Study the shared list example under class and instance variables.',
    ),
  },
  {
    id: 'sql',
    title: 'SQL tables and joins',
    requires: ['collections'],
    view: 'db-internals',
    goal: 'Predict the rows produced by matching a customer to orders.',
    definition: { term: 'Join', meaning: 'An operation pairing rows from two tables when a condition holds.' },
    why: 'A table has rows for records and columns for fields. Keep customer names in one place. Store the customer number on each order. SQL is a language for asking a database questions about these records.',
    desi: 'Match two delivery slips to the same kirana account. You get two matching pairs, even though the customer has only one account.',
    language: 'SQL',
    example:
      'Use the following self-contained query. WITH gives temporary names to two small tables. Customer 2 has no orders.',
    prediction: 'How many times will Mira appear?',
    frames: [
      [
        "WITH customers(id, name) AS (VALUES (1, 'Mira'), (2, 'Sam')),",
        'Each customer has a distinct identifier, or ID.',
      ],
      ['orders(id, customer_id) AS (VALUES (10, 1), (11, 1))', 'Orders 10 and 11 both refer to customer 1.'],
      ['SELECT c.name, o.id', 'Request two output columns, name and order ID.'],
      ['FROM customers AS c', 'Give customers the short name c.'],
      [
        'JOIN orders AS o ON c.id = o.customer_id',
        'Pair each customer with each matching order. An ordinary inner join excludes unmatched rows.',
      ],
      ['ORDER BY o.id;', 'Specify the order instead of relying on storage order.'],
    ],
    result: 'Mira 10\nMira 11',
    deeper:
      'A primary key identifies one row. A foreign key can require a corresponding row in another table. The example supplies data directly without imposing constraints. The database can choose index lookups, hashing or sorted streams to produce the same pairs.',
    debug:
      'Matching c.id to o.id compares two different kinds of identifier. Use the column that describes who placed the order.',
    practice:
      'Add order (12, 2) and predict the third row. Remove it and try LEFT JOIN to keep Sam with an empty order field.',
    transfer:
      'Design two tables for authors and their books. What extra table would you need to represent several authors per book?',
    reading: source(
      'PostgreSQL · Joins between tables',
      'https://www.postgresql.org/docs/current/tutorial-join.html',
      'Compare an inner join with the left outer join that keeps unmatched rows.',
    ),
  },
  {
    id: 'http',
    title: 'From a web address to a response',
    requires: ['computer', 'files'],
    view: 'full-stack',
    goal: 'Explain how a browser finds a server and asks for a page.',
    definition: {
      term: 'HTTP',
      meaning: 'Hypertext Transfer Protocol, the rules for sending a web request and interpreting its response.',
    },
    why: 'A browser is a client, the program asking for something. A server is the program responding. Each needs a way to locate the other, exchange information and describe success or failure.',
    desi: 'A courier first looks up the delivery address. Reaching the building does not mean a shop has the product you requested.',
    language: 'Model',
    example:
      'Suppose a browser needs https://shop.example/cart and has no cached answer. Follow one possible HTTP/1.1 path.',
    prediction: 'Could a server reply even if the page is missing?',
    frames: [
      [
        'DNS → address',
        'The Domain Name System looks up a network address for shop.example, an illustrative name.',
      ],
      [
        'TCP → connection',
        'Transmission Control Protocol provides an ordered stream of bytes. Connections can break.',
      ],
      [
        'TLS → protected channel',
        'Transport Layer Security lets the browser check the server identity and encrypt the exchange.',
      ],
      [
        'GET /cart',
        'Ask the server for a representation of the cart. Real HTTP/1.1 requests also include a protocol version and headers such as Host.',
      ],
      [
        'HTTP 200 → page',
        'A successful response can include HTML, the markup describing a page. The browser interprets it for display.',
      ],
    ],
    result: 'Yes. A missing page may produce HTTP 404. That response confirms that an HTTP server replied.',
    deeper:
      'Reusing a connection or a cached answer can skip steps. HTTP/3 uses QUIC instead of TCP. A transport acknowledgement alone cannot tell you whether an order was saved.',
    debug:
      'A name lookup error occurs before this request reaches the server. A 404 is an HTTP response. Check the host in the first case and the requested path in the second.',
    practice: 'Draw the messages for a missing product. Mark where the status code first becomes known.',
    transfer: 'Design a cart page that shows different messages when offline and when an item no longer exists.',
    reading: source(
      'MDN · Overview of HTTP',
      mdn + 'Web/HTTP/Guides/Overview',
      'Look at the request and response diagrams and locate the method, path and status.',
    ),
  },
  {
    id: 'retry',
    title: 'A checkout that survives retries',
    requires: ['http', 'sql'],
    view: 'system-design',
    goal: 'Explain how to retry an uncertain purchase without creating two orders.',
    definition: {
      term: 'Idempotency',
      meaning: 'Repeating the same operation has the same intended effect as doing it once.',
    },
    why: 'Your order may have succeeded even if the reply disappeared. A timeout means the client stopped waiting. The client needs a way to recognize the same purchase when it tries again.',
    desi: 'A rail ticket office can look up a booking reference after the printer fails. A new booking number could reserve a second seat.',
    language: 'Model',
    example:
      'Assume the service stores one record for each customer and request key. It commits the key, inventory update and order together or discards all three.',
    prediction: 'If the first reply is lost, should the retry use a new key?',
    frames: [
      ['Send key A, quantity 1', 'The server checks availability and records order 42 under A.'],
      ['Commit → reply lost', 'The database keeps the change. The customer sees a timeout.'],
      [
        'Retry key A, quantity 1',
        'The server finds the committed record and compares the request with the original.',
      ],
      ['Return order 42', 'The same purchase has one order. A different quantity under A would be rejected.'],
    ],
    result: 'Reuse A with identical inputs. A new key describes a different purchase.',
    deeper:
      'Concurrent requests need a uniqueness constraint or equivalent coordination. A transaction groups changes into one all-or-nothing operation. External payments and messages need their own retry protection. Define how long clients may reuse a key.',
    debug:
      'Checking for an existing key and inserting later without a constraint lets two requests both see an empty result. Test simultaneous attempts with the same key.',
    practice: 'Move the failure before the commit. Explain what the next attempt should observe.',
    transfer:
      'Design an email receipt worker that receives the same event twice. What would it remember, and what if the mail provider times out?',
    reading: source(
      'AWS Builders’ Library · Safe retries',
      'https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/',
      'Find how the client request identifier distinguishes retries from new requests.',
    ),
  },
  {
    id: 'delivery',
    title: 'Ship a change and recover',
    requires: ['git', 'http', 'debug'],
    view: 'devops-cloud',
    goal: 'Separate a code change, a built package and a release.',
    definition: {
      term: 'Deployment',
      meaning: 'Installing a version of an application into an environment where it can run.',
    },
    why: 'Even a working change can fail with real settings. A delivery pipeline repeats checks and records which package was deployed. A canary is a small first group that receives a new version while most people still use the old one.',
    desi: 'A bakery tests one batch before sending it to all branches. Unlike bread, software can often switch back quickly if the stored data is still compatible.',
    language: 'Model',
    example:
      'Simulate two versions of checkout. For this exercise, pause if more than 2 of 100 trial requests fail.',
    prediction: 'Would three failed requests stop this rollout?',
    frames: [
      ['Commit B → tests', 'Check an empty cart, a free item and an ordinary order.'],
      ['Build package B', 'Bundle the tested code and its dependencies. Give the package a stable identifier.'],
      [
        'Trial → 3 failures / 100',
        'Only the trial group uses B. Compare the observed failures with the example limit.',
      ],
      ['Pause → restore A', 'Route trial traffic to A, check recovery and investigate B before another release.'],
    ],
    result: 'Pause. Three is greater than the example limit of two.',
    deeper:
      'Continuous integration automates checks as work is combined. A container image packages a program and its environment. A container runs an image. A rollback needs compatible data, configuration and dependencies. Small samples may mislead, so compare with a control group.',
    debug:
      'A passing health check may only show that a process started. Also test a purchase using safe test data and monitor real error rates.',
    practice: 'Try 2 failures in 100. What else would you check before expanding the rollout?',
    transfer:
      'A new release removed a database column. Describe why the old application might fail and how you could phase the change.',
    reading: source(
      'Google SRE Workbook · Canarying releases',
      'https://sre.google/workbook/canarying-releases/',
      'Look for the comparison between the trial group and the unchanged group.',
    ),
  },
  {
    id: 'search',
    title: 'Find similar words with pairs',
    requires: ['collections', 'math'],
    view: 'fuzzy-search',
    goal: 'Calculate a similarity score by counting shared fragments.',
    definition: { term: 'Bigram', meaning: 'Two adjacent units, here two neighbouring characters.' },
    why: 'Exact matching misses spelling variations. Split words into pairs and compare the distinct pairs as sets. A set keeps one copy of each value. Jaccard similarity divides the number shared by the number present in either set.',
    desi: 'Compare two shopping lists by ticking shared items once and then counting all distinct items on both lists. Quantity is lost when you ignore repeats.',
    language: 'Python',
    example: 'Compare tea and team. Ignore spaces and use these lowercase words unchanged.',
    prediction: 'How many pairs do the words share?',
    frames: [
      ['a = {"te", "ea"}', 'The two overlapping pairs in tea.'],
      ['b = {"te", "ea", "am"}', 'Adding m introduces one new pair.'],
      ['shared = a & b', 'The intersection keeps te and ea.'],
      ['either = a | b', 'The union contains te, ea and am.'],
      ['print(round(len(shared) / len(either), 2))', 'Divide 2 by 3 and round to two decimal places.'],
    ],
    result: '0.67',
    deeper:
      'This measures overlap. Edit distance measures how many changes are needed. Two words with similar letters can have unrelated meanings. Repeated pairs matter for other metrics.',
    debug:
      'Two one-letter words both have empty bigram sets. Choose an explicit policy before dividing. One option is exact text comparison for such short inputs.',
    practice: 'Compute the score for cat and car by hand. Check which fragment is common.',
    transfer: 'Rank team and teak for the query tea. When scores tie, what extra signal could a shop use?',
    reading: source(
      'Scikit-learn · Jaccard score',
      'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.jaccard_score.html',
      'Look for the fraction comparing the intersection and union.',
    ),
  },
  {
    id: 'vectors',
    title: 'Vectors and cosine similarity',
    requires: ['math', 'collections', 'debug'],
    view: 'ai-engineering',
    goal: 'Explain how two unequal vectors can point in the same direction.',
    definition: {
      term: 'Vector',
      meaning:
        'An ordered list of numbers. Each position represents the same feature across the items being compared.',
    },
    why: 'Compare shoppers by counts of tea and rice. One buys twice as much but in the same proportions. Direction captures the mix while length records its scale.',
    desi: 'Two chai recipes can use different pot sizes with the same milk-to-water ratio. The ratio says nothing about sweetness if sugar was left out of the measurements.',
    language: 'Python',
    example:
      'Compare [3, 4] with [6, 8]. A dot product multiplies matching positions and adds the products. Length is the square root of the sum of squared entries.',
    prediction: 'Will doubling both coordinates change the direction?',
    frames: [
      ['from math import sqrt', 'Bring in the square root operation.'],
      ['dot = 3 * 6 + 4 * 8', 'Multiply matching entries and add 18 + 32 = 50.'],
      ['a = sqrt(3 ** 2 + 4 ** 2)', 'The first length is the square root of 25, which is 5.'],
      ['b = sqrt(6 ** 2 + 8 ** 2)', 'The second length is 10.'],
      ['print(dot / (a * b))', 'Divide 50 by the product of the lengths, also 50.'],
    ],
    result: '1.0',
    deeper:
      'Cosine similarity ranges from −1 to 1 for nonzero real vectors. A score of 1 means the directions coincide. It cannot establish identical meaning. Learned representations depend on their training data.',
    debug:
      'The zero vector has no direction. If either length is zero, report an unavailable score or use an explicit fallback before division.',
    practice: 'Compare [1, 0] with [0, 1]. Explain why the dot product is zero.',
    transfer:
      'Compare the same baskets by total item count. Which method better predicts how much packaging to order?',
    reading: source(
      'Scikit-learn · Cosine similarity',
      'https://scikit-learn.org/stable/modules/generated/sklearn.metrics.pairwise.cosine_similarity.html',
      'Match the numerator and denominator to the worked example. Check the library convention for zero vectors.',
    ),
  },
  {
    id: 'rag',
    title: 'Answer questions with evidence',
    requires: ['search', 'vectors'],
    view: 'ai-academy',
    goal: 'Trace a question through retrieval and check what the evidence supports.',
    definition: {
      term: 'Retrieval-augmented generation',
      meaning: 'RAG retrieves relevant passages and gives them to a language model as context for an answer.',
    },
    why: 'A model that generates text may miss a recent change. Supplying approved records makes the answer easier to check. A citation is useful only if its passage actually supports the claim.',
    desi: 'A clerk checks the latest railway timetable before answering. Finding a page mentioning the station alone does not establish the departure time.',
    language: 'Model',
    example:
      'Use a toy library notice A, “Open weekdays 9 to 5”, and a notice B, “Books are due in 14 days”. No live model is involved.',
    prediction: 'Which notice supports an answer about Monday opening time?',
    frames: [
      ['Question → Monday opening time', 'Identify the requested fact. Monday is a weekday.'],
      [
        'Retrieve → notice A',
        'Choose the passage about opening hours. In this exercise the selection is hand-authored.',
      ],
      [
        'Compose → 9 on Monday [A]',
        'Give a short answer linked to its supporting passage, assuming a regular weekday.',
      ],
      ['Check → weekday rule', 'Compare each part of the answer with A. Neither notice specifies holiday hours.'],
    ],
    result: 'A supports a regular Monday opening at 9. Holiday opening remains unknown.',
    deeper:
      'An embedding is a vector learned to represent content. Retrieval may combine word matching with vector similarity. Measure whether the right document was found separately from whether the answer used it faithfully.',
    debug:
      'For a holiday question, a confident answer with [A] still lacks evidence. Explain the gap and request an updated notice.',
    practice: 'Ask about a loan period. Identify the source and give an answer using only its wording.',
    transfer:
      'Add an expired and a current timetable. Design a test that catches answers relying on the expired one.',
    reading: source(
      'Lewis et al. · Retrieval-Augmented Generation',
      'https://arxiv.org/abs/2005.11401',
      'Read the abstract first. In the diagram, distinguish the document retriever from the text generator.',
    ),
  },
];

// Use the same dependency graph as the lesson links, in teaching order.
function path(id: string, title: string, goals: string[], task: string, check: string) {
  const needed = new Set<string>();
  function include(key: string) {
    if (needed.has(key)) return;
    const lesson = lessons.find((l) => l.id === key);
    if (!lesson) throw Error('Unknown prerequisite ' + key);
    needed.add(key);
    lesson.requires.forEach(include);
  }
  goals.forEach(include);
  return { id, title, task, check, steps: lessons.filter((l) => needed.has(l.id)) };
}

export const studyPaths = [
  path(
    'programming',
    'Write and test a program',
    ['debug', 'memory', 'recursion', 'git'],
    'Write a function that takes a list of prices and returns a total without changing the list. Save a working version. Then add a test for an empty list.',
    'For [2, 0, 3] the answer is 5. For [] it is 0. Calling the function twice on the same list should give the same answer both times. Explain where the running total starts again.',
  ),
  path(
    'algorithms',
    'Prepare for coding interviews',
    ['memory', 'debug', 'recursion', 'binary', 'hash'],
    'In [2, 4, 4, 7], find a 4 and then find the first repeated value. Which technique still works after you shuffle the list?',
    'Binary search can return index 1 or 2 in sorted order. A set detects the second 4 without sorting. On [7, 4, 2] an ordinary binary search for 2 can discard the end that contains it.',
  ),
  path(
    'objects',
    'Design a shopping cart',
    ['objects', 'hash', 'debug'],
    'Create two carts. Add tea twice to the first. Explain which object owns each list and how to count identical items.',
    'The first cart contains two entries and the other stays empty. A dictionary keyed by product records tea with count 2. Sharing one list between carts breaks this check.',
  ),
  path(
    'checkout',
    'Store orders and handle retries',
    ['objects', 'debug', 'retry'],
    'Build the checkout project below. Retry one order and then try a different basket under the original key. Predict the saved rows before checking.',
    'The same purchase returns the stored total of 90 twice. The changed basket must be rejected. Querying the table still finds exactly one row.',
  ),
  path(
    'delivery',
    'Release a web service',
    ['bits', 'delivery', 'retry'],
    'Sketch a release that changes delivery fees. A customer times out during deployment. Decide what to monitor, when to roll back and how to retry safely.',
    'Compare failures and latency with the previous release. Stop a failing rollout, check data compatibility before reverting, and confirm a retry with the original request key cannot create a second order.',
  ),
  path(
    'retrieval',
    'Build a search and AI demo',
    ['hash', 'rag'],
    'Make a two-card knowledge base. Card A says the shop opens at 9. Card B says delivery costs 10. Answer “When does the shop open?” and “When does the shop close?” with evidence.',
    'Cite A for 9. Neither card gives a closing time. A similar phrase can still leave the question unanswered. Add a closing-time card and confirm only the second answer changes.',
  ),
];
