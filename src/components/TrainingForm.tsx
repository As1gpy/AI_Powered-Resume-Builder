import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function TrainingForm() {
  const training = useQuery(api.training.getTraining);
  const saveTraining = useMutation(api.training.saveTraining);
  
  const [companyName, setCompanyName] = useState(training?.companyName || "");
  const [evaluation, setEvaluation] = useState(training?.evaluation || "");
  const [grade, setGrade] = useState(training?.grade?.toString() || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!companyName || !evaluation || !grade) {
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
      await saveTraining({
        companyName,
        evaluation,
        grade: gradeNum,
      });
      toast.success("Training information saved successfully!");
    } catch (error) {
      toast.error("Failed to save training information");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Third Year Training</h3>
        <p className="text-slate-600">
          Enter details about your third-year training experience.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Company Name
          </label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="Enter the company where you trained"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Evaluation/Assessment
          </label>
          <textarea
            value={evaluation}
            onChange={(e) => setEvaluation(e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors resize-none"
            placeholder="Describe your performance evaluation or assessment during training"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Training Grade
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
          {saving ? "Saving..." : "Save Training Information"}
        </button>
      </form>

      {training && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-800 mb-2">Saved Training Information</h4>
          <div className="space-y-1 text-sm text-green-700">
            <p><strong>Company:</strong> {training.companyName}</p>
            <p><strong>Grade:</strong> {training.grade}/100</p>
            <p><strong>Evaluation:</strong> {training.evaluation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
