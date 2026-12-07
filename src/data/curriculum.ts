import type {
  VocabWord,
  DailyQuote,
  ReadingPassage,
  WritingLesson,
  SpeakingScenario,
  ListeningExercise,
  GrammarTopic,
  EnglishLevel,
  CourseTier,
} from '../types';

export const ASSETS = {
  onboardingHero: '/src/assets/images/onboarding_hero_speakup_1796633212471.jpg',
  readingEditorial: '/src/assets/images/skill_reading_editorial_1796633214137.jpg',
  speakingStage: '/src/assets/images/skill_speaking_stage_1796633215009.jpg',
  coachAvatar: '/src/assets/images/coach_avatar_portrait_1796633214880.jpg',
};

export const LEVEL_ORDER: EnglishLevel[] = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Upper Intermediate',
  'Advanced',
];

export const VOCAB_CATEGORIES = [
  'All',
  'Daily-use English',
  'Professional English',
  'Academic English',
  'Advanced English',
  'Business English',
  'Interview vocabulary',
  'Personality and emotions',
  'Idioms and phrases',
  'Phrasal verbs',
  'Commonly confused words',
] as const;

export const VOCABULARY_BANK: VocabWord[] = [
  {
    id: 'articulate',
    word: 'Articulate',
    ipa: '/ɑːrˈtɪkjʊlət/',
    meaning: 'Able to express thoughts, feelings, and ideas clearly and effectively in speech or writing.',
    hindiMeaning: 'स्पष्ट और प्रभावशाली ढंग से व्यक्त करने वाला',
    partOfSpeech: 'Adjective / Verb',
    synonyms: ['eloquent', 'fluent', 'clear', 'expressive'],
    antonyms: ['hesitant', 'incoherent', 'unclear'],
    examples: [
      'She gave an articulate presentation that convinced the entire client team.',
      'Take a brief pause so you can articulate your main argument calmly.',
    ],
    commonUsage: 'Commonly used in interviews and leadership reviews to praise clear communication.',
    category: 'Professional English',
    difficulty: 'Intermediate',
  },
  {
    id: 'consistent',
    word: 'Consistent',
    ipa: '/kənˈsɪstənt/',
    meaning: 'Doing something in the same steady, reliable way over a period of time.',
    hindiMeaning: 'निरंतर, नियमित और भरोसेमंद',
    partOfSpeech: 'Adjective',
    synonyms: ['steady', 'reliable', 'regular', 'uniform'],
    antonyms: ['inconsistent', 'erratic', 'unpredictable'],
    examples: [
      'Consistent daily practice of fifteen minutes beats one long session every month.',
      'His tone remained calm and consistent throughout the interview.',
    ],
    commonUsage: 'Frequently paired with nouns like effort, habits, performance, and quality.',
    category: 'Daily-use English',
    difficulty: 'Beginner',
  },
  {
    id: 'resilient',
    word: 'Resilient',
    ipa: '/rɪˈzɪliənt/',
    meaning: 'Able to recover quickly from difficulties, setbacks, or nervousness.',
    hindiMeaning: 'लचीला, कठिनाइयों से जल्दी उबरने वाला',
    partOfSpeech: 'Adjective',
    synonyms: ['adaptable', 'strong', 'tough', 'buoyant'],
    antonyms: ['fragile', 'vulnerable', 'rigid'],
    examples: [
      'Resilient speakers treat small mistakes as stepping stones rather than failures.',
      'Our team stayed resilient even when the project deadline moved up.',
    ],
    commonUsage: 'Popular in behavioral job interviews when describing how you handle pressure.',
    category: 'Personality and emotions',
    difficulty: 'Intermediate',
  },
  {
    id: 'concise',
    word: 'Concise',
    ipa: '/kənˈsaɪs/',
    meaning: 'Giving a lot of useful information clearly in very few words.',
    hindiMeaning: 'संक्षिप्त और सटीक',
    partOfSpeech: 'Adjective',
    synonyms: ['brief', 'succinct', 'compact', 'crisp'],
    antonyms: ['wordy', 'lengthy', 'rambling'],
    examples: [
      'Keep your status emails concise so busy managers can scan them in ten seconds.',
      'Her concise summary captured every key decision from the meeting.',
    ],
    commonUsage: 'Used heavily in business writing, resumes, and executive summaries.',
    category: 'Business English',
    difficulty: 'Intermediate',
  },
  {
    id: 'collaborate',
    word: 'Collaborate',
    ipa: '/kəˈlæbəreɪt/',
    meaning: 'To work jointly with other people or teams to achieve a shared goal.',
    hindiMeaning: 'मिलकर काम करना, सहयोग करना',
    partOfSpeech: 'Verb',
    synonyms: ['cooperate', 'partner', 'team up'],
    antonyms: ['compete', 'isolate', 'oppose'],
    examples: [
      'I enjoy opportunities to collaborate with designers and engineers.',
      'The two universities collaborated on a public speaking curriculum.',
    ],
    commonUsage: 'Followed by "with [person]" or "on [project]".',
    category: 'Interview vocabulary',
    difficulty: 'Beginner',
  },
  {
    id: 'synthesize',
    word: 'Synthesize',
    ipa: '/ˈsɪnθəsaɪz/',
    meaning: 'To combine separate ideas, sources, or data into a single coherent whole.',
    hindiMeaning: 'विभिन्न विचारों को जोड़कर एक स्पष्ट निष्कर्ष बनाना',
    partOfSpeech: 'Verb',
    synonyms: ['integrate', 'combine', 'unify', 'amalgamate'],
    antonyms: ['separate', 'divide', 'fragment'],
    examples: [
      'The research paper synthesizes findings from twelve independent language studies.',
      'Great leaders synthesize complex feedback into one clear next step.',
    ],
    commonUsage: 'Key verb in academic essays, literature reviews, and strategic briefings.',
    category: 'Academic English',
    difficulty: 'Advanced',
  },
  {
    id: 'eloquent',
    word: 'Eloquent',
    ipa: '/ˈeləkwənt/',
    meaning: 'Fluent, graceful, and deeply persuasive in speaking or writing.',
    hindiMeaning: 'वाक्पटु, प्रभावशाली वक्ता',
    partOfSpeech: 'Adjective',
    synonyms: ['persuasive', 'expressive', 'silver-tongued'],
    antonyms: ['inarticulate', 'halting', 'awkward'],
    examples: [
      'He delivered an eloquent keynote speech that earned a standing ovation.',
      'Even a short thank-you note can feel eloquent when written with sincerity.',
    ],
    commonUsage: 'Describes speeches, writers, arguments, and gestures.',
    category: 'Advanced English',
    difficulty: 'Advanced',
  },
  {
    id: 'break-the-ice',
    word: 'Break the ice',
    ipa: '/breɪk ði aɪs/',
    meaning: 'To say or do something friendly to relieve initial awkwardness in a new conversation.',
    hindiMeaning: 'बातचीत शुरू कर झिझक दूर करना',
    partOfSpeech: 'Idiom',
    synonyms: ['warm up the room', 'start the conversation'],
    antonyms: ['create tension', 'stay silent'],
    examples: [
      'She told a quick light-hearted story to break the ice before the workshop started.',
      'Asking about someone’s weekend is an easy way to break the ice.',
    ],
    commonUsage: 'Everyday social and networking idiom.',
    category: 'Idioms and phrases',
    difficulty: 'Beginner',
  },
  {
    id: 'follow-up',
    word: 'Follow up',
    ipa: '/ˈfɒloʊ ʌp/',
    meaning: 'To check in again or take further action after an earlier email, meeting, or conversation.',
    hindiMeaning: 'आगे की जानकारी लेना या पुनः संपर्क करना',
    partOfSpeech: 'Phrasal verb',
    synonyms: ['check in', 'pursue', 'revisit'],
    antonyms: ['ignore', 'drop', 'neglect'],
    examples: [
      'I am writing to follow up on the proposal we discussed last Tuesday.',
      'Always follow up after a job interview with a brief thank-you note.',
    ],
    commonUsage: 'Essential workplace phrasal verb; use "follow up on [topic]" or "follow up with [person]".',
    category: 'Phrasal verbs',
    difficulty: 'Beginner',
  },
  {
    id: 'affect-effect',
    word: 'Affect vs. Effect',
    ipa: '/əˈfekt/ vs /ɪˈfekt/',
    meaning: '"Affect" is usually a verb meaning to influence; "effect" is usually a noun meaning the result.',
    hindiMeaning: 'प्रभावित करना (Affect) बनाम परिणाम/प्रभाव (Effect)',
    partOfSpeech: 'Verb / Noun',
    synonyms: ['influence (affect)', 'outcome (effect)'],
    antonyms: ['leave unchanged', 'cause'],
    examples: [
      'Your body language directly affects how confident you appear.',
      'Daily reading had a remarkable effect on his vocabulary.',
    ],
    commonUsage: 'Remember RAVEN: Remember Affect = Verb, Effect = Noun.',
    category: 'Commonly confused words',
    difficulty: 'Beginner',
  },
  {
    id: 'proactive',
    word: 'Proactive',
    ipa: '/proʊˈæktɪv/',
    meaning: 'Taking initiative to prepare or solve a problem before it becomes urgent.',
    hindiMeaning: 'सक्रिय, समय से पहले पहल करने वाला',
    partOfSpeech: 'Adjective',
    synonyms: ['enterprising', 'forward-looking', 'self-starting'],
    antonyms: ['reactive', 'passive', 'hesitant'],
    examples: [
      'Being proactive in meetings shows that you think like an owner.',
      'She took a proactive approach by sharing the agenda a day early.',
    ],
    commonUsage: 'High-impact word for resumes and interviews.',
    category: 'Interview vocabulary',
    difficulty: 'Intermediate',
  },
  {
    id: 'nuance',
    word: 'Nuance',
    ipa: '/ˈnjuːɑːns/',
    meaning: 'A subtle difference in meaning, tone, or expression that adds depth.',
    hindiMeaning: 'बारीकी, सूक्ष्म अंतर',
    partOfSpeech: 'Noun',
    synonyms: ['subtlety', 'shade', 'distinction'],
    antonyms: ['bluntness', 'oversimplification'],
    examples: [
      'Understanding cultural nuance helps you communicate gracefully with global clients.',
      'Listening to podcasts trained her ear to catch every nuance of tone.',
    ],
    commonUsage: 'Used in advanced reading, debate, and diplomatic business communication.',
    category: 'Advanced English',
    difficulty: 'Advanced',
  },
  {
    id: 'bring-up',
    word: 'Bring up',
    ipa: '/brɪŋ ʌp/',
    meaning: 'To mention or introduce a topic during a conversation or meeting.',
    hindiMeaning: 'कोई विषय या बात उठाना',
    partOfSpeech: 'Phrasal verb',
    synonyms: ['raise', 'mention', 'introduce'],
    antonyms: ['avoid', 'omit', 'drop'],
    examples: [
      'Thank you for bringing up that important budget question.',
      'I want to bring up one quick idea before we wrap up.',
    ],
    commonUsage: 'Natural conversational alternative to "mention".',
    category: 'Phrasal verbs',
    difficulty: 'Beginner',
  },
  {
    id: 'empathy',
    word: 'Empathy',
    ipa: '/ˈempəθi/',
    meaning: 'The ability to understand and share the feelings or perspective of another person.',
    hindiMeaning: 'सहानुभूति, दूसरे की भावना को समझना',
    partOfSpeech: 'Noun',
    synonyms: ['compassion', 'understanding', 'sensitivity'],
    antonyms: ['indifference', 'apathy', 'coldness'],
    examples: [
      'Active listening begins with genuine empathy for the speaker.',
      'Customer support emails sound much warmer when written with empathy.',
    ],
    commonUsage: 'Core leadership and interpersonal communication term.',
    category: 'Personality and emotions',
    difficulty: 'Beginner',
  },
  {
    id: 'pragmatic',
    word: 'Pragmatic',
    ipa: '/præɡˈmætɪk/',
    meaning: 'Dealing with situations realistically and practically rather than purely in theory.',
    hindiMeaning: 'व्यावहारिक और यथार्थवादी',
    partOfSpeech: 'Adjective',
    synonyms: ['practical', 'realistic', 'sensible'],
    antonyms: ['impractical', 'idealistic', 'unrealistic'],
    examples: [
      'They chose a pragmatic rollout plan that delivered results within two weeks.',
      'A pragmatic communicator focuses on what the audience can actually act on.',
    ],
    commonUsage: 'Common in business strategy, consulting, and academic policy discussions.',
    category: 'Business English',
    difficulty: 'Advanced',
  },
  {
    id: 'on-the-same-page',
    word: 'On the same page',
    ipa: '/ɒn ðə seɪm peɪdʒ/',
    meaning: 'Having a shared understanding and agreement about a plan or situation.',
    hindiMeaning: 'एक ही समझ और सहमति पर होना',
    partOfSpeech: 'Idiom',
    synonyms: ['aligned', 'in agreement', 'synchronized'],
    antonyms: ['misaligned', 'confused', 'at odds'],
    examples: [
      'Let’s spend five minutes summarizing the goals so everyone is on the same page.',
      'After the call, the client and our design team were completely on the same page.',
    ],
    commonUsage: 'Used in nearly every English-speaking workplace.',
    category: 'Idioms and phrases',
    difficulty: 'Intermediate',
  },
  {
    id: 'compliment-complement',
    word: 'Compliment vs. Complement',
    ipa: '/ˈkɒmplɪmənt/',
    meaning: '"Compliment" is praise; "complement" means something that completes or enhances another thing.',
    hindiMeaning: 'प्रशंसा (Compliment) बनाम पूरक (Complement)',
    partOfSpeech: 'Noun / Verb',
    synonyms: ['praise (compliment)', 'enhance (complement)'],
    antonyms: ['criticize', 'clash'],
    examples: [
      'She received a warm compliment on her clear pronunciation.',
      'Clean slides should complement your speech, not replace it.',
    ],
    commonUsage: 'Remember: ComplIment = I like it; ComplEment = Enhances.',
    category: 'Commonly confused words',
    difficulty: 'Intermediate',
  },
  {
    id: 'empirical',
    word: 'Empirical',
    ipa: '/ɪmˈpɪrɪkəl/',
    meaning: 'Based on real observation, data, or experiments rather than guesswork.',
    hindiMeaning: 'प्रत्यक्ष अनुभव और तथ्यों पर आधारित',
    partOfSpeech: 'Adjective',
    synonyms: ['evidence-based', 'observed', 'factual'],
    antonyms: ['theoretical', 'speculative', 'assumed'],
    examples: [
      'The speaker backed every claim with empirical data from recent surveys.',
      'Spaced repetition is supported by decades of empirical memory research.',
    ],
    commonUsage: 'Standard vocabulary in university essays and analytical reports.',
    category: 'Academic English',
    difficulty: 'Advanced',
  },
];

