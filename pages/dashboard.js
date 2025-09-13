import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [upgrading, setUpgrading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    
    if (!token || !userData) {
      router.push("/");
      return;
    }
    
    setUser(JSON.parse(userData));
    loadNotes();
  }, []);

  async function loadNotes() {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/notes", { 
        headers: { Authorization: "Bearer " + token } 
      });
      if (res.ok) {
        const notesData = await res.json();
        setNotes(notesData);
      } else {
        const error = await res.json();
        setError(error.error || "Failed to load notes");
      }
    } catch (err) {
      setError("Network error loading notes");
    }
  }

  async function addNote() {
    if (!content.trim()) {
      setError("Content is required");
      return;
    }
    
    setLoading(true);
    setError("");
    
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: "Bearer " + token 
        },
        body: JSON.stringify({ title: title.trim() || null, content })
      });
      
      if (res.ok) {
        setTitle("");
        setContent("");
        loadNotes();
      } else {
        const err = await res.json();
        setError(err.error || "Failed to create note");
      }
    } catch (err) {
      setError("Network error creating note");
    } finally {
      setLoading(false);
    }
  }

  async function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;
    
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/notes/" + id, { 
        method: "DELETE", 
        headers: { Authorization: "Bearer " + token } 
      });
      if (res.ok) {
        loadNotes();
      } else {
        const error = await res.json();
        setError(error.error || "Failed to delete note");
      }
    } catch (err) {
      setError("Network error deleting note");
    }
  }

  async function upgradeToPro() {
    if (!user || user.role !== "ADMIN") return;
    
    setUpgrading(true);
    setError("");
    
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/tenants/${user.tenant.slug}/upgrade`, {
        method: "POST",
        headers: { Authorization: "Bearer " + token }
      });
      
      if (res.ok) {
        const data = await res.json();
        // Update user data in localStorage
        const updatedUser = { ...user, tenant: data.tenant };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        alert("Successfully upgraded to Pro plan!");
      } else {
        const error = await res.json();
        setError(error.error || "Failed to upgrade");
      }
    } catch (err) {
      setError("Network error upgrading");
    } finally {
      setUpgrading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  }

  if (!user) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  const isFreePlan = user.tenant.plan === "FREE";
  const noteCount = notes.length;
  const canCreateNote = !isFreePlan || noteCount < 3;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Notes Dashboard</h1>
              <p className="text-sm text-gray-600">
                {user.tenant.name} • {user.role} • {user.tenant.plan} Plan
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {isFreePlan && user.role === "ADMIN" && (
                <button
                  onClick={upgradeToPro}
                  disabled={upgrading}
                  className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                >
                  {upgrading ? "Upgrading..." : "Upgrade to Pro"}
                </button>
              )}
              <button
                onClick={logout}
                className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Plan Status */}
        {isFreePlan && (
          <div className="mb-6 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            <p className="font-semibold">Free Plan - {noteCount}/3 notes used</p>
            {noteCount >= 3 && user.role === "ADMIN" && (
              <p>You've reached the note limit. Upgrade to Pro for unlimited notes!</p>
            )}
          </div>
        )}

        {/* Add Note Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Note</h2>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Note title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              placeholder="Note content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={4}
              className="w-full rounded border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={addNote}
              disabled={loading || !canCreateNote}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add Note"}
            </button>
            {!canCreateNote && (
              <p className="text-red-600 text-sm">
                Cannot create more notes. {isFreePlan ? "Upgrade to Pro for unlimited notes." : "Contact support."}
              </p>
            )}
          </div>
        </div>

        {/* Notes List */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">Your Notes ({noteCount})</h2>
          </div>
          <div className="divide-y">
            {notes.length === 0 ? (
              <div className="px-6 py-8 text-center text-gray-500">
                No notes yet. Create your first note above!
              </div>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="px-6 py-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      {note.title && (
                        <h3 className="font-semibold text-gray-900 mb-2">{note.title}</h3>
                      )}
                      <p className="text-gray-700 whitespace-pre-wrap">{note.content}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        Created by {note.user.email} on {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="ml-4 text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
