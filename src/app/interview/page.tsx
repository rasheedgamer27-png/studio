"use client";

import { evaluateInterview } from "@/ai/flows/evaluate-interview-answer";
import { generateInterviewQuestions } from "@/ai/flows/generate-interview-question";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useInterview } from "@/context/InterviewContext";
import { Mic, MicOff, LoaderCircle, Send, Volume2, RefreshCw, ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, useCallback } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function InterviewPage() {
  const { 
    setQuestions, 
    setAnswers, 
    setEvaluation, 
    setIsLoading, 
    isLoading, 
    questions, 
    answers,
    interviewType,
    jobRole,
    company
  } = useInterview();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(true);

  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [videoFrames, setVideoFrames] = useState<string[][]>(Array(5).fill([]));

  const [seconds, setSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameCaptureInterval = useRef<NodeJS.Timeout | null>(null);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  
  const getNewQuestions = useCallback(async () => {
    setIsGeneratingQuestions(true);
    setCurrentQuestionIndex(0);
    setAnswers(Array(5).fill(""));
    setVideoFrames(Array(5).fill([]));
    try {
      const result = await generateInterviewQuestions({ interviewType, jobRole, companyName: company });
      setQuestions(result.questions);
    } catch (error) {
      console.error("Failed to generate questions:", error);
      toast({
        title: "Failed to Get Questions",
        description: "Could not generate new questions. Please try again.",
        variant: "destructive",
      });
      // Fallback questions
      setQuestions([
          "Tell me about a time you faced a challenge at work.",
          "Describe a project you are proud of.",
          "How do you handle disagreements with team members?",
          "What is your biggest weakness?",
          "Where do you see yourself in 5 years?"
      ]);
    } finally {
      setIsGeneratingQuestions(false);
    }
  }, [setQuestions, setAnswers, toast, interviewType, jobRole, company]);

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex] || "";

  useEffect(() => {
    getNewQuestions();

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
    
    if('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive]);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions to see your video.',
        });
      }
    };
    getCameraPermission();
  }, [toast]);
  
  const saveCurrentAnswer = useCallback(() => {
    const fullTranscript = (finalTranscript + " " + interimTranscript).trim();
    if (fullTranscript) {
      const newAnswers = [...answers];
      newAnswers[currentQuestionIndex] = fullTranscript;
      setAnswers(newAnswers);
    }
  }, [finalTranscript, interimTranscript, answers, currentQuestionIndex, setAnswers]);

  useEffect(() => {
    // Save answer when the transcript changes due to recording
    if (isListening) {
      const newAnswers = [...answers];
      newAnswers[currentQuestionIndex] = (finalTranscript + " " + interimTranscript).trim();
      setAnswers(newAnswers);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalTranscript, interimTranscript, isListening]);


  const speakQuestion = () => {
    if (synthRef.current && currentQuestion) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion);
      synthRef.current.speak(utterance);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const captureFrame = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState >= 2) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setVideoFrames(prevFrames => {
            const newFrames = [...prevFrames];
            const currentFrames = newFrames[currentQuestionIndex] || [];
            newFrames[currentQuestionIndex] = [...currentFrames, dataUri];
            return newFrames;
        });
      }
    }
  }, [currentQuestionIndex]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      if (frameCaptureInterval.current) {
        clearInterval(frameCaptureInterval.current);
        frameCaptureInterval.current = null;
      }
      setIsListening(false);
      setTimerActive(false);
      saveCurrentAnswer();
    } else {
      setFinalTranscript(currentAnswer); 
      setInterimTranscript("");
      setSeconds(0);
      try {
        recognitionRef.current?.start();
        setIsListening(true);
        setTimerActive(true);
        frameCaptureInterval.current = setInterval(captureFrame, 5000); // Capture frame every 5 seconds
      } catch (error) {
         toast({
          title: "Could not start recording",
          description: "Please allow microphone access and try again.",
          variant: "destructive",
        });
      }
    }
  };

  const changeQuestion = (direction: 'next' | 'prev') => {
    if (isListening) {
        toggleListening();
    }
    saveCurrentAnswer();

    const newIndex = direction === 'next' 
        ? currentQuestionIndex + 1 
        : currentQuestionIndex - 1;

    if (newIndex >= 0 && newIndex < questions.length) {
        setCurrentQuestionIndex(newIndex);
        const nextAnswer = answers[newIndex] || "";
        setFinalTranscript(nextAnswer);
        setInterimTranscript("");
        setSeconds(0);
    }
  };


  const handleSubmit = async () => {
     if (isListening) {
        toggleListening(); // This will also save the final answer
    }
    saveCurrentAnswer();

    const isAllAnswered = answers.every(answer => answer.trim() !== "");
    if (!isAllAnswered) {
         toast({
            title: "Not all questions answered",
            description: "Please provide an answer for every question before submitting.",
            variant: "destructive"
        });
        return;
    }
    
    setIsLoading(true);

    try {
      const interviewPayload = questions.map((q, i) => ({
        question: q,
        transcript: answers[i],
        videoFrames: videoFrames[i] || [],
      }));

      const result = await evaluateInterview({ interview: interviewPayload });
      setEvaluation(result);
      router.push("/results");
    } catch (error) {
      console.error("Evaluation error:", error);
      toast({
          title: "Evaluation Failed",
          description: "There was an error evaluating your answers. Please try again.",
          variant: "destructive",
        });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleNewQuestions = () => {
    if (isListening) {
      toggleListening();
    }
    getNewQuestions();
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-2xl font-headline text-center select-none">Interview Practice</CardTitle>
           <div className="relative w-full aspect-video bg-muted rounded-md mt-4 overflow-hidden">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
            {hasCameraPermission === false && (
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access to see your video feed.
                  </AlertDescription>
                </Alert>
              </div>
            )}
            {hasCameraPermission === null && (
               <div className="absolute inset-0 flex items-center justify-center p-4">
                <p>Loading camera...</p>
              </div>
            )}
          </div>
          <div className="flex justify-between items-center mt-4">
            <p className="text-muted-foreground select-none">Question {currentQuestionIndex + 1} of {questions.length}</p>
             <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={speakQuestion} aria-label="Read question aloud" disabled={isGeneratingQuestions}>
                <Volume2 className="h-5 w-5"/>
              </Button>
              <Button variant="ghost" size="icon" onClick={handleNewQuestions} aria-label="Get new questions" disabled={isGeneratingQuestions || isLoading || isListening}>
                <RefreshCw className={`h-5 w-5 ${isGeneratingQuestions ? 'animate-spin' : ''}`}/>
              </Button>
            </div>
          </div>
           {isGeneratingQuestions ? (
            <div className="flex items-center gap-2 pt-2 h-14">
              <LoaderCircle className="h-5 w-5 animate-spin"/>
              <p className="text-lg font-semibold text-muted-foreground select-none">Generating questions...</p>
            </div>
          ) : (
            <p className="text-lg font-semibold text-foreground pt-2 h-14 select-none">{currentQuestion}</p>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-4 mt-4">
              <Button onClick={toggleListening} size="lg" className="rounded-full w-20 h-20 shadow-lg" disabled={isGeneratingQuestions}>
                {isListening ? <MicOff size={28}/> : <Mic size={28}/>}
              </Button>
              <div className="font-mono text-4xl text-foreground select-none">{formatTime(seconds)}</div>
            </div>
            
            <div className="w-full min-h-[100px] rounded-md border bg-muted p-4 text-muted-foreground">
              <p>{finalTranscript} <span className="text-primary">{interimTranscript}</span></p>
            </div>
            
            <div className="w-full flex justify-between items-center">
                <Button onClick={() => changeQuestion('prev')} disabled={currentQuestionIndex === 0 || isLoading || isListening}>
                    <ArrowLeft className="mr-2 h-5 w-5"/>
                    Previous
                </Button>

                {currentQuestionIndex < questions.length - 1 ? (
                    <Button onClick={() => changeQuestion('next')} disabled={isLoading || isListening}>
                        Next Question
                        <ArrowRight className="ml-2 h-5 w-5"/>
                    </Button>
                ) : (
                    <Button onClick={handleSubmit} disabled={isLoading || isListening} size="lg" className="w-1/2">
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
                )}
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