export const DAILY_QUOTES: DailyQuote[] = [
  {
    id: 'quote-1',
    quote: 'The single biggest problem in communication is the illusion that it has taken place.',
    author: 'George Bernard Shaw',
    category: 'Communication',
    meaning: 'Just because you spoke or sent a message does not mean the other person truly understood it.',
    explanation: 'Effective communicators verify understanding by asking clear questions, summarizing key points, and listening carefully to the response.',
    application: 'After explaining an idea today, ask: "Does that align with what you had in mind?"',
    keyVocab: [
      { word: 'illusion', meaning: 'a false belief or misleading impression' },
      { word: 'taken place', meaning: 'happened or occurred' },
    ],
  },
  {
    id: 'quote-2',
    quote: 'Fluency is not the absence of mistakes; it is the courage to keep speaking while you learn.',
    author: 'SpeakUp Editorial',
    category: 'Confidence',
    meaning: 'Waiting to speak perfect English delays progress; speaking boldly accelerates mastery.',
    explanation: 'Every confident speaker began with hesitation. Your brain improves pronunciation and grammar fastest through real spoken output.',
    application: 'Speak aloud for two full minutes today without stopping to self-criticize.',
    keyVocab: [
      { word: 'absence', meaning: 'the state of not being present' },
      { word: 'courage', meaning: 'the mental strength to act despite fear' },
    ],
  },
  {
    id: 'quote-3',
    quote: 'Small disciplines repeated with consistency every day lead to great achievements gained slowly over time.',
    author: 'John C. Maxwell',
    category: 'Consistency',
    meaning: 'Daily manageable habits compound into extraordinary skill growth.',
    explanation: 'Fifteen focused minutes of reading, listening, and speaking daily builds stronger neural pathways than occasional cramming.',
    application: 'Protect your scheduled daily SpeakUp slot like an important appointment.',
    keyVocab: [
      { word: 'discipline', meaning: 'controlled, intentional daily practice' },
      { word: 'consistency', meaning: 'steady adherence to a habit over time' },
    ],
  },
  {
    id: 'quote-4',
    quote: 'Listen with curiosity. Speak with honesty. Act with integrity.',
    author: 'Roy T. Bennett',
    category: 'Leadership',
    meaning: 'Great leadership communication combines attentive listening with honest, principled speech.',
    explanation: 'When people feel truly heard, your words carry far more weight and influence.',
    application: 'In your next conversation, pause two seconds before replying to truly absorb what was said.',
    keyVocab: [
      { word: 'curiosity', meaning: 'eager desire to understand and learn' },
      { word: 'integrity', meaning: 'honesty and strong moral principles' },
    ],
  },
  {
    id: 'quote-5',
    quote: 'Clarity of thought leads to clarity of expression.',
    author: 'Aristotle (adapted)',
    category: 'Personal growth',
    meaning: 'When you organize your ideas simply in your mind, your English flows naturally.',
    explanation: 'Before answering a tough question, identify one core point and one supporting example.',
    application: 'Write three bullet points before your next important call or presentation.',
    keyVocab: [
      { word: 'clarity', meaning: 'the quality of being clear and easy to understand' },
      { word: 'expression', meaning: 'the process of putting thoughts into words' },
    ],
  },
  {
    id: 'quote-6',
    quote: 'Success is the sum of small efforts, repeated day in and day out.',
    author: 'Robert Collier',
    category: 'Success',
    meaning: 'Major milestones are built from ordinary daily reps.',
    explanation: 'Learning five words and one short passage today may feel modest, yet in three months that equals 450 new active words.',
    application: 'Celebrate completing your daily checklist even on busy days.',
    keyVocab: [
      { word: 'sum', meaning: 'the total result when parts are added together' },
      { word: 'day in and day out', meaning: 'continuously, every single day' },
    ],
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-beg-1',
    title: 'A Calm Morning Routine for Clear Thinking',
    tier: 'Beginner',
    genre: 'Everyday Life',
    estimatedMinutes: 3,
    wordCount: 122,
    paragraphs: [
      'Aarav wakes up at 6:30 every morning. Before checking his phone, he drinks a tall glass of warm water and opens the window to let in fresh air. This simple habit helps him feel awake and calm.',
      'At 7:00, he sits at his desk with a notebook. He reads one short English article aloud for five minutes. Reading aloud trains his mouth and ears together. Whenever he finds a new word, he writes it down with one easy sentence.',
      'By 7:20, Aarav feels proud and ready for work. He has learned that small morning steps make a big difference over time. Good communication begins with quiet daily practice.',
    ],
    difficultWords: [
      { word: 'routine', ipa: '/ruːˈtiːn/', meaning: 'a regular way of doing things every day', hindi: 'दिनचर्या' },
      { word: 'habit', ipa: '/ˈhæbɪt/', meaning: 'something you do regularly without much effort', hindi: 'आदत' },
      { word: 'aloud', ipa: '/əˈlaʊd/', meaning: 'speaking so that your voice can be heard', hindi: 'ज़ोर से पढ़ना' },
    ],
    mcqs: [
      {
        question: 'What does Aarav do before checking his phone?',
        options: ['Checks his emails', 'Drinks warm water and opens the window', 'Goes for a long run', 'Calls his colleague'],
        answerIndex: 1,
        explanation: 'The first paragraph states he drinks a glass of warm water and opens the window before checking his phone.',
      },
      {
        question: 'Why does Aarav read aloud for five minutes?',
        options: ['To finish faster', 'To train his mouth and ears together', 'To memorize news headlines', 'To wake up his neighbors'],
        answerIndex: 1,
        explanation: 'Paragraph two explains that reading aloud trains his mouth and ears together.',
      },
    ],
    trueFalse: [
      { statement: 'Aarav reads for thirty minutes every morning.', answer: false, explanation: 'He reads one short article aloud for five minutes.' },
      { statement: 'He writes new words in a notebook with an easy sentence.', answer: true, explanation: 'Yes, whenever he finds a new word he records it with a simple sentence.' },
    ],
  },
  {
    id: 'read-int-1',
    title: 'Why Active Listening Builds Instant Trust',
    tier: 'Intermediate',
    genre: 'Workplace Communication',
    estimatedMinutes: 4,
    wordCount: 168,
    paragraphs: [
      'Many people assume that becoming a strong communicator means speaking faster or using complex vocabulary. In reality, the most persuasive professionals spend more time listening attentively than talking.',
      'Active listening requires full presence. Instead of rehearsing your next reply while someone else speaks, you focus on their core message, tone, and underlying concern. Brief verbal cues—such as nodding or paraphrasing what you heard—signal genuine respect.',
      'For example, saying "So if I understand correctly, your main priority is meeting Friday’s client deadline" prevents costly misunderstandings. It also invites the speaker to clarify details right away.',
      'Teams that practice active listening resolve conflicts faster and collaborate with far less friction. When colleagues feel understood, they become much more receptive to your ideas when it is your turn to speak.',
    ],
    difficultWords: [
      { word: 'rehearsing', ipa: '/rɪˈhɜːrsɪŋ/', meaning: 'practicing silently in your head before speaking', hindi: 'मन में दोहराना' },
      { word: 'paraphrasing', ipa: '/ˈpærəfreɪzɪŋ/', meaning: 'restating someone else’s idea in your own words', hindi: 'अपने शब्दों में संक्षेप करना' },
      { word: 'receptive', ipa: '/rɪˈseptɪv/', meaning: 'open and willing to listen to new ideas', hindi: 'ग्रहणशील / सुनने को तैयार' },
    ],
    mcqs: [
      {
        question: 'What common mistake do people make while others are speaking?',
        options: ['Asking too many clarifying questions', 'Rehearsing their next reply instead of listening', 'Taking brief notes', 'Maintaining eye contact'],
        answerIndex: 1,
        explanation: 'Paragraph two highlights that people often rehearse their next reply rather than focusing on the speaker.',
      },
      {
        question: 'How does paraphrasing help in workplace conversations?',
        options: ['It makes meetings longer', 'It prevents misunderstandings and invites clarification', 'It replaces written emails', 'It shows off advanced vocabulary'],
        answerIndex: 1,
        explanation: 'Paraphrasing confirms shared understanding and allows immediate clarification.',
      },
    ],
    trueFalse: [
      { statement: 'Strong communication depends mainly on speaking as fast as possible.', answer: false, explanation: 'The passage specifically challenges that assumption.' },
      { statement: 'People are more open to your ideas after they feel genuinely heard.', answer: true, explanation: 'The closing sentence states colleagues become more receptive when they feel understood.' },
    ],
  },
  {
    id: 'read-adv-1',
    title: 'Cognitive Load and Executive Clarity in Modern Teams',
    tier: 'Advanced',
    genre: 'Editorial & Leadership',
    estimatedMinutes: 5,
    wordCount: 194,
    paragraphs: [
      'In distributed organizations inundated with asynchronous messages, clarity has evolved from a stylistic preference into a measurable economic asset. Every ambiguous memo forces dozens of recipients to expend scarce cognitive bandwidth decoding intent rather than executing strategy.',
      'Executive communication frameworks therefore invert traditional academic structure. Rather than building chronologically toward a conclusion, high-impact leaders deploy the pyramid principle: lead with the governing recommendation, substantiate it with three mutually exclusive pillars, and relegate granular evidence to an appendix.',
      'Equally decisive is lexical restraint. Replacing bloated corporate jargon with concrete verbs reduces misinterpretation across multilingual teams. Saying "We will ship the billing fix by Thursday" outperforms "We are leveraging cross-functional synergies to operationalize revenue remediation."',
      'Ultimately, persuasive rhetoric in high-stakes environments is an exercise in empathy for the audience’s attention. By absorbing the intellectual effort of synthesis before speaking or writing, a communicator transforms noise into decisive action.',
    ],
    difficultWords: [
      { word: 'inundated', ipa: '/ˈɪnʌndeɪtɪd/', meaning: 'overwhelmed with an excessive volume of things', hindi: 'अत्यधिक मात्रा से भरा हुआ' },
      { word: 'lexical', ipa: '/ˈleksɪkəl/', meaning: 'relating to the words or vocabulary of a language', hindi: 'शब्दावली से संबंधित' },
      { word: 'relegate', ipa: '/ˈrelɪɡeɪt/', meaning: 'to move something to a less prominent position', hindi: 'गौण स्थान पर रखना' },
    ],
    mcqs: [
      {
        question: 'How does the pyramid principle differ from traditional academic writing?',
        options: ['It avoids providing evidence', 'It leads immediately with the main recommendation before details', 'It relies on longer corporate jargon', 'It removes appendices completely'],
        answerIndex: 1,
        explanation: 'The pyramid principle puts the governing recommendation first instead of building slowly toward a conclusion.',
      },
      {
        question: 'Why does the editorial advocate lexical restraint in global teams?',
        options: ['Concrete verbs reduce misinterpretation across multilingual readers', 'Jargon is grammatically illegal', 'Short emails require less typing', 'Appendices cannot hold verbs'],
        answerIndex: 0,
        explanation: 'Replacing jargon with concrete verbs reduces ambiguity for multilingual audiences.',
      },
    ],
    trueFalse: [
      { statement: 'Ambiguous messages waste recipients’ cognitive bandwidth.', answer: true, explanation: 'Paragraph one explains recipients spend scarce cognitive effort decoding unclear memos.' },
      { statement: 'Persuasive executive rhetoric favors complex corporate jargon over concrete verbs.', answer: false, explanation: 'Paragraph three explicitly prefers concrete verbs over bloated jargon.' },
    ],
  },
  {
    id: 'read-beg-2',
    title: 'An Everyday Conversation at the Train Station',
    tier: 'Beginner',
    genre: 'Everyday Conversation',
    estimatedMinutes: 3,
    wordCount: 130,
    paragraphs: [
      'Meera arrives at the metro station with a small backpack. She walks up to the ticket counter and smiles politely. "Excuse me, could you tell me which platform goes to Central Park?" she asks clearly.',
      'The station attendant checks his screen and replies, "Take Platform 2 on your left. The next express train arrives in four minutes." Meera says, "Thank you very much! Is it a direct ride, or do I need to change trains?"',
      '"It is a direct ride—just three stops from here," he answers. Meera feels happy that she asked in clear, polite English. Asking simple questions smoothly makes everyday travel comfortable and stress-free.',
    ],
    difficultWords: [
      { word: 'attendant', ipa: '/əˈtendənt/', meaning: 'a person whose job is to help visitors or passengers', hindi: 'सहायक / कर्मचारी' },
      { word: 'express', ipa: '/ɪkˈspres/', meaning: 'fast and making very few stops', hindi: 'तेज़ / एक्सप्रेस' },
      { word: 'direct', ipa: '/dəˈrekt/', meaning: 'going straight to a place without stopping to change', hindi: 'सीधा' },
    ],
    mcqs: [
      {
        question: 'Which platform does Meera need to take to reach Central Park?',
        options: ['Platform 1', 'Platform 2', 'Platform 3', 'Platform 4'],
        answerIndex: 1,
        explanation: 'The station attendant tells Meera to take Platform 2 on her left.',
      },
      {
        question: 'How many stops away is Central Park?',
        options: ['Two stops', 'Three stops', 'Four stops', 'Five stops'],
        answerIndex: 1,
        explanation: 'The attendant confirms it is a direct ride, just three stops away.',
      },
    ],
    trueFalse: [
      { statement: 'Meera needs to change trains once to reach Central Park.', answer: false, explanation: 'The attendant says it is a direct ride.' },
      { statement: 'The next express train arrives in four minutes.', answer: true, explanation: 'Paragraph two states the train arrives in four minutes.' },
    ],
  },
  {
    id: 'read-int-2',
    title: 'How Short Daily Voice Notes Accelerate Fluency',
    tier: 'Intermediate',
    genre: 'Learning Blog & News',
    estimatedMinutes: 4,
    wordCount: 174,
    paragraphs: [
      'Across language academies worldwide, educators are noticing a quiet shift in how busy adults build spoken English fluency. Instead of waiting for hour-long classes twice a week, learners are recording ninety-second daily voice reflections on their phones.',
      'Researchers explain that speaking briefly every day lowers performance anxiety. When there is no live audience judging your accent, your brain experiments freely with new vocabulary and transitions. Listening back to your own recording once also reveals subtle pronunciation patterns and filler words like "um" or "actually."',
      'To keep the habit sustainable, coaches recommend a simple three-part structure: describe one highlight from your day, explain why it mattered, and state one goal for tomorrow. Within thirty days, most participants report noticeably smoother pacing and faster word recall during live meetings.',
    ],
    difficultWords: [
      { word: 'reflections', ipa: '/rɪˈflekʃənz/', meaning: 'thoughtful summaries of your experiences or ideas', hindi: 'चिंतन / विचार' },
      { word: 'subtle', ipa: '/ˈsʌtəl/', meaning: 'small and not immediately obvious, yet important', hindi: 'सूक्ष्म' },
      { word: 'sustainable', ipa: '/səˈsteɪnəbəl/', meaning: 'easy to maintain consistently over a long period', hindi: 'टिकाऊ / निरंतर' },
    ],
    mcqs: [
      {
        question: 'Why do daily voice notes help reduce speaking anxiety?',
        options: ['They replace grammar rules completely', 'There is no live audience judging your accent while you experiment', 'They only last ten seconds', 'They are graded by professors'],
        answerIndex: 1,
        explanation: 'Paragraph two notes that speaking without a live audience frees your brain to experiment with vocabulary.',
      },
      {
        question: 'What does listening back to your own recording help reveal?',
        options: ['Faster typing speed', 'Subtle pronunciation patterns and filler words', 'New spelling rules', 'Complex legal vocabulary'],
        answerIndex: 1,
        explanation: 'Reviewing your recording once reveals pronunciation habits and filler words.',
      },
    ],
    trueFalse: [
      { statement: 'Coaches suggest a three-part structure: highlight, reason, and tomorrow’s goal.', answer: true, explanation: 'Paragraph three outlines this exact three-part framework.' },
      { statement: 'Participants usually need two years before noticing smoother pacing.', answer: false, explanation: 'Most participants report smoother pacing within thirty days.' },
    ],
  },
  {
    id: 'read-adv-2',
    title: 'Prosody, Pauses, and Perceived Credibility in Research',
    tier: 'Advanced',
    genre: 'Research Summary',
    estimatedMinutes: 5,
    wordCount: 188,
    paragraphs: [
      'Empirical studies in psycholinguistics consistently demonstrate that listeners form impressions of a speaker’s competence within the first thirty seconds—often driven less by lexical sophistication than by prosody, the rhythm, intonation, and strategic pausing of speech.',
      'When speakers rush through clauses without rhythmic breaks, listeners experience auditory fatigue and retain fewer key propositions. Conversely, a deliberate half-second pause immediately preceding an insight elevates perceived authority and signals composure under scrutiny.',
      'Pitch modulation performs an equally vital cognitive function. Flat, monotonous delivery masks syntactic boundaries, forcing the audience to infer which ideas carry primary weight. Rising-falling pitch contours naturally demarcate contrast, emphasis, and closure, enabling effortless comprehension across diverse accents.',
      'For global professionals, cultivating vocal cadence is therefore not theatrical ornament; it is an evidence-based instrument for making nuanced arguments memorable in boardrooms and international conferences.',
    ],
    difficultWords: [
      { word: 'prosody', ipa: '/ˈprɒsədi/', meaning: 'the patterns of rhythm, stress, and intonation in spoken language', hindi: 'स्वर-लय और उच्चारण की गति' },
      { word: 'scrutiny', ipa: '/ˈskruːtəni/', meaning: 'close, critical examination or observation', hindi: 'बारीकी से जांच' },
      { word: 'demarcate', ipa: '/ˈdiːmɑːrkeɪt/', meaning: 'to clearly mark or separate boundaries between things', hindi: 'स्पष्ट सीमा तय करना' },
    ],
    mcqs: [
      {
        question: 'What effect does a deliberate half-second pause before an insight create?',
        options: ['It makes listeners think the speaker forgot their lines', 'It elevates perceived authority and signals composure', 'It increases auditory fatigue', 'It masks syntactic boundaries'],
        answerIndex: 1,
        explanation: 'Paragraph two states that a deliberate pause before an insight signals composure and raises perceived authority.',
      },
      {
        question: 'Why is flat, monotonous delivery harder for audiences to follow?',
        options: ['It sounds too enthusiastic', 'It hides sentence boundaries and emphasis', 'It uses too many pauses', 'It requires louder microphones'],
        answerIndex: 1,
        explanation: 'Paragraph three explains that monotonous speech masks syntactic boundaries so listeners must guess what matters.',
      },
    ],
    trueFalse: [
      { statement: 'Listeners typically judge speaker competence within the first thirty seconds.', answer: true, explanation: 'Paragraph one cites psycholinguistic research confirming thirty-second impressions.' },
      { statement: 'The passage argues vocal cadence is merely theatrical decoration.', answer: false, explanation: 'The final paragraph states vocal cadence is an evidence-based instrument, not theatrical ornament.' },
    ],
  },
];

