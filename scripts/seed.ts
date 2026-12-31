import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Course,
  LearningPath,
  Lesson,
  Project,
} from "@/lib/models";

loadEnvConfig(process.cwd());

const courses = [
  {
    title: "Introduction to Artificial Intelligence",
    slug: "introduction-to-artificial-intelligence",
    description:
      "Understand what artificial intelligence means, how AI systems are built, and where their capabilities and limitations lie.",
    category: "Artificial Intelligence",
    level: "beginner",
    estimatedHours: 3,
  },
  {
    title: "Understanding Machine Learning",
    slug: "understanding-machine-learning",
    description:
      "Explore how data, models and objectives combine to let computers learn patterns from examples.",
    category: "Machine Learning",
    level: "beginner",
    estimatedHours: 5,
  },
  {
    title: "Mathematics for Artificial Intelligence",
    slug: "mathematics-for-artificial-intelligence",
    description:
      "Build practical intuition for vectors, matrices, functions and derivatives used in intelligent systems.",
    category: "Mathematics",
    level: "beginner",
    estimatedHours: 8,
  },
  {
    title: "Probability and Statistics for Machine Learning",
    slug: "probability-statistics-machine-learning",
    description:
      "Reason about data, uncertainty and evidence with probability and statistical estimation.",
    category: "Mathematics",
    level: "beginner",
    estimatedHours: 8,
  },
  {
    title: "Pattern Recognition Foundations",
    slug: "pattern-recognition-foundations",
    description:
      "Study the core tasks of recognizing patterns, estimating uncertainty and making decisions from observations.",
    category: "Pattern Recognition",
    level: "intermediate",
    estimatedHours: 7,
  },
  {
    title: "Introduction to Neural Networks",
    slug: "introduction-to-neural-networks",
    description:
      "Understand neurons, layers, activation functions and how network parameters are learned.",
    category: "Neural Networks",
    level: "beginner",
    estimatedHours: 6,
  },
  {
    title: "Deep Learning Foundations",
    slug: "deep-learning-foundations",
    description:
      "Explore representation learning, optimization and the design choices behind deep neural networks.",
    category: "Deep Learning",
    level: "intermediate",
    estimatedHours: 8,
  },
  {
    title: "Generative AI and Large Language Models",
    slug: "generative-ai-large-language-models",
    description:
      "Learn how generative models represent data and how language models produce text from context.",
    category: "Generative AI",
    level: "beginner",
    estimatedHours: 5,
  },
] as const;

