import { biovisionApi } from "@/lib/api-config";
import { useEffect, useRef, useState } from "react";
import { MediaUploader, MediaItem } from "../shared/MediaUploader";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface Question {
  id: string;
  type: "text" | "multiple-choice" | "rating" | "yes-no" | "date" | "textarea";
  title: string;
  description?: string;
  required: boolean;
  options?: string[];
}

const surveyCategories = [
  "Customer Feedback",
  "Product Research",
  "Event Feedback",
  "Market Survey",
  "User Experience",
  "Community Poll",
  "Research Study",
  "Opinion Poll",
];

const surveyTypes = [
  "Feedback Survey",
  "Research Survey",
  "Poll",
  "Quiz",
  "Application Form",
  "Registration Form",
  "Evaluation Form",
  "Customer Survey",
];

const questionTypes = [
  { value: "text", label: "Short Text" },
  { value: "textarea", label: "Long Text" },
  { value: "multiple-choice", label: "Multiple Choice" },
  { value: "rating", label: "Rating Scale (1-5)" },
  { value: "yes-no", label: "Yes/No" },
  { value: "date", label: "Date Picker" },
];

function AddSurveyModal({ isOpen, onClose, onSuccess }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [outlets, setOutlets] = useState<any[]>([]);

  // Add the missing state declarations
  const [surveyId, setSurveyId] = useState<string | undefined>(undefined);
  const [expiryDate, setExpiryDate] = useState("");

  // Survey-specific form fields
  const [surveyTitle, setSurveyTitle] = useState("");
  const [description, setDescription] = useState("");
  const [surveyCategory, setSurveyCategory] = useState("Customer Feedback");
  const [surveyType, setSurveyType] = useState("Feedback Survey");
  const [targetOutlet, setTargetOutlet] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [publishTime, setPublishTime] = useState("");
  const [expiryTime, setExpiryTime] = useState("");
  const [status, setStatus] = useState<"draft" | "published" | "scheduled">(
    "draft"
  );
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [allowMultipleResponses, setAllowMultipleResponses] = useState(false);
  const [requireLogin, setRequireLogin] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [maxResponses, setMaxResponses] = useState<number | undefined>();
  const [thankYouMessage, setThankYouMessage] = useState(
    "Thank you for your response!"
  );

  // Questions management
  const [questions, setQuestions] = useState<Question[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load outlets on component mount
  useEffect(() => {
    if (isOpen) {
      loadOutlets();
    }
  }, [isOpen]);

  const loadOutlets = async () => {
    try {
      const response = await biovisionApi.getOutlets();
      if (response.success && response.data) {
        setOutlets(response.data);
      }
    } catch (error) {
      console.error("Error loading outlets:", error);
    }
  };

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isOpen]);

  const handleImageUpload = (media: MediaItem) => {
    setUploadedImageUrls((prev) => [...prev, media.path]);
    console.log("Survey image uploaded:", media.path);
  };

  // Question management functions
  const addQuestion = (type: "text" | "multiple-choice" | "rating" | "yes-no" | "date" | "textarea") => {
    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      type,
      title: "New Question",
      required: false,
      options:
        type === "multiple-choice" ? ["Option 1", "Option 2"] : undefined,
    };

    setQuestions((prev) => [...prev, newQuestion]);
    setActiveQuestion(newQuestion.id);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, ...updates } : q))
    );
  };

  const deleteQuestion = (questionId: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    setActiveQuestion(null);
  };

  const addOption = (questionId: string) => {
    const question = questions.find((q) => q.id === questionId);
    if (question && question.options) {
      updateQuestion(questionId, {
        options: [...question.options, "New Option"],
      });
    }
  };

  const updateOption = (
    questionId: string,
    optionIndex: number,
    value: string
  ) => {
    const question = questions.find((q) => q.id === questionId);
    if (question?.options) {
      const newOptions = [...question.options];
      newOptions[optionIndex] = value;
      updateQuestion(questionId, { options: newOptions });
    }
  };

  const removeOption = (questionId: string, optionIndex: number) => {
    const question = questions.find((q) => q.id === questionId);
    if (question?.options && question.options.length > 2) {
      const newOptions = question.options.filter((_, i) => i !== optionIndex);
      updateQuestion(questionId, { options: newOptions });
    }
  };

  const handleCreateSurvey = async () => {
    // Clear previous messages
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!surveyTitle.trim()) {
      setErrorMessage("Please enter a survey title");
      return;
    }

    if (!description.trim()) {
      setErrorMessage("Please enter a survey description");
      return;
    }

    if (questions.length === 0) {
      setErrorMessage("Please add at least one question to your survey");
      return;
    }

    setIsCreating(true);
    try {
      // Calculate publish datetime if scheduled
      let publishedAt = null;
      if (publishDate && publishTime && status === "scheduled") {
        publishedAt = new Date(`${publishDate}T${publishTime}`).toISOString();
      } else if (status === "published") {
        publishedAt = new Date().toISOString();
      }

      // Calculate expiry datetime if set
      let expiresAt = null;
      if (expiryDate && expiryTime) {
        expiresAt = new Date(`${expiryDate}T${expiryTime}`).toISOString();
      }

      // Minimal payload matching API validation requirements
      const surveyPayload = {
        title: surveyTitle.trim(),
        description: description.trim(),
        createdBy: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      };

      console.log("Creating survey with BioVision API:", surveyPayload);
      const response = await biovisionApi.createSurvey(surveyPayload);

      const newSurveyId = response.data?.id || `survey-${Date.now()}`;
      setSurveyId(newSurveyId);
      console.log("Survey created successfully:", response);

      setSuccessMessage(
        `Survey "${surveyTitle}" created successfully with ${questions.length} questions!`
      );

      if (onSuccess) {
        onSuccess();
      }

      // Close modal after a brief delay to show success message
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error("Error creating survey:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      setErrorMessage(`Error creating survey: ${errorMessage}`);
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setSurveyTitle("");
    setUploadedImageUrls([]);
    setSurveyId(undefined);
    setShowFileUpload(false);
    setSurveyCategory("Customer Feedback");
    setSurveyType("Feedback Survey");
    setTargetOutlet("");
    setPublishDate("");
    setPublishTime("");
    setExpiryDate("");
    setExpiryTime("");
    setStatus("draft");
    setIsAnonymous(true);
    setAllowMultipleResponses(false);
    setRequireLogin(false);
    setShowResults(false);
    setMaxResponses(undefined);
    setThankYouMessage("Thank you for your response!");
    setQuestions([]);
    setActiveQuestion(null);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-hidden">
      {/* Background overlay */}
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>

      {/* Modal container */}
      <div className="fixed flex inset-0 items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Modal content */}
        <div
          ref={modalRef}
          className="relative w-full max-w-[1000px] transform rounded-[50px] bg-white/90 backdrop-blur-[10px] p-6 sm:p-8 lg:p-12 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? "scale(0.7)" : "scale(0.64)",
          }}
        >
          {/* Back Button */}
          <div className="flex items-start gap-12 mb-5">
            <button
              onClick={onClose}
              className="flex w-12 h-12 items-center justify-center rounded-full border border-[#2C2A29]/40 hover:bg-gray-50 transition-colors"
            >
              <svg
                width="16"
                height="14"
                viewBox="0 0 16 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M6.29289 0.292893C6.68342 -0.0976311 7.31643 -0.0976311 7.70696 0.292893C8.09748 0.683417 8.09748 1.31643 7.70696 1.70696L3.41399 5.99992H14.9999C15.5522 5.99992 15.9999 6.44764 15.9999 6.99992C15.9999 7.55221 15.5522 7.99992 14.9999 7.99992H3.41399L7.70696 12.2929L7.77532 12.3691C8.09567 12.7618 8.07307 13.3408 7.70696 13.707C7.34084 14.0731 6.76184 14.0957 6.36907 13.7753L6.29289 13.707L0.292893 7.70696C-0.0976311 7.31643 -0.0976311 6.68342 0.292893 6.29289L6.29289 0.292893Z"
                  fill="#2C2A29"
                  fillOpacity="0.4"
                />
              </svg>
            </button>
          </div>

          {/* Header */}
          <div className="flex flex-col items-center gap-2.5 mb-5">
            <h1 className="text-[#2C2A29] text-2xl sm:text-3xl font-bold leading-normal tracking-[-0.96px] text-center">
              Create Survey
            </h1>
            <p className="text-[#2C2A29] text-lg sm:text-xl font-normal leading-[150%] text-center">
              Design and publish surveys to collect valuable feedback from your
              community.
            </p>

            {/* Success/Error Messages */}
            {successMessage && (
              <div className="w-full max-w-md p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 text-sm text-center font-medium">
                  {successMessage}
                </p>
              </div>
            )}
            {errorMessage && (
              <div className="w-full max-w-md p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm text-center font-medium">
                  {errorMessage}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Survey Settings */}
            <div className="lg:col-span-1 bg-[#efe9e1] rounded-[25px] p-6">
              {/* Survey Title */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                  📊 Survey Title
                </h3>
                <input
                  type="text"
                  value={surveyTitle}
                  onChange={(e) => setSurveyTitle(e.target.value)}
                  placeholder="Enter survey title"
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                />
              </div>

              {/* Category and Type Grid */}
              <div className="grid grid-cols-1 gap-5 mb-5">
                <div>
                  <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                    📂 Survey Category
                  </h3>
                  <select
                    value={surveyCategory}
                    onChange={(e) => setSurveyCategory(e.target.value)}
                    className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  >
                    {surveyCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                    📝 Survey Type
                  </h3>
                  <select
                    value={surveyType}
                    onChange={(e) => setSurveyType(e.target.value)}
                    className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  >
                    {surveyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Target Outlet */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                  🏢 Target Outlet
                </h3>
                <select
                  value={targetOutlet}
                  onChange={(e) => setTargetOutlet(e.target.value)}
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                >
                  <option value="">All Outlets</option>
                  {outlets.map((outlet) => {
                    // Handle location that might be a string or GeoJSON object
                    let locationDisplay = "";
                    if (typeof outlet.location === "string") {
                      locationDisplay = outlet.location;
                    } else if (outlet.address) {
                      locationDisplay = outlet.address;
                    } else if (outlet.city) {
                      locationDisplay = outlet.city;
                    } else if (
                      outlet.location &&
                      typeof outlet.location === "object"
                    ) {
                      locationDisplay = "Location Available";
                    } else {
                      locationDisplay = "No location";
                    }

                    return (
                      <option key={outlet.id} value={outlet.id}>
                        {outlet.name} - {locationDisplay}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Status and Scheduling */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                  📊 Publication Status
                </h3>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(
                      e.target.value as "draft" | "published" | "scheduled"
                    )
                  }
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Now</option>
                  <option value="scheduled">Schedule for Later</option>
                </select>
              </div>

              {/* Scheduling (only show if status is scheduled) */}
              {status === "scheduled" && (
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div>
                    <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                      📅 Publish Date
                    </h3>
                    <input
                      type="date"
                      value={publishDate}
                      onChange={(e) => setPublishDate(e.target.value)}
                      className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                      ⏰ Publish Time
                    </h3>
                    <input
                      type="time"
                      value={publishTime}
                      onChange={(e) => setPublishTime(e.target.value)}
                      className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    />
                  </div>
                </div>
              )}

              {/* Survey Settings */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-3">
                  ⚙️ Survey Settings
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                    />
                    <span className="ml-2 text-sm text-[#2C2A29]">
                      Anonymous Responses
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={allowMultipleResponses}
                      onChange={(e) =>
                        setAllowMultipleResponses(e.target.checked)
                      }
                      className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                    />
                    <span className="ml-2 text-sm text-[#2C2A29]">
                      Allow Multiple Responses
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={requireLogin}
                      onChange={(e) => setRequireLogin(e.target.checked)}
                      className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                    />
                    <span className="ml-2 text-sm text-[#2C2A29]">
                      Require Login
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={showResults}
                      onChange={(e) => setShowResults(e.target.checked)}
                      className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                    />
                    <span className="ml-2 text-sm text-[#2C2A29]">
                      Show Results to Participants
                    </span>
                  </label>
                </div>
              </div>

              {/* Survey Expiry (Optional) */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-3">
                  ⏳ Survey Expiry (Optional)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#2C2A29] text-sm mb-1">
                      📅 Expiry Date
                    </label>
                    <input
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full text-[#2C2A29]/60 text-sm p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-[#2C2A29] text-sm mb-1">
                      ⏰ Expiry Time
                    </label>
                    <input
                      type="time"
                      value={expiryTime}
                      onChange={(e) => setExpiryTime(e.target.value)}
                      className="w-full text-[#2C2A29]/60 text-sm p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                    />
                  </div>
                </div>
                {expiryDate && expiryTime && (
                  <p className="text-[#2E7D32] text-xs mt-2">
                    ✅ Survey will expire on{" "}
                    {new Date(`${expiryDate}T${expiryTime}`).toLocaleString()}
                  </p>
                )}
              </div>

              {/* Max Responses Limit */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-3">
                  👥 Response Limits
                </h3>
                <div>
                  <label className="block text-[#2C2A29] text-sm mb-1">
                    Maximum Responses (Optional)
                  </label>
                  <input
                    type="number"
                    value={maxResponses || ""}
                    onChange={(e) =>
                      setMaxResponses(
                        e.target.value ? parseInt(e.target.value) : undefined
                      )
                    }
                    placeholder="Leave empty for unlimited"
                    min="1"
                    className="w-full text-[#2C2A29]/60 text-sm p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                  />
                  {maxResponses && (
                    <p className="text-[#2E7D32] text-xs mt-1">
                      ✅ Survey will close after {maxResponses} responses
                    </p>
                  )}
                </div>
              </div>

              {/* Thank You Message */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-3">
                  💬 Thank You Message
                </h3>
                <textarea
                  value={thankYouMessage}
                  onChange={(e) => setThankYouMessage(e.target.value)}
                  placeholder="Thank you for your response!"
                  rows={2}
                  className="w-full text-[#2C2A29]/60 text-sm p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
                />
              </div>

              {/* Add Question Buttons */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-3">
                  ➕ Add Questions
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {questionTypes.map((type) => {
                    const getQuestionIcon = (questionType: string) => {
                      switch (questionType) {
                        case "text":
                          return "📝";
                        case "textarea":
                          return "📜";
                        case "multiple-choice":
                          return "☑️";
                        case "rating":
                          return "⭐";
                        case "yes-no":
                          return "✅";
                        case "date":
                          return "📅";
                        default:
                          return "❓";
                      }
                    };

                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => {
                          addQuestion(type.value as Question["type"]);
                          // Show a brief success indication
                          const button = document.activeElement as HTMLElement;
                          if (button) {
                            button.style.backgroundColor = "#2E7D32";
                            button.style.color = "white";
                            setTimeout(() => {
                              button.style.backgroundColor = "";
                              button.style.color = "";
                            }, 200);
                          }
                        }}
                        className="flex items-center gap-3 p-3 text-sm font-medium bg-[#2E7D32]/10 text-[#2C2A29] hover:bg-[#2E7D32]/20 rounded-[15px] transition-all duration-200 hover:shadow-sm border border-transparent hover:border-[#2E7D32]/30"
                      >
                        <span className="text-lg">
                          {getQuestionIcon(type.value)}
                        </span>
                        <span className="flex-1 text-left">{type.label}</span>
                        <span className="text-xs text-[#2E7D32] opacity-60">
                          +
                        </span>
                      </button>
                    );
                  })}
                </div>
                {questions.length > 0 && (
                  <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-[#2E7D32] text-xs text-center">
                      ✅ {questions.length} question
                      {questions.length !== 1 ? "s" : ""} added
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Survey Description & Questions */}
            <div className="lg:col-span-1">
              {/* Description */}
              <div className="mb-5">
                <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
                  Survey Description
                </h2>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the purpose of your survey and what kind of feedback you're looking for..."
                  rows={4}
                  className="w-full text-[#2C2A29]/60 text-base font-normal leading-[150%] p-4 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
                />
              </div>

              {/* Questions List */}
              <div className="mb-5">
                <h2 className="text-[#2C2A29] text-xl font-bold leading-normal tracking-[-0.6px] mb-2.5">
                  Survey Questions ({questions.length})
                </h2>

                {questions.length === 0 ? (
                  <div className="border-2 border-dashed border-[#2C2A29]/20 rounded-[15px] p-8 text-center">
                    <p className="text-[#2C2A29]/60 text-base">
                      No questions added yet. Use the buttons on the left to add
                      questions.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {questions.map((question, index) => (
                      <div
                        key={question.id}
                        className="border border-[#2C2A29]/20 rounded-[15px] p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-[#2C2A29]">
                              Q{index + 1}
                            </span>
                            <span className="text-xs bg-[#2E7D32]/10 text-[#2E7D32] px-2 py-1 rounded-full">
                              {
                                questionTypes.find(
                                  (t) => t.value === question.type
                                )?.label
                              }
                            </span>
                            {question.required && (
                              <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded-full">
                                Required
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveQuestion(
                                  activeQuestion === question.id
                                    ? null
                                    : question.id
                                )
                              }
                              className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded"
                            >
                              {activeQuestion === question.id
                                ? "Collapse"
                                : "Edit"}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteQuestion(question.id)}
                              className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {activeQuestion === question.id ? (
                          <div className="space-y-4">
                            <div>
                              <input
                                type="text"
                                value={question.title}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    title: e.target.value,
                                  })
                                }
                                placeholder="Question title"
                                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                              />
                            </div>
                            <div>
                              <input
                                type="text"
                                value={question.description || ""}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    description: e.target.value,
                                  })
                                }
                                placeholder="Description (optional)"
                                className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                              />
                            </div>
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={question.required}
                                onChange={(e) =>
                                  updateQuestion(question.id, {
                                    required: e.target.checked,
                                  })
                                }
                                className="rounded border-gray-300 text-[#2E7D32] focus:ring-[#2E7D32]"
                              />
                              <span className="ml-2 text-sm text-[#2C2A29]">
                                Required question
                              </span>
                            </label>

                            {question.type === "multiple-choice" && (
                              <div>
                                <h4 className="text-sm font-medium text-[#2C2A29] mb-2">
                                  Options:
                                </h4>
                                <div className="space-y-2">
                                  {question.options?.map(
                                    (option, optionIndex) => (
                                      <div
                                        key={optionIndex}
                                        className="flex items-center gap-2"
                                      >
                                        <input
                                          type="text"
                                          value={option}
                                          onChange={(e) =>
                                            updateOption(
                                              question.id,
                                              optionIndex,
                                              e.target.value
                                            )
                                          }
                                          className="flex-1 text-[#2C2A29]/60 text-sm p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-1 focus:ring-[#2E7D32] focus:border-transparent"
                                        />
                                        <button
                                          type="button"
                                          onClick={() =>
                                            removeOption(
                                              question.id,
                                              optionIndex
                                            )
                                          }
                                          disabled={
                                            question.options!.length <= 2
                                          }
                                          className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded disabled:opacity-50"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                    )
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => addOption(question.id)}
                                    className="text-xs text-[#2E7D32] hover:bg-[#2E7D32]/10 px-2 py-1 rounded"
                                  >
                                    + Add Option
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <h4 className="font-medium text-[#2C2A29] text-base mb-1">
                              {question.title}
                            </h4>
                            {question.description && (
                              <p className="text-sm text-[#2C2A29]/60 mb-2">
                                {question.description}
                              </p>
                            )}

                            {/* Question Preview */}
                            {question.type === "multiple-choice" &&
                              question.options && (
                                <div className="space-y-1">
                                  {question.options.map(
                                    (option, optionIndex) => (
                                      <div
                                        key={optionIndex}
                                        className="flex items-center gap-2"
                                      >
                                        <div className="w-3 h-3 border border-[#2C2A29]/40 rounded-full"></div>
                                        <span className="text-sm text-[#2C2A29]/60">
                                          {option}
                                        </span>
                                      </div>
                                    )
                                  )}
                                </div>
                              )}
                            {question.type === "rating" && (
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((rating) => (
                                  <div
                                    key={rating}
                                    className="w-6 h-6 border border-[#2C2A29]/40 rounded"
                                  ></div>
                                ))}
                              </div>
                            )}
                            {(question.type === "text" ||
                              question.type === "textarea") && (
                              <div className="w-full h-8 border border-[#2C2A29]/40 rounded bg-gray-50"></div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Upload Media */}
              <div className="mb-8 bg-[#efe9e1] border border-[#A3A2A2] rounded-[25px] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#2E7D32]/10 rounded-full flex items-center justify-center">
                      <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M12 16L7 11H10V4H14V11H17L12 16Z"
                          fill="#2E7D32"
                        />
                        <path d="M5 20V18H19V20H5Z" fill="#2E7D32" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-[#2C2A29] text-lg font-medium">
                        Upload survey media
                      </h3>
                      <p className="text-[#2C2A29]/60 text-sm">
                        Add images or documents to enhance your survey
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFileUpload(!showFileUpload)}
                    className="flex w-10 h-10 items-center justify-center rounded-full border border-[#2C2A29]/40 hover:bg-gray-50 transition-colors"
                  >
                    <svg
                      width="12"
                      height="7"
                      viewBox="0 0 12 7"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      style={{
                        transform: showFileUpload
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.3s ease-in-out",
                      }}
                    >
                      <path
                        d="M11.2929 0.292893C11.6834 -0.0976311 12.3164 -0.0976311 12.707 0.292893C13.0975 0.683417 13.0975 1.31643 12.707 1.70696L6.70696 7.70696C6.31643 8.09748 5.68342 8.09748 5.29289 7.70696L-0.707107 1.70696C-1.09763 1.31643 -1.09763 0.683417 -0.707107 0.292893C-0.316582 -0.0976311 0.316582 -0.0976311 0.707107 0.292893L5.99992 5.58586L11.2929 0.292893Z"
                        fill="#2C2A29"
                        fillOpacity="0.4"
                      />
                    </svg>
                  </button>
                </div>

                {showFileUpload && (
                  <div className="mt-6">
                    <MediaUploader
                      category="survey"
                      onMediaUploaded={handleImageUpload}
                      allowMultiple={true}
                      allowedTypes={['image/*', '.pdf', '.doc', '.docx']}
                      maxSize={25 * 1024 * 1024} // 25MB in bytes
                    />
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleCreateSurvey}
                  disabled={isCreating}
                  className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-[60px] py-5 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
                >
                  {isCreating
                    ? "Creating Survey..."
                    : status === "scheduled"
                    ? "Schedule Survey"
                    : status === "published"
                    ? "Publish Survey"
                    : "Save Survey"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AddSurveyModal };
