import { useState } from "react";
import { useAction, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function ResumePreview() {
  const generateResume = useAction(api.resume.generateResume);
  const existingResume = useQuery(api.resume.getResume);
  const profile = useQuery(api.profiles.getProfile);
  const grades = useQuery(api.grades.getGrades);
  const training = useQuery(api.training.getTraining);
  const project = useQuery(api.projects.getProject);
  
  const [generating, setGenerating] = useState(false);
  const [resumeContent, setResumeContent] = useState(existingResume?.content || "");

  const isDataComplete = profile && grades && grades.length > 0;

  const handleGenerateResume = async () => {
    if (!isDataComplete) {
      toast.error("Please complete your profile and add some grades first");
      return;
    }

    setGenerating(true);
    try {
      const content = await generateResume();
      setResumeContent(content);
      toast.success("Resume generated successfully!");
    } catch (error) {
      toast.error("Failed to generate resume. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Resume</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              @media print { body { margin: 0; } }
            </style>
          </head>
          <body>
            ${resumeContent}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Generate Resume</h3>
        <p className="text-slate-600">
          Create a professional AI-powered resume based on your academic information.
        </p>
      </div>

      {/* Data Completeness Check */}
      <div className="bg-slate-50 rounded-lg p-4">
        <h4 className="font-medium text-slate-800 mb-3">Data Completeness</h4>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className={profile ? "text-green-600" : "text-red-600"}>
              {profile ? "✓" : "✗"}
            </span>
            <span className="text-sm">Profile Information</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={grades && grades.length > 0 ? "text-green-600" : "text-red-600"}>
              {grades && grades.length > 0 ? "✓" : "✗"}
            </span>
            <span className="text-sm">Academic Grades ({grades?.length || 0} subjects)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={training ? "text-green-600" : "text-orange-500"}>
              {training ? "✓" : "○"}
            </span>
            <span className="text-sm">Training Information (Optional)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className={project ? "text-green-600" : "text-orange-500"}>
              {project ? "✓" : "○"}
            </span>
            <span className="text-sm">Final Project (Optional)</span>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex space-x-4">
        <button
          onClick={handleGenerateResume}
          disabled={generating || !isDataComplete}
          className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {generating ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generating Resume...</span>
            </div>
          ) : (
            "Generate AI Resume"
          )}
        </button>
        
        {resumeContent && (
          <button
            onClick={handlePrint}
            className="px-6 py-3 bg-slate-600 text-white font-medium rounded-lg hover:bg-slate-700 transition-colors"
          >
            Print/Save PDF
          </button>
        )}
      </div>

      {/* Resume Preview */}
      {resumeContent && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
            <h4 className="font-medium text-slate-800">Resume Preview</h4>
          </div>
          <div 
            className="p-6 bg-white max-h-96 overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: resumeContent }}
          />
        </div>
      )}

      {existingResume && !resumeContent && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100 px-4 py-2 border-b border-slate-200">
            <h4 className="font-medium text-slate-800">
              Previously Generated Resume
              <span className="text-sm text-slate-500 ml-2">
                ({new Date(existingResume.generatedAt).toLocaleDateString()})
              </span>
            </h4>
          </div>
          <div 
            className="p-6 bg-white max-h-96 overflow-y-auto"
            dangerouslySetInnerHTML={{ __html: existingResume.content }}
          />
        </div>
      )}
    </div>
  );
}
