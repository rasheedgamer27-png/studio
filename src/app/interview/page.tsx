"use client";

import { evaluateInterviewAnswer } from "@/ai/flows/evaluate-interview-answer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useInterview } from "@/context/InterviewContext";
import { Mic, MicOff, LoaderCircle, Send, Volume2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";

const questions = [
  "Tell me about a time you faced a challenge at work and how you handled it.",
  "What are your biggest strengths and weaknesses?",
  "Where do you see yourself in five years?",
  "Why are you interested in this role?",
  "Describe a project you are particularly proud of and your role in it.",
];

export default function InterviewPage() {
  const { setTranscript, setEvaluation, setIsLoading, isLoading, question, setQuestion } = useInterview();
  const router = useRouter();
  const { toast } = useToast();

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");

  const [seconds, setSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Select a random question on component mount
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    setQuestion(randomQuestion);

    // Initialize SpeechRecognition
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let interim = "";
        let final = "";
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        setInterimTranscript(interim);
        setFinalTranscript(prev => prev + final);
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        toast({
          title: "Speech Recognition Error",
          description: `An error occurred: ${event.error}. Please check your microphone permissions.`,
          variant: "destructive",
        });
        setIsListening(false);
        setTimerActive(false);
      };
    } else {
       toast({
          title: "Browser Not Supported",
          description: "Your browser does not support the Web Speech API. Please use Google Chrome.",
          variant: "destructive",
        });
    }
    
    // Initialize SpeechSynthesis
    if('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

  }, [setQuestion, toast]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds + 1);
      }, 1000);
    } else if (!timerActive && seconds !== 0) {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive, seconds]);

  const speakQuestion = () => {
    if (synthRef.current && question) {
      synthRef.current.cancel(); // Cancel any previous speech
      const utterance = new SpeechSynthesisUtterance(question);
      synthRef.current.speak(utterance);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTimerActive(false);
    } else {
      setFinalTranscript("");
      setInterimTranscript("");
      setSeconds(0);
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setTimerActive(true);
      } catch (error) {
         toast({
          title: "Could not start recording",
          description: "Please allow microphone access and try again.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSubmit = async () => {
    const fullTranscript = (finalTranscript + " " + interimTranscript).trim();
    if (!fullTranscript) {
      toast({
        title: "No answer recorded",
        description: "Please record an answer before submitting.",
        variant: "destructive"
      });
      return;
    }
    setIsLoading(true);
    try {
      setTranscript(fullTranscript);
      const result = await evaluateInterviewAnswer({ transcript: fullTranscript });
      setEvaluation(result);
      router.push("/results");
    } catch (error) {
      console.error("Evaluation error:", error);
      toast({
          title: "Evaluation Failed",
          description: "There was an error evaluating your answer. Please try again.",
          variant: "destructive",
        });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-center">Interview Practice</CardTitle>
          <div className="flex justify-between items-center mt-4">
            <p className="text-muted-foreground">Question:</p>
            <Button variant="ghost" size="icon" onClick={speakQuestion} aria-label="Read question aloud">
              <Volume2 className="h-5 w-5"/>
            </Button>
          </div>
          <p className="text-lg font-semibold text-foreground pt-2">{question}</p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-4">
              <Button onClick={toggleListening} size="lg" className="rounded-full w-24 h-24 shadow-lg">
                {isListening ? <MicOff size={40}/> : <Mic size={40}/>}
              </Button>
              <div className="font-mono text-4xl text-foreground">{formatTime(seconds)}</div>
            </div>
            
            <div className="w-full min-h-[150px] rounded-md border bg-muted p-4 text-muted-foreground">
              <p>{finalTranscript} <span className="text-primary">{interimTranscript}</span></p>
            </div>

            <Button onClick={handleSubmit} disabled={isLoading || isListening} size="lg" className="w-full">
              {isLoading ? (
                <>
                  <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
                  Evaluating...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Submit for Feedback
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
