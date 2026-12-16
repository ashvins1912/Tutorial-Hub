// Quick checks give formative feedback only. Keep keys and explanations server-side.
type Check = [prompt: string, a: string, b: string, correct: 0 | 1, explanation: string];
export const checks: Record<string, [Check, Check]> = {
  computer: [
    [
      'Which part performs arithmetic instructions?',
      'Storage',
      'CPU',
      1,
      'Storage keeps the saved instructions. The processor executes them.',
    ],
    [
      'You saw an answer on screen. Is it saved for next week?',
      'Only if it was stored',
      'Always',
      0,
      'Display and storage are separate actions. Check whether the program saved a file.',
    ],
  ],
  files: [
    [
      'After mkdir tea, where are you?',
      'In the same directory',
      'Inside tea',
      0,
      'mkdir creates the folder. cd changes the working directory.',
    ],
    [
      'From /home/lee/shop, where does cd .. lead?',
      '/home',
      '/home/lee',
      1,
      'Two dots name the immediate parent. Remove only the final path component.',
    ],
  ],
  bits: [
    ['What is binary 0101 in decimal?', '5', '10', 0, 'The ones select 4 and 1. Ten would select 8 and 2.'],
    [
      'Do four UTF-8 characters always take four bytes?',
      'Yes',
      'No',
      1,
      'One Unicode code point can require multiple UTF-8 bytes.',
    ],
  ],
  hello: [
    [
      'What does print("2 + 2") display?',
      '4',
      '2 + 2',
      1,
      'The quotation marks make this text. Remove them to calculate.',
    ],
    [
      'Why use parentheses in print(8)?',
      'To supply an argument',
      'To store a file',
      0,
      'The parentheses call print with the value 8. Saving a file is a separate operation.',
    ],
  ],
  variables: [
    [
      'x = 3, then y = x, then x = 9. What is y?',
      '3',
      '9',
      0,
      'Assigning x again does not reassign y. It still names the original integer.',
    ],
    [
      'What is "4" * 2 in Python?',
      '8',
      'The text 44',
      1,
      'The left operand is a string. Multiplication repeats that string twice.',
    ],
  ],
  choices: [
    [
      'Which comparison includes age 12?',
      'age > 12',
      'age >= 12',
      1,
      'Greater than or equal includes the boundary. Strictly greater excludes it.',
    ],
    ['Which checks equality?', '==', '=', 0, 'A single equals assigns a value. A double equals compares values.'],
  ],
  loops: [
    [
      'Start at 5. Add 2 and then 4. What is the total?',
      '6',
      '11',
      1,
      'Keep the starting value. The intermediate total is 7, then 11.',
    ],
    [
      'How many iterations does for x in [] perform?',
      'Zero',
      'One',
      0,
      'The empty list has no item to assign to x. The body does not run.',
    ],
  ],
  functions: [
    [
      'A function prints 8 and reaches the end. What is returned?',
      'None',
      '8',
      0,
      'Printing is visible output. A function without an explicit return value returns None.',
    ],
    [
      'Function A calls B. Which call normally finishes first?',
      'A',
      'B',
      1,
      'A waits while B uses the newer stack frame. B returns before A resumes.',
    ],
  ],
  collections: [
    [
      'Which index selects the third item?',
      '3',
      '2',
      1,
      'Count positions from zero. The first three indices are 0, 1 and 2.',
    ],
    [
      'What does an empty dictionary return for get("price")?',
      'None',
      '0',
      0,
      'The default missing value is None. Supply a second argument only when a different default makes sense.',
    ],
  ],
  debug: [
    [
      'Which input has a genuine mean of zero?',
      '[0]',
      '[]',
      0,
      'A single measured zero has count one. No observations give no defined average.',
    ],
    [
      'Will a zero sum prove a list is empty?',
      'Yes',
      'No',
      1,
      'The nonempty list [−5, 5] sums to zero. Check its length.',
    ],
  ],
  memory: [
    [
      'a is a list and b = a. Appending to b changes what a sees?',
      'No',
      'Yes',
      1,
      'Both names reach one list. append changes that shared object.',
    ],
    [
      'Does a shallow copy duplicate every nested object?',
      'No',
      'Yes',
      0,
      'Only the outer container is copied. Its nested objects may remain shared.',
    ],
  ],
  recursion: [
    [
      'What stops the recursive sum at zero?',
      'A base case',
      'The print statement',
      0,
      'The direct return at zero ends the descent. The waiting calls can now finish.',
    ],
    [
      'Will repeatedly subtracting one from −2 reach zero?',
      'Yes',
      'No',
      1,
      'The sequence goes −2, −3, −4. Validate the domain or change the stopping rule.',
    ],
  ],
  git: [
    [
      'Which command shows staged changes?',
      'git diff',
      'git diff --cached',
      1,
      'The ordinary diff compares unstaged work with the index. The cached form shows the staged changes.',
    ],
    [
      'Does a local commit update a remote repository?',
      'No',
      'Yes',
      0,
      'A commit is local. Updating a remote requires a separate operation such as push.',
    ],
  ],
  math: [
    ['How many doublings take 1 to 16?', '4', '8', 0, 'The sequence 1, 2, 4, 8, 16 contains four moves.'],
    [
      'A count rises from 5 to 10. What is the increase?',
      '200%',
      '100%',
      1,
      'The gain is 5. Divide by the original 5 and multiply by 100.',
    ],
  ],
  binary: [
    [
      'May you discard half an arbitrary unsorted list after one comparison?',
      'Yes',
      'No',
      1,
      'Ordering is the reason a single comparison rules out every earlier or later candidate.',
    ],
    [
      'What happens when left equals right in our closed interval?',
      'One candidate remains',
      'The interval is empty',
      0,
      'Both limits include the same position. An empty interval has left greater than right.',
    ],
  ],
  hash: [
    [
      'How many distinct keys result from tea, tea, tea?',
      'One',
      'Three',
      0,
      'The dictionary stores one key and updates its count to three.',
    ],
    [
      'Can two different keys have the same hash?',
      'No',
      'Yes',
      1,
      'A collision is possible. Equality checks distinguish actual keys.',
    ],
  ],
  objects: [
    [
      'Which creates an independent cart?',
      'b = a',
      'b = Cart()',
      1,
      'Calling the class creates a new instance. Assignment alone gives the same object a second name.',
    ],
    [
      'Inside a method, what is self?',
      'The current instance',
      'Every instance',
      0,
      'An ordinary method receives the specific instance on which it was called.',
    ],
  ],
  sql: [
    [
      'One customer has three orders. How many matching pairs?',
      'Three',
      'One',
      0,
      'One row can participate in several matching pairs. Each order contributes a pair.',
    ],
    [
      'Which keeps customers with no orders?',
      'INNER JOIN',
      'LEFT JOIN from customers',
      1,
      'The left join preserves the left customer row and uses NULL for missing order fields.',
    ],
  ],
  http: [
    [
      'Which confirms an HTTP server replied?',
      'A DNS lookup error',
      'An HTTP 404 status',
      1,
      'A missing page can produce an HTTP response. A failed name lookup occurs earlier.',
    ],
    [
      'Does a TCP acknowledgement prove the order was saved?',
      'No',
      'Yes',
      0,
      'Receipt of bytes and committing a database change happen at different layers.',
    ],
  ],
  retry: [
    [
      'What should an identical retry reuse?',
      'The original request key',
      'A fresh request key',
      0,
      'A fresh key can look like a second purchase. Reuse the original key within the agreed time window.',
    ],
    [
      'The same key arrives with a different quantity. What is safer?',
      'Create another order',
      'Reject the conflicting request',
      1,
      'A key represents one intent. Compare the saved request before replaying its result.',
    ],
  ],
  delivery: [
    [
      'Exactly 2 of 100 requests fail. Does that exceed a limit of 2?',
      'Yes',
      'No',
      1,
      'The example pauses above two. Other health signals still matter at the boundary.',
    ],
    [
      'What can prevent a simple rollback?',
      'A changed database schema',
      'Recording a version number',
      0,
      'An older program may still expect a removed column. A version identifier helps find the right package.',
    ],
  ],
  search: [
    [
      'How many distinct bigrams are in aaaa?',
      'One',
      'Three',
      0,
      'The three occurrences all spell aa. A set counts that pair once.',
    ],
    [
      'One shared pair and four distinct pairs overall give what score?',
      '4',
      '0.25',
      1,
      'Jaccard divides shared by total distinct, so the score is 1 divided by 4.',
    ],
  ],
  vectors: [
    [
      'Which vector has no direction?',
      '[1, 0]',
      '[0, 0]',
      1,
      'Both entries must be zero for zero length. Division by that length is undefined.',
    ],
    [
      'Does doubling a nonzero vector preserve its direction?',
      'Yes',
      'No',
      0,
      'Multiplying by a positive scalar changes length while preserving direction.',
    ],
  ],
  rag: [
    [
      'The search returns only an unrelated notice. What failed first?',
      'Retrieval',
      'Answer formatting',
      0,
      'The needed evidence never reached the generator. Inspect the retrieved documents first.',
    ],
    [
      'Does a citation prove holiday hours when the source only gives regular hours?',
      'Yes',
      'No',
      1,
      'A citation must actually support the claim. Ask for a holiday notice or report the uncertainty.',
    ],
  ],
};

export function readChecks(id: string) {
  if (!Object.hasOwn(checks, id)) return null;
  return checks[id].map(([prompt, a, b]) => ({ prompt, options: [a, b] }));
}

export function gradeCheck(id: string, question: unknown, choice: unknown) {
  if (!Object.hasOwn(checks, id) || (question !== 0 && question !== 1) || (choice !== 0 && choice !== 1))
    return null;
  const [, , , answer, explanation] = checks[id][question];
  return { correct: choice === answer, explanation };
}
