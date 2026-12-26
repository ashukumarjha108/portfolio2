// Case studies. Every number is copied from the committed results in each repo:
// flashcart/bench/RESULTS.md, citewise/reports/*.md, shelfsense/reports/*.md.

export type ResultTable = {
  caption: string
  columns: string[]
  rows: string[][]
  /** index of the row to emphasise (the configuration the project ships with) */
  highlight?: number
  note?: string
}

export type Project = {
  id: 'flashcart' | 'citewise' | 'shelfsense' | 'mcp'
  index: string
  name: string
  tagline: string
  repo?: string
  stack: string[]
  metric: { value: string; label: string; context: string }
  summary: string
  problem: string
  how: string[]
  results: ResultTable[]
  facts: string[]
  decisions: { choice: string; why: string; cost: string }[]
  limits: string[]
}

export const projects: Project[] = [
  {
    id: 'flashcart',
    index: '01',
    name: 'FlashCart',
    tagline: 'Flash-sale checkout API that never oversells',
    repo: 'https://github.com/ashukumarjha108/flashcart',
    stack: ['Go', 'PostgreSQL', 'pgx', 'Docker', 'GitHub Actions'],
    metric: {
      value: '0',
      label: 'units oversold',
      context: '2,000 concurrent buyers raced for 100 units. A naive read-then-write baseline oversold 1,900.',
    },
    summary:
      'A Go + PostgreSQL checkout service for flash sales: four stock strategies side by side, idempotency keys, HMAC-signed payment webhooks, expiring reservations and a transactional outbox.',
    problem:
      'In a flash sale, very few units meet very many buyers in the same second. The rule is simple and easy to break: never sell more units than you have, and never create a second order when a client retries.',
    how: [
      'Each product keeps three counters (available, reserved, sold) that always add up to the starting stock.',
      'Checkout claims the Idempotency-Key first. A duplicate request waits on that key, then gets the stored response instead of a second order.',
      'Stock is reserved with one statement: UPDATE … SET available = available − qty WHERE available ≥ qty. No gap between the check and the write.',
      'The order, its lines and an outbox event are written in the same transaction, so the database and the event stream never disagree.',
      'A signed payment webhook (HMAC-SHA256 over timestamp and body, 5-minute window) moves units from reserved to sold; repeated events are dropped.',
      'A background worker releases unpaid reservations with FOR UPDATE SKIP LOCKED, so several workers can share the job safely.',
    ],
    results: [
      {
        caption: '2,000 buyers, 100 units, through the HTTP API (median of 5 runs)',
        columns: ['Strategy', 'Oversold', 'Orders', 'Requests/s', 'p99'],
        rows: [
          ['Naive read-then-write', '1,900', '2,000', '1,139', '1,742 ms'],
          ['Row lock (SELECT … FOR UPDATE)', '0', '100', '4,975', '394 ms'],
          ['Optimistic version check', '0', '100', '5,553', '353 ms'],
          ['Conditional UPDATE (default)', '0', '100', '5,349', '365 ms'],
        ],
        highlight: 3,
        note: 'Requests/s counts rejected buyers too: in a sell-out most requests are fast "sold out" answers.',
      },
    ],
    facts: [
      'The three safe strategies had 0 oversold units and 0 counter drift in all 60 of their runs.',
      'The naive strategy oversold 1,900 units in every run.',
      '30 identical requests sent at once produced exactly 1 order (integration test).',
      'When every buyer could buy, one hot row capped throughput at about 800–1,200 orders/s on a laptop.',
    ],
    decisions: [
      {
        choice: 'Conditional UPDATE as the default',
        why: 'One round trip and no window between check and write.',
        cost: 'Only works when the rule fits in a WHERE clause.',
      },
      {
        choice: 'READ COMMITTED, not SERIALIZABLE',
        why: 'The contested state is one row, so the safe strategies are already correct.',
        cost: 'SERIALIZABLE would also stop the naive bug, but every conflict becomes an error to retry.',
      },
      {
        choice: 'Transactional outbox',
        why: 'No “saved to the database but the message was lost” dual write.',
        cost: 'At-least-once delivery, so consumers de-duplicate by event id.',
      },
      {
        choice: 'One lock order everywhere',
        why: 'Checkout, payment and expiry cannot deadlock each other.',
        cost: 'Every new code path has to follow the rule.',
      },
    ],
    limits: [
      'Measured on one laptop (Apple M4, 16 GB) with other jobs running, so throughput is conservative.',
      'p99 here is the time to drain a 2,000-request burst through 32 database connections, not the cost of one checkout.',
    ],
  },
  {
    id: 'citewise',
    index: '02',
    name: 'CiteWise',
    tagline: 'Fault-tolerant RAG with cited answers',
    repo: 'https://github.com/ashukumarjha108/citewise',
    stack: ['Python', 'FastAPI', 'FAISS', 'SQLite FTS5', 'Claude API'],
    metric: {
      value: '0.745',
      label: 'nDCG@10 on BEIR SciFact',
      context: 'Hybrid BM25 + dense retrieval with reciprocal rank fusion. BM25 alone: 0.697.',
    },
    summary:
      'A retrieval-augmented generation service that survives crashes and flaky embedding calls, fuses keyword and vector search, and answers only from cited passages.',
    problem:
      'Answer questions from a document collection with a source for every claim, and keep ingesting correctly when embedding calls fail or the process dies halfway.',
    how: [
      'Documents are split into sentence-aware chunks with overlap, fingerprinted with SHA-256 so re-running an ingest is safe.',
      'Chunks are embedded in batches with retries (exponential backoff, full jitter); a batch that keeps failing falls back to one document at a time, and a document that still fails goes to a dead-letter table.',
      'Each batch commits in one SQLite transaction: documents, chunks, vectors and full-text rows land together or not at all.',
      'Search runs BM25 (SQLite FTS5) and dense vectors (FAISS) and fuses the two rankings with reciprocal rank fusion.',
      'An evidence gate refuses weak retrievals before any LLM call; otherwise each chunk goes to Claude as a document with citations, and every cited span maps back to its chunk.',
    ],
    results: [
      {
        caption: 'BEIR SciFact test split: 5,183 abstracts, 300 queries',
        columns: ['Mode', 'nDCG@10', 'Recall@10', 'Recall@100', 'MRR@10', 'p50'],
        rows: [
          ['BM25 (FTS5)', '0.697', '0.828', '0.924', '0.662', '2.9 ms'],
          ['Dense (bge-small + FAISS)', '0.720', '0.840', '0.953', '0.686', '5.5 ms'],
          ['Hybrid RRF (default)', '0.745', '0.879', '0.968', '0.711', '8.3 ms'],
          ['Hybrid + cross-encoder', '0.703', '0.829', '0.968', '0.672', '791 ms'],
        ],
        highlight: 2,
      },
      {
        caption: 'BEIR NFCorpus test split: 3,633 documents, 323 queries',
        columns: ['Mode', 'nDCG@10', 'Recall@100', 'MRR@10', 'p50'],
        rows: [
          ['BM25', '0.326', '0.246', '0.528', '1.3 ms'],
          ['Dense', '0.346', '0.312', '0.540', '3.8 ms'],
          ['Hybrid (default)', '0.368', '0.323', '0.582', '5.5 ms'],
          ['Hybrid + cross-encoder', '0.360', '0.323', '0.581', '678 ms'],
        ],
        highlight: 2,
      },
    ],
    facts: [
      'Crash test: 20% of embedding calls failed at random and the process was killed mid-run. The resumed run ended with 0 duplicates and a chunk table identical (SHA-256) to a clean run.',
      'Evidence gate: 94.7% of answerable test questions pass; 20/20 held-out off-topic questions are blocked before any LLM call.',
      'Ingestion: 11.8 documents/s on a shared laptop CPU.',
    ],
    decisions: [
      {
        choice: 'SQLite is the source of truth, FAISS a derived cache',
        why: 'Atomic per-batch writes; the index can never go stale.',
        cost: 'A flat index is rebuilt after writes: fine at 10⁵ vectors, not at 10⁷.',
      },
      {
        choice: 'Reciprocal rank fusion',
        why: 'BM25 and cosine scores are on different scales; ranks need no tuning.',
        cost: 'Throws away how confident each retriever was.',
      },
      {
        choice: 'Cross-encoder re-ranking is opt-in',
        why: 'Measured: it lowered nDCG@10 from 0.745 to 0.703 and added ~0.8 s per query.',
        cost: 'A domain-tuned re-ranker might still help; not tried yet.',
      },
      {
        choice: 'Evidence gate before the LLM',
        why: 'Saves a call and refuses to answer from junk.',
        cost: 'Turns away about 5% of answerable questions.',
      },
    ],
    limits: [
      'Answer faithfulness and the end-to-end latency and cost of the Claude call are not measured yet.',
      'Claude is mocked in the test suite; the judge script exists but was not run.',
    ],
  },
  {
    id: 'shelfsense',
    index: '03',
    name: 'ShelfSense',
    tagline: 'Hybrid book recommender with semantic search',
    repo: 'https://github.com/ashukumarjha108/shelfsense',
    stack: ['Python', 'LightGBM', 'FastAPI', 'fastembed', 'NumPy'],
    metric: {
      value: '+20%',
      label: 'NDCG@10 over the best single model',
      context: 'A LightGBM LambdaRank re-ranker over item-KNN, PureSVD and embedding candidates, on 6M Goodreads ratings.',
    },
    summary:
      'A book recommender trained on 6 million Goodreads ratings (goodbooks-10k): four candidate generators, a learning-to-rank model on top, semantic search, and short explanations grounded in computed facts.',
    problem:
      'Recommend the next books a reader will rate highly, and evaluate it honestly: no future ratings may leak into training.',
    how: [
      'Each reader’s ratings are split by time: oldest 64% to train, next 16% to validate, newest 20% to test.',
      'Four generators propose books: item-KNN, PureSVD, content embeddings (bge-small) and popularity. Their picks form a pool of about 210 books per reader.',
      'A LightGBM LambdaRank model scores the pool with 19 features and returns the top 10.',
      'A FastAPI service serves recommendations, similar books and natural-language search; /explain asks Claude for a one-line reason built only from computed facts, with a template fallback.',
    ],
    results: [
      {
        caption: 'Test slice: 7,981 readers, chronological split',
        columns: ['Strategy', 'NDCG@10', 'P@10', 'R@10', 'HR@10'],
        rows: [
          ['Popularity', '0.0467', '0.0417', '0.0276', '0.2052'],
          ['Content (embeddings)', '0.0786', '0.0660', '0.0430', '0.3072'],
          ['PureSVD', '0.1046', '0.0914', '0.0602', '0.4524'],
          ['Item-KNN', '0.1407', '0.1193', '0.0787', '0.5175'],
          ['Rank fusion (KNN + SVD + content)', '0.1333', '0.1169', '0.0771', '0.5190'],
          ['Hybrid LightGBM (default)', '0.1689', '0.1434', '0.0961', '0.6220'],
        ],
        highlight: 5,
      },
    ],
    facts: [
      'Weighting each reader’s recent books more than doubled item-KNN’s validation NDCG@10 (0.0589 → 0.1269).',
      'Hybrid ranking takes 8.5 ms p50 per reader in-process (10.2 ms p95).',
      '39 tests run in CI on synthetic data.',
    ],
    decisions: [
      {
        choice: 'Chronological per-reader split',
        why: 'No future information leaks into training; mirrors real use.',
        cost: 'Lower numbers than a random split would show.',
      },
      {
        choice: 'Retrieve, then rank',
        why: 'Ranking stays fast (8.5 ms p50).',
        cost: 'Books missing from the pool can never be recommended.',
      },
      {
        choice: 'LambdaRank with graded labels',
        why: 'Optimises the order at the top of the list directly.',
        cost: 'Needs per-reader query groups and enough positives.',
      },
      {
        choice: 'LLM only on /explain',
        why: 'Recommendations never wait for a model; explanations use computed facts only.',
        cost: 'Explanation quality is not measured yet.',
      },
    ],
    limits: [
      'For brand-new readers (5 ratings) popularity still has the best NDCG@10 (0.0306 vs 0.0293); the hybrid wins only on hit rate.',
      'The candidate pool reaches 37% of relevant books, so the next gain is in retrieval, not the ranker.',
      'Claude is mocked in tests and was not called live.',
    ],
  },
  {
    id: 'mcp',
    index: '04',
    name: 'MCP Server',
    tagline: 'Tool server for agentic AI',
    stack: ['Model Context Protocol', 'Grok API', 'Gemini API'],
    metric: {
      value: 'MCP',
      label: 'Model Context Protocol',
      context: 'Custom tool interfaces, dynamic resource endpoints and automated workflows for AI agents.',
    },
    summary:
      'A modular Model Context Protocol server that connects agentic AI systems to external tools through custom tool interfaces and dynamic resource endpoints.',
    problem: 'Give AI agents a clean, uniform way to discover and call external tools and data.',
    how: [
      'The server exposes tools and resources over the Model Context Protocol, so any MCP-capable agent can discover and call them.',
      'Automated workflows include a weather tool powered by the Grok and Gemini APIs.',
    ],
    results: [],
    facts: [],
    decisions: [],
    limits: ['No public repository and no benchmark for this one.'],
  },
]