export const WRITING_LESSONS: WritingLesson[] = [
  {
    id: 'write-beg-1',
    title: 'My Daily Routine Diary',
    tier: 'Beginner',
    topicType: 'Daily Diary & Simple Sentences',
    prompt: 'Write 80–120 words about your daily routine from morning to evening. Use clear simple present tense sentences (e.g., "I wake up at...", "After breakfast, I...").',
    targetWords: 100,
    guidelines: [
      'Use simple present tense consistently (I wake, I study, I walk).',
      'Connect steps with time words: first, then, after that, finally.',
      'Check capital letters and periods at the end of each sentence.',
    ],
    sampleStarter: 'Every weekday, I wake up at 6:45 AM and take ten minutes to plan my day. First, I...',
  },
  {
    id: 'write-int-1',
    title: 'Professional Follow-Up Email',
    tier: 'Intermediate',
    topicType: 'Email Writing',
    prompt: 'Write a polite 120–160 word follow-up email to a hiring manager named Priya Sharma two days after a job interview for a Product Analyst role. Thank her, mention one topic you enjoyed discussing, and ask about next steps.',
    targetWords: 140,
    guidelines: [
      'Include a crisp subject line and respectful greeting.',
      'Express genuine appreciation in the opening sentence.',
      'Close politely with a clear call to action and sign-off.',
    ],
    sampleStarter: 'Subject: Thank you – Product Analyst Interview\n\nDear Priya,\n\nThank you for taking the time to speak with me on Tuesday...',
  },
  {
    id: 'write-int-2',
    title: 'Expressing a Clear Opinion',
    tier: 'Intermediate',
    topicType: 'Opinion Paragraph',
    prompt: 'Write 150 words answering: "Is remote work better for communication than working in an office?" State your clear opinion, give two supporting reasons, and end with a balanced conclusion.',
    targetWords: 150,
    guidelines: [
      'Start with a clear topic sentence declaring your stance.',
      'Use transition phrases: Furthermore, On the other hand, Consequently.',
      'Support each reason with a brief real-world example.',
    ],
    sampleStarter: 'While remote work offers unmatched flexibility, hybrid collaboration often creates stronger team communication...',
  },
  {
    id: 'write-adv-1',
    title: 'Executive Project Proposal',
    tier: 'Advanced',
    topicType: 'Formal Business Proposal',
    prompt: 'Write a 180–220 word executive proposal pitching a weekly 30-minute communication coaching workshop for your organization. Outline the problem, proposed solution, measurable outcomes, and timeline.',
    targetWords: 200,
    guidelines: [
      'Lead with an executive summary sentence stating the core benefit.',
      'Replace vague claims with concrete, measurable targets.',
      'Maintain crisp, authoritative, jargon-free business prose.',
    ],
    sampleStarter: 'Proposal: Launch a Weekly 30-Minute Communication Lab\n\nObjective: Reduce cross-team email ambiguity and strengthen client presentation clarity within 90 days...',
  },
  {
    id: 'write-beg-2',
    title: 'Short Story: A Helpful Stranger',
    tier: 'Beginner',
    topicType: 'Sentence Formation & Story Writing',
    prompt: 'Write a short 90–120 word story about a time someone helped you (or you helped someone) during a rainy day or busy journey. Use clear past tense verbs (walked, smiled, offered, thanked).',
    targetWords: 105,
    guidelines: [
      'Write in simple past tense consistently from start to finish.',
      'Include a clear beginning, middle event, and warm ending.',
      'Use descriptive adjectives like kind, sudden, relieved, grateful.',
    ],
    sampleStarter: 'Last Tuesday, it started raining heavily while I was waiting for the bus without an umbrella. Suddenly, a kind woman...',
  },
  {
    id: 'write-adv-2',
    title: 'Impactful Resume Summary & Cover Note',
    tier: 'Advanced',
    topicType: 'Resume & Cover Letter',
    prompt: 'Write a 160–200 word professional cover letter opening and career summary for a role you want. Highlight two quantified achievements, one leadership strength, and why the company’s mission excites you.',
    targetWords: 180,
    guidelines: [
      'Open with a strong value proposition rather than "I am writing to apply..."',
      'Use active impact verbs (spearheaded, streamlined, delivered, elevated) with numbers.',
      'Close with confidence and gratitude for the hiring team’s consideration.',
    ],
    sampleStarter: 'Dear Hiring Team,\n\nOver the past four years, I have helped cross-functional product teams turn complex customer insights into measurable growth...',
  },
];

