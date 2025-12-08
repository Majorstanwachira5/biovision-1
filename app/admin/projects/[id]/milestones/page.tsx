"use client";

import { biovisionApi } from "@/lib/api-config";
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Circle,
    Edit2,
    GripVertical,
    Plus,
    Trash2
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Milestone {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "DELAYED";
  order: number;
  dependencies: string[];
  progress: number;
}

export default function ProjectMilestonesPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [draggedItem, setDraggedItem] = useState<number | null>(null);

  useEffect(() => {
    fetchProjectAndMilestones();
  }, [projectId]);

  const fetchProjectAndMilestones = async () => {
    try {
      setLoading(true);
      const projectResponse = await biovisionApi.getProject(projectId);
      setProject(projectResponse.data);

      // Fetch milestones - adjust endpoint based on your API
      try {
        const milestonesResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/milestones`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        if (milestonesResponse.ok) {
          const data = await milestonesResponse.json();
          setMilestones(data.data || []);
        }
      } catch (error) {
        console.log("Milestones endpoint not available yet");
        setMilestones([]);
      }
    } catch (error) {
      console.error("Failed to fetch project:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedItem(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItem === null || draggedItem === index) return;

    const newMilestones = [...milestones];
    const draggedMilestone = newMilestones[draggedItem];
    newMilestones.splice(draggedItem, 1);
    newMilestones.splice(index, 0, draggedMilestone);

    // Update order
    newMilestones.forEach((m, i) => (m.order = i));

    setMilestones(newMilestones);
    setDraggedItem(index);
  };

  const handleDragEnd = async () => {
    setDraggedItem(null);
    // Save new order to backend
    await saveOrder();
  };

  const saveOrder = async () => {
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/milestones/reorder`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({
            milestones: milestones.map((m) => ({ id: m.id, order: m.order })),
          }),
        }
      );
    } catch (error) {
      console.error("Failed to save order:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800";
      case "DELAYED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "IN_PROGRESS":
        return <Circle className="w-5 h-5 text-blue-600 fill-blue-200" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/projects")}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {project?.title} - Milestones
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Manage project milestones and track progress
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-green-700 transition"
          >
            <Plus className="w-4 h-4" />
            Add Milestone
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {/* Progress Overview */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Overall Progress</h2>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 transition-all duration-300"
                  style={{
                    width: `${
                      milestones.length > 0
                        ? (milestones.filter((m) => m.status === "COMPLETED")
                            .length /
                            milestones.length) *
                          100
                        : 0
                    }%`,
                  }}
                ></div>
              </div>
            </div>
            <div className="text-sm font-medium text-gray-700">
              {milestones.filter((m) => m.status === "COMPLETED").length} /{" "}
              {milestones.length} Completed
            </div>
          </div>
        </div>

        {/* Milestones List */}
        <div className="space-y-4">
          {milestones.length === 0 ? (
            <div className="bg-white rounded-lg p-12 text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No milestones yet
              </h3>
              <p className="text-gray-500 mb-4">
                Create your first milestone to start tracking project progress
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                Create Milestone
              </button>
            </div>
          ) : (
            milestones.map((milestone, index) => (
              <div
                key={milestone.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`bg-white rounded-lg p-6 shadow-sm border-2 transition-all ${
                  draggedItem === index
                    ? "border-green-500 opacity-50"
                    : "border-transparent hover:border-gray-200"
                }`}
              >
                <div className="flex items-start gap-4">
                  <button className="cursor-move mt-1">
                    <GripVertical className="w-5 h-5 text-gray-400" />
                  </button>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(milestone.status)}
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {milestone.title}
                          </h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {milestone.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            milestone.status
                          )}`}
                        >
                          {milestone.status.replace("_", " ")}
                        </span>
                        <button
                          onClick={() => setEditingMilestone(milestone)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-red-50 rounded-lg transition">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          Due:{" "}
                          {new Date(milestone.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>Progress: {milestone.progress}%</span>
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-600"
                            style={{ width: `${milestone.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || editingMilestone) && (
        <MilestoneModal
          projectId={projectId}
          milestone={editingMilestone}
          onClose={() => {
            setShowCreateModal(false);
            setEditingMilestone(null);
          }}
          onSuccess={fetchProjectAndMilestones}
        />
      )}
    </div>
  );
}

// Milestone Modal Component
function MilestoneModal({
  projectId,
  milestone,
  onClose,
  onSuccess,
}: {
  projectId: string;
  milestone: Milestone | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState({
    title: milestone?.title || "",
    description: milestone?.description || "",
    dueDate: milestone?.dueDate || "",
    status: milestone?.status || "PENDING",
    progress: milestone?.progress || 0,
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = milestone
        ? `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/milestones/${milestone.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/milestones`;

      const response = await fetch(url, {
        method: milestone ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error("Failed to save milestone:", error);
      alert("Failed to save milestone. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">
          {milestone ? "Edit Milestone" : "Create Milestone"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={formData.dueDate}
                onChange={(e) =>
                  setFormData({ ...formData, dueDate: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value as any,
                  })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="DELAYED">Delayed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Progress: {formData.progress}%
            </label>
            <input
              type="range"
              min="0"
              max="100"
              value={formData.progress}
              onChange={(e) =>
                setFormData({ ...formData, progress: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
            >
              {saving ? "Saving..." : milestone ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
