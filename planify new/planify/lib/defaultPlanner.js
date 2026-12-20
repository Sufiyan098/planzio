// Shared default planner: a complete 2-year Python + AI roadmap.
// One roadmap entry per week (104 weeks). Each entry feeds a curriculum track,
// so every week of the two years has unique, in-depth content.

// [python, ai/ml, coding practice, ai practice, project]
const ROADMAP = [
  // ---------- Quarter 1: Python Foundations (weeks 1-13) ----------
  ["Setup: install Python, VS Code, Git; REPL, variables and core types", "AI landscape: ML vs deep learning vs LLMs; where Python fits", "Create a venv, run your first script, commit it to Git", "Tour scikit-learn toy datasets and a Jupyter notebook", "Project: command-line calculator v1"],
  ["Numbers, strings, f-strings, input/output and type conversion", "What is a model? Features, labels and prediction", "10 easy string and number kata", "Load the Iris dataset; inspect shape, columns and target", "Project: unit converter CLI"],
  ["Lists, tuples, slicing, loops and iteration patterns", "Train/test split and your first KNN classifier", "10 list and loop exercises", "Train KNN on Iris and measure accuracy", "Project: to-do list CLI (in memory)"],
  ["Dictionaries, sets and comprehensions", "Accuracy, precision and recall intuition", "10 dict and comprehension tasks", "Build a confusion matrix for Iris", "Project: flashcard quiz CLI"],
  ["Conditionals, functions, arguments and return values", "Overfitting vs underfitting", "10 function-writing katas", "Plot a decision boundary with matplotlib", "Refactor the calculator into functions"],
  ["Modules, packages, pip and virtual environments", "Bias-variance tradeoff", "Install and use requests and rich", "Show bias-variance with polynomial fits", "Project: weather CLI using a public API"],
  ["Files: open, read, write, CSV and paths", "Data cleaning basics", "Parse a CSV and summarize it", "Clean the Titanic dataset (missing values)", "Project: CSV expense tracker"],
  ["Exceptions, error handling, logging", "Feature engineering intuition", "Harden scripts with try/except", "Engineer 3 new Titanic features", "Add logging to the expense tracker"],
  ["OOP: classes, objects, attributes and methods", "Train a decision tree", "Model real objects as classes", "Compare a tree with KNN on Titanic", "Project: OOP bank account simulator"],
  ["OOP: inheritance, dunder methods and composition", "Model evaluation with cross-validation", "Refactor code using inheritance", "Run 5-fold CV on Titanic", "Project: library management system"],
  ["JSON, HTTP APIs and the requests library", "Random forests and feature importance", "Consume a public REST API", "RandomForest on Titanic; plot importances", "Project: news reader CLI"],
  ["Git and GitHub workflow; reading tracebacks", "Your first notebook report", "Debug 5 broken snippets", "Build a notebook mini-report on Iris", "Publish the calculator on GitHub"],
  ["Review: mini Python exam and retro", "Review: ML vocabulary mind map", "20 mixed exercises", "Redo Iris end-to-end from memory", "Project demo day + README"],

  // ---------- Quarter 2: Python Intermediate & CS (weeks 14-26) ----------
  ["pathlib, os, shutil and datetime", "NumPy arrays vs Python lists", "Script that walks a file tree", "NumPy broadcasting drills", "Project: bulk file organizer"],
  ["Iterators, generators and yield", "NumPy indexing and aggregation", "Build a generator pipeline", "Analyze Iris with NumPy only", "Project: log parser with generators"],
  ["Decorators, closures and functools", "Pandas Series and DataFrame", "Write 3 reusable decorators", "Pandas basics on Titanic", "Memoize a slow function"],
  ["Context managers, with-blocks and type hints", "Pandas cleaning and groupby", "Write your own context manager", "Groupby: survival by class and sex", "Project: safe file writer"],
  ["Regular expressions", "Pandas merge and pivot tables", "10 regex puzzles", "Merge two CSVs; build a pivot table", "Project: email extractor"],
  ["Testing with pytest and assertions", "Matplotlib and Seaborn visuals", "Write tests for the calculator", "Create 6 chart types from Titanic", "Add a test suite to the to-do app"],
  ["Data structures: stack and queue", "SQL: SELECT, WHERE, ORDER BY", "Implement stack and queue", "Install SQLite and run basic queries", "Project: CLI with undo history"],
  ["Linked lists and hashing", "SQL: JOIN and GROUP BY", "Implement a hash map", "Join Titanic tables in SQLite", "Project: contact book with dict index"],
  ["Sorting algorithms and Big-O", "SQL from Python with sqlite3", "Implement 5 sorts and time them", "Load a CSV into SQLite with Python", "Project: benchmark script"],
  ["Recursion, BFS and DFS", "HTTP APIs and JSON handling", "Recursive puzzles; maze BFS", "Fetch and store API data", "Project: folder search tool"],
  ["Async basics with asyncio", "Requests, retries and rate limits", "Concurrent downloads", "Robust API client with retries", "Project: async scraper (ethics-safe)"],
  ["Packaging, pyproject and linting", "From notebook to clean script", "Package a utility module", "Convert a notebook into a module", "Publish a tiny package locally"],
  ["Review: build a CLI app", "Review: data workflow", "Refactor and test", "End-to-end: CSV to SQL to chart", "Demo day 2"],

  // ---------- Quarter 3: Data & Tooling (weeks 27-39) ----------
  ["Pandas advanced: apply, map and dates", "Statistics: mean, median and variance", "Groupby challenge set", "Describe Titanic numerically", "Project: sales analytics notebook"],
  ["Data cleaning project on a messy dataset", "Distributions and histograms", "Handle duplicates, outliers and types", "Plot distributions and spot outliers", "Clean a real Kaggle dataset"],
  ["SQL joins deep dive", "Correlation and causation", "10 SQL join exercises", "Correlation heatmap", "Project: SQL reporting script"],
  ["SQL window functions and CTEs", "Probability basics", "Window function drills", "Simulate dice and the birthday paradox", "Project: KPI dashboard CLI"],
  ["REST API design with FastAPI", "Hypothesis testing intuition", "Build /hello and /items endpoints", "Run a t-test on Titanic", "Project: API serving CSV data"],
  ["FastAPI validation and auto docs", "p-values and confidence intervals", "Add Pydantic models", "Interpret CIs for group means", "Project: full CRUD notes API"],
  ["HTTP, status codes and auth basics", "A/B testing logic", "Add API-key auth", "Simulate an A/B test", "Secure the notes API"],
  ["Environment variables and config", "Bayesian thinking", "Move secrets to .env", "Update a belief with Bayes", "Project: config-driven app"],
  ["Docker basics", "Time series introduction", "Write a Dockerfile", "Plot daily counts over time", "Dockerize the notes API"],
  ["Git branching, PRs and code review", "Time series: moving averages", "Practice branch, merge and PR", "Compute a 7-day moving average", "Team-style repo workflow"],
  ["Performance profiling", "Visualization for insight", "Profile slow code", "Build a 4-chart data story", "Optimize the data pipeline"],
  ["Logging and monitoring basics", "Ethics, bias and privacy in data", "Add structured logs", "Audit a dataset for bias", "Harden the API with logs"],
  ["Review: data project", "Review: statistics cheat sheet", "25 SQL/Pandas tasks", "End-to-end EDA report", "Demo day 3"],

  // ---------- Quarter 4: ML Foundations (weeks 40-52) ----------
  ["Math with NumPy: vectors and norms", "Linear regression from scratch", "Vector and matrix drills", "Derive and implement least squares", "Project: house-price baseline"],
  ["Matrices and matrix operations", "Gradient descent", "Implement gradient descent", "Tune learning rate and plot loss", "Train a linear model on real data"],
  ["Calculus intuition: derivatives", "Logistic regression", "Numerical derivative drills", "Implement sigmoid and log-loss", "Project: binary classifier"],
  ["Probability with code", "Regularization: L1 and L2", "Simulate common distributions", "Ridge vs Lasso on housing data", "Compare the models"],
  ["scikit-learn pipelines", "Decision trees and entropy", "Build Pipeline + ColumnTransformer", "Visualize a decision tree", "Project: reproducible ML pipeline"],
  ["Feature scaling and encoding", "Random forests and boosting", "Compare scalers", "Gradient boosting with sklearn", "Kaggle-style submission"],
  ["Cross-validation and grid search", "SVM and kernels", "Run GridSearchCV", "SVM on the digits dataset", "Project: model selection notebook"],
  ["Metrics for classification", "k-means clustering", "Precision/recall/F1 drills", "Cluster customers", "Segmentation mini-app"],
  ["Metrics for regression", "PCA dimensionality reduction", "RMSE and MAE experiments", "PCA on digits and visualize", "Project: dimensionality report"],
  ["Imbalanced data", "Anomaly detection", "Resampling experiments", "Isolation Forest on transactions", "Project: fraud-check script"],
  ["Model persistence with joblib", "ML project workflow", "Save and load models", "Structure an ML repo", "Package a model as a CLI"],
  ["Explainability basics", "Feature importance and SHAP ideas", "Permutation importance", "Explain your best model", "Write a model card"],
  ["Review: ML capstone 1", "Review: math for ML", "Rebuild 3 models from memory", "Retrain the best model", "Year 1 portfolio review"],

  // ---------- Quarter 5: Deep Learning (weeks 53-65) ----------
  ["Tensors with NumPy", "Perceptron to neural network", "Implement a single neuron", "Forward pass by hand", "Project: neural net from scratch"],
  ["Automatic differentiation idea", "Loss functions", "Numeric gradient check", "Compare MSE vs cross-entropy", "Train a tiny net on XOR"],
  ["PyTorch tensors", "Activation functions", "Tensor shape drills", "ReLU vs sigmoid vs tanh", "Port the XOR net to PyTorch"],
  ["PyTorch autograd", "Backpropagation", "Autograd exercises", "Gradients by hand vs autograd", "Project: MNIST first attempt"],
  ["Datasets and DataLoader", "Training loops and epochs", "Build a custom Dataset", "Train an MLP on MNIST", "Modular training script"],
  ["Optimizers: SGD and Adam", "Overfitting in deep nets", "Compare optimizers", "Add dropout and weight decay", "Improve MNIST accuracy"],
  ["GPU basics and device handling", "CNN intuition", "Move tensors to the device", "Build a small CNN", "Project: CNN on MNIST"],
  ["Regularization and early stopping", "Convolutions and pooling", "Early-stopping experiment", "CNN on a CIFAR-10 subset", "Experiment tracker sheet"],
  ["Saving and loading checkpoints", "Transfer learning", "Checkpoint and resume training", "Fine-tune a pretrained ResNet", "Project: image classifier app"],
  ["Debugging neural networks", "Batch normalization", "Fix vanishing gradients", "Add BatchNorm and compare", "Train longer, improve results"],
  ["Experiment tracking", "Data augmentation", "Track runs in a CSV", "Augment CIFAR images", "Improve the image model"],
  ["Mixed precision and speed", "Embeddings intuition", "Benchmark fp16", "Visualize embeddings", "Project: similar-image search"],
  ["Review: DL capstone", "Review: DL concepts", "Rebuild the CNN from memory", "Train a final image model", "Demo day 5"],

  // ---------- Quarter 6: NLP & LLMs (weeks 66-78) ----------
  ["Text preprocessing and normalization", "Tokenization", "Clean and normalize a text corpus", "Train a tokenizer", "Project: text classification baseline"],
  ["Word embeddings with word2vec", "RNN and LSTM intuition", "Train word2vec with gensim", "LSTM on sentiment data", "Project: sentiment analyzer"],
  ["Transformers: the attention idea", "Attention mechanics", "Implement scaled dot-product attention", "Visualize attention weights", "Attention notebook"],
  ["Hugging Face transformers", "BERT and encoder models", "Load a pipeline", "Fine-tune BERT on a tiny dataset", "Text classifier v2"],
  ["Prompt engineering basics", "GPT-style decoder models", "Write 10 prompt variations", "Compare prompts across tasks", "Prompt library file"],
  ["OpenAI-compatible APIs", "Temperature, top_p and tokens", "Build an API wrapper", "Run sampling experiments", "Project: chat CLI"],
  ["Local LLMs with Ollama", "Model sizes and quantization", "Call Ollama from Python", "Compare 2 models on the same tasks", "Local AI assistant"],
  ["Embeddings for search", "Vector similarity", "Cosine similarity drills", "Build a semantic search index", "Search over your notes"],
  ["RAG: chunking and retrieval", "Vector databases", "Chunk a PDF", "Store embeddings in Chroma or FAISS", "RAG over your own docs"],
  ["RAG: generation and citations", "Hallucination and grounding", "Build a cited answerer", "Evaluate RAG answers", "Project: document Q&A app"],
  ["Evaluation of LLM apps", "Prompt injection and safety", "Write an eval rubric", "Red-team your chatbot", "Safety notes"],
  ["Fine-tuning vs prompting vs RAG", "Model cards and licensing", "Decide for 3 use cases", "Read a model card", "Architecture decision doc"],
  ["Review: NLP/LLM capstone", "Review: transformer mental model", "Rebuild RAG from memory", "Finalize the RAG app", "Demo day 6"],

  // ---------- Quarter 7: AI Engineering & MLOps (weeks 79-91) ----------
  ["Project structure for AI apps", "Agents: tools and loops", "Refactor into packages", "Build a tool-using loop", "Agent v1 with a calculator tool"],
  ["FastAPI for AI services", "Function calling and tool schemas", "Wrap the model in an API", "Add 2 tools to the agent", "Project: agent API"],
  ["Streaming responses", "Agent memory", "Stream tokens", "Add conversation memory", "Chat UI backend"],
  ["Vector DB and caching", "Multi-agent patterns", "Add an in-memory cache", "Orchestrate 2 agents", "Multi-agent mini system"],
  ["Testing LLM apps", "Evaluation datasets", "Mock the LLM in tests", "Build a 20-case eval set", "Eval report"],
  ["Observability and logging", "Guardrails", "Trace prompts and latency", "Add validation and fallbacks", "Production-ready logging"],
  ["Docker for AI apps", "Deployment basics", "Multi-stage Dockerfile", "Deploy locally with compose", "Containerized AI app"],
  ["CI/CD with GitHub Actions", "Secrets and API keys", "Add a lint/test workflow", "Manage keys safely", "Green CI badge"],
  ["Cost, latency and scaling", "Model selection tradeoffs", "Benchmark tokens/sec", "Compare local vs API", "Cost report"],
  ["Caching and batching", "Monitoring drift", "Implement a response cache", "Simulate model drift", "Ops dashboard"],
  ["Security for AI apps", "Rate limiting and abuse", "Add rate limiting", "Test abuse cases", "Hardened deployment"],
  ["Portfolio and docs", "Technical writing", "Write a README with diagrams", "Write an architecture post", "Portfolio site draft"],
  ["Review: engineering capstone", "Review: MLOps checklist", "Fix tech debt", "Final QA", "Demo day 7"],

  // ---------- Quarter 8: Capstone, Specialization & Career (weeks 92-104) ----------
  ["Choose a specialty and set up the repo", "Pick a capstone domain", "Set up the capstone repo", "Survey models and papers", "Capstone proposal"],
  ["Capstone sprint 1: data", "Literature review", "Write a data collection script", "Read 3 papers", "Data pipeline"],
  ["Capstone sprint 2: baseline", "Baseline model", "Do EDA and build a baseline", "Train the baseline", "Baseline results"],
  ["Capstone sprint 3: improve", "Iterate on the model", "Feature iteration", "Run experiment 2", "Improved model"],
  ["Capstone sprint 4: evaluate", "Evaluate rigorously", "Error analysis", "Build an eval suite", "Eval report"],
  ["Capstone sprint 5: serve", "Package and serve", "Build the service layer", "Deploy locally", "Working demo"],
  ["Capstone sprint 6: polish", "UX and polish", "Add a UI", "Run a user test", "Polished demo"],
  ["Interview prep: Python", "Interview prep: ML theory", "10 coding problems", "10 ML questions", "Mock interview 1"],
  ["Interview prep: system design", "Interview prep: LLMs", "Design exercises", "LLM Q&A drill", "Mock interview 2"],
  ["Resume and GitHub cleanup", "Portfolio storytelling", "Polish 3 repos", "Write project stories", "Resume v1"],
  ["Job applications", "Open-source contribution", "Apply to 5 roles", "Make 1 OSS pull request", "Application tracker"],
  ["Final review", "Year 2 retrospective", "Final skills audit", "Update the learning plan", "Celebrate and set next goals"],
  ["Graduation project demo", "What next: research vs industry", "Publish final notes", "Share the capstone", "Graduation demo day"],
]

