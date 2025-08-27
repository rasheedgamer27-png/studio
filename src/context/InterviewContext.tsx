"use client";

import type { EvaluateInterviewOutput } from "@/ai/flows/evaluate-interview-answer";
import type { ReactNode } from "react";
import { createContext, useContext, useState } from "react";

interface InterviewContextType {
  answers: string[];
  setAnswers: (answers: string[]) => void;
  evaluation: EvaluateInterviewOutput | null;
  setEvaluation: (evaluation: EvaluateInterviewOutput | null) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  questions: string[];
  setQuestions: (questions: string[]) => void;
}

const InterviewContext = createContext<InterviewContextType | undefined>(
  undefined
);

export const InterviewProvider = ({ children }: { children: ReactNode }) => {
  const [answers, setAnswers] = useState<string[]>(Array(5).fill(""));
  const [evaluation, setEvaluation] = useState<EvaluateInterviewOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);

  return (
    <InterviewContext.Provider
      value={{
        answers,
        setAnswers,
        evaluation,
        setEvaluation,
        isLoading,
        setIsLoading,
        questions,
        setQuestions,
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
