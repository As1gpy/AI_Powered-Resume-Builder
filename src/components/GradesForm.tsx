import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

const SUBJECTS = [
  "Electromagnetic Fields",
  "Engineering Mathematics",
  "Electronics",
  "Web Design",
  "Mobile Computing",
  "Al-Baath Regime Crimes in Iraq",
  "Statistics and Probability",
  "Computer Networks",
  "Electrical Circuits",
  "DSD",
  "Engineering Drawing",
  "Project Management",
  "Programming",
];

const YEARS = [
  { id: "first", label: "First Year" },
  { id: "second", label: "Second Year" },
  { id: "third", label: "Third Year" },
  { id: "fourth", label: "Fourth Year" },
] as const;

export function GradesForm() {
  const grades = useQuery(api.grades.getGrades) || [];
  const saveGrade = useMutation(api.grades.saveGrade);
  const [selectedYear, setSelectedYear] = useState<"first" | "second" | "third" | "fourth">("first");
  const [saving, setSaving] = useState<string | null>(null);

  const getGradeForSubject = (year: string, subject: string) => {
    const grade = grades.find(g => g.year === year && g.subject === subject);
    return grade?.grade?.toString() || "";
  };

  const handleGradeChange = async (subject: string, value: string) => {
    const grade = parseFloat(value);
    if (isNaN(grade) || grade < 0 || grade > 100) return;

    setSaving(subject);
    try {
      await saveGrade({
        year: selectedYear,
        subject,
        grade,
      });
      toast.success(`Grade saved for ${subject}`);
    } catch (error) {
      toast.error("Failed to save grade");
    } finally {
      setSaving(null);
    }
  };

  const calculateYearGPA = (year: string) => {
    const yearGrades = grades.filter(g => g.year === year);
    if (yearGrades.length === 0) return "N/A";
    const average = yearGrades.reduce((sum, g) => sum + g.grade, 0) / yearGrades.length;
    return average.toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Academic Records</h3>
        <p className="text-slate-600">Enter your grades for each subject by year.</p>
      </div>

      {/* Year Selection */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {YEARS.map((year) => (
          <button
            key={year.id}
            onClick={() => setSelectedYear(year.id)}
            className={`p-3 rounded-lg font-medium transition-all ${
              selectedYear === year.id
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <div className="text-sm">{year.label}</div>
            <div className="text-xs opacity-75">
              GPA: {calculateYearGPA(year.id)}
            </div>
          </button>
        ))}
      </div>

      {/* Subjects Grid */}
      <div className="grid gap-4">
        <h4 className="font-medium text-slate-800">
          {YEARS.find(y => y.id === selectedYear)?.label} Subjects
        </h4>
        
        <div className="grid gap-3">
          {SUBJECTS.map((subject) => (
            <div
              key={subject}
              className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
            >
              <label className="flex-1 text-sm font-medium text-slate-700">
                {subject}
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={getGradeForSubject(selectedYear, subject)}
                  onChange={(e) => handleGradeChange(subject, e.target.value)}
                  className="w-20 px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-center"
                  placeholder="0-100"
                />
                <span className="text-sm text-slate-500">/ 100</span>
                {saving === subject && (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Statistics */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-3">Academic Summary</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {YEARS.map((year) => (
            <div key={year.id} className="text-center">
              <div className="text-sm text-blue-700">{year.label}</div>
              <div className="text-lg font-semibold text-blue-900">
                {calculateYearGPA(year.id)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