const PHASES = [
  "Python Foundations",
  "Python Intermediate & CS",
  "Data & Tooling",
  "ML Foundations",
  "Deep Learning",
  "NLP & LLMs",
  "AI Engineering & MLOps",
  "Capstone & Career",
]

const REVIEW_IDEAS = [
  "Retro: wins, blockers and one next step",
  "Spaced repetition on this week's Python notes",
  "Spaced repetition on this week's AI notes",
  "Re-solve one coding problem without hints",
  "Explain this week's hardest idea in plain words",
  "Update your learning log and skill checklist",
  "Review code: refactor one function for clarity",
  "Write a short blog note about what you learned",
  "Check project board and reprioritize tasks",
  "Quiz yourself: 5 Python + 5 AI questions",
  "Plan next week's calendar blocks and goals",
  "Clean up notes and commit everything to Git",
]

const REST_IDEAS = [
  "Recovery: 30 min walk and 20 pages of a Python book",
  "Recovery: stretch, hydrate and read an AI article",
  "Recovery: no screens for an hour, then light flashcards",
  "Recovery: watch one conference talk and take notes",
  "Recovery: tidy workspace and review your goals",
  "Recovery: read the docs of one library you use",
  "Recovery: sleep well and plan the week ahead",
  "Recovery: light exercise and a paper abstract",
]