const lessons = [
  {
    courseSlug: courses[0].slug,
    title: "What do we mean by artificial intelligence?",
    slug: "what-is-artificial-intelligence",
    order: 0,
    estimatedMinutes: 18,
    content: [
      {
        type: "text",
        heading: "A useful way to think about AI",
        body:
          "Artificial intelligence is a broad field concerned with building systems that perform tasks involving perception, prediction, language or decision-making. The label describes a family of approaches, not a single machine or a guarantee of human-like understanding.",
      },
      {
        type: "text",
        heading: "Tasks, data and objectives",
        body:
          "A practical AI system is designed for a particular task. It receives inputs, uses a representation or model, and produces an output that can be assessed against an objective. The quality of the result depends on the data, the assumptions and the way success is measured.",
      },
      {
        type: "diagram",
        heading: "A simple system map",
        body: "Input data → model → output → evaluation. Each stage adds assumptions that should be examined.",
      },
      {
        type: "practical",
        heading: "Ask better questions",
        body:
          "When you encounter an AI claim, ask what task is being performed, what information the system uses, how its output is evaluated and where it is likely to fail.",
      },
    ],
  },
  {
    courseSlug: courses[0].slug,
    title: "Capabilities, limitations and responsible use",
    slug: "ai-capabilities-and-limitations",
    order: 1,
    estimatedMinutes: 20,
    content: [
      {
        type: "text",
        heading: "Capability is task-specific",
        body:
          "A system can perform impressively on one task and fail on a nearby task when the input, data distribution or evaluation changes. Performance on a benchmark is evidence about that benchmark, not proof of general competence.",
      },
      {
        type: "text",
        heading: "Where limitations come from",
        body:
          "Limited or biased data, imperfect objectives, uncertainty and changes in the real world all constrain an AI system. Human oversight is especially important when decisions affect safety, rights or access to essential services.",
      },
      {
        type: "practical",
        heading: "Evaluate before relying",
        body:
          "Consider who may be affected, what errors cost, whether the system can explain its uncertainty and what human process exists to review or correct its outputs.",
      },
    ],
  },
  {
    courseSlug: courses[1].slug,
    title: "How a machine-learning model learns",
    slug: "how-machine-learning-models-learn",
    order: 0,
    estimatedMinutes: 22,
    content: [
      {
        type: "text",
        heading: "Learning from examples",
        body:
          "In supervised learning, a dataset contains examples paired with target outcomes. A model maps an input to a prediction. Training adjusts the model's parameters so that predictions become more consistent with the examples and the chosen objective.",
      },
      {
        type: "equation",
        equation: "y = f_{\\theta}(x)",
      },
      {
        type: "text",
        heading: "The parts of the process",
        body:
          "Here x is an input, y is a target or prediction, f is the model family, and θ denotes adjustable parameters. A loss function measures mismatch. Optimization searches for parameters that reduce the loss on training data.",
      },
      {
        type: "code",
        heading: "The training loop in words",
        language: "text",
        code: "predict → measure error → adjust parameters → repeat",
      },
      {
        type: "practical",
        heading: "Generalization matters",
        body:
          "A model that memorizes training examples may perform poorly on new data. Hold-out evaluation helps estimate whether learned patterns transfer beyond the examples used to fit the model.",
      },
    ],
  },
  {
    courseSlug: courses[2].slug,
    title: "Vectors as data representations",
    slug: "vectors-as-data-representations",
    order: 0,
    estimatedMinutes: 20,
    content: [
      {
        type: "text",
        heading: "Turning observations into numbers",
        body:
          "Many learning methods represent an observation as a vector. Each coordinate records a feature, such as a measurement or an encoded property. This representation lets mathematical operations compare observations and transform them.",
      },
      {
        type: "equation",
        equation: "\\mathbf{x} = (x_1, x_2, \\ldots, x_D)^\\mathsf{T}",
      },
      {
        type: "text",
        heading: "Why representation choices matter",
        body:
          "Features determine which differences are visible to a model. Scaling, missing values and encoding choices can change distances and optimization, so data representation is part of model design rather than a neutral preprocessing step.",
      },
      {
        type: "practical",
        heading: "A first check",
        body:
          "Before training, inspect feature ranges, units and missingness. Ask whether each coordinate is meaningful for the task and whether its scale could dominate other features.",
      },
    ],
  },
  {
    courseSlug: courses[3].slug,
    title: "Probability as a language for uncertainty",
    slug: "probability-and-model-uncertainty",
    order: 0,
    estimatedMinutes: 20,
    content: [
      {
        type: "text",
        heading: "Uncertainty is part of prediction",
        body:
          "A prediction is often uncertain because observations are noisy, information is incomplete or multiple explanations fit the evidence. Probability provides a consistent framework for representing uncertainty and updating beliefs when evidence arrives.",
      },
      {
        type: "equation",
        equation: "p(\\theta \\mid x) = \\frac{p(x \\mid \\theta)p(\\theta)}{p(x)}",
      },
      {
        type: "text",
        heading: "Reading the relationship",
        body:
          "Bayes' rule relates a posterior belief about a quantity to the likelihood of observed data and a prior belief. It is a mathematical relationship; applying it requires a model and assumptions about how evidence was generated.",
      },
    ],
  },
  {
    courseSlug: courses[4].slug,
    title: "From observations to decisions",
    slug: "observations-to-decisions",
    order: 0,
    estimatedMinutes: 18,
    content: [
      {
        type: "text",
        heading: "Recognition and decision-making",
        body:
          "Pattern recognition studies how observations can be assigned to categories or mapped to useful outputs. A decision rule combines information from a model with the costs and consequences of possible errors.",
      },
      {
        type: "text",
        heading: "Errors are not interchangeable",
        body:
          "Two classifiers with similar overall accuracy may have very different error patterns. Evaluation should examine the errors relevant to the task, including their distribution across groups and their practical consequences.",
      },
    ],
  },
  {
    courseSlug: courses[5].slug,
    title: "A neural network as a composition of functions",
    slug: "neural-networks-as-functions",
    order: 0,
    estimatedMinutes: 22,
    content: [
      {
        type: "text",
        heading: "Layers transform representations",
        body:
          "A neural network composes simple parameterized transformations. Each layer maps one representation to another, and nonlinear activation functions allow the full composition to express relationships that a single linear transformation cannot.",
      },
      {
        type: "equation",
        equation: "h = \\phi(W\\mathbf{x} + \\mathbf{b})",
      },
      {
        type: "text",
        heading: "Learning the parameters",
        body:
          "Training adjusts weights and biases to reduce a loss. Gradients describe how the loss changes as parameters change; backpropagation efficiently computes these derivatives through a composition of operations.",
      },
    ],
  },
  {
    courseSlug: courses[6].slug,
    title: "Why depth can build useful representations",
    slug: "depth-and-representation-learning",
    order: 0,
    estimatedMinutes: 20,
    content: [
      {
        type: "text",
        heading: "Hierarchical transformations",
        body:
          "Deep models apply many transformations in sequence. In suitable settings, early transformations can capture simpler regularities while later ones combine them into features useful for a task. This is a modeling possibility, not a guarantee of meaningful or reliable behavior.",
      },
      {
        type: "practical",
        heading: "More depth is not automatically better",
        body:
          "Architecture, data quality, optimization, evaluation and computational cost all matter. Compare models on held-out data and consider whether added complexity improves the outcomes that matter.",
      },
    ],
  },
  {
    courseSlug: courses[7].slug,
    title: "How language models use context",
    slug: "how-language-models-use-context",
    order: 0,
    estimatedMinutes: 22,
    content: [
      {
        type: "text",
        heading: "Text as a sequence",
        body:
          "A language model processes text as a sequence of tokens. During training, many modern language models learn to predict a next token from preceding context. Repeating this prediction process can produce coherent text, but does not by itself establish that generated claims are true.",
      },
      {
        type: "equation",
        equation: "p(x_1, \\ldots, x_T) = \\prod_{t=1}^{T} p(x_t \\mid x_1, \\ldots, x_{t-1})",
      },
      {
        type: "practical",
        heading: "Use generated text critically",
        body:
          "Generated responses can be fluent while incorrect or incomplete. Verify important claims with reliable sources and avoid sharing sensitive information with systems unless their data practices are appropriate.",
      },
    ],
  },
];