export const SPEAKING_SCENARIOS: SpeakingScenario[] = [
  {
    id: 'speak-beg-intro',
    title: 'Confident Self-Introduction',
    tier: 'Beginner',
    category: 'Daily Communication',
    aiRole: 'Friendly Workshop Host',
    description: 'Practice introducing your name, background, interests, and one personal goal smoothly.',
    openingLine: 'Welcome to the SpeakUp community mixer! I’m Maya. Could you tell me a little about yourself and what brought you here today?',
    usefulPhrases: ['Hi, my name is...', 'Currently, I work / study in...', 'In my free time, I enjoy...', 'My main goal this year is to...'],
  },
  {
    id: 'speak-beg-food',
    title: 'Ordering Food at a Cafe',
    tier: 'Beginner',
    category: 'Everyday Situations',
    aiRole: 'Polite Cafe Barista',
    description: 'Order a meal and drink politely, ask about ingredients, and customize your order.',
    openingLine: 'Good morning! Welcome to Cedar Cafe. What can I get started for you today?',
    usefulPhrases: ['Could I please have...', 'Does that come with...?', 'I would prefer it less spicy / with oat milk.', 'Could I get the bill, please?'],
  },
  {
    id: 'speak-beg-stranger',
    title: 'Talking to a New Neighbor',
    tier: 'Beginner',
    category: 'Social Confidence',
    aiRole: 'Welcoming Neighbor',
    description: 'Break the ice naturally with someone you just met and keep small talk flowing.',
    openingLine: 'Oh hi there! I think we live on the same floor—I’m Daniel. Have you been in this neighborhood long?',
    usefulPhrases: ['Nice to meet you!', 'I actually moved here recently.', 'Do you recommend any good places nearby?'],
  },
  {
    id: 'speak-int-teacher',
    title: 'Speaking with a Mentor / Teacher',
    tier: 'Intermediate',
    category: 'Academic & Learning',
    aiRole: 'University Communication Professor',
    description: 'Explain a challenge you are facing in your studies and ask for constructive advice.',
    openingLine: 'Come on in! I’m glad you stopped by during office hours. How are you feeling about your upcoming seminar presentation?',
    usefulPhrases: ['I’ve been struggling slightly with...', 'Could you share feedback on...?', 'That makes a lot of sense—I’ll try...'],
  },
  {
    id: 'speak-int-gd',
    title: 'Group Discussion: AI in Education',
    tier: 'Intermediate',
    category: 'Group Discussion',
    aiRole: 'Group Discussion Moderator',
    description: 'Share balanced opinions, agree/disagree politely, and build on others’ viewpoints.',
    openingLine: 'Thanks everyone for joining today’s group discussion. Our topic is: Does technology make students better communicators or more distracted? Who would like to share their perspective first?',
    usefulPhrases: ['Building on that point...', 'I see your perspective, however...', 'From a practical standpoint...', 'To summarize my view...'],
  },
  {
    id: 'speak-adv-interview',
    title: 'Job Interview Simulation',
    tier: 'Advanced',
    category: 'Interview Preparation',
    aiRole: 'Senior Hiring Manager',
    description: 'Answer behavioral and career questions using the crisp STAR method (Situation, Task, Action, Result).',
    openingLine: 'Thanks for joining us today. I’ve reviewed your background and I’m impressed. To start, tell me about a challenging project where clear communication made the difference.',
    usefulPhrases: ['To give you quick context...', 'The specific challenge I owned was...', 'As a measurable result, we achieved...'],
  },
  {
    id: 'speak-adv-presentation',
    title: 'Executive Product Pitch',
    tier: 'Advanced',
    category: 'Public Speaking & Presentations',
    aiRole: 'VP of Strategy',
    description: 'Deliver a persuasive two-minute pitch and handle sharp follow-up questions with composure.',
    openingLine: 'We have five minutes before the board meets. Walk me through your core recommendation and why we should prioritize it this quarter.',
    usefulPhrases: ['Let me lead with the core recommendation...', 'There are three pillars supporting this...', 'That is a fair concern—here is how we mitigate it...'],
  },
];