export const projectById = Object.fromEntries(projects.map((p) => [p.id, p])) as Record<Project['id'], Project>

export type EarlierProject = {
  name: string
  blurb: string
  stack: string[]
  links: { label: string; href: string }[]
  image?: 'shop' | 'django' | 'weather'
  note?: string
}

export const earlierProjects: EarlierProject[] = [
  {
    name: 'Stackify',
    blurb: 'MERN shopping platform with GitHub OAuth sign-in, product filters, a cart and an admin dashboard.',
    stack: ['React', 'Node.js', 'Express', 'MongoDB Atlas', 'Tailwind CSS'],
    links: [
      { label: 'GitHub', href: 'https://github.com/ashukumarjha108/stackify' },
      { label: 'Demo video', href: 'https://drive.google.com/file/d/1oNlUCQeFWKOcjlD3GdI9sH0QlRJPpH5l/view?usp=sharing' },
    ],
    image: 'shop',
  },
  {
    name: 'Real-Time Chat',
    blurb: 'Group chat over WebSockets with Django Channels: user accounts and persistent messages, deployed on PythonAnywhere.',
    stack: ['Django', 'Django Channels', 'WebSockets', 'Tailwind CSS'],
    links: [
      { label: 'GitHub', href: 'https://github.com/ashukumarjha108/djangchat' },
      { label: 'Demo video', href: 'https://drive.google.com/file/d/1Qe2Po81ff1dVq6LnHOldK68z5PyCAKCY/view?usp=sharing' },
    ],
    image: 'django',
  },
  {
    name: 'Weatherly',
    blurb: 'Android weather app: Retrofit for the weather API, Room for local search history, WorkManager for background updates.',
    stack: ['Kotlin', 'Jetpack Compose', 'Retrofit', 'Room', 'WorkManager'],
    links: [{ label: 'GitHub', href: 'https://github.com/ashukumarjha108/weatherlyyy' }],
    image: 'weather',
  },
  {
    name: 'BigStep-CustomFit',
    blurb: 'SQL-backed platform for ordering customised shoes, with inventory tracking and transaction management. Built in a team of two.',
    stack: ['SQL', 'MySQL', 'Python'],
    links: [{ label: 'GitHub', href: 'https://github.com/ashukumarjha108/BigStep-CustomFit' }],
  },
  {
    name: 'Stick Hero',
    blurb: 'A Java arcade game (stretch, balance, cross), built as a team project in the Advanced Programming course.',
    stack: ['Java'],
    links: [{ label: 'GitHub', href: 'https://github.com/vaibhav7899ops/AP-PROJECT' }],
    note: 'Team project; the repository is hosted by a teammate.',
  },
]
