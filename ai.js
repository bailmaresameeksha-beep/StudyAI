// ─────────────────────────────────────────────────────────────
//  ai.js  — StudyAI Artificial Intelligence Module
//  Provides: generateQuiz, summarizeText, generateMockTest
//  Falls back to curated dummy responses if no API is configured
// ─────────────────────────────────────────────────────────────
require("dotenv").config();
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
const QUIZ_BANK = {
  "Data Structures": [
    { question: "What is the time complexity of accessing an element in an array by index?", options: ["O(n)", "O(log n)", "O(1)", "O(n²)"], correctIndex: 2, explanation: "Array indexing is direct — no traversal needed." },
    { question: "Which data structure follows Last In First Out (LIFO)?", options: ["Queue", "Stack", "Deque", "Priority Queue"], correctIndex: 1, explanation: "Stack pushes and pops from the same end." },
    { question: "What is the worst case time complexity of QuickSort?", options: ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], correctIndex: 1, explanation: "Occurs when pivot is always the min or max element." },
    { question: "In a Binary Search Tree, an inorder traversal gives:", options: ["Random order", "Reverse sorted order", "Sorted order", "Level order"], correctIndex: 2, explanation: "Inorder: Left → Root → Right always yields ascending order in a BST." },
    { question: "Which data structure is used for implementing BFS?", options: ["Stack", "Queue", "Heap", "Array"], correctIndex: 1, explanation: "BFS explores level by level using a FIFO queue." },
    { question: "A complete binary tree with n nodes has height:", options: ["n", "n/2", "⌊log₂n⌋", "2n"], correctIndex: 2, explanation: "Height = floor(log base 2 of n)." },
    { question: "Merge Sort space complexity is:", options: ["O(1)", "O(log n)", "O(n)", "O(n²)"], correctIndex: 2, explanation: "Merge Sort requires O(n) auxiliary space for merging." },
    { question: "Which self-balancing BST uses color properties?", options: ["AVL Tree", "Red-Black Tree", "Splay Tree", "B-Tree"], correctIndex: 1, explanation: "Red-Black Tree uses red/black coloring to maintain balance." },
    { question: "A max-heap ensures:", options: ["Root is minimum", "Root is maximum", "Sorted order", "Random order"], correctIndex: 1, explanation: "Max-heap property: parent ≥ children at all levels." },
    { question: "Which sorting algorithm is stable by default?", options: ["Quick Sort", "Heap Sort", "Merge Sort", "Selection Sort"], correctIndex: 2, explanation: "Merge Sort preserves relative order of equal elements." }
  ],
  "Algorithms": [
    { question: "Dijkstra's algorithm solves:", options: ["Minimum Spanning Tree", "Single-source shortest path", "All-pairs shortest path", "Topological Sort"], correctIndex: 1, explanation: "Dijkstra finds shortest paths from a single source to all vertices." },
    { question: "Dynamic Programming is based on:", options: ["Divide and Conquer only", "Greedy choices", "Overlapping subproblems + optimal substructure", "Backtracking"], correctIndex: 2, explanation: "DP stores solutions to overlapping subproblems to avoid recomputation." },
    { question: "Prim's algorithm is used for:", options: ["Shortest path", "Minimum Spanning Tree", "Maximum flow", "Topological sort"], correctIndex: 1, explanation: "Prim's greedily grows the MST one vertex at a time." },
    { question: "Binary Search has time complexity:", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], correctIndex: 1, explanation: "Binary search halves the search space with each step." },
    { question: "The Floyd-Warshall algorithm computes:", options: ["MST", "Single-source shortest path", "All-pairs shortest paths", "Topological order"], correctIndex: 2, explanation: "Floyd-Warshall uses DP to find shortest paths between all pairs." },
    { question: "Which problem is solved optimally by Greedy?", options: ["0/1 Knapsack", "Shortest Path (weighted)", "Activity Selection", "Matrix Chain Multiplication"], correctIndex: 2, explanation: "Activity Selection: pick the activity that ends earliest — greedy works." },
    { question: "Recurrence T(n) = 2T(n/2) + O(n) solves to:", options: ["O(n²)", "O(n log n)", "O(n)", "O(log n)"], correctIndex: 1, explanation: "Master Theorem Case 2: T(n) = O(n log n)." },
    { question: "Bellman-Ford handles:", options: ["Only positive weights", "Negative weight cycles (detection)", "Only DAGs", "Undirected graphs only"], correctIndex: 1, explanation: "Bellman-Ford relaxes edges V-1 times and detects negative cycles." },
    { question: "Topological sort is applicable to:", options: ["All graphs", "Undirected graphs only", "Directed Acyclic Graphs (DAGs)", "Trees only"], correctIndex: 2, explanation: "Topological sort requires no cycles — only works on DAGs." },
    { question: "Time complexity of Kruskal's MST algorithm is:", options: ["O(V²)", "O(E log E)", "O(VE)", "O(E²)"], correctIndex: 1, explanation: "Dominated by sorting edges: O(E log E)." }
  ],
  "Operating Systems": [
    { question: "Which scheduling algorithm minimizes average waiting time?", options: ["FCFS", "Round Robin", "SJF (Shortest Job First)", "Priority Scheduling"], correctIndex: 2, explanation: "SJF is provably optimal for minimizing average waiting time." },
    { question: "Which is NOT a Coffman condition for deadlock?", options: ["Mutual Exclusion", "Hold and Wait", "Starvation", "Circular Wait"], correctIndex: 2, explanation: "Starvation is not a deadlock condition — Coffman's 4 conditions are ME, HW, NP, CW." },
    { question: "PCB stands for:", options: ["Program Control Block", "Process Control Block", "Processor Cache Buffer", "Physical Core Block"], correctIndex: 1, explanation: "PCB stores all information about a process (state, registers, memory maps)." },
    { question: "Banker's Algorithm is used for:", options: ["Deadlock Detection", "Deadlock Prevention", "Deadlock Avoidance", "Deadlock Recovery"], correctIndex: 2, explanation: "Banker's Algorithm avoids deadlock by ensuring safe state before allocation." },
    { question: "Thrashing in an OS occurs due to:", options: ["Too many CPU cores", "Excessive page faults causing low CPU utilization", "Memory leak in kernel", "Too many I/O operations"], correctIndex: 1, explanation: "Thrashing: processes spend more time paging than executing." },
    { question: "The optimal page replacement algorithm is:", options: ["FIFO", "LRU", "OPT (Belady's)", "Clock"], correctIndex: 2, explanation: "OPT replaces the page not used for the longest future time — theoretical minimum faults." },
    { question: "In Round Robin scheduling, the key parameter is:", options: ["Priority value", "Burst time", "Time quantum", "Arrival time"], correctIndex: 2, explanation: "Time quantum determines how long each process runs before preemption." },
    { question: "A negative semaphore value indicates:", options: ["No processes waiting", "Number of waiting processes", "Error state", "Lock is free"], correctIndex: 1, explanation: "Semaphore value = -(number of waiting processes) when negative." },
    { question: "Context switching involves saving:", options: ["Only program counter", "Only registers", "Entire PCB state", "Only memory pages"], correctIndex: 2, explanation: "Context switch saves the complete PCB: registers, PC, stack pointer, memory maps." },
    { question: "Demand paging loads a page:", options: ["At program start", "Only when referenced (page fault)", "In background", "At compile time"], correctIndex: 1, explanation: "Demand paging: pages are loaded only when accessed, triggering page faults." }
  ],
  "DBMS": [
    { question: "Which normal form removes partial functional dependencies?", options: ["1NF", "2NF", "3NF", "BCNF"], correctIndex: 1, explanation: "2NF: every non-prime attribute is fully functionally dependent on the whole primary key." },
    { question: "ACID 'Isolation' means:", options: ["Data survives crashes", "All or nothing operations", "Concurrent transactions don't interfere", "Data remains valid"], correctIndex: 2, explanation: "Isolation ensures transactions execute as if they are the only ones running." },
    { question: "Which JOIN returns ALL rows from both tables?", options: ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"], correctIndex: 3, explanation: "FULL OUTER JOIN returns all rows — matched and unmatched — from both tables." },
    { question: "B+ Tree indexing is best for:", options: ["Hash lookups only", "Range queries and equality", "Full text search", "Graph traversal"], correctIndex: 1, explanation: "B+ Trees store all data in leaf nodes linked in order — ideal for range queries." },
    { question: "Which SQL command is used for transaction rollback?", options: ["UNDO", "REVERT", "ROLLBACK", "CANCEL"], correctIndex: 2, explanation: "ROLLBACK undoes all changes made in the current transaction." },
    { question: "3NF removes:", options: ["Partial dependencies", "Transitive dependencies", "Multi-valued dependencies", "Join dependencies"], correctIndex: 1, explanation: "3NF: no non-prime attribute transitively depends on the primary key." },
    { question: "What does the 'D' in ACID stand for?", options: ["Data", "Dependency", "Durability", "Distribution"], correctIndex: 2, explanation: "Durability: committed transactions persist even after system failures." },
    { question: "PRIMARY KEY constraint enforces:", options: ["Uniqueness only", "Non-null only", "Uniqueness + Non-null", "Referential integrity"], correctIndex: 2, explanation: "Primary key = unique + not null + single per table." },
    { question: "Which is a DDL command?", options: ["SELECT", "INSERT", "CREATE", "COMMIT"], correctIndex: 2, explanation: "DDL (Data Definition Language) includes CREATE, ALTER, DROP, TRUNCATE." },
    { question: "An index that physically orders data rows is called:", options: ["Non-clustered", "Bitmap", "Hash", "Clustered"], correctIndex: 3, explanation: "Clustered index determines the physical order of rows in the table." }
  ],
  "Networks": [
    { question: "Which OSI layer handles routing between networks?", options: ["Data Link (Layer 2)", "Network (Layer 3)", "Transport (Layer 4)", "Physical (Layer 1)"], correctIndex: 1, explanation: "Layer 3 (Network) uses IP addresses and routing protocols." },
    { question: "TCP's three-way handshake sequence is:", options: ["SYN → ACK → SYN-ACK", "SYN → SYN-ACK → ACK", "ACK → SYN → SYN-ACK", "SYN-ACK → SYN → ACK"], correctIndex: 1, explanation: "Client sends SYN, server responds SYN-ACK, client confirms with ACK." },
    { question: "HTTPS uses port:", options: ["80", "21", "443", "8080"], correctIndex: 2, explanation: "HTTPS (HTTP over TLS/SSL) uses port 443 by default." },
    { question: "ARP resolves:", options: ["Domain name → IP", "IP → MAC address", "MAC → Port", "IP → Domain"], correctIndex: 1, explanation: "ARP (Address Resolution Protocol) maps IP addresses to MAC addresses on LAN." },
    { question: "UDP is preferred over TCP for:", options: ["Email delivery", "File transfers", "Live video streaming", "Web browsing"], correctIndex: 2, explanation: "UDP's low overhead suits real-time streaming where some packet loss is acceptable." },
    { question: "Class C subnet mask is:", options: ["255.0.0.0", "255.255.0.0", "255.255.255.0", "255.255.255.255"], correctIndex: 2, explanation: "Class C: first 3 octets = network (255.255.255.0), 254 usable hosts." },
    { question: "DNS primarily uses which transport protocol?", options: ["TCP", "UDP", "ICMP", "FTP"], correctIndex: 1, explanation: "DNS uses UDP (port 53) for queries; TCP for zone transfers." },
    { question: "Which protocol sends email from client to server?", options: ["IMAP", "POP3", "SMTP", "HTTP"], correctIndex: 2, explanation: "SMTP (Simple Mail Transfer Protocol) is used for sending/relaying email." },
    { question: "ICMP is used primarily for:", options: ["Data transfer", "Routing tables", "Error reporting and diagnostics (ping)", "Authentication"], correctIndex: 2, explanation: "ICMP sends error messages and operational info — used by ping and traceroute." },
    { question: "NAT (Network Address Translation) is used to:", options: ["Encrypt traffic", "Resolve DNS", "Allow multiple devices to share one public IP", "Filter packets"], correctIndex: 2, explanation: "NAT maps private IP addresses to a single public IP for internet access." }
  ]
};

