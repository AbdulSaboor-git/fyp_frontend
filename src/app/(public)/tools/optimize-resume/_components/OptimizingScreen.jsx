"use client";

// =============================================================================
// OptimizingScreen.jsx — Animated step-by-step progress during optimization
// =============================================================================

import { useState, useEffect } from "react";
import { motion as Motion } from "framer-motion";
import { Loader2, CheckCircle2, SlidersHorizontal } from "lucide-react";
import { MODE, OPTIMIZATION_STEPS, GENERAL_STEPS } from "./constants";

export default function OptimizingScreen({ mode }) {
  const steps = mode === MODE.JOB_SPECIFIC ? OPTIMIZATION_STEPS : GENERAL_STEPS;
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        const next = prev + 1;
        if (next < steps.length) {
          setCompleted((c) => [...c, prev]);
          return next;
        }
        clearInterval(interval);
        return prev;
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [steps.length]);

  const CurrentIcon = steps[activeStep]?.icon ?? SlidersHorizontal;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* Pulsing icon */}
      <div className="relative mb-10">
        <div
          className="absolute inset-0 rounded-full animate-ping opacity-20"
          style={{ backgroundColor: steps[activeStep]?.color }}
        />
        <div
          className="w-20 h-20 rounded-2xl border-2 flex items-center justify-center shadow-lg transition-all duration-500"
          style={{
            borderColor: steps[activeStep]?.color,
            backgroundColor: steps[activeStep]?.color + "15",
          }}
        >
          <CurrentIcon
            className="w-9 h-9 transition-all duration-500"
            style={{ color: steps[activeStep]?.color }}
          />
        </div>
      </div>

      <Motion.p
        key={activeStep}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-bold text-gray-900 text-lg text-center mb-1 max-w-sm"
      >
        {steps[activeStep]?.label}
      </Motion.p>
      <p className="text-sm text-gray-400 mb-10">
        Step {activeStep + 1} of {steps.length}
      </p>

      {/* Step list */}
      <div className="w-full max-w-md space-y-2.5">
        {steps.map((step, i) => {
          const isDone = completed.includes(i);
          const isActive = i === activeStep;
          const StepIcon = step.icon;

          return (
            <Motion.div
              key={step.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-500 ${
                isDone
                  ? "bg-green-50 border-green-200"
                  : isActive
                  ? "border-2 shadow-sm"
                  : "bg-gray-50 border-gray-100 opacity-50"
              }`}
              style={isActive ? { borderColor: step.color, backgroundColor: step.color + "10" } : {}}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 ${
                  isDone ? "bg-green-100" : isActive ? "" : "bg-gray-100"
                }`}
                style={isActive ? { backgroundColor: step.color + "20" } : {}}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                ) : (
                  <StepIcon
                    className={`w-3.5 h-3.5 transition-all ${isActive ? "animate-pulse" : "text-gray-400"}`}
                    style={isActive ? { color: step.color } : {}}
                  />
                )}
              </div>
              <span
                className={`text-sm font-medium transition-all ${
                  isDone
                    ? "text-green-700 line-through decoration-green-400"
                    : isActive
                    ? "font-bold"
                    : "text-gray-400"
                }`}
                style={isActive ? { color: step.color } : {}}
              >
                {step.label}
              </span>
              {isActive && (
                <Loader2 className="w-3.5 h-3.5 ml-auto animate-spin shrink-0" style={{ color: step.color }} />
              )}
              {isDone && <CheckCircle2 className="w-3.5 h-3.5 ml-auto text-green-500 shrink-0" />}
            </Motion.div>
          );
        })}
      </div>

      <p className="text-xs text-gray-300 mt-8">
        {mode === MODE.JOB_SPECIFIC
          ? "Job-specific optimisation takes 15–25 seconds"
          : "General optimisation takes 10–20 seconds"}
      </p>
    </div>
  );
}