const modulo = (n, m) => ((n % m) + m) % m

const phaseForWeek = (index) => PHASES[Math.floor(index / 13)] || PHASES[PHASES.length - 1]

const REVIEW_TRACK = Array.from({ length: ROADMAP.length }, (_, i) => {
  const idea = REVIEW_IDEAS[i % REVIEW_IDEAS.length]
  return `Week ${i + 1} (${phaseForWeek(i)}) review: ${idea}`
})

const REST_TRACK = Array.from({ length: ROADMAP.length }, (_, i) => {
  const idea = REST_IDEAS[i % REST_IDEAS.length]
  return `Week ${i + 1} (${phaseForWeek(i)}) rest: ${idea}`
})

export const DEFAULT_WEEK_RHYTHM = {
  0: "Review & Rest",
  1: "Python Foundations",
  2: "AI & Machine Learning",
  3: "Coding Practice",
  4: "AI Practice",
  5: "Project Build",
  6: "Weekly Review",
}

export const DEFAULT_CURRICULUM = {
  "Python Foundations": ROADMAP.map((week) => week[0]),
  "AI & Machine Learning": ROADMAP.map((week) => week[1]),
  "Coding Practice": ROADMAP.map((week) => week[2]),
  "AI Practice": ROADMAP.map((week) => week[3]),
  "Project Build": ROADMAP.map((week) => week[4]),
  "Weekly Review": REVIEW_TRACK,
  "Review & Rest": REST_TRACK,
}