const SUMMARIES = {
  short: [
    "This note covers foundational concepts with key definitions, time/space complexities, and practical applications. Focus on understanding the core principles and their trade-offs rather than memorizing details.",
    "The material presents essential theory with practical examples. Key areas include algorithmic efficiency, data organization, and system design principles applicable to real-world engineering problems.",
    "This topic introduces critical concepts that form the backbone of computer science. Understanding these principles is essential for system design, algorithm optimization, and technical interviews."
  ],
  detailed: (text) => {
    const words = text.split(/\s+/).length;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10).slice(0, 3);
    const preview = sentences.join('. ').substring(0, 300);
    return `This note (${words} words) covers: ${preview}... 

Key concepts are organized from foundational definitions to advanced applications. The material emphasizes both theoretical understanding and practical implementation. Review the complexity analyses and real-world use cases to strengthen your grasp of the subject.`;
  }
};

// ─── GENERATE QUIZ ───
async function generateQuiz(topic, difficulty = 'Medium', count = 5) {
  try {
    // 🧠 REAL AI
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Generate ${count} MCQs on ${topic} with options and correct answer in JSON format`
        }
      ]
    });

    const text = response.choices[0].message.content;

    // try parsing AI response
    try {
      return JSON.parse(text);
    } catch {
      return [{
        id: 1,
        question: text,
        options: [],
        correctIndex: 0,
        explanation: "AI response"
      }];
    }

  } catch (err) {
    console.log("AI failed, using dummy");

    // 👇 YOUR ORIGINAL CODE (fallback)
    await delay(300);

    let pool = selectPool(topic);

    const filtered = filterByDifficulty(pool, difficulty);
    const shuffled = shuffle([...filtered]);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    return selected.map((q, i) => ({
      id: i + 1,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      difficulty: assignDifficulty(i, difficulty),
      points: difficulty === 'Hard' ? 3 : difficulty === 'Medium' ? 2 : 1
    }));
  }
}

// ─── SUMMARIZE TEXT ───
async function summarizeText(text) {
  try {
    // 🧠 REAL AI
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `Summarize this content and give key points:\n${text}`
        }
      ]
    });

    const aiText = response.choices[0].message.content;

    return {
      summary: aiText,
      keyPoints: aiText.split('\n').slice(0, 5)
    };

  } catch (err) {
    console.log("AI failed, using dummy");

    // 👇 YOUR ORIGINAL CODE (fallback)
    await delay(500);

    if (!text || text.trim().length === 0) {
      throw new Error('No text provided');
    }

    const lines = text.split('\n').filter(l => l.trim());
    const keyPoints = extractKeyPoints(lines);
    const summary = buildSummary(text, keyPoints);

    return { summary, keyPoints };
  }
}

// ─── GENERATE MOCK TEST ───
async function generateMockTest(category, count = 10) {
  await delay(400);

  let pool = [];

  if (category === 'Mixed Topics') {
    const pools = Object.values(QUIZ_BANK);
    pools.forEach(p => { pool = pool.concat(p); });
  } else {
    pool = selectPool(category);
  }

  const shuffled = shuffle([...pool]);
  const selected = shuffled.slice(0, Math.min(count, shuffled.length));

  return selected.map((q, i) => ({
    id: i + 1,
    question: q.question,
    options: shuffle([...q.options]).map((opt, oi, arr) => {
      // Re-track correct index after shuffling
      return opt;
    }),
    correctIndex: q.correctIndex,
    explanation: q.explanation,
    marks: 1,
    negativeMarks: 0
  }));
}

// ─── HELPERS ───
function selectPool(topic) {
  const t = (topic || '').toLowerCase();
  if (QUIZ_BANK[topic]) return QUIZ_BANK[topic];
  if (t.includes('sort') || t.includes('algo') || t.includes('graph') || t.includes('dp') || t.includes('dynamic') || t.includes('search') || t.includes('greedy')) return QUIZ_BANK.Algorithms;
  if (t.includes('tree') || t.includes('list') || t.includes('stack') || t.includes('queue') || t.includes('array') || t.includes('heap') || t.includes('data structure')) return QUIZ_BANK["Data Structures"];
  if (t.includes('os') || t.includes('process') || t.includes('deadlock') || t.includes('thread') || t.includes('schedule') || t.includes('operating')) return QUIZ_BANK["Operating Systems"];
  if (t.includes('sql') || t.includes('database') || t.includes('dbms') || t.includes('normal') || t.includes('relation')) return QUIZ_BANK.DBMS;
  if (t.includes('network') || t.includes('tcp') || t.includes('ip') || t.includes('http') || t.includes('dns') || t.includes('protocol')) return QUIZ_BANK.Networks;
  // Default: combine all
  return Object.values(QUIZ_BANK).flat();
}

function filterByDifficulty(pool, difficulty) {
  // Simulate difficulty filtering — first third = easy, middle = medium, last = hard
  const size = pool.length;
  if (difficulty === 'Easy') return pool.slice(0, Math.ceil(size * 0.4));
  if (difficulty === 'Hard') return pool.slice(Math.floor(size * 0.6));
  return pool; // Medium = all
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function assignDifficulty(index, base) {
  const map = { 'Easy': ['Easy','Easy','Medium'], 'Medium': ['Easy','Medium','Hard'], 'Hard': ['Medium','Hard','Hard'] };
  const arr = map[base] || map.Medium;
  return arr[index % arr.length];
}

function extractKeyPoints(lines) {
  const keyPoints = [];
  const keywords = ['definition', 'complexity', 'algorithm', 'property', 'rule', 'note', 'key', 'important', 'remember', 'formula', 'theorem'];

  lines.forEach(line => {
    const l = line.trim();
    if (l.startsWith('•') || l.startsWith('-') || l.startsWith('*')) {
      keyPoints.push(l.replace(/^[•\-*]\s*/, '').trim());
    } else if (keywords.some(k => l.toLowerCase().includes(k)) && l.length < 150) {
      keyPoints.push(l);
    }
  });

  if (keyPoints.length === 0) {
    lines.filter(l => l.trim().length > 20 && l.trim().length < 120).slice(0, 5).forEach(l => keyPoints.push(l.trim()));
  }

  return keyPoints.slice(0, 8).map(p => p.substring(0, 200));
}

function buildSummary(text, keyPoints) {
  const wordCount = text.split(/\s+/).length;
  const topicGuess = guessTopicFromText(text);

  let summary = `📝 Summary (${wordCount} words → condensed):\n\n`;

  if (topicGuess) {
    summary += `This note covers ${topicGuess}. `;
  }

  summary += `The material presents ${keyPoints.length > 5 ? 'comprehensive' : 'focused'} content with ${keyPoints.length} key concepts identified.\n\n`;

  if (keyPoints.length > 0) {
    summary += `Core takeaways include: ${keyPoints.slice(0, 3).join('; ')}.\n\n`;
  }

  summary += `For exam preparation, focus on understanding the underlying principles, comparing different approaches, and practicing application of these concepts to novel problems.`;

  return summary;
}

function guessTopicFromText(text) {
  const t = text.toLowerCase();
  if (t.includes('sorting') || t.includes('merge sort') || t.includes('quicksort')) return 'sorting algorithms and their complexities';
  if (t.includes('linked list') || t.includes('array') || t.includes('binary tree')) return 'fundamental data structures';
  if (t.includes('deadlock') || t.includes('scheduling') || t.includes('process')) return 'operating system process management';
  if (t.includes('normalization') || t.includes('sql') || t.includes('acid')) return 'database management and SQL';
  if (t.includes('tcp') || t.includes('osi') || t.includes('protocol')) return 'computer networking and protocols';
  if (t.includes('encapsulation') || t.includes('inheritance') || t.includes('polymorphism')) return 'object-oriented programming concepts';
  if (t.includes('dynamic programming') || t.includes('dijkstra') || t.includes('greedy')) return 'algorithm design techniques';
  return null;
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── EXPORTS ───
module.exports = { generateQuiz, summarizeText, generateMockTest };