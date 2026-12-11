// Lesson Plan Portal
// St. Joseph's College (Autonomous), Tiruchirappalli - IQAC
// Academic Year 2026-2027

const BLOOMS_LEVELS = [
  'L1 – Remember',
  'L2 – Understand',
  'L3 – Apply',
  'L4 – Analyze',
  'L5 – Evaluate',
  'L6 – Create'
];

const LEARNING_RESOURCES_OPTIONS = [
  'Text Book / Study Material',
  'Reference Book / Standard Reference',
  'PPT / Interactive Lecture Slides',
  'JosTEL LMS / E-Content / Moodle',
  'NPTEL / SWAYAM / Coursera MOOCs',
  'Research Papers / Journal Articles',
  'Lab Manual / Simulation Software',
  'Web Links / Online Repositories',
  'Other'
];

const STAGE_DEFINITIONS = [
  {
    id: 'motivation',
    number: 1,
    title: 'Motivation',
    timeRange: '0–5 minutes',
    durationMins: 5,
    icon: 'sparkles',
    accent: 'amber',
    prompt: 'How do you plan to motivate students?',
    options: {
      'Real-life Example': [
        { key: 'situation', label: 'Describe the real-life situation', type: 'textarea', placeholder: 'Describe a relatable real-world scenario...' },
        { key: 'relevance', label: 'Relevance to the topic', type: 'textarea', placeholder: 'How is this situation connected to today’s topic?' },
        { key: 'question', label: 'Question to ask students', type: 'textarea', placeholder: 'What question will you ask students to spark curiosity?' },
        { key: 'expected_response', label: 'Expected student response', type: 'textarea', placeholder: 'What response do you expect from students?' }
      ],
      'Trigger Question': [
        { key: 'question', label: 'Enter the question', type: 'textarea', placeholder: 'Write a thought-provoking trigger question...' },
        { key: 'expected_response', label: 'Expected response', type: 'textarea', placeholder: 'What answers or ideas do you expect?' },
        { key: 'follow_up_question', label: 'Follow-up question', type: 'textarea', placeholder: 'Follow-up question to bridge into the lesson...' }
      ],
      'Case Study': [
        { key: 'case_description', label: 'Case description', type: 'textarea', placeholder: 'Briefly describe the mini case study...' },
        { key: 'problem_highlighted', label: 'Problem to be highlighted', type: 'textarea', placeholder: 'Key issue or dilemma in the case...' },
        { key: 'discussion_question', label: 'Discussion question', type: 'textarea', placeholder: 'Question to initiate class discussion...' }
      ],
      'Video / News Clip': [
        { key: 'video_source', label: 'Video URL / Link', type: 'text', placeholder: 'Paste video or news clip URL...' },
        { key: 'duration', label: 'Duration', type: 'text', placeholder: 'e.g., 3 minutes' },
        { key: 'observation_question', label: 'Observation question', type: 'textarea', placeholder: 'What should students observe while watching?' }
      ],
      'Problem Scenario': [
        { key: 'problem_statement', label: 'Problem statement', type: 'textarea', placeholder: 'Present a puzzling or practical problem scenario...' },
        { key: 'clues_provided', label: 'Clues provided', type: 'textarea', placeholder: 'Hints or constraints given to students...' },
        { key: 'expected_response', label: 'Expected student response', type: 'textarea', placeholder: 'How should students reason about the scenario?' }
      ],
      'Brainstorming': [
        { key: 'theme', label: 'Theme', type: 'text', placeholder: 'Central theme for brainstorming...' },
        { key: 'guiding_question', label: 'Guiding question', type: 'textarea', placeholder: 'Prompt to generate rapid student ideas...' },
        { key: 'expected_contributions', label: 'Expected student contributions', type: 'textarea', placeholder: 'Key ideas or keywords expected from students...' }
      ],
      'Demonstration': [
        { key: 'demo_description', label: 'Demonstration description', type: 'textarea', placeholder: 'Describe the quick live or visual demonstration...' },
        { key: 'materials_required', label: 'Materials / tools required', type: 'text', placeholder: 'e.g., Sample dataset, whiteboard, apparatus...' },
        { key: 'observation_question', label: 'Observation question', type: 'textarea', placeholder: 'What should students notice during the demo?' }
      ]
    }
  },
  {
    id: 'recapitulation',
    number: 2,
    title: 'Recapitulation',
    timeRange: '5–10 minutes',
    durationMins: 5,
    icon: 'history',
    accent: 'sky',
    prompt: "How will you assess students' previous knowledge?",
    options: {
      'Oral Questioning': [
        { key: 'previous_topic', label: 'Previous topic', type: 'text', placeholder: 'e.g., Relational Database Concepts' },
        { key: 'num_questions', label: 'Number of questions', type: 'number', placeholder: 'e.g., 2' },
        { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'List the oral questions (e.g., Q1: ..., Q2: ...)' },
        { key: 'expected_answers', label: 'Expected answers', type: 'textarea', placeholder: 'Expected student responses...' }
      ],
      'Quiz': [
        { key: 'question_type', label: 'Question type', type: 'select', choices: ['MCQ', 'True / False', 'Short Answer', 'Fill in the Blanks', 'Mixed'] },
        { key: 'num_questions', label: 'Number of questions', type: 'number', placeholder: 'e.g., 5' },
        { key: 'quiz_questions', label: 'Quiz questions', type: 'textarea', placeholder: 'Enter quiz questions and key...' }
      ],
      'Concept Mapping': [
        { key: 'previous_concepts', label: 'Previous concepts', type: 'textarea', placeholder: 'List prior concepts students need to recall...' },
        { key: 'relationships', label: 'Relationships to be recalled', type: 'textarea', placeholder: 'Connections between prior concepts...' },
        { key: 'mapping_tool', label: 'Mapping tool', type: 'text', placeholder: 'e.g., Whiteboard / MindMeister / Coggle' }
      ],
      'Think-Pair-Share': [
        { key: 'discussion_question', label: 'Discussion question', type: 'textarea', placeholder: 'Question connecting prior knowledge...' },
        { key: 'pair_instructions', label: 'Pair activity instructions', type: 'textarea', placeholder: 'Instructions for thinking and pairing (2–3 mins)...' },
        { key: 'expected_response', label: 'Expected response', type: 'textarea', placeholder: 'Key points pairs should share...' }
      ],
      'Previous Lesson Review': [
        { key: 'previous_topic', label: 'Previous topic', type: 'text', placeholder: 'Title of the previous class topic...' },
        { key: 'key_concepts', label: 'Key concepts to recall', type: 'textarea', placeholder: 'Core takeaways from the previous lesson...' },
        { key: 'connection', label: 'Connection with current topic', type: 'textarea', placeholder: 'How previous concepts lead into today’s topic...' }
      ],
      'Short Written Test': [
        { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'Enter short written test questions...' },
        { key: 'marks', label: 'Marks', type: 'number', placeholder: 'e.g., 5' },
        { key: 'completion_time', label: 'Expected completion time', type: 'text', placeholder: 'e.g., 4 minutes' }
      ]
    }
  },
  {
    id: 'lecture',
    number: 3,
    title: 'Lecture / Presentation / Concept Explanation',
    timeRange: '10–25 minutes',
    durationMins: 15,
    icon: 'book-open',
    accent: 'indigo',
    prompt: 'What teaching strategy will you adopt to explain the concept?',
    hasLearningResources: true,
    options: {
      'Lecture-based Learning': [
        { key: 'concepts_subtopics', label: 'Concepts & Subtopics', type: 'textarea', placeholder: 'Key concepts and subtopics covered...' },
        { key: 'explanation_sequence', label: 'Explanation Sequence / Examples', type: 'textarea', placeholder: 'Step-by-step flow and illustrative examples...' }
      ],
      'Experiential Learning': [
        { key: 'experience_activity', label: 'Concrete Experience / Activity', type: 'textarea', placeholder: 'Hands-on or real-world experience...' },
        { key: 'reflection_takeaway', label: 'Reflection & Conceptual Takeaway', type: 'textarea', placeholder: 'How students connect experience to theory...' }
      ],
      'Problem-Based Learning (PBL)': [
        { key: 'problem_statement', label: 'Problem Statement', type: 'textarea', placeholder: 'Central problem driving the explanation...' },
        { key: 'solution_approach', label: 'Concepts & Solution Approach', type: 'textarea', placeholder: 'Concepts required and solution steps...' }
      ],
      'Case-Based Learning': [
        { key: 'case_scenario', label: 'Case Scenario', type: 'textarea', placeholder: 'Case study context presented...' },
        { key: 'analytical_points', label: 'Key Analysis & Conclusions', type: 'textarea', placeholder: 'Core principles derived from the case...' }
      ],
      'Collaborative & Cooperative Learning': [
        { key: 'group_task', label: 'Collaborative Task', type: 'textarea', placeholder: 'Shared concept-building task...' },
        { key: 'expected_outcome', label: 'Expected Group Outcome', type: 'textarea', placeholder: 'Target conceptual understanding...' }
      ],
      'Flipped Classroom': [
        { key: 'pre_class_material', label: 'Pre-class Material & Task', type: 'textarea', placeholder: 'Video/reading reviewed before class...' },
        { key: 'in_class_discussion', label: 'In-class Clarification & Discussion', type: 'textarea', placeholder: 'Deeper classroom discussion points...' }
      ],
      'Inquiry-Based Learning': [
        { key: 'inquiry_question', label: 'Driving Inquiry Question', type: 'textarea', placeholder: 'Open-ended question students investigate...' },
        { key: 'guided_discovery', label: 'Guided Discovery Points', type: 'textarea', placeholder: 'Evidence and conclusions reached...' }
      ],
      'Socratic Dialogue / Critical Pedagogy': [
        { key: 'guiding_questions', label: 'Probing / Guiding Questions', type: 'textarea', placeholder: 'Sequence of Socratic questions...' },
        { key: 'critical_insights', label: 'Expected Critical Insights', type: 'textarea', placeholder: 'Conceptual breakthroughs expected...' }
      ],
      'Project-Based Learning': [
        { key: 'project_focus', label: 'Project Concept / Scope', type: 'textarea', placeholder: 'Concept explained through mini-project...' },
        { key: 'milestones', label: 'Design Steps & Expected Output', type: 'textarea', placeholder: 'Key milestones and deliverables...' }
      ],
      'Service Learning': [
        { key: 'community_context', label: 'Community / Social Context', type: 'textarea', placeholder: 'Real-world community application...' },
        { key: 'academic_linkage', label: 'Academic Concept Linkage', type: 'textarea', placeholder: 'Course concepts reinforced...' }
      ],
      'Studio / Workshop-Based Learning': [
        { key: 'workshop_focus', label: 'Studio / Workshop Focus', type: 'textarea', placeholder: 'Creative or technical concept demonstrated...' },
        { key: 'guided_practice', label: 'Guided Practice & Output', type: 'textarea', placeholder: 'Steps and expected student output...' }
      ],
      'Role Play and Dramatization': [
        { key: 'scenario_roles', label: 'Scenario & Roles', type: 'textarea', placeholder: 'Situation and assigned student roles...' },
        { key: 'concept_debrief', label: 'Concept Debrief & Takeaway', type: 'textarea', placeholder: 'Key concepts highlighted after role play...' }
      ],
      'Peer Teaching and Evaluation': [
        { key: 'peer_topics', label: 'Subtopics for Peer Teaching', type: 'textarea', placeholder: 'Concepts explained by student peers...' },
        { key: 'evaluation_focus', label: 'Peer Feedback & Synthesis', type: 'textarea', placeholder: 'Faculty synthesis and accuracy check...' }
      ],
      'Differentiated Instruction': [
        { key: 'tiered_approach', label: 'Tiered Explanation Approach', type: 'textarea', placeholder: 'Varied explanations for diverse learners...' },
        { key: 'support_scaffold', label: 'Scaffolding & Extension Tasks', type: 'textarea', placeholder: 'Support materials and challenge prompts...' }
      ],
      'Data-Driven Instruction': [
        { key: 'diagnostic_data', label: 'Diagnostic / Performance Input', type: 'textarea', placeholder: 'Prior quiz/response gaps addressed...' },
        { key: 'targeted_explanation', label: 'Targeted Concept Explanation', type: 'textarea', placeholder: 'Focused explanation addressing gaps...' }
      ]
    }
  },
  {
    id: 'presentation',
    number: 4,
    title: 'Demonstration',
    timeRange: '25–35 minutes',
    durationMins: 10,
    icon: 'monitor-play',
    accent: 'violet',
    prompt: 'What hands-on demonstration will you conduct?',
    options: {
      'Hands-on Lab / Practical Demonstration (Science & Computing)': [
        { key: 'tools_software', label: 'Tools / Apparatus / Software Required', type: 'text', placeholder: 'e.g., MySQL Workbench, Spectrometer, Python IDLE...' },
        { key: 'procedure_output', label: 'Hands-on Procedure & Expected Output', type: 'textarea', placeholder: 'Step-by-step live hands-on demonstration and expected result...' }
      ],
      'Hands-on Experimental / Specimen Demonstration (Life & Physical Sciences)': [
        { key: 'materials_specimens', label: 'Materials / Specimens Required', type: 'text', placeholder: 'e.g., Microscope slides, reagents, circuit board...' },
        { key: 'observation_inference', label: 'Hands-on Observation & Inference', type: 'textarea', placeholder: 'What students observe and infer hands-on...' }
      ],
      'Hands-on Workshop / Studio Practice (Arts, Humanities & Design)': [
        { key: 'activity_medium', label: 'Medium / Text / Studio Material Used', type: 'text', placeholder: 'e.g., Literary excerpt, storyboard sheet, editing suite...' },
        { key: 'guided_output', label: 'Hands-on Guided Steps & Creative Output', type: 'textarea', placeholder: 'Practical walkthrough and expected student output...' }
      ],
      'Hands-on Case / Data / Document Analysis (Commerce & Social Sciences)': [
        { key: 'dataset_tool', label: 'Dataset / Financial Sheet / Case Tool', type: 'text', placeholder: 'e.g., Tally, Excel ledger, Census dataset, legal case...' },
        { key: 'analytical_outcome', label: 'Hands-on Steps & Expected Outcome', type: 'textarea', placeholder: 'Live analytical steps demonstrated and key takeaway...' }
      ]
    }
  },
  {
    id: 'activity',
    number: 5,
    title: 'Student Activity',
    timeRange: '35–45 minutes',
    durationMins: 10,
    icon: 'users',
    accent: 'emerald',
    prompt: 'What learning activity will students perform?',
    options: {
      'Individual Problem-solving': [
        { key: 'problem_statement', label: 'Problem statement', type: 'textarea', placeholder: 'Problem assigned to each student...' },
        { key: 'instructions', label: 'Instructions', type: 'textarea', placeholder: 'Step-by-step instructions for students...' },
        { key: 'expected_solution', label: 'Expected solution', type: 'textarea', placeholder: 'Outline of the expected solution...' },
        { key: 'evaluation_criteria', label: 'Evaluation criteria', type: 'textarea', placeholder: 'How student work will be evaluated...' }
      ],
      'Group Discussion': [
        { key: 'discussion_topic', label: 'Discussion topic', type: 'text', placeholder: 'Topic for small-group discussion...' },
        { key: 'group_size', label: 'Group size', type: 'number', placeholder: 'e.g., 4' },
        { key: 'discussion_duration', label: 'Discussion duration', type: 'text', placeholder: 'e.g., 8 minutes' },
        { key: 'expected_output', label: 'Expected output', type: 'textarea', placeholder: 'Summary points or group presentation...' }
      ],
      'Case Study Analysis': [
        { key: 'case_description', label: 'Case description', type: 'textarea', placeholder: 'Provide the case details...' },
        { key: 'analysis_questions', label: 'Analysis questions', type: 'textarea', placeholder: 'Questions students must answer...' },
        { key: 'expected_conclusions', label: 'Expected conclusions', type: 'textarea', placeholder: 'Expected analytical findings...' }
      ],
      'Hands-on Exercise': [
        { key: 'exercise_instructions', label: 'Exercise instructions', type: 'textarea', placeholder: 'Task instructions for hands-on practice...' },
        { key: 'tools_required', label: 'Tools required', type: 'text', placeholder: 'Software, lab kit, or worksheets...' },
        { key: 'expected_output', label: 'Expected output', type: 'textarea', placeholder: 'Deliverable or working output expected...' }
      ],
      'Peer Learning': [
        { key: 'topic', label: 'Topic for peer explanation', type: 'text', placeholder: 'Concept students explain to peers...' },
        { key: 'student_grouping', label: 'Student grouping', type: 'text', placeholder: 'e.g., Pairs or groups of 3' },
        { key: 'expected_output', label: 'Expected learning output', type: 'textarea', placeholder: 'Mutual understanding and peer feedback...' }
      ],
      'Think-Pair-Share': [
        { key: 'thinking_question', label: 'Individual thinking question', type: 'textarea', placeholder: 'Question for 2 mins of solo thinking...' },
        { key: 'pair_task', label: 'Pair discussion task', type: 'textarea', placeholder: 'Task for 4 mins of pair discussion...' },
        { key: 'sharing_instructions', label: 'Sharing instructions', type: 'textarea', placeholder: 'How pairs will share with the class...' }
      ],
      'Role Play': [
        { key: 'scenario', label: 'Scenario', type: 'textarea', placeholder: 'Describe the role-play situation...' },
        { key: 'roles_assigned', label: 'Roles assigned', type: 'textarea', placeholder: 'List roles and responsibilities...' },
        { key: 'expected_outcome', label: 'Expected learning outcome', type: 'textarea', placeholder: 'Insights students should gain...' }
      ],
      'Project-based Activity': [
        { key: 'task_description', label: 'Task description', type: 'textarea', placeholder: 'Mini-project task to execute...' },
        { key: 'deliverables', label: 'Deliverables', type: 'textarea', placeholder: 'Artifacts or outputs to submit...' },
        { key: 'evaluation_criteria', label: 'Evaluation criteria', type: 'textarea', placeholder: 'Rubric or grading points...' }
      ]
    }
  },
  {
    id: 'consolidation',
    number: 6,
    title: 'Consolidation',
    timeRange: '45–50 minutes',
    durationMins: 5,
    icon: 'layers',
    accent: 'teal',
    prompt: 'How will you reinforce the concepts taught?',
    options: {
      'Summary / Recapitulation': [
        { key: 'key_points', label: 'Key points', type: 'textarea', placeholder: 'Bullet summary of the lesson...' },
        { key: 'concepts_to_reinforce', label: 'Concepts to reinforce', type: 'textarea', placeholder: 'Core ideas to emphasize before closing...' }
      ],
      'Concept Map': [
        { key: 'main_concept', label: 'Main concept', type: 'text', placeholder: 'e.g., Normalization' },
        { key: 'related_concepts', label: 'Related concepts', type: 'textarea', placeholder: 'e.g., Data Redundancy, Anomalies, 1NF, 2NF, 3NF' },
        { key: 'concept_relationships', label: 'Concept relationships / Expected output', type: 'textarea', placeholder: 'How students connect the concepts...' }
      ],
      'Question and Answer': [
        { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'Consolidation questions...' },
        { key: 'expected_answers', label: 'Expected answers', type: 'textarea', placeholder: 'Expected student answers...' },
        { key: 'misconceptions', label: 'Misconceptions to clarify', type: 'textarea', placeholder: 'Common errors or doubts to address...' }
      ],
      'One-minute Paper': [
        { key: 'prompt', label: 'Question / prompt', type: 'textarea', placeholder: 'e.g., Write the single most important takeaway...' },
        { key: 'expected_reflection', label: 'Expected student reflection', type: 'textarea', placeholder: 'Key points expected in student reflections...' }
      ],
      'Exit Ticket': [
        { key: 'questions', label: 'Questions', type: 'textarea', placeholder: '1–2 quick exit questions...' },
        { key: 'expected_response', label: 'Expected response', type: 'textarea', placeholder: 'Target response showing mastery...' },
        { key: 'submission_method', label: 'Submission method', type: 'select', choices: ['Paper Slip', 'Google Form / LMS', 'QR / Poll', 'Oral Exit Check'] }
      ],
      'Muddiest Point': [
        { key: 'question', label: 'Question about the most difficult concept', type: 'textarea', placeholder: 'Prompt asking which concept remains unclear...' },
        { key: 'clarification_strategy', label: 'Clarification strategy', type: 'textarea', placeholder: 'How you will address unclear points...' }
      ],
      'Quick Revision': [
        { key: 'topics_to_revise', label: 'Topics to revise', type: 'textarea', placeholder: 'Key subtopics for rapid revision...' },
        { key: 'revision_method', label: 'Revision method', type: 'text', placeholder: 'e.g., Flashcards, rapid-fire Q&A, board summary' }
      ]
    }
  }
];

