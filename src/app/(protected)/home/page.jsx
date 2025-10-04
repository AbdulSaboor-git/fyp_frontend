"use client";
import { useEffect, useState } from "react";
import { getUserProfile, logoutUser } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [newName, setNewName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [message, setMessage] = useState("");

  // resumes
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  // Fetch user + resumes
  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) setUser(data.user);
      await fetchResumes();
    }
    fetchData();
  }, []);

  // ===== API CALLS =====
  async function fetchResumes() {
    try {
      const res = await apiFetch("/resume", { method: "GET" });
      const data = await res.json();
      if (res.ok) {
        setResumes(data.resumes || []);
      }
    } catch (err) {
      console.error("❌ Fetch resumes failed:", err);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    setMessage("uploading...");
    if (!selectedFile) {
      setMessage("Please select a PDF or DOCX file to upload");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const res = await apiFetch("/resume/upload", {
        method: "POST",
        body: formData,
        headers: {},
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Resume uploaded successfully");
        setSelectedFile(null);
        await fetchResumes();
      } else {
        setMessage(data.error || "Failed to upload resume");
      }
    } catch (err) {
      console.error("❌ Upload failed:", err);
      setMessage("Upload failed");
    }
  }

  async function handleDelete(id) {
    try {
      setMessage("deleting...");
      const res = await apiFetch(`/resume/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Resume deleted");
        setResumes((prev) => prev.filter((r) => r.id !== id));
      } else {
        setMessage(data.error || "Failed to delete resume");
      }
    } catch (err) {
      console.error("❌ Delete failed:", err);
    }
  }

  async function handleDownload(id) {
    try {
      setMessage("downloading...");
      const res = await apiFetch(`/resume/download/${id}`, { method: "GET" });
      if (!res.ok) throw new Error("Download failed");

      const disposition = res.headers.get("Content-Disposition");
      let filename = "resume.pdf";
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/"/g, "");
      }

      const blob = await res.blob(); // <-- use blob, not json
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error("❌ Download failed:", err);
      setMessage("Failed to download resume");
    }
  }

  async function handleView(id) {
    try {
      const res = await apiFetch(`/resume/${id}`, { method: "GET" });
      const data = await res.json();
      if (res.ok) {
        alert(JSON.stringify(data.resume, null, 2));
      } else {
        setMessage(data.error || "Failed to fetch resume");
      }
    } catch (err) {
      console.error("❌ View failed:", err);
    }
  }

  // ===== Profile =====
  async function updateProfile(e) {
    setMessage("updating...");
    e.preventDefault();
    if (!newName.trim()) {
      setMessage("Name cannot be empty");
      return;
    }
    try {
      const res = await apiFetch("/auth/update-profile", {
        method: "PUT",
        body: JSON.stringify({ name: newName }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Profile updated successfully");
        setUser(data.user);
        setNewName("");
      } else {
        setMessage(data.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("❌ Failed to update profile:", error);
    }
  }

  async function changePassword(e) {
    setMessage("processing...");
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmNewPassword) {
      setMessage("All password fields are required");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setMessage("New passwords do not match");
      return;
    }
    try {
      const res = await apiFetch("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Password changed successfully");
        setOldPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setMessage(data.error || "Failed to change password");
      }
    } catch (err) {
      console.error("❌ Failed to change password:", err);
    }
  }

  // ===== UI =====
  return (
    <div className="flex flex-col justify-center items-center min-h-screen p-6">
      <h1 className="text-3xl font-bold">Welcome to Home Page</h1>

      {/* User Info */}
      {user ? (
        <div className="mt-4 text-center">
          <p className="mt-1 text-lg">Name: {user.name}</p>
          <p className="mt-1 text-lg">Email: {user.email}</p>
          <p className="mt-1 text-lg">
            {user.verified ? "Account Verified" : "Account Unverified"}
          </p>
        </div>
      ) : (
        <p>Loading user...</p>
      )}

      {/* Logout */}
      <button
        onClick={logoutUser}
        className="mt-6 px-4 py-2 cursor-pointer bg-red-600 text-white rounded hover:bg-red-700"
      >
        Logout
      </button>

      <p className="text-sm mt-4">{message}</p>

      {/* Profile + Password */}
      <div className="flex gap-6 mt-6">
        {/* Update Profile */}
        <div className="flex flex-col">
          <input
            type="text"
            placeholder="New Name"
            onChange={(e) => setNewName(e.target.value)}
            value={newName ?? ""}
            className="p-2 border rounded"
          />
          <button
            onClick={updateProfile}
            className="mt-2 px-4 py-2 bg-green-600 cursor-pointer text-white rounded hover:bg-green-700"
          >
            Update Profile
          </button>
        </div>

        {/* Change Password */}
        <div className="flex flex-col">
          <input
            type="password"
            placeholder="Old Password"
            onChange={(e) => setOldPassword(e.target.value)}
            value={oldPassword ?? ""}
            className="p-2 border rounded"
          />
          <input
            type="password"
            placeholder="New Password"
            onChange={(e) => setNewPassword(e.target.value)}
            value={newPassword ?? ""}
            className="mt-2 p-2 border rounded"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            value={confirmNewPassword ?? ""}
            className="mt-2 p-2 border rounded"
          />
          <button
            onClick={changePassword}
            className="mt-2 px-4 py-2 bg-cyan-600 cursor-pointer text-white rounded hover:bg-cyan-700"
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Resume Section */}
      <div className="mt-10 w-full max-w-2xl">
        <h2 className="text-xl font-semibold">Resumes</h2>

        {/* Upload */}
        <form onSubmit={handleUpload} className="mt-4 flex items-center gap-4">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            className="p-2 border rounded"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Upload
          </button>
        </form>

        {/* List Resumes */}
        <ul className="mt-6 space-y-3">
          {resumes.length > 0 ? (
            resumes.map((resume) => (
              <li
                key={resume.id}
                className="flex justify-between items-center border p-3 rounded"
              >
                <div>
                  <p className="font-medium">{resume.originalName}</p>
                  <p className="text-sm text-gray-500">
                    {Math.round(resume.size / 1024)} KB ·{" "}
                    {new Date(resume.uploadedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleView(resume.id)}
                    className="px-2 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDownload(resume.id)}
                    className="px-2 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
                  >
                    Download
                  </button>
                  <button
                    onClick={() => handleDelete(resume.id)}
                    className="px-2 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))
          ) : (
            <p className="text-sm text-gray-500">No resumes uploaded yet.</p>
          )}
        </ul>
      </div>
    </div>
  );
}
