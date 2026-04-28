import React from "react";

export default function JDInput({ jdText, setJdText }) {
  return (
    <div className="space-y-3">
      <h2 className="font-bold text-gray-900 text-sm flex items-center gap-2">
        <div className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 text-xs font-black flex items-center justify-center shrink-0">
          2
        </div>
        Paste Job Description
      </h2>
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 flex flex-col h-[300px]">
        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder={`Paste the job description here…\n\nQuestions will be tailored to this specific role, drawing on the required skills, tech stack, and your relevant experience.`}
          className="flex-1 w-full text-sm text-gray-700 bg-transparent outline-none resize-none placeholder:text-gray-400 leading-relaxed"
        />
        <div className="mt-2 pt-2 border-t border-gray-100">
          <span
            className={`text-xs font-medium ${jdText.trim().length < 50 ? "text-gray-400" : "text-green-600"}`}
          >
            {jdText.trim().length < 50
              ? `${50 - jdText.trim().length} more chars needed`
              : `✓ ${jdText.trim().length} characters`}
          </span>
        </div>
      </div>
    </div>
  );
}