export const LISTENING_EXERCISES: ListeningExercise[] = [
  {
    id: 'listen-beg-1',
    title: 'Morning Coffee & Weekend Plans',
    tier: 'Beginner',
    format: 'Slow Everyday Conversation',
    accentStyle: 'Clear, slow-paced standard English for beginners',
    voiceName: 'Kore',
    script: 'Hello! Today is Saturday morning, and the weather is sunny and cool. Riya meets her friend Sam at the corner bakery. Riya orders one hot green tea and a blueberry muffin. Sam asks if she has plans for the afternoon. Riya smiles and says she is going to the city library to borrow two English storybooks and practice reading in the park.',
    fillBlankSentence: 'Riya is going to the city _______ to borrow two English storybooks.',
    fillBlankAnswer: 'library',
    dictationLine: 'The weather is sunny and cool today.',
    mcqs: [
      {
        question: 'What does Riya order at the bakery?',
        options: ['Iced coffee and toast', 'Hot green tea and a blueberry muffin', 'Orange juice and cake', 'Black tea and a sandwich'],
        answerIndex: 1,
      },
      {
        question: 'Where does Riya plan to practice reading?',
        options: ['At home', 'In the park', 'On the bus', 'At the office'],
        answerIndex: 1,
      },
    ],
    trueFalse: [
      { statement: 'Riya and Sam meet on Sunday evening.', answer: false },
      { statement: 'Riya wants to borrow two English storybooks.', answer: true },
    ],
  },
  {
    id: 'listen-int-1',
    title: 'Podcast Clip: The Two-Minute Confidence Rule',
    tier: 'Intermediate',
    format: 'Podcast Interview',
    accentStyle: 'Warm, conversational podcast host voice',
    voiceName: 'Puck',
    script: 'Welcome back to Clear Voice Weekly. Today we are talking about overcoming speaking hesitation. Most learners think confidence comes before action, but psychologists observe the exact opposite. Confidence is the result of repeated small wins. Try the two-minute rule: pick any everyday object on your desk and describe it aloud for one hundred twenty seconds without pausing to translate. Within three weeks, your brain stops fearing silence and begins forming natural English phrases automatically.',
    fillBlankSentence: 'Confidence is the result of repeated small _______.',
    fillBlankAnswer: 'wins',
    dictationLine: 'Confidence is the result of repeated small wins.',
    mcqs: [
      {
        question: 'According to the host, what creates speaking confidence?',
        options: ['Memorizing a dictionary', 'Repeated small wins through action', 'Waiting until grammar is perfect', 'Avoiding conversations'],
        answerIndex: 1,
      },
      {
        question: 'How long should you speak aloud in the two-minute rule?',
        options: ['Thirty seconds', 'One hundred twenty seconds', 'Ten minutes', 'One hour'],
        answerIndex: 1,
      },
    ],
    trueFalse: [
      { statement: 'The host recommends pausing often to translate every sentence.', answer: false },
      { statement: 'The technique helps your brain form natural English phrases within three weeks.', answer: true },
    ],
  },
  {
    id: 'listen-adv-1',
    title: 'Keynote Brief: Persuasion in Global Teams',
    tier: 'Advanced',
    format: 'Executive Speech',
    accentStyle: 'Natural-speed crisp British-international keynote delivery',
    voiceName: 'Charon',
    script: 'Good afternoon, leaders. As our teams span four continents and six time zones, rhetorical precision has become our sharpest competitive edge. Notice what happens in high-stakes meetings: speakers who bury their conclusion under ten minutes of background context lose executive attention within ninety seconds. Instead, anchor your audience early. State your central thesis, quantify the business impact, and invite candid dissent. When disagreement is welcomed respectfully, teams uncover blind spots before committing capital.',
    fillBlankSentence: 'Speakers who bury their conclusion lose executive attention within _______ seconds.',
    fillBlankAnswer: 'ninety',
    dictationLine: 'State your central thesis and quantify the business impact.',
    mcqs: [
      {
        question: 'Why do speakers lose executive attention early?',
        options: ['They speak too quietly', 'They bury their conclusion under long background context', 'They ask too many questions', 'They use visual slides'],
        answerIndex: 1,
      },
      {
        question: 'What is the benefit of inviting candid dissent?',
        options: ['It shortens the meeting', 'It uncovers blind spots before committing capital', 'It avoids taking responsibility', 'It delays product launches'],
        answerIndex: 1,
      },
    ],
    trueFalse: [
      { statement: 'The keynote advises hiding disagreement during strategic reviews.', answer: false },
      { statement: 'Anchoring the audience early improves high-stakes communication.', answer: true },
    ],
  },
];

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'gram-beg-sva',
    title: 'Subject–Verb Agreement',
    tier: 'Beginner',
    summary: 'Singular subjects take singular verbs; plural subjects take plural verbs—even when extra phrases sit between them.',
    rules: [
      'He / She / It + verb ending in -s or -es (e.g., "She speaks clearly").',
      'I / You / We / They + base verb (e.g., "They speak clearly").',
      'Words like "everyone", "each", and "nobody" are always singular ("Everyone wants to improve").',
    ],
    examples: [
      { correct: 'The list of new words is on my desk.', wrong: 'The list of new words are on my desk.', note: 'The true subject is "list" (singular), not "words".' },
      { correct: 'Everyone in the room enjoys the discussion.', wrong: 'Everyone in the room enjoy the discussion.', note: '"Everyone" always pairs with a singular verb.' },
    ],
    realLifeUsage: 'Fixing subject-verb agreement instantly makes spoken English sound polished in interviews.',
    quiz: [
      {
        question: 'Choose the correct sentence:',
        options: ['The quality of these audio lessons are excellent.', 'The quality of these audio lessons is excellent.', 'The quality of these audio lessons were excellent.', 'The quality of these audio lessons be excellent.'],
        answerIndex: 1,
        explanation: 'The subject is "quality" (singular), so it takes "is".',
      },
      {
        question: 'Everyone in our study group ___ daily.',
        options: ['practice', 'practices', 'practicing', 'are practicing'],
        answerIndex: 1,
        explanation: '"Everyone" is singular and requires "practices".',
      },
    ],
  },
  {
    id: 'gram-beg-articles',
    title: 'Articles: A, An, and The',
    tier: 'Beginner',
    summary: 'Master when to use indefinite articles (a/an) based on sound, definite article (the), or zero article.',
    rules: [
      'Use "an" before a vowel SOUND, not just a vowel letter ("an hour", "an MBA", "a university").',
      'Use "the" when both speaker and listener know the exact specific item.',
      'Use NO article for general plural or uncountable ideas ("Confidence grows with practice").',
    ],
    examples: [
      { correct: 'She waited for an hour before the interview.', wrong: 'She waited for a hour before the interview.', note: 'The "h" in "hour" is silent, so it starts with a vowel sound.' },
      { correct: 'He graduated from a university in Pune.', wrong: 'He graduated from an university in Pune.', note: '"University" begins with a /juː/ consonant sound.' },
    ],
    realLifeUsage: 'Article accuracy is one of the fastest ways to elevate emails and presentations.',
    quiz: [
      {
        question: 'Fill in the blank: He gave ___ honest answer during the interview.',
        options: ['a', 'an', 'the', 'no article'],
        answerIndex: 1,
        explanation: '"Honest" begins with a silent h (vowel sound), so use "an".',
      },
      {
        question: 'Which sentence is correct?',
        options: ['She is studying at an European college.', 'She is studying at a European college.', 'She is studying at European college.', 'She is studying at the a college.'],
        answerIndex: 1,
        explanation: '"European" begins with a /j/ sound, so use "a".',
      },
    ],
  },
  {
    id: 'gram-int-tenses',
    title: 'Mastering the 12 English Tenses',
    tier: 'Intermediate',
    summary: 'Understand how Past, Present, and Future combine with Simple, Continuous, Perfect, and Perfect Continuous to convey exact timing.',
    rules: [
      'Present Perfect (have/has + past participle) links past action to the present: "I have worked here for three years."',
      'Simple Past is for finished past time markers ("yesterday", "in 2023"): "I visited Mumbai last week."',
      'Present Perfect Continuous shows ongoing duration: "I have been practicing English since January."',
    ],
    examples: [
      { correct: 'I have lived in Bengaluru since 2022.', wrong: 'I am living in Bengaluru since 2022.', note: 'Use Present Perfect (or Perfect Continuous) with "since" / "for" durations.' },
      { correct: 'We finished the client deck yesterday.', wrong: 'We have finished the client deck yesterday.', note: 'Never pair Present Perfect with a specific finished past time like "yesterday".' },
    ],
    realLifeUsage: 'Crucial for storytelling, career timelines in interviews, and project status updates.',
    quiz: [
      {
        question: 'Choose the natural interview sentence:',
        options: ['I am working as a designer since three years.', 'I have been working as a designer for three years.', 'I work as a designer since three years.', 'I was working as a designer for three years now.'],
        answerIndex: 1,
        explanation: 'Use Present Perfect Continuous + "for" with a length of time continuing into the present.',
      },
      {
        question: 'Which sentence is grammatically accurate?',
        options: ['I have sent the email yesterday evening.', 'I sent the email yesterday evening.', 'I had send the email yesterday evening.', 'I send the email yesterday evening.'],
        answerIndex: 1,
        explanation: '"Yesterday evening" is a finished past time, requiring Simple Past ("sent").',
      },
    ],
  },
  {
    id: 'gram-int-conditionals',
    title: 'Conditional Sentences (Zero to Third)',
    tier: 'Intermediate',
    summary: 'Express facts, real plans, hypothetical situations, and past reflections clearly using If-clauses.',
    rules: [
      'First Conditional (Real future): If + Present Simple, will + base verb ("If you practice daily, you will speak fluently").',
      'Second Conditional (Imaginary present/future): If + Past Simple, would + base verb ("If I had more time, I would join a debate club").',
      'Third Conditional (Past regret/reflection): If + had + V3, would have + V3.',
    ],
    examples: [
      { correct: 'If I were the team lead, I would simplify the agenda.', wrong: 'If I would be the team lead, I would simplify the agenda.', note: 'Never put "would" inside the "if" clause.' },
    ],
    realLifeUsage: 'Used constantly in negotiations, problem-solving meetings, and hypothetical interview prompts.',
    quiz: [
      {
        question: 'Complete: If she ___ earlier, she would have caught the keynote.',
        options: ['arrived', 'had arrived', 'would arrive', 'arrives'],
        answerIndex: 1,
        explanation: 'Third Conditional uses "had + past participle" in the if-clause.',
      },
    ],
  },
  {
    id: 'gram-adv-clauses',
    title: 'Complex Clauses & Active Precision',
    tier: 'Advanced',
    summary: 'Combine ideas gracefully using relative clauses, participial phrases, and strong active voice.',
    rules: [
      'Use "which" with commas for non-essential extra info; use "that" without commas for essential info.',
      'Avoid dangling modifiers: the subject immediately after an opening phrase must be the person doing the action.',
      'Prefer active voice for accountability ("Our team reduced latency by 30%") over vague passive phrasing.',
    ],
    examples: [
      { correct: 'After reviewing the metrics, our team redesigned the onboarding flow.', wrong: 'After reviewing the metrics, the onboarding flow was redesigned.', note: 'The onboarding flow did not review the metrics—the team did!' },
    ],
    realLifeUsage: 'Distinguishes executive writing, academic research, and persuasive speeches.',
    quiz: [
      {
        question: 'Which sentence avoids a dangling modifier?',
        options: [
          'Walking into the conference room, the projector failed immediately.',
          'Walking into the conference room, Priya noticed the projector had failed.',
          'Having finished the speech, applause filled the auditorium.',
          'Speaking loudly, the microphone caused an echo.',
        ],
        answerIndex: 1,
        explanation: 'Priya is the one walking into the room, so her name must immediately follow the opening phrase.',
      },
    ],
  },
  {
    id: 'gram-beg-pos',
    title: 'Parts of Speech Essentials',
    tier: 'Beginner',
    summary: 'Identify the 8 core building blocks of English sentences—nouns, pronouns, verbs, adjectives, adverbs, prepositions, conjunctions, and interjections.',
    rules: [
      'Adjectives describe nouns ("a confident speaker"), while adverbs describe verbs or adjectives ("she speaks confidently").',
      'Conjunctions (and, but, because, although) link words and ideas cleanly.',
      'Replacing weak verb + adverb pairs ("walked slowly") with strong verbs ("strolled") sharpens expression.',
    ],
    examples: [
      { correct: 'She answered the interviewer confidently.', wrong: 'She answered the interviewer confident.', note: 'Use the adverb "confidently" to modify the verb "answered".' },
      { correct: 'He gave a clear and concise presentation.', note: '"Clear" and "concise" are adjectives describing the noun "presentation".' },
    ],
    realLifeUsage: 'Knowing parts of speech eliminates common word-form mix-ups like "fluent" vs "fluently" and "success" vs "successful".',
    quiz: [
      {
        question: 'Choose the correct word form: Rohan speaks English very ___.',
        options: ['fluent', 'fluently', 'fluency', 'fluents'],
        answerIndex: 1,
        explanation: 'We need an adverb ("fluently") to describe the verb "speaks".',
      },
      {
        question: 'In "Although it was late, we finished the report," what part of speech is "Although"?',
        options: ['Adjective', 'Preposition', 'Conjunction', 'Pronoun'],
        answerIndex: 2,
        explanation: '"Although" is a subordinating conjunction connecting two clauses.',
      },
    ],
  },
  {
    id: 'gram-beg-prepositions',
    title: 'Prepositions of Time & Place (In, On, At)',
    tier: 'Beginner',
    summary: 'Stop guessing between "in", "on", and "at" using the simple funnel from broad (in) to medium (on) to exact point (at).',
    rules: [
      'IN = enclosed spaces, cities, months, years, seasons ("in July", "in 2026", "in Mumbai", "in the morning").',
      'ON = surfaces, days, specific dates ("on Monday", "on June 14", "on the table", "on the call").',
      'AT = exact clock times and specific points/locations ("at 9:30 AM", "at the airport", "at night").',
    ],
    examples: [
      { correct: 'The workshop starts at 10:00 AM on Friday in Bengaluru.', wrong: 'The workshop starts on 10:00 AM in Friday at Bengaluru.', note: 'Exact time -> at; day -> on; city -> in.' },
    ],
    realLifeUsage: 'Prepositions appear in almost every meeting invite, travel conversation, and email schedule.',
    quiz: [
      {
        question: 'Our team review is scheduled ___ 3:00 PM ___ Wednesday.',
        options: ['in / on', 'at / on', 'on / at', 'at / in'],
        answerIndex: 1,
        explanation: 'Use "at" for exact clock times and "on" for days of the week.',
      },
      {
        question: 'She completed her communication certificate ___ August.',
        options: ['at', 'on', 'in', 'to'],
        answerIndex: 2,
        explanation: 'Months always take the preposition "in".',
      },
    ],
  },
  {
    id: 'gram-int-voice',
    title: 'Active vs. Passive Voice',
    tier: 'Intermediate',
    summary: 'Learn how to shift focus between the doer of an action (active) and the receiver of the action (passive) deliberately.',
    rules: [
      'Active: Subject performs the verb ("The team launched the campaign"). Direct, energetic, concise.',
      'Passive: Object becomes subject + form of "be" + past participle ("The campaign was launched by the team").',
      'Use passive purposefully when the actor is unknown or the result matters more ("The invoice has been approved").',
    ],
    examples: [
      { correct: 'Our support team resolved 98% of tickets within one hour.', wrong: '98% of tickets were resolved by our support team within one hour (wordier).', note: 'Active voice shines in resumes and leadership updates.' },
    ],
    realLifeUsage: 'Crucial for resumes, incident reports, and diplomatic client emails.',
    quiz: [
      {
        question: 'Convert to passive voice: "Maya wrote the keynote speech."',
        options: [
          'The keynote speech is written by Maya.',
          'The keynote speech was written by Maya.',
          'The keynote speech has wrote by Maya.',
          'Maya was writing the keynote speech.',
        ],
        answerIndex: 1,
        explanation: 'Simple past active ("wrote") converts to "was + past participle (written)".',
      },
    ],
  },
  {
    id: 'gram-int-speech',
    title: 'Direct & Indirect (Reported) Speech',
    tier: 'Intermediate',
    summary: 'Report what colleagues, clients, or speakers said accurately by shifting pronouns, tenses, and time words.',
    rules: [
      'When the reporting verb is past ("He said"), backshift the tense: present -> past, will -> would, can -> could.',
      'Update time markers: "today" -> "that day", "tomorrow" -> "the next day", "yesterday" -> "the previous day".',
      'In reported questions, use statement word order—no "do/does/did" ("She asked where I lived", not "where did I live").',
    ],
    examples: [
      { correct: 'He asked me when the meeting would begin.', wrong: 'He asked me when would the meeting begin.', note: 'Reported questions use subject-before-verb statement order.' },
    ],
    realLifeUsage: 'Essential for summarizing meetings, sharing client feedback, and recounting interviews.',
    quiz: [
      {
        question: 'Convert to indirect speech: Priya said, "I will send the deck tomorrow."',
        options: [
          'Priya said that she will send the deck tomorrow.',
          'Priya said that she would send the deck the next day.',
          'Priya said that I would send the deck tomorrow.',
          'Priya told that she sends the deck the next day.',
        ],
        answerIndex: 1,
        explanation: '"I" shifts to "she", "will" shifts to "would", and "tomorrow" shifts to "the next day".',
      },
    ],
  },
  {
    id: 'gram-adv-punctuation',
    title: 'Punctuation Mastery for Executive Writing',
    tier: 'Advanced',
    summary: 'Use semicolons, colons, em dashes, and commas to control rhythm, clarity, and persuasive punch in written English.',
    rules: [
      'Never join two complete sentences with just a comma (comma splice). Use a period, semicolon, or comma + conjunction.',
      'Use a colon after a complete sentence to introduce a list, explanation, or punchy takeaway.',
      'Use em dashes (—) sparingly to spotlight a crisp parenthetical contrast or emphasis.',
    ],
    examples: [
      { correct: 'We tested three designs; the minimalist layout increased conversions by 24%.', wrong: 'We tested three designs, the minimalist layout increased conversions by 24%.', note: 'A semicolon cleanly connects two closely related independent clauses.' },
    ],
    realLifeUsage: 'Elevates essays, executive summaries, proposals, and LinkedIn articles immediately.',
    quiz: [
      {
        question: 'Which sentence fixes the comma splice properly?',
        options: [
          'The audio was clear, the pace was slightly fast.',
          'The audio was clear; however, the pace was slightly fast.',
          'The audio was clear, however, the pace was slightly fast.',
          'The audio was clear however the pace was slightly fast.',
        ],
        answerIndex: 1,
        explanation: 'Use a semicolon before conjunctive adverbs like "however" and a comma after.',
      },
    ],
  },
];

