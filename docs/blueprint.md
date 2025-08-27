# **App Name**: Verbal Insights

## Core Features:

- Landing Page: Landing page with 'Start Interview' button.
- Question Display: Display interview questions (Text-to-Speech via Web Speech API).
- Voice Input & Transcript: Capture user's voice answer with a microphone button using Web Speech API (Speech-to-Text), and display a live transcript.
- Answer Timer: Start a timer while the user is answering a question.
- AI Evaluation: Use a tool that evaluates the interview answer based on Knowledge, Logical reasoning, Communication clarity, Confidence, and Time management. Provide scores (out of 10) and a short improvement tip for each.
- Results Display: Show evaluation scores + improvement tips, and allow user to retry the question.
- Evaluation Service: Communicate to a backend service that evaluates the interview and return AI evaluation result.

## Style Guidelines:

- Primary color: Strong blue (#29ABE2) to convey trust and professionalism, important for a job interview context.
- Background color: Light gray (#F0F0F0), a neutral backdrop to ensure readability and focus on the content.
- Accent color: Green (#2ECC71) for positive feedback elements and action buttons, to indicate success and guide the user.
- Font: 'Inter', a grotesque-style sans-serif suitable for both headlines and body text, gives a modern, machined, objective, neutral look. This is useful for presenting objective data (scores etc.) in a credible, professional way.
- Use clear, professional icons for controls (microphone, submit, retry). Use the same green as an accent color on 'success' type icons.
- Simple, single-column layout for ease of use on all devices.
- Subtle animations for transitions between questions and display of results to enhance user experience.