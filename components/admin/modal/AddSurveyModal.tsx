import { biovisionApi } from "@/lib/api-config";
import { useEffect, useRef, useState } from "react";
import { MediaUploader, MediaItem } from "../shared/MediaUploader";
import { Upload } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

function AddSurveyModal({ isOpen, onClose, onSuccess }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [uploadedImageUrls, setUploadedImageUrls] = useState<string[]>([]);

  // Survey-specific form fields - only essential fields
  const [surveyTitle, setSurveyTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleImageUpload = (media: MediaItem) => {
    setUploadedImageUrls((prev) => [...prev, media.path]);
    console.log("[SURVEY-MODAL] Media uploaded:", media.path);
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

    setIsCreating(true);
    try {
      // Payload matching exact API schema from database
      const surveyPayload: any = {
        title: surveyTitle.trim(),
        description: description.trim(),
        status: "published",
        is_public: true,
        requires_login: false,
        imageUrl: uploadedImageUrls.length > 0 ? uploadedImageUrls[0] : null,
      };

      // Only include dates if they are provided
      if (startDate) {
        surveyPayload.start_date = new Date(startDate).toISOString();
      }
      if (endDate) {
        surveyPayload.end_date = new Date(endDate).toISOString();
      }

      console.log("[SURVEY-MODAL] Creating survey with API-compliant payload:", surveyPayload);
      const response = await biovisionApi.createSurvey(surveyPayload);

      console.log("[SURVEY-MODAL] Survey created successfully:", response);

      setSuccessMessage(`Survey "${surveyTitle}" created successfully!`);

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
    setDescription("");
    setStartDate("");
    setEndDate("");
    setUploadedImageUrls([]);
    setShowFileUpload(false);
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
          className="relative w-full max-w-[800px] transform rounded-[50px] bg-white/90 backdrop-blur-[10px] p-6 sm:p-8 lg:p-12 transition-all duration-300 ease-in-out max-h-[95vh] overflow-y-auto"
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
              Create a new survey with basic information.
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

          <div className="max-w-2xl mx-auto">
            {/* Survey Form */}
            <div className="bg-[#efe9e1] rounded-[25px] p-6 mb-8">
              {/* Survey Title */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                  Survey Title *
                </h3>
                <input
                  type="text"
                  value={surveyTitle}
                  onChange={(e) => setSurveyTitle(e.target.value)}
                  placeholder="Enter survey title"
                  className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                />
              </div>

              {/* Description */}
              <div className="mb-5">
                <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                  Description *
                </h3>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the purpose of your survey..."
                  rows={4}
                  className="w-full text-[#2C2A29]/60 text-base font-normal leading-[150%] p-4 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
                />
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                <div>
                  <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                    Start Date (Optional)
                  </h3>
                  <input
                    type="datetime-local"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>
                <div>
                  <h3 className="text-[#2C2A29] text-lg font-semibold mb-2">
                    End Date (Optional)
                  </h3>
                  <input
                    type="datetime-local"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-[#2C2A29]/60 text-base font-normal p-3 border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
                  />
                </div>
              </div>

              {/* Upload Media Section */}
              <div className="mb-8 bg-[#efe9e1] border border-[#A3A2A2] rounded-[25px] p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-[#2E7D32]/10 rounded-full flex items-center justify-center">
                      <Upload className="w-6 h-6 text-[#2E7D32]" />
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
                      maxSize={25 * 1024 * 1024}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleCreateSurvey}
                disabled={isCreating}
                className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-[60px] py-5 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
              >
                {isCreating ? "Creating Survey..." : "Create Survey"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export { AddSurveyModal };