const learningPaths = [
  {
    title: "AI Literacy for Everyone",
    slug: "ai-literacy-for-everyone",
    description: "Understand AI, its uses, limits and impact on everyday life.",
    level: "beginner",
    courseSlugs: [courses[0].slug, courses[1].slug, courses[7].slug],
    estimatedHours: 13,
  },
  {
    title: "Mathematics Behind AI",
    slug: "mathematics-behind-ai",
    description: "Build mathematical intuition for data, probability and models.",
    level: "beginner",
    courseSlugs: [courses[2].slug, courses[3].slug, courses[4].slug],
    estimatedHours: 23,
  },
  {
    title: "Machine Learning Foundations",
    slug: "machine-learning-foundations",
    description: "Connect learning principles to pattern recognition and neural networks.",
    level: "beginner",
    courseSlugs: [courses[1].slug, courses[4].slug, courses[5].slug],
    estimatedHours: 18,
  },
  {
    title: "Become an AI Developer",
    slug: "become-an-ai-developer",
    description: "Progress from mathematical tools to deep learning foundations.",
    level: "intermediate",
    courseSlugs: [courses[2].slug, courses[1].slug, courses[5].slug, courses[6].slug],
    estimatedHours: 27,
  },
  {
    title: "Understanding Generative AI",
    slug: "understanding-generative-ai",
    description: "Explore the foundations and language-model ideas behind generative AI.",
    level: "beginner",
    courseSlugs: [courses[0].slug, courses[6].slug, courses[7].slug],
    estimatedHours: 16,
  },
];

