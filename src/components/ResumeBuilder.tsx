import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ProfileForm } from "./ProfileForm";
import { GradesForm } from "./GradesForm";
import { TrainingForm } from "./TrainingForm";
import { ProjectForm } from "./ProjectForm";
import { ResumePreview } from "./ResumePreview";

type Tab = "profile" | "grades" | "training" | "project" | "resume";

export function ResumeBuilder() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const profile = useQuery(api.profiles.getProfile);
  const user = useQuery(api.auth.loggedInUser);

  const tabs = [
    { id: "profile" as Tab, label: "Profile", icon: "👤" },
    { id: "grades" as Tab, label: "Academic Records", icon: "📚" },
    { id: "training" as Tab, label: "Training", icon: "🏢" },
    { id: "project" as Tab, label: "Final Project", icon: "🎯" },
    { id: "resume" as Tab, label: "Generate Resume", icon: "📄" },
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          Welcome, {user?.name || "Student"}
        </h2>
        <p className="text-slate-600">
          Complete your profile to generate a professional resume
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
        <nav className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <span>{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        {activeTab === "profile" && <ProfileForm />}
        {activeTab === "grades" && <GradesForm />}
        {activeTab === "training" && <TrainingForm />}
        {activeTab === "project" && <ProjectForm />}
        {activeTab === "resume" && <ResumePreview />}
      </div>
    </div>
  );
}