export interface SpeakingChallengeTopic {
  id: string;
  title: string;
  tier: CourseTier;
  prompt: string;
  bulletHints: string[];
  targetSeconds: number;
}

export const SPEAKING_CHALLENGE_TOPICS: SpeakingChallengeTopic[] = [
  {
    id: 'chal-beg-1',
    title: 'Describe Your Favorite Daily Habit',
    tier: 'Beginner',
    prompt: 'Speak continuously for 2 minutes about one daily habit that makes your day better. Explain what it is, when you do it, and how it helps you.',
    bulletHints: ['Start by naming the habit clearly', 'Explain when and where you do it', 'Share one small story or result', 'End by recommending it to others'],
    targetSeconds: 120,
  },
  {
    id: 'chal-beg-2',
    title: 'A Place You Love Visiting',
    tier: 'Beginner',
    prompt: 'Describe a cafe, park, city, or quiet corner you enjoy visiting. Paint a picture with simple, clear sensory details.',
    bulletHints: ['Where is this place?', 'What do you see and hear there?', 'Who do you go with?', 'Why does it make you feel good?'],
    targetSeconds: 120,
  },
  {
    id: 'chal-int-1',
    title: 'A Skill You Recently Learned',
    tier: 'Intermediate',
    prompt: 'Talk for 2 minutes about a skill you learned in the last year. Discuss what felt challenging at first and what helped you break through.',
    bulletHints: ['Why you chose this skill', 'One obstacle you faced early on', 'The habit or method that worked', 'How it changed your confidence'],
    targetSeconds: 120,
  },
  {
    id: 'chal-int-2',
    title: 'Should Meetings Have a 25-Minute Limit?',
    tier: 'Intermediate',
    prompt: 'Deliver a clear 2-minute persuasive talk taking a side on whether workplace meetings should be capped at 25 minutes.',
    bulletHints: ['State your clear stance in the first 15 seconds', 'Give two practical reasons', 'Acknowledge one counter-argument politely', 'Close with a memorable takeaway'],
    targetSeconds: 120,
  },
  {
    id: 'chal-adv-1',
    title: 'Pitching an Idea to Senior Leadership',
    tier: 'Advanced',
    prompt: 'Imagine you have 2 minutes in front of your company’s leadership team to propose one improvement to team culture or customer experience.',
    bulletHints: ['Lead with the governing recommendation', 'Quantify the current cost of inaction', 'Present a 30-60-90 day rollout plan', 'End with a confident call to decision'],
    targetSeconds: 120,
  },
];

