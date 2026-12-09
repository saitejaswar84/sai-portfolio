// Fully client-side assistant for the portfolio chat. No API, no key, no
// backend: it matches a visitor's question to the best-fit intent and
// answers in Sai's voice, grounded in the resume data. Always available.

import { profile } from './resume';

const EMAIL = profile.email;

interface Intent {
  keys: string[];
  answer: string;
}

// Ordered most-specific first so ties resolve to the more precise topic.
const INTENTS: Intent[] = [
  {
    keys: ['why gpt', 'why use', 'why choose', 'why pick', 'why did you', 'why that', 'which model', 'model choice', 'why not', 'tradeoff', 'trade-off', 'why go with'],
    answer:
      "I pick models based on the task, not hype. For the enterprise RAG work at Amex, GPT-4 gave the best quality for complex reasoning over customer records, so it earned its cost there. For cheaper or faster paths I'll drop to smaller or open models, and honestly sometimes a well-tuned gradient booster beats an LLM entirely. The call is always accuracy vs latency vs cost for that specific problem.",
  },
  {
    keys: ['salary', 'compensation', 'ctc', 'pay', 'visa', 'sponsor', 'sponsorship', 'notice period', 'age', 'married', 'personal', 'expected', 'relocat package'],
    answer:
      `That one is best discussed with Sai directly, email ${EMAIL}. Here I mostly cover his professional background, experience, projects, and skills.`,
  },
  {
    keys: ['rag', 'llm', 'llms', 'generative', 'genai', 'gen ai', 'language model', 'vector', 'embedding', 'langchain', 'gpt', 'retrieval'],
    answer:
      "Most of my RAG work is at American Express, where I built retrieval over 15M+ customer interaction records with GPT-4, LangChain, Pinecone, and ChromaDB, which cut analyst research time by 45%. I also run multi-agent setups with LangChain orchestration, and I've fine-tuned LLaMA models with LoRA for domain-specific tasks. The part I care about most is getting retrieval right: chunking, embedding quality, and reranking matter more than which model you pick.",
  },
  {
    keys: ['fraud', 'risk', 'detection', 'anomaly', 'false positive'],
    answer:
      "Fraud detection is probably my deepest area. At Infosys I built pipelines on BigQuery ML and GCP Dataflow scoring 20M+ transactions a day, which lifted fraud-identification accuracy 32% and cut false positives 25%. At American Express I fine-tuned transformer models for fraud-risk classification (28% better accuracy) and added SHAP and LIME so the models stay auditable for regulators. The hard part is always drift and the gap between offline metrics and real production catch rates.",
  },
  {
    keys: ['mlops', 'llmops', 'deploy', 'deployment', 'ci/cd', 'cicd', 'pipeline', 'production', 'monitoring', 'docker', 'kubernetes', 'mlflow', 'devops'],
    answer:
      "On MLOps I use MLflow for tracking, GitHub Actions for CI/CD, and Docker plus Kubernetes (GKE/EKS) for deployment, with monitoring for drift and model decay. At Amex this cut deployment cycles by 40% while keeping governance and reproducibility intact. I treat 'it works in the notebook' as maybe 40% of the job; the rest is getting it live and keeping it healthy.",
  },
  {
    keys: ['tech stack', 'stack', 'tools', 'technologies', 'languages', 'frameworks', 'what do you use', 'skills', 'toolkit'],
    answer:
      "Core stack is Python, with TensorFlow, PyTorch, and XGBoost for modeling. For generative AI it's LangChain, LlamaIndex, RAG, and vector DBs like Pinecone, FAISS, and ChromaDB. On the ops side, MLflow, Docker, Kubernetes, and CI/CD. Cloud is mostly GCP (Vertex AI, BigQuery, Dataflow) and AWS (SageMaker, S3, Lambda). My sweet spot is where applied LLMs meet solid MLOps.",
  },
  {
    keys: ['relocat', 'relocation', 'where are you', 'based', 'remote', 'onsite', 'on-site', 'hybrid', 'location', 'move'],
    answer:
      "I'm based in California and I'm open to relocation. Happy to talk remote, hybrid, or on-site depending on the team and the role.",
  },
  {
    keys: ['american express', 'amex', 'express'],
    answer:
      "At American Express I was an AI Engineer (Aug 2025 to Oct 2026). I built enterprise RAG over 15M+ records with GPT-4 and LangChain, fine-tuned transformers for fraud-risk classification, shipped MLOps with MLflow and CI/CD, and added SHAP and LIME explainability for regulatory audits. I also led multi-agent systems that cut response turnaround by 50%.",
  },
  {
    keys: ['infosys'],
    answer:
      "At Infosys I was an AI/ML Engineer (2020 to 2023). I designed fraud-detection pipelines on BigQuery ML, GCP Dataflow, and PostgreSQL scoring 20M+ transactions daily (32% better accuracy, 25% fewer false positives), built scalable workflows with TFX, Vertex AI, Docker, and GKE, and shipped forecasting models with LightGBM, ARIMA, and Prophet.",
  },
  {
    keys: ['hexaware', 'first job', 'junior', 'data scientist', 'started'],
    answer:
      "I started at Hexaware as a Junior Data Scientist (2019 to 2020). Classic foundations: EDA, predictive models like Random Forests and XGBoost, clustering and PCA for customer segmentation, and data pipelines with PySpark, MongoDB, and AWS SageMaker.",
  },
  {
    keys: ['project', 'projects', 'portfolio', 'built', 'side project', 'ficopilot', 'shipped'],
    answer:
      "A few highlights: an enterprise RAG knowledge platform and a multi-agent support-automation system at Amex, real-time fraud detection at scale at Infosys, and explainable credit-risk models with SHAP and LIME. On my own I built an LLM fine-tuning and evaluation pipeline on LLaMA, and Ficopilot, a Streamlit app that does natural-language financial analysis over your spreadsheets.",
  },
  {
    keys: ['nlp', 'bert', 'roberta', 'ner', 'text', 'nltk', 'natural language'],
    answer:
      "On NLP I've worked with BERT, RoBERTa, NER, and NLTK, plus the whole LLM side (fine-tuning and RAG). At Infosys I used NER and NLTK to automate document classification and invoice extraction, which cut manual processing by 50%.",
  },
  {
    keys: ['vision', 'image', 'cnn', 'mask r-cnn', 'opencv', 'computer vision'],
    answer:
      "I've done some computer vision too, mainly Mask R-CNN for document and invoice processing at Infosys. My center of gravity is NLP and LLMs, but I'm comfortable reaching for CV when the problem needs it.",
  },
  {
    keys: ['education', 'degree', 'study', 'studied', 'university', 'college', 'master', 'masters', 'school', 'gpa', 'graduate'],
    answer:
      "I have a Master's in Computer Science from California State University, Dominguez Hills (2025, GPA 3.52), and a B.Tech in Computer Science from Raghu Engineering College in India (2019).",
  },
  {
    keys: ['certif', 'certified', 'certificate', 'credential', 'aws certified'],
    answer:
      "Certifications: AWS Certified AI Practitioner, Generative AI with AWS (Udacity), Model Context Protocol (MCP) for Beginners (Microsoft), Scientific Computing with Python, AWS Academy ML, and Google Cloud Infrastructure & App Modernization.",
  },
  {
    keys: ['contact', 'email', 'reach', 'get in touch', 'connect', 'hire', 'hiring', 'available', 'linkedin', 'phone', 'call'],
    answer:
      `The best way to reach me is email: ${EMAIL}. I'm open to AI/ML Engineer roles right now, so if you're hiring or just want to swap notes, reach out and I'll get back to you quickly.`,
  },
  {
    keys: ['why hire', 'why should', 'strength', 'strengths', 'stand out', 'best', 'strongest', 'good fit', 'value'],
    answer:
      "Short version: I ship ML that actually makes it to production and moves real metrics, and I stick around to see it work. I've built fraud detection at scale and modern RAG and multi-agent systems, and I have the MLOps muscle to keep them reliable. I also know when not to over-engineer; sometimes a tuned gradient booster beats a fancy deep model, and I'll make that call.",
  },
  {
    keys: ['experience', 'background', 'about you', 'who are you', 'yourself', 'summary', 'years', 'how long', 'career'],
    answer:
      "I'm an AI/ML engineer with around 5 years building generative AI, fraud detection, and production ML across financial services and enterprise. Most recently AI Engineer at American Express (RAG, multi-agent systems, explainable risk models), before that AI/ML Engineer at Infosys (large-scale fraud pipelines on GCP), and I started as a data scientist at Hexaware. I like owning the whole lifecycle, from the model to getting it deployed and monitored.",
  },
];

