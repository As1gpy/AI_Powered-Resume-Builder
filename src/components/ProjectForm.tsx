import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function ProjectForm() {
  const project = useQuery(api.projects.getProject);
  const saveProject = useMutation(api.projects.saveProject);
  
  const [title, setTitle] = useState(project?.title || "");
  const [grade, setGrade] = useState(project?.grade?.toString() || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !grade) {
      toast.error("Please fill in all fields");
      return;
    }

    const gradeNum = parseFloat(grade);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > 100) {
      toast.error("Grade must be between 0 and 100");
      return;
    }

    setSaving(true);
    try {
      await saveProject({
        title,
        grade: gradeNum,
      });
      toast.success("Project information saved successfully!");
    } catch (error) {
      toast.error("Failed to save project information");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Fourth Year Project</h3>
        <p className="text-slate-600">
          Enter details about your final year graduation project.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Project Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="Enter your graduation project title"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Project Grade
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-32 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-center"
              placeholder="0-100"
              required
            />
            <span className="text-slate-500">/ 100</span>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Project Information"}
        </button>
      </form>

      {project && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-800 mb-2">Saved Project Information</h4>
          <div className="space-y-1 text-sm text-green-700">
            <p><strong>Title:</strong> {project.title}</p>
            <p><strong>Grade:</strong> {project.grade}/100</p>
          </div>
        </div>
      )}
    </div>
  );
}