export const DEFAULT_FORM_DATA = {
  field: "Technology",
  currentSkill: "Beginner",
  focusArea: "Skills",
  learningGoals: "Python programming and AI engineering",
  actionPlans: "Daily coding practice, weekly AI experiments and monthly projects",
  buildingProjects: "AI-powered Python applications",
  productivityGoals: "Ship one project per month and study 15 hours per week",
  duration: "2",
  timeAllocation: "15",
  interests: ["Python", "Machine Learning", "LLMs"],
  strengths: "",
  weaknesses: "",
}

export const DEFAULT_PLANNER_SUMMARY =
  "A complete 2-year Python + AI roadmap: Python foundations, computer science, data tooling, " +
  "machine learning, deep learning, NLP and LLMs, AI engineering, then a capstone and career prep. " +
  "Every week combines study, practice and a project milestone."

export function getDefaultPlanner() {
  return {
    weekRhythm: { ...DEFAULT_WEEK_RHYTHM },
    curriculum: JSON.parse(JSON.stringify(DEFAULT_CURRICULUM)),
    summary: DEFAULT_PLANNER_SUMMARY,
    formData: JSON.parse(JSON.stringify(DEFAULT_FORM_DATA)),
  }
}

// Returns null when the saved plan is not usable, so callers can fall back.
export function normalizePlanner(weekRhythm, curriculum) {
  if (!weekRhythm || typeof weekRhythm !== "object" || Array.isArray(weekRhythm)) return null
  if (!curriculum || typeof curriculum !== "object" || Array.isArray(curriculum)) return null

  const normalizedCurriculum = {}
  for (const [track, modules] of Object.entries(curriculum)) {
    if (Array.isArray(modules)) {
      const cleaned = modules.map((item) => String(item || "").trim()).filter(Boolean)
      if (cleaned.length > 0) normalizedCurriculum[track] = cleaned
    } else if (typeof modules === "string") {
      // Older planners stored arrays joined into one string; split on clear separators.
      const cleaned = modules
        .split(/\s{2,}|\n|;\s*/)
        .map((item) => item.trim())
        .filter(Boolean)
      if (cleaned.length > 1) normalizedCurriculum[track] = cleaned
    }
  }

  for (const track of Object.values(weekRhythm)) {
    if (!normalizedCurriculum[track] || normalizedCurriculum[track].length === 0) return null
  }

  return { weekRhythm, curriculum: normalizedCurriculum }
}