const GREETINGS = ['hi', 'hey', 'hello', 'yo', 'hiya', 'hola', 'sup', 'howdy', 'good morning', 'good afternoon', 'good evening'];

const GREETING_REPLY =
  "Hey! I'm Sai's assistant. Ask me about his experience at American Express, Infosys, or Hexaware, his projects, his tech stack, MLOps, or how to get in touch.";

const THANKS_REPLY = "Anytime. If you want to go deeper on anything, just ask, or reach Sai directly at " + EMAIL + '.';

const FALLBACK =
  `I'm not sure I have a good answer for that one. I'm focused on Sai's resume and work, so I can cover his experience at American Express, Infosys, or Hexaware, his projects, tech stack, MLOps, fraud detection, education, or how to reach him. Try one of those, or email ${EMAIL} for anything else.`;

export function answer(question: string): string {
  const q = question.toLowerCase().trim();

  if (!q) return FALLBACK;

  // Greeting (only when the message is basically just a greeting)
  if (q.length <= 14 && GREETINGS.some((g) => q === g || q.startsWith(g + ' ') || q.startsWith(g + '!') || q.startsWith(g + ','))) {
    return GREETING_REPLY;
  }
  if (/\b(thanks|thank you|thx|appreciate|cheers)\b/.test(q)) {
    return THANKS_REPLY;
  }

  let best: Intent | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    let score = 0;
    for (const key of intent.keys) {
      if (q.includes(key)) score += key.includes(' ') ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = intent;
    }
  }

  return best && bestScore >= 1 ? best.answer : FALLBACK;
}
