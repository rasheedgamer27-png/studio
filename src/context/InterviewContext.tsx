"use client";

import type { EvaluateInterviewAnswerOutput } from "@/ai/flows/evaluate-interview-answer";
import type { ReactNode } from "react";
import { createContext, useContext, useState } from "react";

interface InterviewContextType {
  transcript: string;
  setTranscript: (transcript: string) => void;
  evaluation: EvaluateInterviewAnswerOutput | null;
  setEvaluation: (evaluation: EvaluateInterviewAnswerOutput | null) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  question: string;
  setQuestion: (question: string) => void;
}

const InterviewContext = createContext<InterviewContextType | undefined>(
  undefined
);

export const InterviewProvider = ({ children }: { children: ReactNode }) => {
  const [transcript, setTranscript] = useState("");
  const [evaluation, setEvaluation] = useState<EvaluateInterviewAnswerOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [question, setQuestion] = useState("");

  return (
    <InterviewContext.Provider
      value={{
        transcript,
        setTranscript,
        evaluation,
        setEvaluation,
        isLoading,
        setIsLoading,
        question,
        setQuestion,
      }}
    >
      {children}
    </InterviewContext.Provider>
  );
};

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error("useInterview must be used within an InterviewProvider");
  }
  return context;
};
