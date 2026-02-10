import { useState, useRef } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

export function ProfileForm() {
  const profile = useQuery(api.profiles.getProfile);
  const createOrUpdateProfile = useMutation(api.profiles.createOrUpdateProfile);
  const generateUploadUrl = useMutation(api.profiles.generateUploadUrl);
  
  const [department, setDepartment] = useState<"MCCE" | "MTCE">(profile?.department || "MCCE");
  const [universityEmail, setUniversityEmail] = useState(profile?.universityEmail || "");
  const [ranking, setRanking] = useState(profile?.ranking?.toString() || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setUploading(true);
    try {
      const uploadUrl = await generateUploadUrl();
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!result.ok) throw new Error("Upload failed");

      const { storageId } = await result.json();
      
      await createOrUpdateProfile({
        department,
        universityEmail,
        photoId: storageId,
        ranking: ranking ? parseInt(ranking) : undefined,
      });

      toast.success("Photo uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload photo");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!universityEmail) {
      toast.error("University email is required");
      return;
    }

    setSaving(true);
    try {
      await createOrUpdateProfile({
        department,
        universityEmail,
        photoId: profile?.photoId,
        ranking: ranking ? parseInt(ranking) : undefined,
      });
      toast.success("Profile saved successfully!");
    } catch (error) {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Personal Information</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Photo Upload */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-32 h-32 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden">
            {(profile as any)?.photoUrl ? (
              <img
                src={(profile as any).photoUrl}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-slate-400 text-4xl">👤</span>
            )}
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoUpload(file);
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              {uploading ? "Uploading..." : "Upload Photo"}
            </button>
          </div>
        </div>

        {/* Department Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Department
          </label>
          <div className="grid grid-cols-2 gap-4">
            {(["MCCE", "MTCE"] as const).map((dept) => (
              <label
                key={dept}
                className={`flex items-center justify-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  department === dept
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="department"
                  value={dept}
                  checked={department === dept}
                  onChange={(e) => setDepartment(e.target.value as "MCCE" | "MTCE")}
                  className="sr-only"
                />
                <span className="font-medium">{dept}</span>
              </label>
            ))}
          </div>
        </div>

        {/* University Email */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            University Email
          </label>
          <input
            type="email"
            value={universityEmail}
            onChange={(e) => setUniversityEmail(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="student@university.edu"
            required
          />
        </div>

        {/* Ranking */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Class Ranking (Optional)
          </label>
          <input
            type="number"
            value={ranking}
            onChange={(e) => setRanking(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            placeholder="e.g., 5 (if you're 5th in your class)"
            min="1"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
