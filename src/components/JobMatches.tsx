import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { useState } from "react";

export function JobMatches() {
  const resume = useQuery(api.resumes.getUserResume);
  const jobMatches = useQuery(api.resumes.getJobMatches);
  const generateMatches = useAction(api.ai.generateJobMatches);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerateMatches = async () => {
    if (!resume) {
      toast.error("Please create a resume first");
      return;
    }

    setIsGenerating(true);
    try {
      await generateMatches({ resumeId: resume._id });
      toast.success("Job matches generated! 🎯");
    } catch (error) {
      toast.error("Failed to generate job matches");
    } finally {
      setIsGenerating(false);
    }
  };

  const getMatchColor = (score: number) => {
    if (score >= 80) return "from-green-400 to-emerald-400";
    if (score >= 60) return "from-yellow-400 to-orange-400";
    return "from-red-400 to-pink-400";
  };

  const getMatchLabel = (score: number) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 60) return "Good Match";
    return "Potential Match";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
          AI Job Matches
        </h2>
        <p className="text-gray-600">Discover perfect job opportunities tailored to your skills</p>
        
        {resume && (
          <button
            onClick={handleGenerateMatches}
            disabled={isGenerating}
            className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold rounded-xl hover:from-pink-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <span className="flex items-center">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                Generating Matches...
              </span>
            ) : (
              "Generate New Matches ✨"
            )}
          </button>
        )}
      </div>

      {!resume && (
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-pink-200 p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-400 to-purple-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">📝</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Create Your Resume First</h3>
          <p className="text-gray-600">Build your resume to get personalized job matches</p>
        </div>
      )}

      {jobMatches && jobMatches.length === 0 && resume && (
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl border border-purple-200 p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">🎯</span>
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Job Matches Yet</h3>
          <p className="text-gray-600">Click "Generate New Matches" to find opportunities</p>
        </div>
      )}

      {jobMatches && jobMatches.length > 0 && (
        <div className="grid gap-6">
          {jobMatches.map((job, index) => (
            <div
              key={job._id}
              className="bg-white/70 backdrop-blur-sm rounded-3xl border border-pink-200 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">{job.jobTitle}</h3>
                    <p className="text-lg text-purple-600 font-medium">{job.company}</p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                      <span>📍 {job.location}</span>
                      {job.remote && <span>🏠 Remote Available</span>}
                      {job.salaryRange && <span>💰 {job.salaryRange}</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-white font-medium bg-gradient-to-r ${getMatchColor(job.matchScore)}`}>
                      {job.matchScore}% Match
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{getMatchLabel(job.matchScore)}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="w-5 h-5 bg-green-400 rounded-full flex items-center justify-center mr-2 text-xs">✓</span>
                        Why You're a Great Match
                      </h4>
                      <ul className="space-y-1">
                        {job.matchReasons.map((reason, idx) => (
                          <li key={idx} className="text-sm text-gray-600 flex items-start">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="w-5 h-5 bg-orange-400 rounded-full flex items-center justify-center mr-2 text-xs">📚</span>
                        Skills to Develop
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {job.missingSkills.map((skill, idx) => (
                          <span key={idx} className="px-2 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="w-5 h-5 bg-blue-400 rounded-full flex items-center justify-center mr-2 text-xs">💡</span>
                        AI Recommendations
                      </h4>
                      <p className="text-sm text-gray-600">{job.recommendations}</p>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center">
                        <span className="w-5 h-5 bg-purple-400 rounded-full flex items-center justify-center mr-2 text-xs">📋</span>
                        Key Requirements
                      </h4>
                      <ul className="space-y-1">
                        {job.requirements.slice(0, 3).map((req, idx) => (
                          <li key={idx} className="text-sm text-gray-600 flex items-start">
                            <span className="w-1.5 h-1.5 bg-purple-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-pink-200">
                  <button className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-500 text-white font-semibold rounded-xl hover:from-pink-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-[1.02]">
                    View Full Job Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