const STAGE7_FORMATIVE_OPTIONS = {
  'Oral Assessment': [
    { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'Oral assessment questions...' },
    { key: 'expected_answers', label: 'Expected answers', type: 'textarea', placeholder: 'Expected student responses...' },
    { key: 'blooms_level', label: "Bloom's level", type: 'select', choices: BLOOMS_LEVELS }
  ],
  'MCQ Quiz': [
    { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'Enter MCQ questions...' },
    { key: 'options', label: 'Options', type: 'textarea', placeholder: 'List answer choices (A, B, C, D)...' },
    { key: 'correct_answers', label: 'Correct answers', type: 'textarea', placeholder: 'Answer key...' },
    { key: 'marks', label: 'Marks', type: 'number', placeholder: 'e.g., 10' }
  ],
  'Short Answer Test': [
    { key: 'questions', label: 'Questions', type: 'textarea', placeholder: 'Enter short answer questions...' },
    { key: 'marks', label: 'Marks', type: 'number', placeholder: 'e.g., 10' },
    { key: 'expected_answers', label: 'Expected answers', type: 'textarea', placeholder: 'Key points expected in answers...' },
    { key: 'blooms_level', label: "Bloom's level", type: 'select', choices: BLOOMS_LEVELS }
  ],
  'Problem-solving Assessment': [
    { key: 'problem_statement', label: 'Problem statement', type: 'textarea', placeholder: 'Problem for formative assessment...' },
    { key: 'blooms_level', label: "Bloom's level", type: 'select', choices: BLOOMS_LEVELS },
    { key: 'expected_solution', label: 'Expected solution / output', type: 'textarea', placeholder: 'Expected solution...' },
    { key: 'evaluation_rubric', label: 'Evaluation rubric / criteria', type: 'textarea', placeholder: 'Grading rubric or criteria...' }
  ],
  'Practical Assessment': [
    { key: 'task', label: 'Task', type: 'textarea', placeholder: 'Practical task to perform...' },
    { key: 'tools_required', label: 'Tools required', type: 'text', placeholder: 'Software or lab tools...' },
    { key: 'expected_output', label: 'Expected output', type: 'textarea', placeholder: 'Expected practical result...' },
    { key: 'assessment_criteria', label: 'Assessment criteria', type: 'textarea', placeholder: 'Criteria for grading practical work...' }
  ],
  'Case Study Assessment': [
    { key: 'case_text', label: 'Case', type: 'textarea', placeholder: 'Case scenario for assessment...' },
    { key: 'analytical_questions', label: 'Analytical questions', type: 'textarea', placeholder: 'Questions requiring analysis...' },
    { key: 'expected_response', label: 'Expected response', type: 'textarea', placeholder: 'Expected analytical response...' },
    { key: 'rubric', label: 'Rubric', type: 'textarea', placeholder: 'Evaluation rubric...' }
  ]
};

const STAGE7_ASSIGNMENT_OPTIONS = {
  'Assignment': [
    { key: 'description', label: 'Assignment description', type: 'textarea', placeholder: 'Describe the post-class assignment...' },
    { key: 'submission_format', label: 'Submission format', type: 'text', placeholder: 'e.g., Written report / PDF' },
    { key: 'deadline', label: 'Deadline', type: 'text', placeholder: 'e.g., Next class' },
    { key: 'evaluation_criteria', label: 'Evaluation criteria', type: 'textarea', placeholder: 'Criteria for grading the assignment...' }
  ],
  'Group Assignment': [
    { key: 'group_task', label: 'Group task', type: 'textarea', placeholder: 'Describe the collaborative assignment...' },
    { key: 'group_size', label: 'Group size', type: 'number', placeholder: 'e.g., 3' },
    { key: 'deliverables', label: 'Deliverables', type: 'textarea', placeholder: 'Files, report, or presentation to submit...' },
    { key: 'assessment_rubric', label: 'Assessment rubric', type: 'textarea', placeholder: 'Rubric for group evaluation...' }
  ]
};

const STORAGE_KEY = 'IQAC_LESSON_PLANS_V1';

const DEFAULT_STAGE_DURATIONS = {
  motivation: 5,
  recapitulation: 5,
  lecture: 15,
  presentation: 10,
  activity: 10,
  consolidation: 5,
  assessment: 10
};

const ALL_STAGE_ORDER = [
  { id: 'motivation', number: 1, title: 'Motivation' },
  { id: 'recapitulation', number: 2, title: 'Recapitulation' },
  { id: 'lecture', number: 3, title: 'Lecture / Presentation / Concept Explanation' },
  { id: 'presentation', number: 4, title: 'Demonstration' },
  { id: 'activity', number: 5, title: 'Student Activity' },
  { id: 'consolidation', number: 6, title: 'Consolidation' },
  { id: 'assessment', number: 7, title: 'Assessment / Assignment' }
];

class LessonPlanApp {
  constructor() {
    this.departments = [];
    this.syllabusCourses = [];
    this.syllabusByCode = new Map();
    this.syllabusLoaded = false;
    this.currentUser = null;
    this.authChecked = false;
    this.authBackendAvailable = true;
    this.loginError = '';
    this.loginLoading = false;
    this.loginShowPassword = false;
    this.loginUsername = '';
    this.sessionConflictMessage = '';
    this.serverPlans = [];
    this.adminUsers = [];
    this.portalDepartments = [];
    this.newUserForm = { username: '', name: '', password: '', role: 'STAFF', departmentId: '' };
    this.userCreateLoading = false;
    this.adminTab = 'department'; // 'department' | 'faculty' | 'course' | 'all_columns' | 'users'
    this.adminDeptFilter = 'all';
    this.adminStatusFilter = 'all';
    this.adminSearch = '';
    this.selectedDept = localStorage.getItem('LP_SELECTED_DEPT') || 'Computer Science';
    this.plans = this.loadSavedPlans();
    this.activePlan = this.createDefaultPlan();
    this.viewMode = 'form'; // 'form' | 'dashboard' | 'admin' | 'print'
    this.editorLayout = 'focused'; // 'focused' (1 stage at a time) | 'all' (all 7 stages stacked)
    this.activeStageIndex = 0; // 0..6
  }

  async init() {
    await this.checkAuth();
    await Promise.all([
      this.loadDepartmentsData(),
      this.loadSyllabusData(),
      this.fetchMyPlans()
    ]);
    this.applyUserToActivePlan();
    if (!this.activePlan.department_name) {
      this.activePlan.department_name = this.selectedDept;
    }
    if (this.isSuperAdmin()) {
      this.viewMode = 'admin';
      await this.fetchServerPlans();
    }
    this.render();
  }

  canAccessAdminPanel() {
    if (!this.currentUser) return !this.authBackendAvailable;
    return this.isSuperAdmin();
  }

  getMySavedPlans() {
    if (!this.currentUser) return this.plans;
    const uLower = (this.currentUser.username || '').trim().toLowerCase();
    const nLower = (this.currentUser.name || '').trim().toLowerCase();
    return (this.plans || []).filter(p => {
      const pu = (p.username || '').trim().toLowerCase();
      const pn = (p.faculty_name || '').trim().toLowerCase();
      if (uLower && pu) return pu === uLower;
      if (nLower && pn) return pn === nLower;
      return !pu && !pn;
    });
  }

