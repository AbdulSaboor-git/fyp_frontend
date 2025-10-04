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

  useEffect(() => {
    async function fetchUser() {
      const data = await getUserProfile();
      if (data) setUser(data.user);
    }
    fetchUser();
  }, []);

  async function updateProfile(e) {
    e.preventDefault();
    if (!newName.trim()) {
      setMessage("Name cannot be empty");
      return;
    }
    try {
      const accessToken = localStorage.getItem("accessToken");
      if (accessToken) {
        const res = await apiFetch("/update-profile", {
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
      } else {
        console.error("No access token found");
        logoutUser();
      }
    } catch (error) {
      console.error("Failed to update profile:", error);
    }
  }

  async function changePassword(e) {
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
      const accessToken = localStorage.getItem("accessToken");
      if (accessToken) {
        const res = await apiFetch("/change-password", {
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
      } else {
        console.error("No access token found");
        logoutUser();
      }
    } catch (err) {
      console.error("Failed to change password:", err);
    }
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <h1 className="text-3xl font-bold">Welcome to Home Page</h1>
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
      <button
        onClick={logoutUser}
        className="mt-6 px-4 py-2 cursor-pointer bg-red-600 text-white rounded hover:bg-red-700"
      >
        Logout
      </button>
      <p className="text-sm mt-4">{message}</p>
      <div className="flex gap-6">
        <div className="flex flex-col">
          <input
            type="text"
            placeholder="New Name"
            onChange={(e) => {
              setNewName(e.target.value);
            }}
            value={newName ?? ""}
            className="mt-6 p-2 border rounded"
          />
          <button
            onClick={updateProfile}
            className="mt-2 px-4 py-2 bg-green-600 cursor-pointer text-white rounded hover:bg-green-700"
          >
            Update Profile
          </button>
        </div>
        <div className="flex flex-col">
          <input
            type="password"
            placeholder="Old Password"
            onChange={(e) => {
              setOldPassword(e.target.value);
            }}
            value={oldPassword ?? ""}
            className="mt-6 p-2 border rounded"
          />
          <input
            type="password"
            placeholder="New Password"
            onChange={(e) => {
              setNewPassword(e.target.value);
            }}
            value={newPassword ?? ""}
            className="mt-2 p-2 border rounded"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            onChange={(e) => {
              setConfirmNewPassword(e.target.value);
            }}
            value={confirmNewPassword ?? ""}
            className="mt-2 p-2 border rounded"
          />

          <button
            onClick={changePassword}
            className="mt-2 px-4 py-2 bg-cyan-600 cursor-pointer text-white rounded hover:bg-green-700"
          >
            Change Password
          </button>
        </div>
      </div>
    </div>
  );
}