const projects = [
  {
    title: "Explore a dataset",
    slug: "explore-a-dataset",
    description:
      "Inspect feature distributions, missing values and relationships before choosing a model.",
    difficulty: "beginner",
    category: "Data exploration",
    instructions: [
      "Identify the observations and features.",
      "Summarize scales, missing values and unusual observations.",
      "Write down limitations of the dataset before making predictions.",
    ],
  },
  {
    title: "Build a linear regression model",
    slug: "build-linear-regression",
    description:
      "Fit a linear model, inspect residuals and compare its predictions with a simple baseline.",
    difficulty: "beginner",
    category: "Linear models",
    instructions: [
      "Define a prediction target and a training split.",
      "Fit a model and compare it with a mean-prediction baseline.",
      "Inspect residual patterns and describe where the model is inadequate.",
    ],
  },
  {
    title: "Visualize a classification problem",
    slug: "visualize-classification",
    description:
      "Plot labeled observations and reason about how a decision boundary separates classes.",
    difficulty: "beginner",
    category: "Classification",
    instructions: [
      "Plot observations by their input features.",
      "Compare class overlap with the errors made by a simple classifier.",
      "Explain how class imbalance could affect accuracy.",
    ],
  },
  {
    title: "Experiment with a neural network",
    slug: "experiment-with-a-neural-network",
    description:
      "Change network capacity and observe the relationship between model complexity and evaluation.",
    difficulty: "intermediate",
    category: "Neural networks",
    instructions: [
      "Record a baseline before changing model capacity.",
      "Compare training and held-out performance.",
      "Explain whether additional capacity improved generalization.",
    ],
  },
  {
    title: "Explore Bayesian prediction",
    slug: "explore-bayesian-prediction",
    description:
      "Examine how prior assumptions and observed evidence combine to form predictive beliefs.",
    difficulty: "intermediate",
    category: "Bayesian learning",
    instructions: [
      "State a prior assumption and the evidence available.",
      "Compare the posterior under different reasonable priors.",
      "Describe what uncertainty remains after observing the data.",
    ],
  },
];

function laboratoryBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_PRML_LAB_URL;
  if (!configured) return null;
  try {
    const url = new URL(configured);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString().replace(/\/$/, "")
      : null;
  } catch {
    return null;
  }
}

async function seed() {
  await connectToDatabase();

  for (const course of courses) {
    await Course.updateOne(
      { slug: course.slug },
      {
        $setOnInsert: {
          ...course,
          thumbnail: null,
          instructor: null,
          published: true,
        },
      },
      { upsert: true },
    );
  }

  const courseDocuments = await Course.find(
    { slug: { $in: courses.map((course) => course.slug) } },
    { _id: 1, slug: 1 },
  ).lean();
  const courseIdBySlug = new Map(
    courseDocuments.map((course) => [course.slug, course._id]),
  );

  for (const lesson of lessons) {
    const courseId = courseIdBySlug.get(lesson.courseSlug);
    if (!courseId) throw new Error("Seed course was not created.");

    await Lesson.updateOne(
      { slug: lesson.slug },
      {
        $setOnInsert: {
          courseId,
          title: lesson.title,
          slug: lesson.slug,
          order: lesson.order,
          estimatedMinutes: lesson.estimatedMinutes,
          content: lesson.content,
          published: true,
        },
      },
      { upsert: true },
    );
  }

  for (const path of learningPaths) {
    const courseIds = path.courseSlugs.flatMap((slug) => {
      const courseId = courseIdBySlug.get(slug);
      return courseId ? [courseId] : [];
    });
    await LearningPath.updateOne(
      { slug: path.slug },
      {
        $setOnInsert: {
          title: path.title,
          slug: path.slug,
          description: path.description,
          level: path.level,
          courseIds,
          estimatedHours: path.estimatedHours,
          published: true,
        },
      },
      { upsert: true },
    );
  }

  const labUrl = laboratoryBaseUrl();
  for (const project of projects) {
    await Project.updateOne(
      { slug: project.slug },
      {
        $setOnInsert: {
          ...project,
          labUrl,
          published: true,
        },
      },
      { upsert: true },
    );
  }

  console.info("Seed complete: courses, learning paths, lessons and projects are available.");
}

seed()
  .catch((error: unknown) => {
    console.error(
      "Seed failed",
      error instanceof Error ? error.name : "UnknownError",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