  async fetchMyPlans() {
    try {
      const res = await fetch('api/lesson_plan.php?action=list&scope=mine', { cache: 'no-store', credentials: 'include' });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const myLocal = this.getMySavedPlans();
        const byId = new Map();
        myLocal.forEach(p => byId.set(p.id, p));
        json.data.forEach(p => byId.set(p.id, p));
        this.plans = Array.from(byId.values()).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''));
        this.persistPlans();
      }
    } catch (e) {}
  }

  async fetchServerPlans() {
    try {
      const res = await fetch('api/lesson_plan.php?action=list&scope=all', { cache: 'no-store', credentials: 'include' });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        this.serverPlans = json.data;
      }
    } catch (e) {}
  }

  async checkAuth() {
    try {
      const res = await fetch('/api/auth/me', { credentials: 'include' });
      if (res.status === 404) {
        // Local static preview without Next.js backend
        this.authBackendAvailable = false;
        this.authChecked = true;
        return;
      }
      this.authBackendAvailable = true;
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.authenticated && data.user) {
        this.currentUser = data.user;
      } else {
        this.currentUser = null;
        if (data.sessionTerminated && data.reason) {
          this.loginError = data.reason;
        }
      }
    } catch (e) {
      this.authBackendAvailable = false;
      this.currentUser = null;
    }
    this.authChecked = true;
  }

  isSuperAdmin() {
    if (!this.currentUser) return false;
    const r = (this.currentUser.role || '').toUpperCase();
    return r === 'ADMIN' || r === 'DIRECTOR' || r === 'ADMINISTRATOR';
  }

  isIdentityLocked() {
    return Boolean(this.currentUser && !this.isSuperAdmin());
  }

  applyUserToActivePlan() {
    if (!this.currentUser || !this.activePlan) return;
    const deptName = (this.currentUser.department && this.currentUser.department.name) || this.currentUser.departmentName || '';
    if (deptName) {
      const matched = this.matchDepartmentName(deptName) || deptName;
      this.activePlan.department_name = matched;
      this.selectedDept = matched;
      localStorage.setItem('LP_SELECTED_DEPT', matched);
    }
    const facName = this.currentUser.name || this.currentUser.username || '';
    if (facName) {
      this.activePlan.faculty_name = facName;
    }
  }

  async executeLogin(forceSignout = false) {
    const userEl = document.getElementById('lp-login-username');
    const passEl = document.getElementById('lp-login-password');
    const username = (userEl ? userEl.value : this.loginUsername).trim();
    const password = passEl ? passEl.value : '';

    this.loginUsername = username;

    if (!username || !password) {
      this.loginError = 'Please enter both username and password.';
      this.render();
      return;
    }

    this.loginLoading = true;
    this.loginError = '';
    this.sessionConflictMessage = '';
    this.render();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          username: username.toUpperCase(),
          password,
          forceSignout
        })
      });

      const data = await res.json().catch(() => ({ error: 'Server communication error. Please try again.' }));

      if (data.sessionConflict) {
        this.sessionConflictMessage = data.message || 'This account is currently active on another device or browser.';
        this.loginLoading = false;
        this.render();
        return;
      }

      if (!res.ok) {
        this.loginError = data.error || 'Invalid username or password.';
        this.loginLoading = false;
        this.render();
        return;
      }

      if (data.user) {
        this.currentUser = data.user;
        try {
          localStorage.setItem('IQAC_SSO_USER', JSON.stringify({
            id: data.user.id,
            username: data.user.username,
            name: data.user.name,
            role: data.user.role,
            invitationRole: data.user.invitationRole,
            sessionId: data.user.sessionId,
            isHod: data.user.isHod,
            isMqc: data.user.isMqc,
            department: data.user.department,
            loggedInAt: new Date().toISOString()
          }));
        } catch (e) {}
      } else {
        await this.checkAuth();
      }

      this.loginLoading = false;
      this.loginError = '';
      this.sessionConflictMessage = '';
      this.applyUserToActivePlan();
      if (this.isSuperAdmin()) {
        this.viewMode = 'admin';
        await this.fetchServerPlans();
      } else {
        await this.fetchMyPlans();
      }
      this.render();
      this.showToast(`Welcome, ${(this.currentUser && (this.currentUser.name || this.currentUser.username)) || 'User'}!`, 'success');
    } catch (e) {
      this.loginError = 'Unable to reach authentication server. Please try again.';
      this.loginLoading = false;
      this.render();
    }
  }

  async logout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (e) {}
    try {
      localStorage.removeItem('IQAC_SSO_USER');
    } catch (e) {}
    this.currentUser = null;
    this.loginError = '';
    this.sessionConflictMessage = '';
    this.render();
  }

  toggleLoginPassword() {
    const passEl = document.getElementById('lp-login-password');
    const curVal = passEl ? passEl.value : '';
    this.loginShowPassword = !this.loginShowPassword;
    this.render();
    const newPassEl = document.getElementById('lp-login-password');
    if (newPassEl) {
      newPassEl.value = curVal;
      newPassEl.focus();
    }
  }

  async loadDepartmentsData() {
    try {
      const res = await fetch('data/departments_faculty.json');
      const json = await res.json();
      this.departments = json.departments || [];
    } catch (e) {
      console.warn('Could not load departments_faculty.json, using fallback', e);
      this.departments = [{ name: 'Computer Science', faculty: [] }];
    }
  }

  async loadSyllabusData() {
    try {
      const res = await fetch('data/syllabus_master.json');
      const data = await res.json();
      this.syllabusCourses = Array.isArray(data) ? data : [];
      this.syllabusByCode.clear();
      this.syllabusCourses.forEach(c => {
        if (c && c.course_code) {
          this.syllabusByCode.set(c.course_code.toLowerCase().trim(), c);
        }
      });
      this.syllabusLoaded = true;
    } catch (e) {
      console.warn('Could not load syllabus_master.json', e);
      this.syllabusCourses = [];
      this.syllabusLoaded = false;
    }
  }

  findCourseByCode(code) {
    if (!code) return null;
    return this.syllabusByCode.get(String(code).toLowerCase().trim()) || null;
  }

  matchDepartmentName(rawDept) {
    if (!rawDept) return null;
    const norm = rawDept.toLowerCase().trim();
    const exact = this.departments.find(d => d.name.toLowerCase().trim() === norm);
    if (exact) return exact.name;
    const partial = this.departments.find(d =>
      norm.includes(d.name.toLowerCase().trim()) || d.name.toLowerCase().trim().includes(norm)
    );
    return partial ? partial.name : null;
  }

  async fetchCourseByCode(codeOverride, showFeedback = true) {
    if (!this.syllabusLoaded) {
      await this.loadSyllabusData();
    }
    const code = (codeOverride !== undefined ? codeOverride : (this.activePlan.course_code || '')).trim();
    if (!code) {
      if (showFeedback) this.showToast('Please enter a Course Code first.', 'warning');
      return false;
    }
    const match = this.findCourseByCode(code);
    if (!match) {
      if (showFeedback) this.showToast(`Course code "${code}" not found in syllabus master.`, 'warning');
      return false;
    }

    this.activePlan.course_code = match.course_code;
    this.activePlan.course_title = match.course_title || '';
    if (!this.activePlan.programme) {
      this.activePlan.programme = match.programme || '';
    }
    if (!this.activePlan.year_class) {
      this.activePlan.year_class = match.year_class || '';
    }
    const semNum = parseInt(match.semester_num, 10);
    if (semNum === 2) this.activePlan.semester = 'II';
    else if (semNum === 4) this.activePlan.semester = 'IV';
    else if (semNum === 6) this.activePlan.semester = 'VI';
    else if (match.semester) this.activePlan.semester = match.semester;
    this.activePlan.credits = match.credits || '';
    this.activePlan.course_hours = match.hours || '';
    this.activePlan.fetched_cos = Array.isArray(match.cos) ? match.cos : [];
    this.activePlan.selected_cos = [];
    this.activePlan.fetched_units = Array.isArray(match.units) ? match.units : [];
    this.activePlan.selected_unit = '';

    if (!this.isIdentityLocked()) {
      const matchedDept = this.matchDepartmentName(match.offered_by_dept || match.department);
      if (matchedDept) {
        this.activePlan.department_name = matchedDept;
        this.selectedDept = matchedDept;
        localStorage.setItem('LP_SELECTED_DEPT', matchedDept);
      }
    }

    this.activePlan.updated_at = new Date().toISOString();
    this.render();
    if (showFeedback) {
      this.showToast(`Fetched ${match.course_code}: ${match.course_title}`, 'success');
    }
    return true;
  }

  getDepartmentProgrammes(deptName) {
    const dept = (deptName || this.selectedDept || '').trim();
    const specialMap = {
      'Computer Science': ['B.Sc. Computer Science', 'MCA (Master of Computer Applications)'],
      'Information Technology': ['B.C.A (Computer Applications)', 'M.Sc. Computer Science'],
      'Commerce': ['B.Com. Commerce', 'M.Com. Commerce'],
      'Commerce CA': ['B.Com. Commerce with Computer Applications', 'M.Com. Commerce Computer Applications'],
      'Commerce Business Analytics': ['B.Com. Business Analytics'],
      'Commerce Honours': ['B.Com. Honours'],
      'Commerce Strategic Finance': ['B.Com. Strategic Finance'],
      'Mathematics': ['B.Sc. Mathematics', 'M.Sc. Mathematics'],
      'Physics': ['B.Sc. Physics', 'M.Sc. Physics'],
      'Chemistry': ['B.Sc. Chemistry', 'M.Sc. Chemistry'],
      'Botany': ['B.Sc. Botany', 'M.Sc. Botany'],
      'Biotechnology': ['B.Sc. Biotechnology', 'M.Sc. Biotechnology'],
      'Biochemistry': ['M.Sc. Biochemistry'],
      'Data Science': ['M.Sc. Data Science'],
      'Artificial Intelligence': ['B.Sc. Artificial Intelligence and Machine Learning', 'M.Sc. Artificial Intelligence'],
      'Economics': ['B.A. Economics', 'M.A. Economics'],
      'English': ['B.A. English', 'M.A. English'],
      'History': ['B.A. History', 'M.A. History'],
      'Tamil': ['B.A. Tamil', 'M. A. Tamil'],
      'BBA': ['B.B.A (Business Administration)'],
      'B.Voc SD & SA': ['B.Voc. Software Development & System Administration', 'B.Voc. SD & SA'],
      'Visual Communication': ['B.Sc. Visual Communication', 'B.Voc. Viscom Technology', 'M.Sc. Visual Communication'],
      'Electronics': ['B.Sc. Electronics', 'M.Sc. Electronics'],
      'Counselling Psy': ['M.Sc. Counselling Psychology'],
      'HRM': ['M.A. Human Resource Management'],
      'Physical Education': ['B.Sc. Physical Education'],
      'Human Excellence': ['Human Excellence & Value Education']
    };

    const allCollegeUGProgrammes = [
      'B.A. Economics',
      'B.A. English',
      'B.A. History',
      'B.A. Tamil',
      'B.B.A (Business Administration)',
      'B.Com. Commerce',
      'B.Com. Commerce with Computer Applications',
      'B.Com. Business Analytics',
      'B.Com. Honours',
      'B.Com. Strategic Finance',
      'B.Sc. Computer Science',
      'B.C.A (Computer Applications)',
      'B.Sc. Mathematics',
      'B.Sc. Physics',
      'B.Sc. Chemistry',
      'B.Sc. Botany',
      'B.Sc. Biotechnology',
      'B.Sc. Artificial Intelligence and Machine Learning',
      'B.Sc. Visual Communication',
      'B.Voc. Software Development & System Administration',
      'B.Voc. Viscom Technology',
      'B.Sc. Electronics',
      'B.Sc. Physical Education'
    ];

    const isLanguageOrFoundationDept = /^(English|Tamil|French|Hindi|Sanskrit|Human Excellence)$/i.test(dept);
    if (isLanguageOrFoundationDept) {
      const ownProgs = specialMap[dept] || [dept + ' Programme'];
      const otherProgs = allCollegeUGProgrammes.filter(p => !ownProgs.includes(p));
      return [...ownProgs, ...otherProgs];
    }

    if (specialMap[dept]) return specialMap[dept];

    const set = new Set();
    const deptCourses = this.getDepartmentCourses(dept);
    deptCourses.forEach(c => {
      if (c.programme) set.add(c.programme.trim());
    });
    return Array.from(set).filter(Boolean);
  }

  isUGProgramme(prog) {
    const p = (prog || '').trim();
    if (!p) return true;
    return !p.startsWith('M.') && !p.includes('MCA') && !p.includes('Master') && !p.includes('Post');
  }

  getDepartmentCourses(deptName) {
    if (!this.syllabusCourses || this.syllabusCourses.length === 0) return [];
    const dLower = (deptName || this.selectedDept || '').toLowerCase().trim();
    const isBVoc = dLower.includes('voc') || dLower.includes('sd') || dLower.includes('sa');
    const seen = new Set();
    const exactList = [];
    const fuzzyList = [];

    for (const c of this.syllabusCourses) {
      const code = (c.course_code || '').trim();
      if (!code || seen.has(code.toLowerCase())) continue;
      const offDept = (c.offered_by_dept || '').toLowerCase().trim();
      const ownDept = (c.department || '').toLowerCase().trim();

      if (isBVoc) {
        if (code.toUpperCase().includes('USS') || offDept.includes('voc') || ownDept.includes('voc')) {
          seen.add(code.toLowerCase());
          exactList.push(c);
        }
      } else if (dLower) {
        if (offDept === dLower || ownDept === dLower) {
          seen.add(code.toLowerCase());
          exactList.push(c);
        } else if ((offDept && (offDept.includes(dLower) || dLower.includes(offDept))) ||
                   (ownDept && (ownDept.includes(dLower) || dLower.includes(ownDept)))) {
          fuzzyList.push(c);
        }
      }
    }

    const result = exactList.length > 0 ? exactList : fuzzyList;
    return result.sort((a, b) => (a.course_code || '').localeCompare(b.course_code || ''));
  }

  getSemesterNum(sem) {
    const s = (sem || '').toUpperCase().trim();
    if (s === 'I' || s === '1' || s === 'SEMESTER 1') return 1;
    if (s === 'II' || s === '2' || s === 'SEMESTER 2') return 2;
    if (s === 'III' || s === '3' || s === 'SEMESTER 3') return 3;
    if (s === 'IV' || s === '4' || s === 'SEMESTER 4') return 4;
    if (s === 'V' || s === '5' || s === 'SEMESTER 5') return 5;
    if (s === 'VI' || s === '6' || s === 'SEMESTER 6') return 6;
    return 0;
  }

  getFilteredCourses(deptName, programme, semester) {
    let list = this.getDepartmentCourses(deptName);
    const semNum = this.getSemesterNum(semester);
    if (semNum > 0) {
      list = list.filter(c => Number(c.semester_num) === semNum);
    }

    const dept = (deptName || this.selectedDept || '').trim();
    const dLower = dept.toLowerCase();
    const prog = (programme || '').trim();
    const pLower = prog.toLowerCase();
    const isUG = this.isUGProgramme(prog);
    const isPG = !isUG;

    const isEng = dLower === 'english';
    const isTam = dLower === 'tamil';
    const isLangFoundation = /^(french|hindi|sanskrit)$/i.test(dLower) || dLower.includes('human excellence');
    const isOwnMajor = (isEng && pLower.includes('english')) || (isTam && pLower.includes('tamil'));

    if (isEng) {
      if (isPG) {
        return list.filter(c => {
          const code = (c.course_code || '').toUpperCase();
          return code.startsWith('25PEN') || code.includes('PEN');
        });
      }
      if (!prog || isOwnMajor) {
        return list.filter(c => (c.level || '').toUpperCase() !== 'PG');
      }
      // Teaching General English for another UG programme
      return list.filter(c => {
        const code = (c.course_code || '').toUpperCase();
        const cat = (c.course_category || '');
        const title = (c.course_title || '').toLowerCase();
        return code.includes('GE') || cat === 'General English' || title.includes('general english');
      });
    }

    if (isTam) {
      if (isPG) {
        return list.filter(c => {
          const code = (c.course_code || '').toUpperCase();
          return code.startsWith('25PTA') || code.includes('PTA');
        });
      }
      if (!prog || isOwnMajor) {
        return list.filter(c => (c.level || '').toUpperCase() !== 'PG');
      }
      // Teaching General Tamil for another UG programme (exclude Self Learning SL)
      return list.filter(c => {
        const code = (c.course_code || '').toUpperCase();
        const cat = (c.course_category || '');
        const title = (c.course_title || '').toLowerCase();
        return !code.includes('SL') && (code.includes('GL') || cat === 'General Language' || title.includes('general tamil') || title.includes('பொதுத்தமிழ்') || title.includes('பபொதுத்தமிழ்'));
      });
    }

    if (isLangFoundation) {
      return list;
    }

    if (prog) {
      if (dept === 'Computer Science') {
        return list.filter(c => {
          const code = (c.course_code || '').toUpperCase();
          return prog.includes('MCA') ? code.includes('PCA') : code.includes('UCS');
        });
      }
      if (dept === 'Information Technology') {
        return list.filter(c => {
          const code = (c.course_code || '').toUpperCase();
          return prog.includes('M.Sc') ? code.includes('PCS') : code.includes('UBC');
        });
      }

      const exactProg = list.filter(c => {
        const cp = (c.programme || '').toLowerCase().trim();
        return cp === pLower || cp.includes(pLower) || pLower.includes(cp);
      });
      if (exactProg.length > 0) {
        return exactProg;
      }
      return list.filter(c => {
        const lvl = (c.level || '').toUpperCase();
        return isUG ? lvl === 'UG' : lvl === 'PG';
      });
    }
    return list;
  }

  onProgrammeChange(val) {
    this.activePlan.programme = val;
    if (!this.isUGProgramme(val) && this.activePlan.semester === 'VI') {
      this.activePlan.semester = 'II';
    }
    if (!this.isUGProgramme(val) && (this.activePlan.year_class || '').includes('UG')) {
      this.activePlan.year_class = '';
    } else if (this.isUGProgramme(val) && (this.activePlan.year_class || '').includes('PG')) {
      this.activePlan.year_class = '';
    }
    this.activePlan.course_code = '';
    this.activePlan.course_title = '';
    this.activePlan.fetched_cos = [];
    this.activePlan.selected_cos = [];
    this.activePlan.fetched_units = [];
    this.activePlan.selected_unit = '';
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  onSemesterChange(val) {
    this.activePlan.semester = val;
    this.activePlan.course_code = '';
    this.activePlan.course_title = '';
    this.activePlan.fetched_cos = [];
    this.activePlan.selected_cos = [];
    this.activePlan.fetched_units = [];
    this.activePlan.selected_unit = '';
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  onCourseCodeInput(val) {
    this.activePlan.course_code = val;
    this.activePlan.updated_at = new Date().toISOString();
    const match = this.findCourseByCode(val);
    if (match) {
      this.fetchCourseByCode(match.course_code, true);
    }
  }

  toggleCourseOutcome(coCode, checked) {
    if (!Array.isArray(this.activePlan.selected_cos)) {
      this.activePlan.selected_cos = [];
    }
    if (checked) {
      if (!this.activePlan.selected_cos.includes(coCode)) {
        this.activePlan.selected_cos.push(coCode);
      }
    } else {
      this.activePlan.selected_cos = this.activePlan.selected_cos.filter(c => c !== coCode);
    }
    this.activePlan.updated_at = new Date().toISOString();
    const countEl = document.getElementById('selected-co-count');
    if (countEl) {
      countEl.textContent = `${this.activePlan.selected_cos.length} selected`;
    }
  }

  onSyllabusUnitSelect(unitIdxStr) {
    const idx = parseInt(unitIdxStr, 10);
    const units = this.activePlan.fetched_units || [];
    if (!Number.isFinite(idx) || !units[idx]) {
      this.activePlan.selected_unit = '';
      this.activePlan.updated_at = new Date().toISOString();
      this.render();
      return;
    }
    const u = units[idx];
    this.activePlan.selected_unit = u.unit || `Unit ${idx + 1}`;
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  loadSavedPlans() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  persistPlans() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.plans));
    } catch (e) {
      console.error('Failed to persist plans', e);
    }
  }

  createDefaultPlan() {
    return {
      id: 'lp_' + Date.now(),
      department_name: this.selectedDept || 'Computer Science',
      faculty_name: '',
      course_code: '',
      course_title: '',
      semester: 'II',
      programme: '',
      year_class: '',
      section: '',
      unit_topic: '',
      lesson_date: new Date().toISOString().slice(0, 10),
      day_order: 'A',
      hour_slot: 'Hour 1',
      target_duration: 60,
      stage_durations: {
        motivation: '',
        recapitulation: '',
        lecture: '',
        presentation: '',
        activity: '',
        consolidation: '',
        assessment: ''
      },
      updated_at: new Date().toISOString(),
      stages: {
        motivation: { selection: '', fields: {} },
        recapitulation: { selection: '', fields: {} },
        lecture: { selection: '', fields: {} },
        presentation: { selection: '', fields: {} },
        activity: { selection: '', fields: {} },
        consolidation: { selection: '', fields: {} }
      },
      assessment: {
        formative: { selection: '', fields: {} },
        include_assignment: true,
        assignment: { selection: 'Assignment', fields: {} }
      }
    };
  }

  createNormalizationExamplePlan() {
    return {
      id: 'lp_norm_' + Date.now(),
      department_name: 'Computer Science',
      faculty_name: '',
      course_code: '23UCS51',
      course_title: 'Database Management Systems',
      programme: 'III B.Sc. Computer Science',
      unit_topic: 'Database Normalization (1NF, 2NF, 3NF)',
      lesson_date: new Date().toISOString().slice(0, 10),
      day_order: 'B',
      hour_slot: 'Hour 2',
      target_duration: 60,
      stage_durations: { ...DEFAULT_STAGE_DURATIONS },
      updated_at: new Date().toISOString(),
      stages: {
        motivation: {
          selection: 'Real-life Example',
          fields: {
            situation: 'A college stores student details and course enrollments in a single spreadsheet where every time a student enrolls in a new course, their name, address, and phone number are repeated.',
            relevance: 'Demonstrates data redundancy and update/insertion/deletion anomalies that Normalization solves in relational databases.',
            question: 'What happens if a student changes their phone number in a sheet with 5 repeated rows, and only 1 row gets updated?',
            expected_response: 'Students identify data inconsistency, wasted storage, and difficulty updating or deleting records.'
          }
        },
        recapitulation: {
          selection: 'Oral Questioning',
          fields: {
            previous_topic: 'Relational Database Concepts',
            num_questions: '2',
            questions: 'Question 1: What is a primary key?\nQuestion 2: What is a foreign key?',
            expected_answers: 'Students should recall the concepts of keys (unique row identification, referential linkage) and relational tables.'
          }
        },
        lecture: {
          selection: 'Explanation with Examples',
          fields: {
            concepts: 'Normalization, data redundancy and anomalies (insertion, update, deletion anomalies).',
            subtopics: '1NF, 2NF and 3NF',
            examples: 'Student-Course relational table decomposed step-by-step from unnormalized form to 3NF.',
            explanation_sequence: 'Need for normalization → Anomalies → Normal Forms (1NF → 2NF → 3NF).',
            expected_outcome: 'Students should explain the need for normalization and distinguish between 1NF, 2NF, and 3NF.'
          }
        },
        presentation: {
          selection: 'Software Demonstration',
          fields: {
            software_name: 'MySQL Workbench',
            demo_topic: 'Creating Student and Course tables',
            operations_demonstrated: 'Identifying redundancy in a combined table and decomposing it into normalized Student, Course, and Enrollment tables with foreign keys.',
            expected_output: 'Students understand the relationship between normalized tables and how foreign keys preserve data integrity.'
          }
        },
        activity: {
          selection: 'Individual Problem-solving',
          fields: {
            problem_statement: 'Identify redundancy in a Student-Department table (StudentID, StudentName, DeptID, DeptName, HOD).',
            instructions: 'Identify the functional dependencies (including transitive dependency) and suggest appropriate table decomposition.',
            expected_solution: 'Decompose into Student(StudentID, StudentName, DeptID) and Department(DeptID, DeptName, HOD).',
            evaluation_criteria: 'Correct identification of redundancy, functional dependencies, and suitable decomposition.'
          }
        },
        consolidation: {
          selection: 'Concept Map',
          fields: {
            main_concept: 'Normalization',
            related_concepts: 'Data Redundancy, Anomalies, 1NF, 2NF and 3NF',
            concept_relationships: 'Students should establish the relationship among normal forms: eliminating repeating groups (1NF), partial dependencies (2NF), and transitive dependencies (3NF).'
          }
        }
      },
      assessment: {
        formative: {
          selection: 'Problem-solving Assessment',
          fields: {
            problem_statement: 'Normalize a given unnormalized relational table into 1NF, 2NF, and 3NF.',
            blooms_level: 'L3 – Apply',
            expected_solution: 'Tables correctly decomposed in 1NF, 2NF and 3NF with primary and foreign keys marked.',
            evaluation_rubric: 'Correct identification of dependencies (40%) and accurate decomposition across normal forms (60%).'
          }
        },
        include_assignment: true,
        assignment: {
          selection: 'Assignment',
          fields: {
            description: 'Normalize a hospital database (Patients, Doctors, Appointments, Prescriptions, Billing) up to 3NF.',
            submission_format: 'Written report / PDF',
            deadline: 'Next class',
            evaluation_criteria: 'Correctness, schema design, functional dependency justification, and clarity of explanation.'
          }
        }
      }
    };
  }

  getCurrentDeptObj() {
    const deptName = (this.activePlan && this.activePlan.department_name) || this.selectedDept;
    return this.departments.find(d => d.name === deptName) || this.departments[0] || { name: deptName, faculty: [] };
  }

  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const colors = {
      success: 'bg-emerald-600 text-white shadow-emerald-600/30',
      info: 'bg-indigo-600 text-white shadow-indigo-600/30',
      warning: 'bg-amber-500 text-white shadow-amber-500/30',
      error: 'bg-rose-600 text-white shadow-rose-600/30'
    };
    const toast = document.createElement('div');
    toast.className = `pointer-events-auto px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 animate-fadeIn ${colors[type] || colors.info}`;
    toast.innerHTML = `<span>${this.escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 250);
    }, 2800);
  }

  getStageRawDuration(stageId) {
    if (!this.activePlan.stage_durations) {
      return DEFAULT_STAGE_DURATIONS[stageId] ?? 0;
    }
    const raw = this.activePlan.stage_durations[stageId];
    return raw === undefined || raw === null ? '' : raw;
  }

  getStageDuration(stageId) {
    const raw = this.getStageRawDuration(stageId);
    const parsed = parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  isStageEnabled(stageId) {
    return this.getStageDuration(stageId) > 0;
  }

  getStageTimingMap() {
    let cursor = 0;
    const map = {};
    ALL_STAGE_ORDER.forEach(s => {
      const mins = this.getStageDuration(s.id);
      if (mins > 0) {
        const start = cursor;
        const end = cursor + mins;
        cursor = end;
        map[s.id] = {
          enabled: true,
          mins,
          start,
          end,
          rangeLabel: `${start}–${end} min`
        };
      } else {
        map[s.id] = {
          enabled: false,
          mins: 0,
          start: cursor,
          end: cursor,
          rangeLabel: '0 min (Disabled)'
        };
      }
    });
    return {
      map,
      totalAllocated: cursor,
      targetDuration: Math.max(1, parseInt(this.activePlan.target_duration, 10) || 60)
    };
  }

  getEnabledStageCount() {
    return ALL_STAGE_ORDER.filter(s => this.isStageEnabled(s.id)).length;
  }

  isStageFilled(stageId) {
    if (!this.isStageEnabled(stageId)) return false;
    if (stageId === 'assessment') {
      const f = this.activePlan.assessment?.formative;
      const a = this.activePlan.assessment?.assignment;
      const fFilled = !!(f && f.selection && Object.values(f.fields || {}).some(v => String(v || '').trim() !== ''));
      const aFilled = !!(this.activePlan.assessment?.include_assignment && a && a.selection && Object.values(a.fields || {}).some(v => String(v || '').trim() !== ''));
      return fFilled || aFilled;
    }
    const st = this.activePlan.stages[stageId];
    if (!st || !st.selection) return false;
    return Object.values(st.fields || {}).some(v => String(v || '').trim() !== '');
  }

  getCompletionCount() {
    let count = 0;
    ALL_STAGE_ORDER.forEach(s => {
      if (this.isStageFilled(s.id)) count++;
    });
    return count;
  }

  onStageDurationChange(stageId, rawVal, sourceAttr = 'data-timing-input') {
    if (!this.activePlan.stage_durations) {
      this.activePlan.stage_durations = { ...DEFAULT_STAGE_DURATIONS };
    }
    const otherTotal = ALL_STAGE_ORDER
      .filter(s => s.id !== stageId)
      .reduce((sum, s) => sum + this.getStageDuration(s.id), 0);
    const maxAllowed = Math.max(0, 60 - otherTotal);

    let cleaned = '';
    let wasCapped = false;
    if (rawVal !== '') {
      let parsed = Math.max(0, parseInt(rawVal, 10) || 0);
      if (parsed > maxAllowed) {
        parsed = maxAllowed;
        wasCapped = true;
      }
      cleaned = String(parsed);
    }

    this.activePlan.stage_durations[stageId] = cleaned;
    this.activePlan.target_duration = 60;
    this.activePlan.updated_at = new Date().toISOString();
    this.render();

    if (wasCapped) {
      this.showToast(`Total class duration cannot exceed 60 minutes (max ${maxAllowed} min available).`, 'warning');
    }

    const selector = `[${sourceAttr}="${stageId}"]`;
    const inputEl = document.querySelector(selector);
    if (inputEl) {
      inputEl.focus();
      const len = String(inputEl.value).length;
      if (typeof inputEl.setSelectionRange === 'function') {
        try { inputEl.setSelectionRange(len, len); } catch (e) {}
      }
    }
  }

  applyDefaultTimings() {
    this.activePlan.target_duration = 60;
    this.activePlan.stage_durations = { ...DEFAULT_STAGE_DURATIONS };
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
    this.showToast('Applied default splitup (5-5-15-10-10-5-10)', 'info');
  }

  clearAllTimings() {
    this.activePlan.stage_durations = {
      motivation: '',
      recapitulation: '',
      lecture: '',
      presentation: '',
      activity: '',
      consolidation: '',
      assessment: ''
    };
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
    this.showToast('Cleared all stage timings. Enter minutes to enable stages.', 'warning');
  }

  // ================= ACTIONS =================
  setViewMode(mode) {
    if (mode === 'print') {
      const { totalAllocated } = this.getStageTimingMap();
      if (totalAllocated !== 60) {
        this.showToast(`Total class duration must be exactly 60 minutes before printing (currently ${totalAllocated} min).`, 'error');
        return;
      }
    }
    this.viewMode = mode;
    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setEditorLayout(layout) {
    this.editorLayout = layout;
    this.render();
  }

  setActiveStage(index) {
    this.activeStageIndex = Math.max(0, Math.min(6, index));
    this.render();
  }

  updateMetaField(field, value) {
    this.activePlan[field] = value;
    this.activePlan.updated_at = new Date().toISOString();
    if (field === 'department_name') {
      this.selectedDept = value;
      localStorage.setItem('LP_SELECTED_DEPT', value);
      this.activePlan.faculty_name = '';
      this.activePlan.course_code = '';
      this.activePlan.course_title = '';
      this.activePlan.programme = '';
      this.activePlan.fetched_cos = [];
      this.activePlan.selected_cos = [];
      this.activePlan.fetched_units = [];
      this.activePlan.selected_unit = '';
      this.render();
    }
  }

  onStageSelectionChange(stageId, selection) {
    if (!this.activePlan.stages[stageId]) {
      this.activePlan.stages[stageId] = { selection: '', fields: {} };
    }
    this.activePlan.stages[stageId].selection = selection;
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  toggleStageLearningResource(stageId, resourceName, checked) {
    if (!this.activePlan.stages[stageId]) {
      this.activePlan.stages[stageId] = { selection: '', fields: {} };
    }
    if (!this.activePlan.stages[stageId].fields) {
      this.activePlan.stages[stageId].fields = {};
    }
    let current = this.activePlan.stages[stageId].fields.learning_resources;
    if (!Array.isArray(current)) {
      current = current ? [current] : [];
    }
    if (checked) {
      if (!current.includes(resourceName)) current.push(resourceName);
    } else {
      current = current.filter(item => item !== resourceName);
    }
    this.activePlan.stages[stageId].fields.learning_resources = current;
    this.activePlan.updated_at = new Date().toISOString();
    if (resourceName === 'Other') {
      this.render();
    } else {
      this.updateTimelineIndicators();
    }
  }

  onStageFieldChange(stageId, fieldKey, value, shouldRender = false) {
    if (!this.activePlan.stages[stageId]) {
      this.activePlan.stages[stageId] = { selection: '', fields: {} };
    }
    if (!this.activePlan.stages[stageId].fields) {
      this.activePlan.stages[stageId].fields = {};
    }
    const prev = this.activePlan.stages[stageId].fields[fieldKey];
    this.activePlan.stages[stageId].fields[fieldKey] = value;
    this.activePlan.updated_at = new Date().toISOString();
    if (shouldRender || value === 'Other' || prev === 'Other') {
      this.render();
    } else {
      this.updateTimelineIndicators();
    }
  }

  onStageFileSelected(stageId, fieldKey, inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    this.onStageFieldChange(stageId, fieldKey, `Uploaded: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
    this.render();
  }

  onFormativeSelectionChange(selection) {
    this.activePlan.assessment.formative.selection = selection;
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  onFormativeFieldChange(fieldKey, value, shouldRender = false) {
    const prev = this.activePlan.assessment.formative.fields[fieldKey];
    this.activePlan.assessment.formative.fields[fieldKey] = value;
    this.activePlan.updated_at = new Date().toISOString();
    if (shouldRender || value === 'Other' || prev === 'Other') {
      this.render();
    } else {
      this.updateTimelineIndicators();
    }
  }

  toggleAssignmentSection(enabled) {
    this.activePlan.assessment.include_assignment = enabled;
    if (enabled && !this.activePlan.assessment.assignment.selection) {
      this.activePlan.assessment.assignment.selection = 'Assignment';
    }
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  onAssignmentSelectionChange(selection) {
    this.activePlan.assessment.assignment.selection = selection;
    this.activePlan.updated_at = new Date().toISOString();
    this.render();
  }

  onAssignmentFieldChange(fieldKey, value, shouldRender = false) {
    const prev = this.activePlan.assessment.assignment.fields[fieldKey];
    this.activePlan.assessment.assignment.fields[fieldKey] = value;
    this.activePlan.updated_at = new Date().toISOString();
    if (shouldRender || value === 'Other' || prev === 'Other') {
      this.render();
    } else {
      this.updateTimelineIndicators();
    }
  }

  updateTimelineIndicators() {
    const completed = this.getCompletionCount();
    const enabledCount = this.getEnabledStageCount();
    const badge = document.getElementById('completion-progress-badge');
    if (badge) {
      badge.textContent = `${completed} / ${enabledCount} Enabled Stages Completed`;
    }
  }

  loadNormalizationExample() {
    this.activePlan = this.createNormalizationExamplePlan();
    this.selectedDept = this.activePlan.department_name;
    this.viewMode = 'form';
    this.render();
    this.showToast('Loaded Normalization Lesson Plan example!', 'info');
  }

  createNewPlan() {
    this.activePlan = this.createDefaultPlan();
    this.applyUserToActivePlan();
    this.activeStageIndex = 0;
    this.viewMode = 'form';
    this.render();
    this.showToast('Started a new blank Lesson Plan', 'info');
  }

  async saveCurrentPlan(status = 'Submitted') {
    const { totalAllocated } = this.getStageTimingMap();
    if (totalAllocated !== 60) {
      this.showToast(`Total class duration must be exactly 60 minutes to save (currently ${totalAllocated} min).`, 'error');
      return;
    }
    this.activePlan.status = status;
    this.activePlan.username = (this.currentUser && this.currentUser.username) || this.activePlan.username || '';
    this.activePlan.updated_at = new Date().toISOString();
    const idx = this.plans.findIndex(p => p.id === this.activePlan.id);
    const clone = JSON.parse(JSON.stringify(this.activePlan));
    if (idx >= 0) {
      this.plans[idx] = clone;
    } else {
      this.plans.unshift(clone);
    }
    this.persistPlans();

    try {
      const res = await fetch('api/lesson_plan.php?action=save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(clone)
      });
      if (res.ok) {
        await this.fetchMyPlans();
      }
    } catch (e) {}

    this.renderHeaderActions();
    this.showToast('Lesson Plan saved!', 'success');
  }

  editSavedPlan(planId) {
    const found = this.plans.find(p => p.id === planId);
    if (!found) return;
    this.activePlan = JSON.parse(JSON.stringify(found));
    this.viewMode = 'form';
    this.activeStageIndex = 0;
    this.render();
  }

  duplicateSavedPlan(planId) {
    const found = this.plans.find(p => p.id === planId);
    if (!found) return;
    const copy = JSON.parse(JSON.stringify(found));
    copy.id = 'lp_' + Date.now();
    copy.unit_topic = (copy.unit_topic || 'Lesson Plan') + ' (Copy)';
    copy.updated_at = new Date().toISOString();
    this.plans.unshift(copy);
    this.persistPlans();
    this.render();
    this.showToast('Lesson Plan duplicated', 'info');
  }

  async deleteSavedPlan(planId) {
    if (!confirm('Delete this saved Lesson Plan?')) return;
    this.plans = this.plans.filter(p => p.id !== planId);
    this.serverPlans = this.serverPlans.filter(p => p.id !== planId);
    this.persistPlans();
    try {
      await fetch('api/lesson_plan.php?action=delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: planId })
      });
    } catch (e) {}
    this.render();
    this.showToast('Lesson Plan deleted', 'warning');
  }

  exportPlanJson() {
    const dataStr = JSON.stringify(this.activePlan, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = (this.activePlan.unit_topic || this.activePlan.course_code || 'lesson-plan')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'lesson-plan'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.showToast('Exported Lesson Plan JSON', 'success');
  }

  // ================= RENDERING =================
  render() {
    const header = document.querySelector('header');
    const footer = document.querySelector('footer');
    const root = document.getElementById('lesson-plan-root');
    if (!root) return;

    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const requiresLogin = this.authBackendAvailable ? !this.currentUser : false;

    if (requiresLogin) {
      if (header) header.classList.add('hidden');
      if (footer) footer.classList.add('hidden');
      root.innerHTML = this.renderLoginHtml();
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
      return;
    }

    if (header) header.classList.remove('hidden');
    if (footer) footer.classList.remove('hidden');

    this.renderHeaderActions();

    if (this.viewMode === 'dashboard') {
      root.innerHTML = this.renderDashboardHtml();
    } else if (this.viewMode === 'admin') {
      root.innerHTML = this.renderAdminPanelHtml();
    } else if (this.viewMode === 'print') {
      root.innerHTML = this.renderPrintHtml();
    } else {
      root.innerHTML = this.renderFormHtml();
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  renderLoginHtml() {
    return `
      <div class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/60 overflow-y-auto">
        <img
          src="college-bg.jpg"
          alt="St. Joseph's College"
          class="fixed inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div class="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6 animate-fadeIn">
          <div class="text-center space-y-2">
            <img src="sjc-logo.png" alt="St. Joseph's College Logo" class="h-16 w-auto mx-auto drop-shadow-sm" />
            <div class="text-[11px] font-black uppercase tracking-widest text-indigo-700">
              Internal Quality Assurance Cell (IQAC)
            </div>
            <h2 class="text-xl font-black text-slate-900">Lesson Plan Portal</h2>
          </div>

          ${this.loginError ? `
            <div class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 flex items-start gap-2">
              <i data-lucide="alert-circle" class="w-4 h-4 shrink-0 mt-0.5"></i>
              <span>${this.escapeHtml(this.loginError)}</span>
            </div>
          ` : ''}

          ${this.sessionConflictMessage ? `
            <div class="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-3">
              <div class="text-xs font-bold text-amber-900 flex items-start gap-2">
                <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-600 shrink-0 mt-0.5"></i>
                <span>${this.escapeHtml(this.sessionConflictMessage)}</span>
              </div>
              <button
                type="button"
                onclick="lessonPlanApp.executeLogin(true)"
                class="w-full py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black cursor-pointer transition"
              >
                Sign Out Other Device &amp; Continue
              </button>
            </div>
          ` : ''}

          <form onsubmit="event.preventDefault(); lessonPlanApp.executeLogin(false);" class="space-y-4">
            <div>
              <label class="block text-xs font-extrabold text-slate-700 mb-1.5">Username / Staff ID</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                  <i data-lucide="user" class="w-4 h-4"></i>
                </span>
                <input
                  id="lp-login-username"
                  type="text"
                  required
                  autocomplete="username"
                  value="${this.escapeHtml(this.loginUsername)}"
                  oninput="lessonPlanApp.loginUsername = this.value"
                  class="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-extrabold text-slate-700 mb-1.5">Password (ERP)</label>
              <div class="relative">
                <span class="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                  <i data-lucide="lock" class="w-4 h-4"></i>
                </span>
                <input
                  id="lp-login-password"
                  type="${this.loginShowPassword ? 'text' : 'password'}"
                  required
                  autocomplete="current-password"
                  class="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onclick="lessonPlanApp.toggleLoginPassword()"
                  class="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Show / Hide Password"
                >
                  <i data-lucide="${this.loginShowPassword ? 'eye-off' : 'eye'}" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              ${this.loginLoading ? 'disabled' : ''}
              class="w-full py-3 rounded-xl bg-gradient-to-r from-blue-900 to-indigo-800 hover:from-blue-800 hover:to-indigo-700 text-white text-sm font-black shadow-md flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60"
            >
              <span>${this.loginLoading ? 'Signing in...' : 'Sign In to Lesson Plan'}</span>
              <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </button>
          </form>

          <div class="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-500">
            <a href="/" class="hover:text-indigo-700 transition">← Main IQAC Portal</a>
            <span>St. Joseph's College (Autonomous)</span>
          </div>
        </div>
      </div>
    `;
  }

  renderHeaderActions() {
    const el = document.getElementById('header-actions-section');
    if (!el) return;

    const completedCount = this.getCompletionCount();
    const enabledCount = this.getEnabledStageCount();
    const myPlansCount = this.getMySavedPlans().length;

    const userBadgeHtml = this.currentUser ? `
      <span class="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-extrabold flex items-center gap-1.5">
        <i data-lucide="user-check" class="w-3.5 h-3.5 text-indigo-600"></i>
        <span class="max-w-[140px] truncate">${this.escapeHtml(this.currentUser.name || this.currentUser.username)}</span>
      </span>
      <button
        type="button"
        onclick="lessonPlanApp.logout()"
        class="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
      >
        <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
        <span class="hidden sm:inline">Logout</span>
      </button>
    ` : '';

    const isAdminHeader = this.isSuperAdmin() || this.viewMode === 'admin';

    if (isAdminHeader) {
      el.innerHTML = `
        <button
          type="button"
          onclick="lessonPlanApp.fetchServerPlans().then(() => lessonPlanApp.setViewMode('admin'))"
          class="px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer bg-indigo-600 text-white shadow-sm"
        >
          <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
          <span>Admin Panel</span>
        </button>
        ${userBadgeHtml}
      `;
      return;
    }

    el.innerHTML = `
      <span id="completion-progress-badge" class="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-extrabold text-indigo-900">
        ${completedCount} / ${enabledCount} Enabled Stages Completed
      </span>
      <button
        type="button"
        onclick="lessonPlanApp.saveCurrentPlan()"
        class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer transition"
      >
        <i data-lucide="save" class="w-3.5 h-3.5"></i>
        <span>Save Plan</span>
      </button>
      <button
        type="button"
        onclick="lessonPlanApp.setViewMode('form')"
        class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${this.viewMode === 'form' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}"
      >
        <i data-lucide="file-plus" class="w-3.5 h-3.5"></i>
        <span>New Lesson Builder</span>
      </button>
      <button
        type="button"
        onclick="lessonPlanApp.setViewMode('dashboard')"
        class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${this.viewMode === 'dashboard' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}"
      >
        <i data-lucide="folder-kanban" class="w-3.5 h-3.5"></i>
        <span>Saved Plans (${myPlansCount})</span>
      </button>
      ${this.canAccessAdminPanel() ? `
        <button
          type="button"
          onclick="lessonPlanApp.fetchServerPlans().then(() => lessonPlanApp.setViewMode('admin'))"
          class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${this.viewMode === 'admin' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200'}"
        >
          <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
          <span>Admin Panel</span>
        </button>
      ` : ''}
      <button
        type="button"
        onclick="lessonPlanApp.setViewMode('print')"
        class="px-3.5 py-1.5 bg-indigo-900 hover:bg-indigo-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
      >
        <i data-lucide="printer" class="w-3.5 h-3.5"></i>
        <span class="hidden sm:inline">Print / PDF</span>
      </button>
      ${userBadgeHtml}
    `;
  }

  renderTimingAllocationCard(timingInfo) {
    const { map, totalAllocated } = timingInfo;
    const remaining = 60 - totalAllocated;
    const statusCls = totalAllocated === 0
      ? 'bg-slate-100 text-slate-600 border-slate-200'
      : totalAllocated === 60
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : 'bg-amber-50 text-amber-800 border-amber-200';
    const statusText = totalAllocated === 0
      ? 'Enter timings below (must total 60 min)'
      : totalAllocated === 60
        ? '60 / 60 min (Valid)'
        : `${totalAllocated} / 60 min (${remaining} min remaining)`;

    return `
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-3.5 bg-gradient-to-r from-indigo-900 to-blue-900 text-white border-b border-indigo-800 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">Section 2</span>
            <div>
              <h2 class="text-sm font-black text-white">Class Duration &amp; Stage Timings</h2>
              <p class="text-[11px] text-indigo-100 font-medium">Enter minutes (&gt; 0) for each stage to enable its question. <span class="text-amber-300 font-bold">Note: To customize, change timing</span></p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span id="timing-status-badge" class="px-3 py-1 rounded-full text-[11px] font-extrabold border ${statusCls}">
              ${statusText}
            </span>
            <button
              type="button"
              onclick="lessonPlanApp.applyDefaultTimings()"
              class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer transition"
            >
              Default Splitup
            </button>
            <button
              type="button"
              onclick="lessonPlanApp.clearAllTimings()"
              class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 text-xs font-bold cursor-pointer transition"
            >
              Clear
            </button>
          </div>
        </div>

        <div class="p-4 sm:p-5 divide-y divide-slate-100">
          <!-- Total class duration header row (auto-calculated from 7 stages) -->
          <div class="pb-3 flex items-center justify-between gap-4">
            <span class="text-sm font-black text-slate-900">Total class duration</span>
            <div class="flex items-center gap-2">
              <span
                id="total-class-duration-display"
                class="px-4 py-1.5 rounded-full text-sm font-black border ${totalAllocated === 60 ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300'}"
              >
                ${totalAllocated} min
              </span>
            </div>
          </div>

          <!-- Column Headings: Segment | Time Duration | Time Alloted -->
          <div class="py-2 flex items-center gap-3 text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/70 px-2 rounded-lg">
            <span class="flex-1 min-w-0">Segment</span>
            <span class="hidden sm:block w-36 text-center shrink-0">Time Duration</span>
            <span class="w-24 text-center shrink-0">Time Alloted</span>
          </div>

          <!-- 7 Stage Rows -->
          ${ALL_STAGE_ORDER.map((st, idx) => {
            const rawVal = this.getStageRawDuration(st.id);
            const info = map[st.id];
            const stageMax = Math.max(0, 60 - (totalAllocated - info.mins));
            return `
              <div class="py-2.5 flex items-center gap-3 px-2">
                <div class="flex-1 flex items-center gap-3 min-w-0">
                  <span class="w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${info.enabled ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}">
                    ${st.number}
                  </span>
                  <span class="text-xs sm:text-sm font-bold ${info.enabled ? 'text-slate-900' : 'text-slate-400'} truncate">
                    ${this.escapeHtml(st.title)}
                  </span>
                </div>
                <div class="hidden sm:flex w-36 justify-center shrink-0">
                  <span class="inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${info.enabled ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-slate-100 text-slate-400 border border-slate-200'}">
                    ${this.escapeHtml(info.rangeLabel)}
                  </span>
                </div>
                <div class="w-24 flex justify-center shrink-0">
                  <input
                    type="number"
                    min="0"
                    max="${stageMax}"
                    placeholder="0"
                    data-timing-input="${st.id}"
                    value="${this.escapeHtml(rawVal)}"
                    oninput="lessonPlanApp.onStageDurationChange('${st.id}', this.value, 'data-timing-input')"
                    class="w-20 text-center text-xs sm:text-sm font-bold px-3 py-1.5 rounded-full border ${info.enabled ? 'border-indigo-300 bg-white text-slate-900' : 'border-slate-200 bg-slate-50 text-slate-400'} focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  renderFormHtml() {
    const plan = this.activePlan;
    const deptObj = this.getCurrentDeptObj();
    const facultyList = deptObj.faculty || [];
    const deptCourses = this.getFilteredCourses(plan.department_name, plan.programme, plan.semester);
    const isUG = this.isUGProgramme(plan.programme);
    const completedCount = this.getCompletionCount();
    const enabledCount = this.getEnabledStageCount();
    const myPlansCount = this.getMySavedPlans().length;
    const timingInfo = this.getStageTimingMap();

    const timelinePills = ALL_STAGE_ORDER.map((st, idx) => {
      const info = timingInfo.map[st.id];
      const filled = this.isStageFilled(st.id);
      const isActive = this.editorLayout === 'focused' && this.activeStageIndex === idx;
      return `
        <button
          type="button"
          onclick="${this.editorLayout === 'focused' ? `lessonPlanApp.setActiveStage(${idx})` : `document.getElementById('stage-card-${st.id}')?.scrollIntoView({behavior:'smooth', block:'start'})`}"
          class="flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition shrink-0 cursor-pointer ${
            isActive
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
              : !info.enabled
                ? 'bg-slate-50 text-slate-400 border-slate-200 opacity-75 hover:opacity-100'
                : filled
                  ? 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
          }"
        >
          <span class="w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center shrink-0 ${
            isActive ? 'bg-white/20 text-white' : !info.enabled ? 'bg-slate-200 text-slate-500' : filled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-700'
          }">
            ${filled && !isActive ? '✓' : st.number}
          </span>
          <div class="leading-tight">
            <div class="text-[11px] font-extrabold whitespace-nowrap">${this.escapeHtml(st.title)}</div>
            <div class="text-[10px] font-semibold ${isActive ? 'text-indigo-100' : 'text-slate-400'}">${this.escapeHtml(info.rangeLabel)}</div>
          </div>
        </button>
      `;
    }).join('');

    let stageCardsHtml = '';
    if (this.editorLayout === 'focused') {
      if (this.activeStageIndex < 6) {
        stageCardsHtml = this.renderStandardStageCard(STAGE_DEFINITIONS[this.activeStageIndex]);
      } else {
        stageCardsHtml = this.renderStage7Card();
      }
      stageCardsHtml += `
        <div class="flex items-center justify-between pt-2">
          <button
            type="button"
            onclick="lessonPlanApp.setActiveStage(${this.activeStageIndex - 1})"
            ${this.activeStageIndex === 0 ? 'disabled' : ''}
            class="px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
          >
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>Previous Stage</span>
          </button>
          <div class="flex items-center gap-2">
            <button
              type="button"
              onclick="lessonPlanApp.saveCurrentPlan()"
              class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-900 text-white flex items-center gap-1.5 cursor-pointer"
            >
              <i data-lucide="save" class="w-4 h-4"></i>
              <span>Save Draft</span>
            </button>
            ${this.activeStageIndex < 6 ? `
              <button
                type="button"
                onclick="lessonPlanApp.setActiveStage(${this.activeStageIndex + 1})"
                class="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>Next Stage</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            ` : `
              <button
                type="button"
                onclick="lessonPlanApp.setViewMode('print')"
                class="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <i data-lucide="printer" class="w-4 h-4"></i>
                <span>Preview &amp; Print</span>
              </button>
            `}
          </div>
        </div>
      `;
    } else {
      stageCardsHtml = STAGE_DEFINITIONS.map(st => this.renderStandardStageCard(st)).join('') + this.renderStage7Card();
    }

    return `
      <div class="space-y-5 animate-fadeIn">
        <!-- Section 1: Course & Session Details -->
        <div class="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-5 sm:p-6 shadow-md">
          <!-- Section 1 Highlighted Header -->
          <div class="mb-2 flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">Section 1</span>
            <span class="text-xs font-black uppercase tracking-wider text-white">Course &amp; Session Details</span>
          </div>

          <!-- Course & Lesson Header Fields -->
          ${(() => {
            const identityLocked = this.isIdentityLocked();
            const hasDeptOpt = this.departments.some(d => d.name === plan.department_name);
            const facNames = facultyList.map(f => typeof f === 'string' ? f : f.name);
            const hasFacOpt = !plan.faculty_name || facNames.includes(plan.faculty_name);
            const progs = this.getDepartmentProgrammes(plan.department_name);
            const hasProg = !plan.programme || progs.includes(plan.programme);
            const semOpts = isUG ? ['II', 'IV', 'VI'] : ['II', 'IV'];
            const ycOpts = isUG ? ['I UG', 'II UG', 'III UG'] : ['I PG', 'II PG'];
            const hasYc = !plan.year_class || ycOpts.includes(plan.year_class);
            return `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 text-slate-900">
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                Department ${identityLocked ? '<span class="text-amber-300">(Auto)</span>' : ''}
              </label>
              <select
                id="lp-department-select"
                ${identityLocked ? 'disabled' : ''}
                onchange="lessonPlanApp.updateMetaField('department_name', this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300 ${identityLocked ? 'bg-slate-100 text-slate-700 cursor-not-allowed opacity-90' : 'bg-white'}"
              >
                ${!hasDeptOpt && plan.department_name ? `<option value="${this.escapeHtml(plan.department_name)}" selected>${this.escapeHtml(plan.department_name)}</option>` : ''}
                ${this.departments.map(d => `<option value="${this.escapeHtml(d.name)}" ${d.name === plan.department_name ? 'selected' : ''}>${this.escapeHtml(d.name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                Faculty Name ${identityLocked ? '<span class="text-amber-300">(Auto)</span>' : ''}
              </label>
              <select
                id="lp-faculty-select"
                ${identityLocked ? 'disabled' : ''}
                onchange="lessonPlanApp.updateMetaField('faculty_name', this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300 ${identityLocked ? 'bg-slate-100 text-slate-700 cursor-not-allowed opacity-90' : 'bg-white'}"
              >
                <option value="">-- Select Faculty --</option>
                ${!hasFacOpt ? `<option value="${this.escapeHtml(plan.faculty_name)}" selected>${this.escapeHtml(plan.faculty_name)}</option>` : ''}
                ${facNames.map(name => `<option value="${this.escapeHtml(name)}" ${name === plan.faculty_name ? 'selected' : ''}>${this.escapeHtml(name)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Programme *</label>
              <select
                id="lp-programme-select"
                onchange="lessonPlanApp.onProgrammeChange(this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="">-- Select Programme --</option>
                ${!hasProg ? `<option value="${this.escapeHtml(plan.programme)}" selected>${this.escapeHtml(plan.programme)}</option>` : ''}
                ${progs.map(p => `<option value="${this.escapeHtml(p)}" ${plan.programme === p ? 'selected' : ''}>${this.escapeHtml(p)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                Semester * <span class="text-amber-300">(${isUG ? 'UG: II, IV, VI' : 'PG: II, IV'})</span>
              </label>
              <select
                id="lp-semester-select"
                onchange="lessonPlanApp.onSemesterChange(this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                ${semOpts.map(s => `<option value="${s}" ${plan.semester === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">
                Course Code <span class="text-amber-300">(${deptCourses.length} Found)</span>
              </label>
              ${deptCourses.length > 0 ? `
                <select
                  id="lp-course-code-select"
                  onchange="if(this.value) lessonPlanApp.fetchCourseByCode(this.value, true);"
                  class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
                >
                  <option value="">-- Select Course Code (${deptCourses.length}) --</option>
                  ${deptCourses.map(c => `
                    <option value="${this.escapeHtml(c.course_code)}" ${c.course_code === plan.course_code ? 'selected' : ''}>
                      ${this.escapeHtml(c.course_code)} — ${this.escapeHtml(c.course_title)}
                    </option>
                  `).join('')}
                </select>
              ` : `
                <div class="flex gap-1.5">
                  <input
                    id="lp-course-code-input"
                    type="text"
                    list="lp-course-code-list"
                    value="${this.escapeHtml(plan.course_code)}"
                    oninput="lessonPlanApp.onCourseCodeInput(this.value)"
                    onkeydown="if(event.key==='Enter'){event.preventDefault(); lessonPlanApp.fetchCourseByCode(this.value, true);}"
                    placeholder="e.g., 25UBC13CC01"
                    class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
                  />
                  <button
                    type="button"
                    onclick="lessonPlanApp.fetchCourseByCode(document.getElementById('lp-course-code-input')?.value, true)"
                    class="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-black shrink-0 cursor-pointer transition"
                  >
                    Fetch
                  </button>
                </div>
                <datalist id="lp-course-code-list">
                  ${(this.syllabusCourses || []).map(c => `<option value="${this.escapeHtml(c.course_code)}">${this.escapeHtml(c.course_title)}</option>`).join('')}
                </datalist>
              `}
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Course Title</label>
              <input
                type="text"
                value="${this.escapeHtml(plan.course_title)}"
                oninput="lessonPlanApp.updateMetaField('course_title', this.value)"
                placeholder="e.g., Database Management Systems"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-semibold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Year and Class *</label>
              <select
                id="lp-year-class-select"
                onchange="lessonPlanApp.updateMetaField('year_class', this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="">-- Choose Year &amp; Class --</option>
                ${!hasYc ? `<option value="${this.escapeHtml(plan.year_class)}" selected>${this.escapeHtml(plan.year_class)}</option>` : ''}
                ${ycOpts.map(y => `<option value="${y}" ${plan.year_class === y ? 'selected' : ''}>${y}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Section</label>
              <select
                id="lp-section-select"
                onchange="lessonPlanApp.updateMetaField('section', this.value)"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              >
                <option value="">-- Choose Section --</option>
                ${['N/A', 'Shift I - Section A', 'Shift I - Section B', 'Shift II - Section A', 'Shift II - Section B', 'Shift II - Section C', 'Shift II - Section D'].map(s => `<option value="${s}" ${plan.section === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>`;
          })()}

            <div class="sm:col-span-2 lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Handling Date</label>
                <input
                  type="date"
                  value="${this.escapeHtml(plan.lesson_date)}"
                  oninput="lessonPlanApp.updateMetaField('lesson_date', this.value)"
                  class="w-full text-xs px-2.5 py-2 rounded-xl bg-white font-semibold border border-indigo-200 focus:outline-none"
                />
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Day Order</label>
                <select
                  id="lp-day-order-select"
                  onchange="lessonPlanApp.updateMetaField('day_order', this.value)"
                  class="w-full text-xs px-2.5 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none"
                >
                  ${['A', 'B', 'C', 'D', 'E', 'F'].map(d => `<option value="${d}" ${(plan.day_order || 'A') === d ? 'selected' : ''}>${d}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Hour</label>
                <select
                  onchange="lessonPlanApp.updateMetaField('hour_slot', this.value)"
                  class="w-full text-xs px-2.5 py-2 rounded-xl bg-white font-bold border border-indigo-200 focus:outline-none"
                >
                  ${['Hour 1', 'Hour 2', 'Hour 3', 'Hour 4', 'Hour 5'].map(h => `<option value="${h}" ${plan.hour_slot === h ? 'selected' : ''}>${h}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <!-- Syllabus Unit Picker, Lesson Topic / Unit Subtopic (below Unit Picker), and Applicable Course Outcomes (one view, no separate scroll) -->
          <div class="mt-4 pt-3.5 border-t border-white/15 space-y-3 text-xs">
            ${plan.fetched_units && plan.fetched_units.length ? `
              <div class="bg-white/10 rounded-xl p-3 border border-white/15 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] font-black uppercase tracking-wider text-amber-300">Syllabus Unit Picker</span>
                  <span class="text-[10px] font-bold text-indigo-100">${this.escapeHtml(plan.semester || '')}${plan.credits ? ' • ' + this.escapeHtml(plan.credits) + ' Credits' : ''}${plan.course_hours ? ' • ' + this.escapeHtml(plan.course_hours) + ' Hrs/Wk' : ''}</span>
                </div>
                <select
                  onchange="lessonPlanApp.onSyllabusUnitSelect(this.value)"
                  class="w-full text-xs px-2.5 py-1.5 rounded-lg bg-white text-slate-900 font-bold focus:outline-none"
                >
                  <option value="">-- Pick a Syllabus Unit --</option>
                  ${plan.fetched_units.map((u, idx) => `
                    <option value="${idx}" ${plan.selected_unit === u.unit ? 'selected' : ''}>
                      ${this.escapeHtml(u.unit || `Unit ${idx + 1}`)}: ${this.escapeHtml((u.title || u.topics || '').replace(/\s+/g, ' ').trim().slice(0, 75))}
                    </option>
                  `).join('')}
                </select>
              </div>
            ` : ''}

            <div class="text-slate-900">
              <label class="block text-[10px] font-bold uppercase tracking-wider text-indigo-200 mb-1">Lesson Topic / Unit Subtopic</label>
              <input
                type="text"
                value="${this.escapeHtml(plan.unit_topic)}"
                oninput="lessonPlanApp.updateMetaField('unit_topic', this.value)"
                placeholder="e.g., Database Normalization (1NF, 2NF, 3NF)"
                class="w-full text-xs px-3 py-2 rounded-xl bg-white font-semibold border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            ${(() => {
              const hasFetchedCos = Array.isArray(plan.fetched_cos) && plan.fetched_cos.length > 0;
              const displayCos = hasFetchedCos
                ? plan.fetched_cos
                : (plan.course_code ? [
                    { code: 'CO1', k_level: 'K1', outcome: 'Remember & recall foundational concepts' },
                    { code: 'CO2', k_level: 'K2', outcome: 'Understand & explain core principles' },
                    { code: 'CO3', k_level: 'K3', outcome: 'Apply concepts to solve problems' },
                    { code: 'CO4', k_level: 'K4', outcome: 'Analyze & evaluate relationships' },
                    { code: 'CO5', k_level: 'K5', outcome: 'Synthesize & design solutions' }
                  ] : []);
              if (displayCos.length === 0) return '';
              return `
              <div class="bg-white/10 rounded-xl p-3 border border-white/15 space-y-2">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                    Applicable Course Outcomes (Select Multiple)
                    ${!hasFetchedCos ? '<span class="text-amber-300 font-bold ml-1">(Standard COs — not in syllabus PDF)</span>' : ''}
                  </span>
                  <span id="selected-co-count" class="text-[10px] font-extrabold text-amber-200">
                    ${(plan.selected_cos || []).length} selected
                  </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  ${displayCos.map(co => {
                    const isChecked = (plan.selected_cos || []).includes(co.code);
                    return `
                      <label class="flex items-start gap-2 p-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 cursor-pointer transition">
                        <input
                          type="checkbox"
                          data-co-checkbox="${this.escapeHtml(co.code)}"
                          ${isChecked ? 'checked' : ''}
                          onchange="lessonPlanApp.toggleCourseOutcome('${this.escapeHtml(co.code)}', this.checked)"
                          class="mt-0.5 w-3.5 h-3.5 rounded text-emerald-400 focus:ring-emerald-400 cursor-pointer shrink-0"
                        />
                        <div class="leading-snug min-w-0">
                          <div class="text-[11px] font-black text-white">
                            ${this.escapeHtml(co.code)}${co.k_level ? ` <span class="text-emerald-300 font-bold">(${this.escapeHtml(co.k_level)})</span>` : ''}
                          </div>
                          <div class="text-[10px] text-indigo-100">
                            ${this.escapeHtml(co.outcome || '')}
                          </div>
                        </div>
                      </label>
                    `;
                  }).join('')}
                </div>
              </div>
              `;
            })()}
          </div>
        </div>

        <!-- Class Duration & Stage Timing Allocation -->
        ${this.renderTimingAllocationCard(timingInfo)}

        <!-- Timeline Bar + Layout Switcher (Section 3 Highlight) -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div class="px-5 py-3 bg-gradient-to-r from-indigo-900 to-blue-900 text-white flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">Section 3</span>
              <span class="text-xs font-extrabold uppercase tracking-wider text-white">Lesson Flow &amp; Pedagogical Stages</span>
            </div>
            <div class="inline-flex rounded-xl bg-white/10 p-1 border border-white/20">
              <button
                type="button"
                onclick="lessonPlanApp.setEditorLayout('focused')"
                class="px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${this.editorLayout === 'focused' ? 'bg-white text-indigo-900 shadow-xs' : 'text-indigo-100 hover:text-white'}"
              >
                Step-by-Step
              </button>
              <button
                type="button"
                onclick="lessonPlanApp.setEditorLayout('all')"
                class="px-3 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${this.editorLayout === 'all' ? 'bg-white text-indigo-900 shadow-xs' : 'text-indigo-100 hover:text-white'}"
              >
                View All 7 Stages
              </button>
            </div>
          </div>
          <div class="p-3.5 flex items-center gap-2 overflow-x-auto no-scrollbar">
            ${timelinePills}
          </div>
        </div>

        <!-- Stage Cards -->
        <div class="space-y-5">
          ${stageCardsHtml}
        </div>
      </div>
    `;
  }

  renderFieldInput(field, value, onInputExpr, otherValue = '', onOtherInputExpr = '') {
    const safeVal = this.escapeHtml(value || '');
    const baseInputCls = 'w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition';

    if (field.type === 'textarea') {
      return `
        <textarea
          rows="3"
          oninput="${onInputExpr}"
          placeholder="${this.escapeHtml(field.placeholder || '')}"
          class="${baseInputCls} resize-y"
        >${safeVal}</textarea>
      `;
    }
    if (field.type === 'number') {
      return `
        <input
          type="number"
          min="1"
          value="${safeVal}"
          oninput="${onInputExpr}"
          placeholder="${this.escapeHtml(field.placeholder || '')}"
          class="${baseInputCls}"
        />
      `;
    }
    if (field.type === 'select') {
      const choices = [...(field.choices || [])];
      if (!choices.includes('Other')) choices.push('Other');
      return `
        <div class="space-y-2">
          <select
            onchange="${onInputExpr}"
            class="${baseInputCls} font-semibold"
          >
            <option value="">-- Select --</option>
            ${choices.map(ch => `<option value="${this.escapeHtml(ch)}" ${value === ch ? 'selected' : ''}>${this.escapeHtml(ch)}</option>`).join('')}
          </select>
          ${value === 'Other' && onOtherInputExpr ? `
            <input
              type="text"
              value="${this.escapeHtml(otherValue || '')}"
              oninput="${onOtherInputExpr}"
              placeholder="Specify Other ${this.escapeHtml(field.label)}..."
              class="${baseInputCls}"
            />
          ` : ''}
        </div>
      `;
    }
    return `
      <input
        type="text"
        value="${safeVal}"
        oninput="${onInputExpr}"
        placeholder="${this.escapeHtml(field.placeholder || '')}"
        class="${baseInputCls}"
      />
    `;
  }

  renderStandardStageCard(stage) {
    const stageState = this.activePlan.stages[stage.id] || { selection: '', fields: {} };
    const selectedOption = stageState.selection || '';
    const otherFieldsFallback = stage.id === 'lecture'
      ? [
          { key: 'concepts_subtopics', label: 'Concepts & Subtopics', type: 'textarea', placeholder: 'Key concepts and subtopics covered...' },
          { key: 'explanation_sequence', label: 'Explanation Sequence / Examples', type: 'textarea', placeholder: 'Step-by-step explanation and examples...' }
        ]
      : [
          { key: 'description', label: 'Details / Description', type: 'textarea', placeholder: 'Describe your planned approach...' },
          { key: 'expected_outcome', label: 'Expected Outcome / Response', type: 'textarea', placeholder: 'Expected student response or outcome...' }
        ];
    const fieldDefs = selectedOption === 'Other'
      ? otherFieldsFallback
      : (selectedOption ? (stage.options[selectedOption] || []) : []);
    const timingInfo = this.getStageTimingMap();
    const tInfo = timingInfo.map[stage.id];
    const enabled = tInfo.enabled;
    const rawDuration = this.getStageRawDuration(stage.id);

    const badgeColors = {
      amber: 'bg-amber-100 text-amber-800 border-amber-200',
      sky: 'bg-sky-100 text-sky-800 border-sky-200',
      indigo: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      violet: 'bg-violet-100 text-violet-800 border-violet-200',
      emerald: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      teal: 'bg-teal-100 text-teal-800 border-teal-200'
    };

    return `
      <section id="stage-card-${stage.id}" class="bg-white rounded-2xl border ${enabled ? 'border-slate-200' : 'border-slate-200 opacity-90'} shadow-xs overflow-hidden">
        <!-- Stage Header -->
        <div class="px-5 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl ${enabled ? 'bg-indigo-900 text-white' : 'bg-slate-300 text-slate-600'} font-black text-sm flex items-center justify-center shadow-xs shrink-0">
              ${stage.number}
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h2 class="text-base sm:text-lg font-extrabold text-slate-900">${this.escapeHtml(stage.title)}</h2>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${enabled ? (badgeColors[stage.accent] || badgeColors.indigo) : 'bg-slate-100 text-slate-500 border-slate-300'}">
                  ${enabled ? `${this.escapeHtml(tInfo.rangeLabel)} (${tInfo.mins} min)` : 'Disabled (0 min)'}
                </span>
              </div>
              <p class="text-xs text-slate-500 font-medium">${this.escapeHtml(stage.prompt)}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            ${selectedOption && enabled ? `
              <span class="px-3 py-1 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
                ${this.escapeHtml(selectedOption)}
              </span>
            ` : ''}
            <div class="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-2.5 py-1">
              <span class="text-[10px] font-bold uppercase text-slate-400">Min:</span>
              <input
                type="number"
                min="0"
                placeholder="0"
                data-card-timing-input="${stage.id}"
                value="${this.escapeHtml(rawDuration)}"
                oninput="lessonPlanApp.onStageDurationChange('${stage.id}', this.value, 'data-card-timing-input')"
                class="w-12 text-center text-xs font-extrabold text-slate-800 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <!-- Stage Body -->
        <div class="p-5 space-y-5">
          ${!enabled ? `
            <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-start gap-2.5">
                <i data-lucide="lock" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
                <div>
                  <div class="text-xs font-extrabold text-amber-900">Stage Disabled — Timing Required</div>
                  <div class="text-xs text-amber-800">Enter a duration (&gt; 0 minutes) in the timing box above to enable "${this.escapeHtml(stage.prompt)}".</div>
                </div>
              </div>
              <button
                type="button"
                onclick="lessonPlanApp.onStageDurationChange('${stage.id}', '${DEFAULT_STAGE_DURATIONS[stage.id]}', 'data-card-timing-input')"
                class="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer transition"
              >
                Enable (${DEFAULT_STAGE_DURATIONS[stage.id]} min)
              </button>
            </div>
          ` : ''}

          <!-- Initial Dropdown Field -->
          <div class="${!enabled ? 'opacity-50 pointer-events-none select-none' : ''} space-y-4">
            <div>
              <label class="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                ${this.escapeHtml(stage.prompt)} <span class="text-rose-500">*</span>
              </label>
              <select
                ${!enabled ? 'disabled' : ''}
                onchange="lessonPlanApp.onStageSelectionChange('${stage.id}', this.value)"
                class="w-full sm:max-w-md text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer disabled:bg-slate-100 disabled:cursor-not-allowed"
              >
                <option value="">-- Select one strategy --</option>
                ${Object.keys(stage.options).map(opt => `
                  <option value="${this.escapeHtml(opt)}" ${selectedOption === opt ? 'selected' : ''}>
                    ${this.escapeHtml(opt)}
                  </option>
                `).join('')}
                <option value="Other" ${selectedOption === 'Other' ? 'selected' : ''}>Other</option>
              </select>
              ${enabled && selectedOption === 'Other' ? `
                <input
                  type="text"
                  value="${this.escapeHtml((stageState.fields && stageState.fields._other_strategy) || '')}"
                  oninput="lessonPlanApp.onStageFieldChange('${stage.id}', '_other_strategy', this.value)"
                  placeholder="Specify Other strategy..."
                  class="mt-2 w-full sm:max-w-md text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-indigo-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              ` : ''}
            </div>

            ${stage.hasLearningResources ? (() => {
              const rawLr = stageState.fields && stageState.fields.learning_resources;
              const selectedLr = Array.isArray(rawLr) ? rawLr : (rawLr ? [rawLr] : []);
              return `
              <div class="bg-slate-50/70 rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <label class="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                    Learning Resources (Select Multiple) <span class="text-rose-500">*</span>
                  </label>
                  <span class="text-[11px] font-bold text-indigo-700">${selectedLr.length} selected</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  ${LEARNING_RESOURCES_OPTIONS.map(opt => {
                    const checked = selectedLr.includes(opt);
                    return `
                      <label class="flex items-center gap-2 p-2.5 rounded-xl border ${checked ? 'bg-indigo-50 border-indigo-300 text-indigo-950' : 'bg-white border-slate-200 text-slate-700'} text-xs font-semibold cursor-pointer hover:border-indigo-300 transition">
                        <input
                          type="checkbox"
                          ${!enabled ? 'disabled' : ''}
                          ${checked ? 'checked' : ''}
                          data-lr-checkbox="${this.escapeHtml(opt)}"
                          onchange="lessonPlanApp.toggleStageLearningResource('${stage.id}', '${this.escapeHtml(opt)}', this.checked)"
                          class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0"
                        />
                        <span>${this.escapeHtml(opt)}</span>
                      </label>
                    `;
                  }).join('')}
                </div>
                ${enabled && selectedLr.includes('Other') ? `
                  <input
                    type="text"
                    value="${this.escapeHtml((stageState.fields && stageState.fields.learning_resources_other) || '')}"
                    oninput="lessonPlanApp.onStageFieldChange('${stage.id}', 'learning_resources_other', this.value)"
                    placeholder="Specify Other Learning Resource..."
                    class="w-full sm:max-w-md text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-indigo-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                ` : ''}
              </div>
              `;
            })() : ''}
          </div>

          <!-- Dynamic Additional Fields -->
          ${enabled ? (selectedOption ? `
            <div class="bg-slate-50/70 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4 animate-fadeIn">
              <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i>
                <span>Details for ${this.escapeHtml(selectedOption)}</span>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                ${fieldDefs.map(f => `
                  <div class="${f.type === 'textarea' ? 'md:col-span-2' : ''}">
                    <label class="block text-xs font-bold text-slate-700 mb-1.5">
                      ${this.escapeHtml(f.label)}
                    </label>
                    ${this.renderFieldInput(
                      f,
                      (stageState.fields && stageState.fields[f.key]) || '',
                      `lessonPlanApp.onStageFieldChange('${stage.id}', '${f.key}', this.value, ${f.type === 'select' ? 'true' : 'false'})`,
                      (stageState.fields && stageState.fields[f.key + '_other']) || '',
                      `lessonPlanApp.onStageFieldChange('${stage.id}', '${f.key}_other', this.value)`
                    )}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-6 text-center text-xs font-semibold text-slate-400">
              Select an option from the dropdown above to display the corresponding lesson plan fields.
            </div>
          `) : ''}
        </div>
      </section>
    `;
  }

  renderStage7Card() {
    const asst = this.activePlan.assessment;
    const fState = asst.formative || { selection: '', fields: {} };
    const aState = asst.assignment || { selection: 'Assignment', fields: {} };
    const other7Fields = [
      { key: 'description', label: 'Details / Questions', type: 'textarea', placeholder: 'Describe the activity or questions...' },
      { key: 'evaluation_criteria', label: 'Expected Outcome / Criteria', type: 'textarea', placeholder: 'Expected response and evaluation criteria...' }
    ];
    const fFields = fState.selection === 'Other' ? other7Fields : (fState.selection ? (STAGE7_FORMATIVE_OPTIONS[fState.selection] || []) : []);
    const aFields = aState.selection === 'Other' ? other7Fields : (aState.selection ? (STAGE7_ASSIGNMENT_OPTIONS[aState.selection] || []) : []);
    const timingInfo = this.getStageTimingMap();
    const tInfo = timingInfo.map.assessment;
    const enabled = tInfo.enabled;
    const rawDuration = this.getStageRawDuration('assessment');

    return `
      <section id="stage-card-assessment" class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div class="px-5 py-4 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl ${enabled ? 'bg-indigo-900 text-white' : 'bg-slate-300 text-slate-600'} font-black text-sm flex items-center justify-center shadow-xs shrink-0">
              7
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h2 class="text-base sm:text-lg font-extrabold text-slate-900">Assessment / Assignment</h2>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${enabled ? 'bg-rose-100 text-rose-800 border-rose-200' : 'bg-slate-100 text-slate-500 border-slate-300'}">
                  ${enabled ? `${this.escapeHtml(tInfo.rangeLabel)} (${tInfo.mins} min)` : 'Disabled (0 min)'}
                </span>
              </div>
              <p class="text-xs text-slate-500 font-medium">
                Separate Formative Assessment (in-class check) and Follow-up Assignment (post-class extension).
              </p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-2.5 py-1">
            <span class="text-[10px] font-bold uppercase text-slate-400">Min:</span>
            <input
              type="number"
              min="0"
              placeholder="0"
              data-card-timing-input="assessment"
              value="${this.escapeHtml(rawDuration)}"
              oninput="lessonPlanApp.onStageDurationChange('assessment', this.value, 'data-card-timing-input')"
              class="w-12 text-center text-xs font-extrabold text-slate-800 focus:outline-none"
            />
          </div>
        </div>

        ${!enabled ? `
          <div class="p-5 pb-0">
            <div class="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-start gap-2.5">
                <i data-lucide="lock" class="w-4 h-4 text-amber-600 mt-0.5 shrink-0"></i>
                <div>
                  <div class="text-xs font-extrabold text-amber-900">Stage Disabled — Timing Required</div>
                  <div class="text-xs text-amber-800">Enter a duration (&gt; 0 minutes) in the timing box above to enable Assessment &amp; Assignment.</div>
                </div>
              </div>
              <button
                type="button"
                onclick="lessonPlanApp.onStageDurationChange('assessment', '${DEFAULT_STAGE_DURATIONS.assessment}', 'data-card-timing-input')"
                class="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shrink-0 cursor-pointer transition"
              >
                Enable (${DEFAULT_STAGE_DURATIONS.assessment} min)
              </button>
            </div>
          </div>
        ` : ''}

        <div class="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6 ${!enabled ? 'opacity-50 pointer-events-none select-none' : ''}">
          <!-- 7A. Formative Assessment -->
          <div class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
            <div class="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider text-indigo-600">Part 7A • In-Class</span>
                <h3 class="text-sm font-extrabold text-slate-900">Formative Assessment Activity</h3>
              </div>
              <i data-lucide="clipboard-check" class="w-5 h-5 text-indigo-600"></i>
            </div>

            <div>
              <label class="block text-xs font-extrabold text-slate-700 mb-1.5">
                What assessment activity will you conduct? <span class="text-rose-500">*</span>
              </label>
              <select
                ${!enabled ? 'disabled' : ''}
                onchange="lessonPlanApp.onFormativeSelectionChange(this.value)"
                class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer disabled:bg-slate-100"
              >
                <option value="">-- Select assessment activity --</option>
                ${Object.keys(STAGE7_FORMATIVE_OPTIONS).map(opt => `
                  <option value="${this.escapeHtml(opt)}" ${fState.selection === opt ? 'selected' : ''}>
                    ${this.escapeHtml(opt)}
                  </option>
                `).join('')}
                <option value="Other" ${fState.selection === 'Other' ? 'selected' : ''}>Other</option>
              </select>
              ${enabled && fState.selection === 'Other' ? `
                <input
                  type="text"
                  value="${this.escapeHtml((fState.fields && fState.fields._other_strategy) || '')}"
                  oninput="lessonPlanApp.onFormativeFieldChange('_other_strategy', this.value)"
                  placeholder="Specify Other assessment activity..."
                  class="mt-2 w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-indigo-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                />
              ` : ''}
            </div>

            ${enabled && fState.selection ? `
              <div class="space-y-3.5 pt-1 animate-fadeIn">
                ${fFields.map(f => `
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">${this.escapeHtml(f.label)}</label>
                    ${this.renderFieldInput(
                      f,
                      (fState.fields && fState.fields[f.key]) || '',
                      `lessonPlanApp.onFormativeFieldChange('${f.key}', this.value, ${f.type === 'select' ? 'true' : 'false'})`,
                      (fState.fields && fState.fields[f.key + '_other']) || '',
                      `lessonPlanApp.onFormativeFieldChange('${f.key}_other', this.value)`
                    )}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="rounded-xl border border-dashed border-slate-300 bg-white/70 p-5 text-center text-xs font-semibold text-slate-400">
                Choose a formative assessment type to configure questions, Bloom's level, and rubric.
              </div>
            `}
          </div>

          <!-- 7B. Post-Class Assignment -->
          <div class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
            <div class="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span class="text-[10px] font-black uppercase tracking-wider text-emerald-700">Part 7B • Post-Class</span>
                <h3 class="text-sm font-extrabold text-slate-900">Assignment</h3>
              </div>
              <label class="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  ${asst.include_assignment ? 'checked' : ''}
                  onchange="lessonPlanApp.toggleAssignmentSection(this.checked)"
                  class="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />
                <span>Include Assignment</span>
              </label>
            </div>

            ${asst.include_assignment ? `
              <div>
                <label class="block text-xs font-extrabold text-slate-700 mb-1.5">
                  Assignment Type
                </label>
                <select
                  onchange="lessonPlanApp.onAssignmentSelectionChange(this.value)"
                  class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-800 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  ${Object.keys(STAGE7_ASSIGNMENT_OPTIONS).map(opt => `
                    <option value="${this.escapeHtml(opt)}" ${aState.selection === opt ? 'selected' : ''}>
                      ${this.escapeHtml(opt)}
                    </option>
                  `).join('')}
                  <option value="Other" ${aState.selection === 'Other' ? 'selected' : ''}>Other</option>
                </select>
                ${aState.selection === 'Other' ? `
                  <input
                    type="text"
                    value="${this.escapeHtml((aState.fields && aState.fields._other_strategy) || '')}"
                    oninput="lessonPlanApp.onAssignmentFieldChange('_other_strategy', this.value)"
                    placeholder="Specify Other assignment type..."
                    class="mt-2 w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-indigo-300 bg-white text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                ` : ''}
              </div>

              <div class="space-y-3.5 pt-1 animate-fadeIn">
                ${aFields.map(f => `
                  <div>
                    <label class="block text-xs font-bold text-slate-700 mb-1">${this.escapeHtml(f.label)}</label>
                    ${this.renderFieldInput(
                      f,
                      (aState.fields && aState.fields[f.key]) || '',
                      `lessonPlanApp.onAssignmentFieldChange('${f.key}', this.value, ${f.type === 'select' ? 'true' : 'false'})`,
                      (aState.fields && aState.fields[f.key + '_other']) || '',
                      `lessonPlanApp.onAssignmentFieldChange('${f.key}_other', this.value)`
                    )}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="rounded-xl border border-dashed border-slate-300 bg-white/70 p-6 text-center text-xs font-semibold text-slate-400">
                Post-class assignment is disabled for this session. Toggle "Include Assignment" above to add one.
              </div>
            `}
          </div>
        </div>
      </section>
    `;
  }

  viewDeptFaculty(deptName) {
    this.adminDeptFilter = deptName;
    this.adminTab = 'faculty';
    this.render();
  }

  async fetchAdminUsers() {
    try {
      const res = await fetch('api/lesson_plan.php?action=list_users', { cache: 'no-store', credentials: 'include' });
      if (!res.ok) return;
      const json = await res.json();
      if (json.success) {
        this.adminUsers = Array.isArray(json.users) ? json.users : [];
        this.portalDepartments = Array.isArray(json.departments) ? json.departments : [];
      }
    } catch (e) {}
  }

  async createPortalUser() {
    const username = (document.getElementById('lp-new-user-username')?.value || this.newUserForm.username || '').trim().toUpperCase();
    const name = (document.getElementById('lp-new-user-name')?.value || this.newUserForm.name || '').trim();
    const password = document.getElementById('lp-new-user-password')?.value || this.newUserForm.password || '';
    const role = document.getElementById('lp-new-user-role')?.value || this.newUserForm.role || 'STAFF';
    const departmentId = document.getElementById('lp-new-user-dept')?.value || this.newUserForm.departmentId || '';

    this.newUserForm = { username, name, password, role, departmentId };

    if (!username || !name || password.length < 4) {
      this.showToast('Username, Full Name, and Password (min 4 chars) are required.', 'error');
      return;
    }

    this.userCreateLoading = true;
    this.render();

    try {
      const res = await fetch('api/lesson_plan.php?action=create_user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, name, password, role, departmentId })
      });
      const json = await res.json().catch(() => ({}));
      this.userCreateLoading = false;
      if (!res.ok || !json.success) {
        this.showToast(json.error || 'Failed to create user.', 'error');
        this.render();
        return;
      }
      this.newUserForm = { username: '', name: '', password: '', role: 'STAFF', departmentId: '' };
      await this.fetchAdminUsers();
      this.render();
      this.showToast(`User "${username}" created successfully!`, 'success');
    } catch (e) {
      this.userCreateLoading = false;
      this.showToast('Network error while creating user.', 'error');
      this.render();
    }
  }

  async togglePortalUserActive(userId, nextActive) {
    try {
      const res = await fetch('api/lesson_plan.php?action=toggle_user_active', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: userId, isActive: nextActive })
      });
      if (res.ok) {
        await this.fetchAdminUsers();
        this.render();
        this.showToast(nextActive ? 'User activated' : 'User deactivated', 'info');
      }
    } catch (e) {}
  }

  setAdminTab(tab) {
    this.adminTab = tab;
    if (tab === 'users' && this.adminUsers.length === 0) {
      this.fetchAdminUsers().then(() => this.render());
      return;
    }
    this.render();
  }

  setAdminDeptFilter(dept) {
    this.adminDeptFilter = dept;
    this.render();
  }

  setAdminSearch(val) {
    this.adminSearch = val;
    this.render();
    const el = document.getElementById('lp-admin-search');
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
  }

  openAdminPlan(planId, targetView = 'print') {
    const allPlans = this.serverPlans.length > 0 ? this.serverPlans : this.plans;
    const found = allPlans.find(p => p.id === planId);
    if (!found) return;
    this.activePlan = JSON.parse(JSON.stringify(found));
    this.viewMode = targetView;
    this.render();
  }

  renderAdminPanelHtml() {
    const allPlans = this.serverPlans.length > 0 ? this.serverPlans : this.plans;
    const searchLower = (this.adminSearch || '').trim().toLowerCase();

    const filteredPlans = allPlans.filter(p => {
      if (this.adminDeptFilter !== 'all' && (p.department_name || '') !== this.adminDeptFilter) return false;
      if (searchLower) {
        const hay = `${p.department_name || ''} ${p.faculty_name || ''} ${p.course_code || ''} ${p.course_title || ''} ${p.unit_topic || ''}`.toLowerCase();
        if (!hay.includes(searchLower)) return false;
      }
      return true;
    });

    const uniqueDepts = new Set(allPlans.map(p => p.department_name).filter(Boolean));
    const uniqueFaculty = new Set(allPlans.map(p => p.faculty_name).filter(Boolean));
    const uniqueCourses = new Set(allPlans.map(p => p.course_code).filter(Boolean));

    // 1. Department-wise aggregation
    const deptRows = this.departments
      .filter(d => this.adminDeptFilter === 'all' || d.name === this.adminDeptFilter)
      .filter(d => !searchLower || d.name.toLowerCase().includes(searchLower))
      .map(d => {
        const deptPlans = allPlans.filter(p => (p.department_name || '') === d.name);
        const facSet = new Set(deptPlans.map(p => p.faculty_name).filter(Boolean));
        const courseSet = new Set(deptPlans.map(p => p.course_code).filter(Boolean));
        return {
          name: d.name,
          totalFaculty: (d.faculty || []).length,
          activeFaculty: facSet.size,
          totalPlans: deptPlans.length,
          coursesCovered: courseSet.size
        };
      });

    // 2. Faculty-wise aggregation
    const facultyRows = [];
    this.departments
      .filter(d => this.adminDeptFilter === 'all' || d.name === this.adminDeptFilter)
      .forEach(d => {
        (d.faculty || []).forEach(f => {
          const fname = typeof f === 'string' ? f : f.name;
          if (searchLower && !`${d.name} ${fname}`.toLowerCase().includes(searchLower)) return;
          const fPlans = allPlans.filter(p => (p.department_name || '') === d.name && (p.faculty_name || '') === fname);
          const courses = Array.from(new Set(fPlans.map(p => p.course_code).filter(Boolean)));
          facultyRows.push({
            department: d.name,
            name: fname,
            totalPlans: fPlans.length,
            courses,
            latestDate: fPlans[0]?.lesson_date || '—',
            latestPlanId: fPlans[0]?.id || null
          });
        });
      });

    // 3. Course-wise aggregation
    const courseMap = new Map();
    filteredPlans.forEach(p => {
      const key = `${p.department_name || ''}||${p.course_code || 'N/A'}`;
      if (!courseMap.has(key)) {
        courseMap.set(key, {
          department: p.department_name || '—',
          course_code: p.course_code || '—',
          course_title: p.course_title || '—',
          faculty: new Set(),
          plans: []
        });
      }
      const entry = courseMap.get(key);
      if (p.faculty_name) entry.faculty.add(p.faculty_name);
      entry.plans.push(p);
    });
    const courseRows = Array.from(courseMap.values());

    return `
      <div class="space-y-5 animate-fadeIn">
        <!-- Admin Header -->
        <div class="bg-gradient-to-r from-indigo-950 to-purple-900 text-white rounded-2xl p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
          <div>
            <div class="text-[11px] font-black uppercase tracking-widest text-amber-300">IQAC Administrative Overview</div>
            <h2 class="text-xl font-black">Lesson Plan Status Panel</h2>
            <p class="text-xs text-indigo-200">Monitor Faculty-wise, Department-wise, and Course-wise Lesson Plan submissions</p>
          </div>
          <button
            type="button"
            onclick="lessonPlanApp.fetchServerPlans().then(() => { lessonPlanApp.render(); lessonPlanApp.showToast('Refreshed status from server', 'info'); })"
            class="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
          >
            <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i>
            <span>Refresh Data</span>
          </button>
        </div>

        <!-- KPI Summary Cards -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Total Lesson Plans</div>
            <div class="text-2xl font-black text-indigo-900 mt-1">${allPlans.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Active Departments</div>
            <div class="text-2xl font-black text-emerald-700 mt-1">${uniqueDepts.size} / ${this.departments.length}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Active Faculty</div>
            <div class="text-2xl font-black text-sky-700 mt-1">${uniqueFaculty.size}</div>
          </div>
          <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div class="text-[11px] font-bold uppercase text-slate-400">Courses Covered</div>
            <div class="text-2xl font-black text-amber-600 mt-1">${uniqueCourses.size}</div>
          </div>
        </div>

        <!-- Tabs + Filters -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div class="inline-flex flex-wrap rounded-xl bg-slate-100 p-1 border border-slate-200">
            <button type="button" onclick="lessonPlanApp.setAdminTab('department')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${this.adminTab === 'department' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}">Department-wise</button>
            <button type="button" onclick="lessonPlanApp.setAdminTab('faculty')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${this.adminTab === 'faculty' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}">Faculty-wise</button>
            <button type="button" onclick="lessonPlanApp.setAdminTab('course')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${this.adminTab === 'course' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}">Course-wise</button>
            <button type="button" onclick="lessonPlanApp.setAdminTab('all_columns')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${this.adminTab === 'all_columns' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'}">All Plans (All Columns)</button>
            <button type="button" onclick="lessonPlanApp.setAdminTab('users')" class="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${this.adminTab === 'users' ? 'bg-white text-emerald-700 shadow-xs' : 'text-emerald-700 hover:bg-emerald-50'}">+ Create / Manage Users</button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select
              onchange="lessonPlanApp.setAdminDeptFilter(this.value)"
              class="text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-slate-700 focus:outline-none"
            >
              <option value="all">All Departments (${this.departments.length})</option>
              ${this.departments.map(d => `<option value="${this.escapeHtml(d.name)}" ${this.adminDeptFilter === d.name ? 'selected' : ''}>${this.escapeHtml(d.name)}</option>`).join('')}
            </select>
            <input
              id="lp-admin-search"
              type="text"
              value="${this.escapeHtml(this.adminSearch)}"
              oninput="lessonPlanApp.setAdminSearch(this.value)"
              placeholder="Search faculty, dept, course..."
              class="text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 w-52"
            />
          </div>
        </div>

        <!-- Tab Content -->
        <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-x-auto">
          ${this.adminTab === 'department' ? `
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black">
                <tr>
                  <th class="p-3.5">Department</th>
                  <th class="p-3.5 text-center">Total Faculty</th>
                  <th class="p-3.5 text-center">Active Faculty</th>
                  <th class="p-3.5 text-center">Courses Covered</th>
                  <th class="p-3.5 text-center">Total Plans</th>
                  <th class="p-3.5 text-center">Status</th>
                  <th class="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${deptRows.map(r => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="p-3.5 font-extrabold text-slate-900">${this.escapeHtml(r.name)}</td>
                    <td class="p-3.5 text-center font-semibold">${r.totalFaculty}</td>
                    <td class="p-3.5 text-center font-bold text-sky-700">${r.activeFaculty}</td>
                    <td class="p-3.5 text-center font-bold text-indigo-700">${r.coursesCovered}</td>
                    <td class="p-3.5 text-center font-black text-slate-900">${r.totalPlans}</td>
                    <td class="p-3.5 text-center">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${r.totalPlans > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}">
                        ${r.totalPlans > 0 ? 'Active' : 'Pending'}
                      </span>
                    </td>
                    <td class="p-3.5 text-right">
                      <button type="button" onclick="lessonPlanApp.viewDeptFaculty('${this.escapeHtml(r.name)}')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer">
                        View Faculty
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : this.adminTab === 'faculty' ? `
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black">
                <tr>
                  <th class="p-3.5">Faculty Name</th>
                  <th class="p-3.5">Department</th>
                  <th class="p-3.5 text-center">Plans</th>
                  <th class="p-3.5">Courses Covered</th>
                  <th class="p-3.5 text-center">Latest Date</th>
                  <th class="p-3.5 text-center">Status</th>
                  <th class="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${facultyRows.map(r => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="p-3.5 font-extrabold text-slate-900">${this.escapeHtml(r.name)}</td>
                    <td class="p-3.5 font-semibold text-slate-600">${this.escapeHtml(r.department)}</td>
                    <td class="p-3.5 text-center font-black">${r.totalPlans}</td>
                    <td class="p-3.5 font-semibold text-indigo-800">${r.courses.length ? this.escapeHtml(r.courses.join(', ')) : '—'}</td>
                    <td class="p-3.5 text-center text-slate-500">${this.escapeHtml(r.latestDate)}</td>
                    <td class="p-3.5 text-center">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${r.totalPlans > 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                        ${r.totalPlans > 0 ? 'Submitted' : 'Not Started'}
                      </span>
                    </td>
                    <td class="p-3.5 text-right">
                      ${r.latestPlanId ? `<button type="button" onclick="lessonPlanApp.openAdminPlan('${r.latestPlanId}', 'print')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold cursor-pointer">View Plan</button>` : '<span class="text-slate-400">—</span>'}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : this.adminTab === 'course' ? `
            <table class="w-full text-xs text-left border-collapse">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black">
                <tr>
                  <th class="p-3.5">Course Code</th>
                  <th class="p-3.5">Course Title</th>
                  <th class="p-3.5">Department</th>
                  <th class="p-3.5">Faculty</th>
                  <th class="p-3.5 text-center">Lesson Plans</th>
                  <th class="p-3.5 text-right">Latest Plan</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${courseRows.length === 0 ? `
                  <tr><td colspan="6" class="p-8 text-center text-slate-400 font-bold">No lesson plans recorded for courses yet.</td></tr>
                ` : courseRows.map(c => `
                  <tr class="hover:bg-slate-50/70">
                    <td class="p-3.5 font-black text-indigo-900">${this.escapeHtml(c.course_code)}</td>
                    <td class="p-3.5 font-bold text-slate-900">${this.escapeHtml(c.course_title)}</td>
                    <td class="p-3.5 font-semibold text-slate-600">${this.escapeHtml(c.department)}</td>
                    <td class="p-3.5 font-semibold text-slate-700">${this.escapeHtml(Array.from(c.faculty).join(', ') || '—')}</td>
                    <td class="p-3.5 text-center font-black">${c.plans.length}</td>
                    <td class="p-3.5 text-right">
                      <button type="button" onclick="lessonPlanApp.openAdminPlan('${c.plans[0].id}', 'print')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer">
                        View / Print
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : this.adminTab === 'all_columns' ? `
            <table class="w-full text-[11px] text-left border-collapse whitespace-nowrap">
              <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black">
                <tr>
                  <th class="p-3">ID</th>
                  <th class="p-3">Department</th>
                  <th class="p-3">Faculty</th>
                  <th class="p-3">Course Code</th>
                  <th class="p-3">Course Title</th>
                  <th class="p-3">Programme</th>
                  <th class="p-3">Unit / Topic</th>
                  <th class="p-3">Mapped COs</th>
                  <th class="p-3">Date</th>
                  <th class="p-3">Day Order</th>
                  <th class="p-3">Hour</th>
                  <th class="p-3">Total Min</th>
                  <th class="p-3">1. Motivation</th>
                  <th class="p-3">2. Recapitulation</th>
                  <th class="p-3">3. Lecture</th>
                  <th class="p-3">4. Demonstration</th>
                  <th class="p-3">5. Activity</th>
                  <th class="p-3">6. Consolidation</th>
                  <th class="p-3">7A. Assessment</th>
                  <th class="p-3">7B. Assignment</th>
                  <th class="p-3">Status</th>
                  <th class="p-3">Action</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${filteredPlans.length === 0 ? `
                  <tr><td colspan="22" class="p-8 text-center text-slate-400 font-bold">No lesson plan records found in database.</td></tr>
                ` : filteredPlans.map(p => {
                  const st = p.stages || {};
                  const d = p.stage_durations || {};
                  const asst = p.assessment || {};
                  const totalMin = ['motivation','recapitulation','lecture','presentation','activity','consolidation','assessment']
                    .reduce((acc, k) => acc + (parseInt(d[k], 10) || 0), 0);
                  const cos = Array.isArray(p.selected_cos) ? p.selected_cos.join(', ') : (p.selected_cos || '—');
                  return `
                    <tr class="hover:bg-slate-50/70">
                      <td class="p-3 font-mono text-slate-500">${this.escapeHtml(p.id)}</td>
                      <td class="p-3 font-bold text-slate-900">${this.escapeHtml(p.department_name || '—')}</td>
                      <td class="p-3 font-semibold text-slate-800">${this.escapeHtml(p.faculty_name || '—')}</td>
                      <td class="p-3 font-black text-indigo-900">${this.escapeHtml(p.course_code || '—')}</td>
                      <td class="p-3 max-w-[200px] truncate" title="${this.escapeHtml(p.course_title || '')}">${this.escapeHtml(p.course_title || '—')}</td>
                      <td class="p-3">${this.escapeHtml(p.programme || '—')}</td>
                      <td class="p-3 max-w-[200px] truncate" title="${this.escapeHtml(p.unit_topic || '')}">${this.escapeHtml(p.unit_topic || '—')}</td>
                      <td class="p-3 font-bold text-emerald-700">${this.escapeHtml(cos || '—')}</td>
                      <td class="p-3">${this.escapeHtml(p.lesson_date || '—')}</td>
                      <td class="p-3 font-bold">${this.escapeHtml(p.day_order || '—')}</td>
                      <td class="p-3">${this.escapeHtml(p.hour_slot || '—')}</td>
                      <td class="p-3 font-black">${totalMin} min</td>
                      <td class="p-3">${this.escapeHtml(st.motivation?.selection || '—')} (${d.motivation || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(st.recapitulation?.selection || '—')} (${d.recapitulation || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(st.lecture?.selection || '—')} (${d.lecture || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(st.presentation?.selection || '—')} (${d.presentation || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(st.activity?.selection || '—')} (${d.activity || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(st.consolidation?.selection || '—')} (${d.consolidation || 0}m)</td>
                      <td class="p-3">${this.escapeHtml(asst.formative?.selection || '—')} (${d.assessment || 0}m)</td>
                      <td class="p-3">${asst.include_assignment ? this.escapeHtml(asst.assignment?.selection || 'Assignment') : 'None'}</td>
                      <td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">${this.escapeHtml(p.status || 'Submitted')}</span></td>
                      <td class="p-3"><button type="button" onclick="lessonPlanApp.openAdminPlan('${p.id}', 'print')" class="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer">View / Print</button></td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          ` : `
            <div class="p-5 space-y-6">
              <!-- Create New User Form -->
              <form onsubmit="event.preventDefault(); lessonPlanApp.createPortalUser();" class="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
                <div class="flex items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                  <div>
                    <h3 class="text-sm font-black text-slate-900">Create New IQAC Portal User</h3>
                    <p class="text-[11px] text-slate-500 font-medium">Created accounts can immediately sign in to both the Lesson Plan Portal and Main IQAC Portal.</p>
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">Username / Staff ID *</label>
                    <input
                      id="lp-new-user-username"
                      type="text"
                      required
                      value="${this.escapeHtml(this.newUserForm.username)}"
                      oninput="lessonPlanApp.newUserForm.username = this.value"
                      placeholder="e.g., 24UCS01"
                      class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">Full Name *</label>
                    <input
                      id="lp-new-user-name"
                      type="text"
                      required
                      value="${this.escapeHtml(this.newUserForm.name)}"
                      oninput="lessonPlanApp.newUserForm.name = this.value"
                      placeholder="e.g., Dr. A. Faculty"
                      class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">Password (ERP) *</label>
                    <input
                      id="lp-new-user-password"
                      type="password"
                      required
                      minlength="4"
                      value="${this.escapeHtml(this.newUserForm.password)}"
                      oninput="lessonPlanApp.newUserForm.password = this.value"
                      placeholder="Min 4 characters"
                      class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">Role *</label>
                    <select
                      id="lp-new-user-role"
                      onchange="lessonPlanApp.newUserForm.role = this.value"
                      class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold focus:outline-none focus:border-indigo-500"
                    >
                      <option value="STAFF" ${this.newUserForm.role === 'STAFF' ? 'selected' : ''}>STAFF (Faculty)</option>
                      <option value="DEPARTMENT" ${this.newUserForm.role === 'DEPARTMENT' ? 'selected' : ''}>DEPARTMENT (HOD)</option>
                      <option value="ADMIN" ${this.newUserForm.role === 'ADMIN' ? 'selected' : ''}>ADMIN</option>
                      <option value="DIRECTOR" ${this.newUserForm.role === 'DIRECTOR' ? 'selected' : ''}>DIRECTOR</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-[10px] font-extrabold uppercase text-slate-600 mb-1">Department</label>
                    <select
                      id="lp-new-user-dept"
                      onchange="lessonPlanApp.newUserForm.departmentId = this.value"
                      class="w-full text-xs px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold focus:outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Optional / None --</option>
                      ${this.portalDepartments.map(d => `
                        <option value="${this.escapeHtml(d.id)}" ${this.newUserForm.departmentId === d.id ? 'selected' : ''}>
                          ${this.escapeHtml(d.name)} (${this.escapeHtml(d.code)})
                        </option>
                      `).join('')}
                    </select>
                  </div>
                </div>
                <div class="flex justify-end">
                  <button
                    type="submit"
                    ${this.userCreateLoading ? 'disabled' : ''}
                    class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-sm cursor-pointer transition disabled:opacity-60"
                  >
                    ${this.userCreateLoading ? 'Creating User...' : '+ Create User'}
                  </button>
                </div>
              </form>

              <!-- Existing Portal Users Table -->
              <div class="overflow-x-auto border border-slate-200 rounded-xl">
                <table class="w-full text-xs text-left border-collapse">
                  <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-black">
                    <tr>
                      <th class="p-3">Username</th>
                      <th class="p-3">Full Name</th>
                      <th class="p-3">Role</th>
                      <th class="p-3">Department</th>
                      <th class="p-3 text-center">Status</th>
                      <th class="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    ${this.adminUsers.length === 0 ? `
                      <tr><td colspan="6" class="p-6 text-center text-slate-400 font-bold">No portal users loaded.</td></tr>
                    ` : this.adminUsers
                      .filter(u => !searchLower || `${u.username} ${u.name} ${u.department_name || ''} ${u.role}`.toLowerCase().includes(searchLower))
                      .map(u => `
                      <tr class="hover:bg-slate-50/70">
                        <td class="p-3 font-black text-indigo-900">${this.escapeHtml(u.username)}</td>
                        <td class="p-3 font-bold text-slate-900">${this.escapeHtml(u.name)}</td>
                        <td class="p-3"><span class="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-extrabold">${this.escapeHtml(u.role)}</span></td>
                        <td class="p-3 text-slate-600 font-semibold">${this.escapeHtml(u.department_name || '—')}</td>
                        <td class="p-3 text-center">
                          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${Number(u.isActive) ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}">
                            ${Number(u.isActive) ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td class="p-3 text-right">
                          <button
                            type="button"
                            onclick="lessonPlanApp.togglePortalUserActive('${this.escapeHtml(u.id)}', ${Number(u.isActive) ? 'false' : 'true'})"
                            class="px-2.5 py-1 rounded-lg ${Number(u.isActive) ? 'bg-rose-50 hover:bg-rose-100 text-rose-700' : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'} font-bold cursor-pointer"
                          >
                            ${Number(u.isActive) ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `}
        </div>
      </div>
    `;
  }

  renderDashboardHtml() {
    const myPlans = this.getMySavedPlans();
    return `
      <div class="space-y-5 animate-fadeIn">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-black text-slate-900">My Saved Lesson Plans</h2>
            <p class="text-xs text-slate-500 font-medium">Showing only your own lesson plans. Edit, duplicate, or print any lesson plan.</p>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              onclick="lessonPlanApp.createNewPlan()"
              class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Create New Lesson Plan</span>
            </button>
          </div>
        </div>

        ${myPlans.length === 0 ? `
          <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <i data-lucide="book-open-check" class="w-6 h-6"></i>
            </div>
            <div class="text-sm font-extrabold text-slate-800">No saved lesson plans yet</div>
            <p class="text-xs text-slate-500 max-w-md mx-auto">
              Build a lesson plan in the New Lesson Builder and click <strong>Save Plan</strong> to store it here.
            </p>
          </div>
        ` : `
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            ${myPlans.map(p => `
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between gap-4">
                <div class="space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-black">
                      ${this.escapeHtml(p.course_code || 'NO CODE')}
                    </span>
                    <span class="text-[11px] font-semibold text-slate-400">
                      ${this.escapeHtml(p.lesson_date || '')} • ${this.escapeHtml(p.hour_slot || '')}
                    </span>
                  </div>
                  <h3 class="text-sm font-extrabold text-slate-900 line-clamp-2">
                    ${this.escapeHtml(p.unit_topic || 'Untitled Lesson Topic')}
                  </h3>
                  <div class="text-xs font-semibold text-slate-600">
                    ${this.escapeHtml(p.course_title || '—')}
                  </div>
                  <div class="text-[11px] text-slate-500">
                    ${this.escapeHtml(p.department_name || '')}${p.faculty_name ? ' • ' + this.escapeHtml(p.faculty_name) : ''}
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onclick="lessonPlanApp.editSavedPlan('${p.id}')"
                    class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Open / Edit
                  </button>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      onclick="lessonPlanApp.duplicateSavedPlan('${p.id}')"
                      class="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                      title="Duplicate"
                    >
                      <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                    </button>
                    <button
                      type="button"
                      onclick="lessonPlanApp.deleteSavedPlan('${p.id}')"
                      class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      title="Delete"
                    >
                      <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;
  }

  renderPrintHtml() {
    const plan = this.activePlan;
    const timingInfo = this.getStageTimingMap();

    const renderStagePrintRows = (stage) => {
      const st = plan.stages[stage.id] || { selection: '', fields: {} };
      const tInfo = timingInfo.map[stage.id];
      const otherFieldsFallback = stage.id === 'lecture'
        ? [
            { key: 'concepts_subtopics', label: 'Concepts & Subtopics' },
            { key: 'explanation_sequence', label: 'Explanation Sequence / Examples' }
          ]
        : [
            { key: 'description', label: 'Details / Description' },
            { key: 'expected_outcome', label: 'Expected Outcome / Response' }
          ];
      const fieldDefs = st.selection === 'Other'
        ? otherFieldsFallback
        : (st.selection ? (stage.options[st.selection] || []) : []);
      const displayStrategy = st.selection === 'Other' && st.fields && st.fields._other_strategy
        ? `Other: ${st.fields._other_strategy}`
        : (st.selection || 'Not Selected');
      const rawLr = st.fields && st.fields.learning_resources;
      const lrList = Array.isArray(rawLr) ? rawLr : (rawLr ? [rawLr] : []);
      const lrVal = lrList
        .map(item => (item === 'Other' && st.fields && st.fields.learning_resources_other)
          ? `Other: ${st.fields.learning_resources_other}`
          : item)
        .filter(Boolean)
        .join(', ');

      if (!tInfo.enabled) {
        return `
          <div class="border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid opacity-70">
            <div class="bg-slate-50 px-3.5 py-2 flex items-center justify-between">
              <div class="text-xs font-bold text-slate-500">${stage.number}. ${this.escapeHtml(stage.title)}</div>
              <div class="text-[11px] font-bold text-slate-400">Not Scheduled (0 min)</div>
            </div>
          </div>
        `;
      }
      return `
        <div class="border border-slate-300 rounded-xl overflow-hidden print-break-inside-avoid">
          <div class="bg-slate-100 px-3.5 py-2 border-b border-slate-300 flex items-center justify-between">
            <div class="text-xs font-black text-slate-900">
              ${stage.number}. ${this.escapeHtml(stage.title)} <span class="text-indigo-800 font-bold">(${this.escapeHtml(tInfo.rangeLabel)} • ${tInfo.mins} min)</span>
            </div>
            <div class="text-xs font-extrabold text-indigo-900">
              ${this.escapeHtml(displayStrategy)}
            </div>
          </div>
          <div class="p-3.5 text-xs space-y-2">
            ${stage.hasLearningResources && lrVal ? `
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-1 border-b border-slate-100 pb-1.5">
                <div class="font-bold text-slate-600">Learning Resources:</div>
                <div class="sm:col-span-2 text-slate-900 font-semibold">${this.escapeHtml(lrVal)}</div>
              </div>
            ` : ''}
            ${fieldDefs.length ? fieldDefs.map(f => {
              let val = (st.fields && st.fields[f.key]) || '—';
              if (val === 'Other' && st.fields && st.fields[f.key + '_other']) {
                val = `Other: ${st.fields[f.key + '_other']}`;
              }
              return `
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-1 border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                  <div class="font-bold text-slate-600">${this.escapeHtml(f.label)}:</div>
                  <div class="sm:col-span-2 text-slate-900 whitespace-pre-line">${this.escapeHtml(val)}</div>
                </div>
              `;
            }).join('') : `<div class="text-slate-400 italic">No strategy selected.</div>`}
          </div>
        </div>
      `;
    };

    const s7Info = timingInfo.map.assessment;
    const fState = plan.assessment.formative || { selection: '', fields: {} };
    const fDefs = fState.selection ? (STAGE7_FORMATIVE_OPTIONS[fState.selection] || []) : [];
    const aState = plan.assessment.assignment || { selection: '', fields: {} };
    const aDefs = (plan.assessment.include_assignment && aState.selection) ? (STAGE7_ASSIGNMENT_OPTIONS[aState.selection] || []) : [];

    return `
      <div class="space-y-5 animate-fadeIn">
        <!-- Print Controls -->
        <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 no-print">
          <button
            type="button"
            onclick="lessonPlanApp.setViewMode('${this.isSuperAdmin() ? 'admin' : 'form'}')"
            class="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <i data-lucide="arrow-left" class="w-4 h-4"></i>
            <span>${this.isSuperAdmin() ? 'Back to Admin Panel' : 'Back to Lesson Builder'}</span>
          </button>
          <button
            type="button"
            onclick="window.print()"
            class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <i data-lucide="printer" class="w-4 h-4"></i>
            <span>Print / Save as PDF</span>
          </button>
        </div>

        <!-- Printable IQAC Lesson Plan Document -->
        <div id="lesson-plan-print-doc" class="bg-white p-6 sm:p-10 rounded-2xl border border-slate-300 shadow-sm max-w-5xl mx-auto space-y-5 text-slate-900">
          <div class="text-center space-y-1 border-b-2 border-slate-800 pb-3">
            <h1 class="text-xs font-extrabold uppercase tracking-wider text-slate-600">Internal Quality Assurance Cell (IQAC)</h1>
            <h2 class="text-lg font-black text-slate-900">St. Joseph’s College (Autonomous), Tiruchirappalli</h2>
            <h3 class="text-sm font-extrabold text-indigo-900">LESSON PLAN – ACADEMIC YEAR 2026–2027</h3>
          </div>

          <!-- Metadata Table -->
          <table class="w-full text-xs border-collapse border border-slate-300">
            <tbody>
              <tr class="border-b border-slate-300">
                <td class="p-2 font-bold bg-slate-50 w-1/5 border-r border-slate-300">Department:</td>
                <td class="p-2 w-3/10 border-r border-slate-300">${this.escapeHtml(plan.department_name || '—')}</td>
                <td class="p-2 font-bold bg-slate-50 w-1/5 border-r border-slate-300">Faculty Name:</td>
                <td class="p-2 w-3/10">${this.escapeHtml(plan.faculty_name || '—')}</td>
              </tr>
              <tr class="border-b border-slate-300">
                <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Course Code &amp; Title:</td>
                <td class="p-2 border-r border-slate-300 font-semibold">${this.escapeHtml((plan.course_code ? plan.course_code + ' – ' : '') + (plan.course_title || '—'))}</td>
                <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Semester / Programme:</td>
                <td class="p-2">${this.escapeHtml((plan.semester ? 'Sem ' + plan.semester + ' • ' : '') + (plan.programme || '—'))}</td>
              </tr>
              <tr class="border-b border-slate-300">
                <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Year &amp; Class / Section:</td>
                <td class="p-2 border-r border-slate-300">${this.escapeHtml((plan.year_class || '—') + (plan.section ? ' • ' + plan.section : ''))}</td>
                <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Handling Date, Day Order &amp; Hour:</td>
                <td class="p-2">${this.escapeHtml(plan.lesson_date || '—')} • ${this.escapeHtml(plan.day_order || '—')} (${this.escapeHtml(plan.hour_slot || '')})</td>
              </tr>
              <tr class="border-b border-slate-300">
                <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Lesson Topic:</td>
                <td colspan="3" class="p-2 font-bold text-indigo-950">${this.escapeHtml(plan.unit_topic || '—')}</td>
              </tr>
              ${(plan.selected_cos && plan.selected_cos.length) ? `
                <tr>
                  <td class="p-2 font-bold bg-slate-50 border-r border-slate-300">Mapped COs:</td>
                  <td colspan="3" class="p-2 text-slate-900">
                    ${plan.selected_cos.map(code => {
                      const stdCos = [
                        { code: 'CO1', k_level: 'K1', outcome: 'Remember & recall foundational concepts' },
                        { code: 'CO2', k_level: 'K2', outcome: 'Understand & explain core principles' },
                        { code: 'CO3', k_level: 'K3', outcome: 'Apply concepts to solve problems' },
                        { code: 'CO4', k_level: 'K4', outcome: 'Analyze & evaluate relationships' },
                        { code: 'CO5', k_level: 'K5', outcome: 'Synthesize & design solutions' }
                      ];
                      const coObj = (plan.fetched_cos || []).find(c => c.code === code) || stdCos.find(c => c.code === code);
                      return `<div class="mb-0.5 last:mb-0"><strong>${this.escapeHtml(code)}${coObj && coObj.k_level ? ' (' + this.escapeHtml(coObj.k_level) + ')' : ''}:</strong> ${this.escapeHtml(coObj ? coObj.outcome : '')}</div>`;
                    }).join('')}
                  </td>
                </tr>
              ` : ''}
            </tbody>
          </table>

          <!-- Stages 1–6 -->
          <div class="space-y-3">
            ${STAGE_DEFINITIONS.map(st => renderStagePrintRows(st)).join('')}

            <!-- Stage 7 -->
            ${!s7Info.enabled ? `
              <div class="border border-slate-200 rounded-xl overflow-hidden print-break-inside-avoid opacity-70">
                <div class="bg-slate-50 px-3.5 py-2 flex items-center justify-between">
                  <div class="text-xs font-bold text-slate-500">7. Assessment / Assignment</div>
                  <div class="text-[11px] font-bold text-slate-400">Not Scheduled (0 min)</div>
                </div>
              </div>
            ` : `
              <div class="border border-slate-300 rounded-xl overflow-hidden print-break-inside-avoid">
                <div class="bg-slate-100 px-3.5 py-2 border-b border-slate-300 flex items-center justify-between">
                  <div class="text-xs font-black text-slate-900">
                    7. Assessment / Assignment <span class="text-indigo-800 font-bold">(${this.escapeHtml(s7Info.rangeLabel)} • ${s7Info.mins} min)</span>
                  </div>
                  <div class="text-xs font-extrabold text-indigo-900">
                    ${this.escapeHtml(fState.selection || 'Not Selected')}${plan.assessment.include_assignment ? ' + ' + this.escapeHtml(aState.selection || 'Assignment') : ''}
                  </div>
                </div>
                <div class="p-3.5 text-xs space-y-3">
                  <div class="space-y-1.5">
                    <div class="font-black text-indigo-900 uppercase text-[11px]">7A. Formative Assessment (${this.escapeHtml(fState.selection || 'None')})</div>
                    ${fDefs.length ? fDefs.map(f => `
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-1 border-b border-slate-100 pb-1 last:border-0">
                        <div class="font-bold text-slate-600">${this.escapeHtml(f.label)}:</div>
                        <div class="sm:col-span-2 text-slate-900 whitespace-pre-line">${this.escapeHtml((fState.fields && fState.fields[f.key]) || '—')}</div>
                      </div>
                    `).join('') : '<div class="text-slate-400 italic">No formative assessment selected.</div>'}
                  </div>
                  ${plan.assessment.include_assignment ? `
                    <div class="space-y-1.5 pt-2 border-t border-slate-200">
                      <div class="font-black text-emerald-800 uppercase text-[11px]">7B. Post-Class Assignment (${this.escapeHtml(aState.selection || 'Assignment')})</div>
                      ${aDefs.map(f => `
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-1 border-b border-slate-100 pb-1 last:border-0">
                          <div class="font-bold text-slate-600">${this.escapeHtml(f.label)}:</div>
                          <div class="sm:col-span-2 text-slate-900 whitespace-pre-line">${this.escapeHtml((aState.fields && aState.fields[f.key]) || '—')}</div>
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                </div>
              </div>
            `}
          </div>

          <div class="pt-8 grid grid-cols-2 gap-8 text-xs font-bold text-slate-700">
            <div>
              <div>Authorized by Head of the Department</div>
              <div class="mt-1 font-semibold text-slate-600">Date: ${new Date().toLocaleDateString('en-GB')}</div>
            </div>
            <div class="text-right">Signature of Faculty Member</div>
          </div>
        </div>
      </div>
    `;
  }
}

window.lessonPlanApp = new LessonPlanApp();