export interface PronunciationDrill {
  id: string;
  tier: CourseTier;
  focus: string;
  sentence: string;
  tip: string;
  targetWords: string[];
}

export const PRONUNCIATION_DRILLS: PronunciationDrill[] = [
  {
    id: 'pron-1',
    tier: 'Beginner',
    focus: 'V vs. W Clarity',
    sentence: 'Victor works very well with every team every week.',
    tip: 'For "V", gently touch your top teeth to your bottom lip. For "W", round your lips into a small circle without teeth touching.',
    targetWords: ['Victor', 'works', 'very', 'well', 'every', 'week'],
  },
  {
    id: 'pron-2',
    tier: 'Beginner',
    focus: 'Clear TH Articulation',
    sentence: 'Think through three thoughtful themes this Thursday.',
    tip: 'Place the tip of your tongue lightly between your front teeth and release a gentle stream of air—avoid replacing TH with T or D.',
    targetWords: ['Think', 'through', 'three', 'thoughtful', 'themes', 'Thursday'],
  },
  {
    id: 'pron-3',
    tier: 'Intermediate',
    focus: 'Word Stress & Rhythm',
    sentence: 'We need to develop a clear communication strategy for the quarterly presentation.',
    tip: 'Stress the strong syllables: de-VEL-op, com-mu-ni-CA-tion, STRAT-e-gy, pres-en-TA-tion.',
    targetWords: ['develop', 'communication', 'strategy', 'quarterly', 'presentation'],
  },
  {
    id: 'pron-4',
    tier: 'Intermediate',
    focus: 'S vs. SH & Final Consonants',
    sentence: 'She shared crisp insights about sustainable growth in the session.',
    tip: 'Finish final consonants cleanly (shared, crisp, insights, growth) instead of dropping word endings.',
    targetWords: ['shared', 'crisp', 'insights', 'sustainable', 'growth', 'session'],
  },
  {
    id: 'pron-5',
    tier: 'Advanced',
    focus: 'Executive Cadence & Pausing',
    sentence: 'Before we commit additional resources, let us validate our core assumptions with real customer feedback.',
    tip: 'Pause for half a second at the comma after "resources" and emphasize "validate", "core", and "real".',
    targetWords: ['commit', 'additional', 'resources', 'validate', 'assumptions', 'feedback'],
  },
];

