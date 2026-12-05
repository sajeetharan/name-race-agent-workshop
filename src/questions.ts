export const questions = [
  {
    prompt: 'How can you reduce babysitting when asking an AI agent to build a feature?',
    options: ['Give only a vague request', 'Share the goal, context and checks, then review a plan', 'Let it change anything without review', 'Skip the acceptance criteria'],
    correctChoice: 1,
    explanation: 'A clear goal, relevant context, acceptance checks and a reviewed plan help the agent build the right thing.',
  },
  {
    prompt: 'What is a responsible way to use Antigravity for coding?',
    options: ['Assume every generated change is correct', 'Let the agent make every decision', 'Use the agent to build, then review changes and run checks', 'Accept the result without testing it'],
    correctChoice: 2,
    explanation: 'Antigravity helps agents build and review code. Human review and real checks are still needed.',
  },
  {
    prompt: 'Why use an Agent Skill for a repeatable coding task?',
    options: ['To reuse a task recipe with the right steps and checks', 'To store passwords in the prompt', 'To replace all project context', 'To give the agent unlimited permissions'],
    correctChoice: 0,
    explanation: 'Agent Skills provide reusable task guidance, including steps and checks. They do not grant extra permissions.',
  },
  {
    prompt: 'What is the right role for MCP in an AI coding workflow?',
    options: ['Make every tool result automatically trustworthy', 'Let any tool bypass human approval', 'Replace tests with model guesses', 'Connect agents to real tools and data with bounded access'],
    correctChoice: 3,
    explanation: 'MCP connects agents to real tools and data. The application must still validate results and enforce permissions.',
  },
  {
    prompt: 'Before an agent deploys a change or deletes data, what should happen?',
    options: ['Trust its success message without checking', 'Run the relevant checks and get human approval for the action', 'Hide errors so the demo looks successful', 'Let the agent approve its own permissions'],
    correctChoice: 1,
    explanation: 'Verify the result with real checks and keep consequential actions under human control. In this quiz, the host reviews room controls.',
  },
] as const;
