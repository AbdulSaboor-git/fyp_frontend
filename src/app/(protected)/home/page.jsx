"use client";
import { useEffect, useState } from "react";
import { getUserProfile, logoutUser } from "@/lib/auth";
import { apiFetch } from "@/lib/api";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  // Profile
  const [newName, setNewName] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  // "Set Password" feature (for OAuth users)
  const [setPwNew, setSetPwNew] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  // Resume section
  const [resumes, setResumes] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  // ===== INIT =====
  useEffect(() => {
    async function fetchData() {
      const data = await getUserProfile();
      if (data) setUser(data.user);
      await fetchResumes();
    }
    fetchData();
  }, []);

  // ===== RESUME ACTIONS =====
  async function fetchResumes() {
    try {
      const res = await apiFetch("/resume", { method: "GET" });
      const data = await res.json();
      if (res.ok) setResumes(data.resumes);
    } catch (err) {
      console.error("❌ Fetch resumes failed:", err);
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    setMessage("Uploading...");
    if (!selectedFile) return setMessage("Please select a file");

    try {
      const formData = new FormData();
      formData.append("resume", selectedFile);

      const res = await apiFetch("/resume/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || "Uploaded successfully");
        setSelectedFile(null);
        await fetchResumes();
      } else {
        setMessage(data.error || "Failed to upload");
      }
    } catch (err) {
      console.error("❌ Upload failed:", err);
      setMessage("Upload failed");
    }
  }

  async function handleDelete(id) {
    try {
      setMessage("Deleting...");
      const res = await apiFetch(`/resume/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setResumes((prev) => prev.filter((r) => r.id !== id));
        setMessage(data.message || "Resume deleted");
      } else {
        setMessage(data.error || "Failed to delete");
      }
    } catch (err) {
      console.error("❌ Delete failed:", err);
    }
  }

  async function handleDownload(id) {
    try {
      const res = await apiFetch(`/resume/download/${id}`, { method: "GET" });
      if (!res.ok) throw new Error("Download failed");

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      let filename = "resume.pdf";
      if (disposition && disposition.includes("filename=")) {
        filename = disposition.split("filename=")[1].replace(/"/g, "");
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error("❌ Download failed:", err);
      setMessage("Failed to download");
    }
  }

  async function handleView(id) {
    try {
      const res = await apiFetch(`/resume/${id}`, { method: "GET" });
      const data = await res.json();
      if (res.ok) alert(JSON.stringify(data.resume, null, 2));
      else setMessage(data.error || "Failed to fetch resume");
    } catch (err) {
      console.error("❌ View failed:", err);
    }
  }

  // ===== PROFILE =====
  async function updateProfile(e) {
    e.preventDefault();
    setMessage("Updating profile...");
    if (!newName.trim()) return setMessage("Name cannot be empty");

    try {
      const res = await apiFetch("/auth/update-profile", {
        method: "PUT",
        body: JSON.stringify({ name: newName }),
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        setNewName("");
        setMessage(data.message || "Profile updated successfully");
      } else setMessage(data.error || "Failed to update profile");
    } catch (err) {
      console.error("❌ Update failed:", err);
    }
  }

  // ===== PASSWORD CHANGE =====
  async function changePassword(e) {
    e.preventDefault();
    setMessage("Processing...");
    if (!oldPassword || !newPassword || !confirmNewPassword)
      return setMessage("All fields are required");
    if (newPassword !== confirmNewPassword)
      return setMessage("New passwords do not match");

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
      } else setMessage(data.error || "Failed to change password");
    } catch (err) {
      console.error("❌ Password change failed:", err);
    }
  }

  // ===== SET PASSWORD (OAuth users) =====
  async function handleSetPassword(e) {
    e.preventDefault();
    if (!setPwNew || !pwConfirm) return setMessage("Please fill both fields");
    if (setPwNew !== pwConfirm) return setMessage("Passwords do not match");

    setPwLoading(true);
    try {
      const res = await apiFetch("/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ password: setPwNew }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Password set successfully!");
        setSetPwNew("");
        setPwConfirm("");
      } else setMessage(data.error || "Failed to set password");
    } catch (err) {
      console.error("❌ Set password failed:", err);
    } finally {
      setPwLoading(false);
    }
  }

  // ===== LINK GOOGLE =====
  async function handleGoogleLink() {
    try {
      setMessage("Opening Google sign-in...");

      /* global google */
      const client = google.accounts.oauth2.initCodeClient({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        scope: "openid email profile",
        ux_mode: "popup",
        callback: async (response) => {
          if (response.error) {
            console.error("❌ Google error:", response);
            setMessage("Google sign-in failed");
            return;
          }

          try {
            // Exchange authorization code for ID token via your backend
            const res = await apiFetch("/auth/link-google-account", {
              method: "POST",
              body: JSON.stringify({ credential: response.code }),
            });

            const data = await res.json();
            if (res.ok) {
              setMessage(data.message || "Linked successfully!");
              setUser(data.user);
            } else setMessage(data.error || "Failed to link Google account");
          } catch (err) {
            console.error("❌ Backend error:", err);
            setMessage("Failed to link Google account");
          }
        },
      });

      client.requestCode();
    } catch (err) {
      console.error("❌ Google link failed:", err);
      setMessage("Something went wrong during Google linking");
    }
  }

  const linkedProviders = user?.accounts?.map((acc) => acc.provider);

  function formatted(date) {
    if (!date) return "N/A"; // handle null or undefined
    const d = new Date(date); // ensure it’s a Date object, even if you pass a string
    return d.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ===== UI =====
  return (
    <div className="flex flex-col justify-center items-center min-h-screen p-6">
      <h1 className="text-3xl font-bold">Welcome to Home Page</h1>

      {/* USER INFO */}
      {user ? (
        <div className="mt-4 text-center">
          <img
            src={user.avatarUrl}
            alt=""
            className=" w-24 aspect-square rounded-full object-cover border mx-auto"
          />
          <p className="mt-1 text-lg">Name: {user.name}</p>
          <p className="mt-1 text-lg">Email: {user.email}</p>
          <p className="mt-1 text-lg">
            Account Created At: {formatted(user.createdAt)}
          </p>
          <p className="mt-1 text-lg">
            Last Updated At: {formatted(user.updatedAt)}
          </p>
          <p className="mt-1 text-lg">
            Last Login: {formatted(user.lastLogin)}
          </p>
          {linkedProviders.includes("google") && (
            <p className="mt-1 text-lg">Linked with google account</p>
          )}
          <p className="mt-1 text-lg">
            {user.verified ? "Account Verified" : "Account Unverified"}
          </p>
        </div>
      ) : (
        <p>Loading user...</p>
      )}

      {/* LOGOUT */}
      <button
        onClick={logoutUser}
        className="mt-6 px-4 py-2 cursor-pointer bg-red-600 text-white rounded hover:bg-red-700"
      >
        Logout
      </button>

      <p className="text-sm mt-4">{message}</p>

      {/* PROFILE & PASSWORD CHANGE */}
      <div className="flex gap-6 mt-6 flex-wrap justify-center">
        {/* UPDATE PROFILE */}
        <div className="flex flex-col">
          <input
            type="text"
            placeholder="New Name"
            onChange={(e) => setNewName(e.target.value)}
            value={newName}
            className="p-2 border rounded"
          />
          <button
            onClick={updateProfile}
            className="mt-2 px-4 py-2 bg-green-600 cursor-pointer text-white rounded hover:bg-green-700"
          >
            Update Profile
          </button>
        </div>

        {/* CHANGE PASSWORD */}
        <div className="flex flex-col">
          <input
            type="password"
            placeholder="Old Password"
            onChange={(e) => setOldPassword(e.target.value)}
            value={oldPassword}
            className="p-2 border rounded"
          />
          <input
            type="password"
            placeholder="New Password"
            onChange={(e) => setNewPassword(e.target.value)}
            value={newPassword}
            className="mt-2 p-2 border rounded"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            onChange={(e) => setConfirmNewPassword(e.target.value)}
            value={confirmNewPassword}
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

      {/* SET PASSWORD (for OAuth accounts) */}
      {user && (
        <div className="mt-10 border p-4 rounded w-full max-w-md">
          <h2 className="text-lg font-semibold mb-2">Set Password</h2>
          <form onSubmit={handleSetPassword}>
            <input
              type="password"
              placeholder="New Password"
              value={setPwNew}
              onChange={(e) => setSetPwNew(e.target.value)}
              className="w-full p-2 border rounded mb-2"
            />
            <input
              type="password"
              placeholder="Confirm Password"
              value={pwConfirm}
              onChange={(e) => setPwConfirm(e.target.value)}
              className="w-full p-2 border rounded mb-3"
            />
            <button
              type="submit"
              disabled={pwLoading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {pwLoading ? "Setting..." : "Set Password"}
            </button>
          </form>
        </div>
      )}

      {/* LINK GOOGLE ACCOUNT */}
      {user && (
        <div className="mt-6 border p-4 rounded w-full max-w-md">
          <h2 className="text-lg font-semibold mb-2">Link Google Account</h2>
          <button
            onClick={handleGoogleLink}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Link Google Account
          </button>
        </div>
      )}

      {/* RESUME SECTION */}
      <div className="mt-10 w-full max-w-2xl">
        <h2 className="text-xl font-semibold">Resumes</h2>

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