export const DAILY_ESSENTIALS = {
  idiom: {
    phrase: 'Hit the nail on the head',
    meaning: 'To describe a situation or solve a problem with exact accuracy.',
    example: 'When you suggested practicing two-minute summaries, you hit the nail on the head.',
  },
  phrase: {
    phrase: 'To put it briefly...',
    meaning: 'A polished transition phrase used before giving a concise summary.',
    example: 'To put it briefly, we need two more days to finalize the client report.',
  },
  sentence: {
    text: 'I appreciate your perspective, and I would love to build on that idea.',
    usage: 'Use in meetings and group discussions to disagree or add ideas gracefully.',
  },
  commonMistakes: [
    { wrong: 'Myself Rahul from Delhi.', right: 'Hi, I am Rahul from Delhi.', reason: 'Never start a self-introduction with a reflexive pronoun ("myself").' },
    { wrong: 'Please revert back to me ASAP.', right: 'Please get back to me at your earliest convenience.', reason: '"Revert" already means return; "get back to me" is natural global English.' },
    { wrong: 'I didn’t knew about the meeting.', right: 'I didn’t know about the meeting.', reason: 'Always use the base verb ("know") after "did / didn’t".' },
    { wrong: 'Let’s discuss about the proposal.', right: 'Let’s discuss the proposal.', reason: '"Discuss" does not take the preposition "about".' },
    { wrong: 'I am having two years experience.', right: 'I have two years of experience.', reason: 'Use simple present "have" for possession or experience, not continuous "am having".' },
  ],
  tongueTwisters: [
    { text: 'Red lorry, yellow lorry, red lorry, yellow lorry.', focus: 'R and L clarity', difficulty: 'Beginner' },
    { text: 'She sells seashells by the seashore; the shells she sells are surely seashells.', focus: 'S and SH distinction', difficulty: 'Intermediate' },
    { text: 'Thirty-three thirsty thieves thought they thrilled the throne throughout Thursday.', focus: 'TH articulation', difficulty: 'Intermediate' },
    { text: 'Peter Piper picked a peck of pickled peppers; how many pickled peppers did Peter Piper pick?', focus: 'Crisp P plosives & breath control', difficulty: 'Beginner' },
    { text: 'Unique New York, you know you need unique New York.', focus: 'Rapid vowel-consonant transition', difficulty: 'Advanced' },
  ],
};

export interface AssessmentTest {
  id: string;
  type: 'Initial' | 'Weekly' | 'Monthly';
  title: string;
  durationMinutes: number;
  description: string;
  passingScore: number;
  questions: {
    skill: 'Reading' | 'Grammar' | 'Vocabulary' | 'Writing' | 'Listening';
    prompt: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[];
}

export const ASSESSMENTS: AssessmentTest[] = [
  {
    id: 'assess-initial',
    type: 'Initial',
    title: 'Initial Placement Assessment',
    durationMinutes: 6,
    description: 'Diagnose your current baseline across Grammar, Vocabulary, Reading, and Professional Expression.',
    passingScore: 70,
    questions: [
      {
        skill: 'Grammar',
        prompt: 'Choose the grammatically correct sentence:',
        options: ['She don’t like public speaking.', 'She doesn’t likes public speaking.', 'She doesn’t like public speaking.', 'She not like public speaking.'],
        answerIndex: 2,
        explanation: 'Use "doesn’t" + base verb ("like") for third-person singular.',
      },
      {
        skill: 'Vocabulary',
        prompt: 'Which word best means "expressing ideas clearly and fluently"?',
        options: ['Hesitant', 'Articulate', 'Ambiguous', 'Reluctant'],
        answerIndex: 1,
        explanation: '"Articulate" describes clear, fluent, effective expression.',
      },
      {
        skill: 'Writing',
        prompt: 'Which closing sounds most natural in a professional email?',
        options: ['Reply fast ok.', 'Please do the needful urgently.', 'Looking forward to your thoughts. Best regards,', 'Revert back today itself.'],
        answerIndex: 2,
        explanation: '"Looking forward to your thoughts. Best regards," is polite, natural global business English.',
      },
      {
        skill: 'Reading',
        prompt: '"Although the deadline was tight, Maya synthesized the feedback into a concise one-page brief." What did Maya create?',
        options: ['A long ten-page report', 'A short, clear summary combining the feedback', 'An unfinished draft', 'A verbal apology'],
        answerIndex: 1,
        explanation: '"Synthesized" means combined, and "concise" means short and clear.',
      },
      {
        skill: 'Grammar',
        prompt: 'I ___ English for six months now and feel much more confident.',
        options: ['am practicing', 'have been practicing', 'practiced since', 'practice from'],
        answerIndex: 1,
        explanation: 'Present Perfect Continuous expresses an action that started in the past and continues now.',
      },
    ],
  },
  {
    id: 'assess-weekly',
    type: 'Weekly',
    title: 'Weekly 4-Skill Checkpoint',
    durationMinutes: 8,
    description: 'Measure your weekly growth across vocabulary precision, tense accuracy, reading logic, and workplace tone.',
    passingScore: 75,
    questions: [
      {
        skill: 'Grammar',
        prompt: 'Neither the manager nor the team members ___ aware of the schedule shift.',
        options: ['was', 'is', 'were', 'has been'],
        answerIndex: 2,
        explanation: 'With "neither...nor", the verb agrees with the nearer subject ("team members" -> plural "were").',
      },
      {
        skill: 'Vocabulary',
        prompt: 'What does "on the same page" mean in a team meeting?',
        options: ['Reading the same textbook', 'Having shared understanding and agreement', 'Working overtime', 'Finishing a presentation'],
        answerIndex: 1,
        explanation: '"On the same page" means aligned in understanding and goals.',
      },
      {
        skill: 'Writing',
        prompt: 'Identify the sentence with the clearest active voice:',
        options: [
          'Mistakes were made during the rollout.',
          'The rollout was impacted by issues.',
          'Our engineering team resolved the rollout delay within two hours.',
          'It was decided that delays would be fixed.',
        ],
        answerIndex: 2,
        explanation: 'Active voice names the actor ("Our engineering team") and uses a concrete verb ("resolved").',
      },
      {
        skill: 'Reading',
        prompt: 'In the pyramid principle of executive communication, where should the main recommendation appear?',
        options: ['Hidden in the appendix', 'At the very end after all data', 'Right at the beginning', 'Only if asked'],
        answerIndex: 2,
        explanation: 'The pyramid principle leads directly with the core recommendation.',
      },
    ],
  },
  {
    id: 'assess-monthly',
    type: 'Monthly',
    title: 'Monthly Level Advancement Exam',
    durationMinutes: 12,
    description: 'Score 80% or higher to officially unlock the next English proficiency tier and earn your level badge.',
    passingScore: 80,
    questions: [
      {
        skill: 'Grammar',
        prompt: 'Had I known about the agenda change, I ___ the financial slides earlier.',
        options: ['would prepare', 'will have prepared', 'would have prepared', 'prepared'],
        answerIndex: 2,
        explanation: 'Inverted third conditional ("Had I known") pairs with "would have + past participle".',
      },
      {
        skill: 'Vocabulary',
        prompt: 'Choose the sentence that uses "affect" and "effect" accurately:',
        options: [
          'Calm breathing has a positive affect on your voice.',
          'Calm breathing positively effects your speaking speed.',
          'Calm breathing positively affects your speaking speed and has a noticeable effect on clarity.',
          'Calm breathing is an affect of good posture.',
        ],
        answerIndex: 2,
        explanation: '"Affects" is the verb (influences); "effect" is the noun (result).',
      },
      {
        skill: 'Writing',
        prompt: 'Which revision eliminates the dangling modifier in "Preparing for the debate, the timer rang loudly"?',
        options: [
          'Preparing for the debate, the loud timer rang.',
          'While Arjun was preparing for the debate, the timer rang loudly.',
          'The timer rang loudly, preparing for the debate.',
          'Prepared for the debate, the timer rang.',
        ],
        answerIndex: 1,
        explanation: 'Arjun—not the timer—was preparing for the debate.',
      },
      {
        skill: 'Vocabulary',
        prompt: 'Which adjective describes a realistic, practical approach to solving a workplace challenge?',
        options: ['Pragmatic', 'Verbose', 'Ephemeral', 'Ambiguous'],
        answerIndex: 0,
        explanation: '"Pragmatic" means practical and grounded in reality.',
      },
      {
        skill: 'Reading',
        prompt: 'A speaker replaces "leveraging cross-functional synergies" with "working together across teams." What principle are they applying?',
        options: ['Lexical restraint and clarity', 'Passive distancing', 'Chronological buildup', 'Filler reduction'],
        answerIndex: 0,
        explanation: 'Choosing clear, concrete words over bloated jargon is lexical restraint.',
      },
    ],
  },
];