export function moduleForWeek(modules, weekIndex) {
  if (!Array.isArray(modules) || modules.length === 0) return ""
  return modules[modulo(weekIndex, modules.length)]
}

const findTrack = (name, tracks) => {
  const lower = String(name || "").toLowerCase().trim()
  if (!lower) return null
  return (
    tracks.find((track) => track.toLowerCase() === lower) ||
    tracks.find(
      (track) =>
        lower.includes(track.toLowerCase()) || track.toLowerCase().includes(lower)
    ) ||
    null
  )
}

// Merges a partial AI response into the complete default roadmap, so the
// planner is always full-length even when a small model returns weak JSON.
export function mergeWithDefaultPlanner(parsed) {
  const base = getDefaultPlanner()
  const tracks = Object.keys(base.curriculum)

  const aiCurriculum = parsed?.curriculum
  if (aiCurriculum && typeof aiCurriculum === "object" && !Array.isArray(aiCurriculum)) {
    for (const [key, value] of Object.entries(aiCurriculum)) {
      const target = findTrack(key, tracks)
      if (!target) continue

      let aiItems = []
      if (Array.isArray(value)) {
        aiItems = value.map((item) => String(item).trim()).filter(Boolean)
      } else if (typeof value === "string" && value.trim()) {
        const parts = value
          .split(/\s{2,}|\n|;\s*/)
          .map((item) => item.trim())
          .filter(Boolean)
        if (parts.length > 1) aiItems = parts
      }
      if (aiItems.length === 0) continue

      // Keep the AI topics first, then extend with the roadmap so the plan
      // still covers all 104 weeks.
      const existing = base.curriculum[target] || []
      const merged = aiItems.slice(0, 104)
      for (let i = merged.length; i < 104; i++) {
        merged.push(existing[i] || existing[i % Math.max(1, existing.length)] || merged[i % merged.length])
      }
      base.curriculum[target] = merged
    }
  }

  const aiRhythm = parsed?.weekRhythm
  if (aiRhythm && typeof aiRhythm === "object" && !Array.isArray(aiRhythm)) {
    const mapped = {}
    let complete = true
    for (const [day, track] of Object.entries(aiRhythm)) {
      const target = findTrack(track, tracks)
      if (!target) {
        complete = false
        break
      }
      mapped[day] = target
    }
    if (complete && Object.keys(mapped).length > 0) base.weekRhythm = mapped
  }

  if (typeof parsed?.summary === "string" && parsed.summary.trim()) {
    base.summary = parsed.summary.trim()
  }

  return base
}
