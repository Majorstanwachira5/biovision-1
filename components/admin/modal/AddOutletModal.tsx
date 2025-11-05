"use client"

import { useRef, useEffect, useState } from "react";
import MediaUploader from '@/components/admin/shared/MediaUploader';
import { biovisionApi } from '@/lib/api-config';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  titleModal: string;
  setTitleModal: (title: string) => void;
  description: string;
  setDescription: (description: string) => void;
  selectedTags: string[];
  toggleTag: (tag: string) => void;
  onOutletCreated?: (outletId: string) => void;
}

const tags = [
  "Restaurant", "Cafe", "Fast Food", "Bakery", "Grocery Store", "Supermarket", 
  "Pharmacy", "Retail Shop", "Service Center", "Market", "Mall", "Plaza"
];

export default function AddOutletModal ({
  isOpen,
  onClose,
  titleModal,
  setTitleModal,
  description,
  setDescription,
  selectedTags,
  toggleTag,
  onOutletCreated
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [uploadedMediaIds, setUploadedMediaIds] = useState<string[]>([]);
  const [outletId, setOutletId] = useState<string | undefined>();
  const [isCreating, setIsCreating] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  
  // Additional outlet-specific form fields
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [outletType, setOutletType] = useState('restaurant');
  const [status, setStatus] = useState<'active' | 'pending' | 'inactive'>('active');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Validation functions
  const validatePhone = (phoneNumber: string): boolean => {
    if (!phoneNumber.trim()) return true; // Phone is optional
    // Kenyan phone number validation (supports +254, 254, or 07/01 formats)
    const phoneRegex = /^(\+?254|0)?([17]\d{8})$/;
    return phoneRegex.test(phoneNumber.replace(/\s+/g, ''));
  };

  const validateEmail = (emailAddress: string): boolean => {
    if (!emailAddress.trim()) return true; // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(emailAddress);
  };

  // Get current location coordinates
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser');
      return;
    }

    setIsGettingLocation(true);
    setLocationError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setLatitude(lat);
        setLongitude(lng);
        setIsGettingLocation(false);
        console.log('Location obtained:', { lat, lng });
      },
      (error) => {
        setIsGettingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError('Location access denied. Please enable location permissions.');
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            setLocationError('Location request timed out.');
            break;
          default:
            setLocationError('An unknown error occurred while getting location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscapeKey);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = '';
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

  const handleMediaUploadComplete = (mediaIds: string[], mediaPaths: string[]) => {
    console.log('Outlet media uploaded successfully:', { mediaIds, mediaPaths });
    setUploadedMediaIds(prev => [...prev, ...mediaIds]);
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    if (value && !validatePhone(value)) {
      setPhoneError('Please enter a valid phone number (e.g., +254712345678, 0712345678)');
    } else {
      setPhoneError('');
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (value && !validateEmail(value)) {
      setEmailError('Please enter a valid email address');
    } else {
      setEmailError('');
    }
  };

  const handleAddOutlet = async () => {
    if (!titleModal.trim()) {
      alert('Please enter an outlet name');
      return;
    }

    if (!phone.trim()) {
      alert('Please enter a contact phone number');
      return;
    }

    if (!email.trim()) {
      alert('Please enter a contact email address');
      return;
    }

    // Validate phone and email before submission
    if (!validatePhone(phone)) {
      alert('Please enter a valid phone number');
      return;
    }

    if (!validateEmail(email)) {
      alert('Please enter a valid email address');
      return;
    }

    setIsCreating(true);
    try {
      // Map to BioVision API format - only send required and allowed fields
      const outletPayload = {
        name: titleModal.trim(),
        region: 'Kenya',
        contactPhone: phone.trim(),
        contactEmail: email.trim()
      };
      
      // Add optional fields only if they have values
      if (address.trim()) {
        outletPayload.address = address.trim();
      }
      if (description.trim()) {
        outletPayload.description = description.trim();
      }
      if (latitude) {
        outletPayload.latitude = parseFloat(latitude);
      }
      if (longitude) {
        outletPayload.longitude = parseFloat(longitude);
      }
      if (outletType) {
        outletPayload.type = outletType;
      }
      if (status) {
        outletPayload.status = status;
      }

      console.log('Creating outlet with BioVision API:', outletPayload);
      const response = await biovisionApi.createOutlet(outletPayload);
      
      const newOutletId = response.data?.id || response.id || `outlet-${Date.now()}`;
      setOutletId(newOutletId);
      console.log('Outlet created successfully:', response);
      
      if (onOutletCreated) {
        onOutletCreated(newOutletId);
      }
      
      alert('Outlet created successfully!');
      onClose();
    } catch (error) {
      console.error('Error creating outlet:', error);
      alert('Error creating outlet. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const resetForm = () => {
    setUploadedMediaIds([]);
    setOutletId(undefined);
    setShowFileUpload(false);
    setAddress('');
    setPhone('');
    setEmail('');
    setWebsite('');
    setLatitude('');
    setLongitude('');
    setOutletType('restaurant');
    setStatus('active');
    setPhoneError('');
    setEmailError('');
  };

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackgroundClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleModalContentClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={handleBackgroundClick}
    >
      
      {/* Background overlay */}
      <div className="fixed inset-0 bg-black/50 transition-opacity duration-300 ease-in-out"></div>

      {/* Modal container */}
      <div 
        className="relative z-10 w-full max-w-[1000px] max-h-[85vh]"
        onClick={handleModalContentClick}
      >
        {/* Modal content */}
        <div
          ref={modalRef}
          className="relative w-full rounded-[30px] bg-white/95 backdrop-blur-[10px] transition-all duration-300 ease-in-out shadow-2xl"
          style={{
            opacity: isOpen ? 1 : 0,
            transform: isOpen ? 'scale(1)' : 'scale(0.95)'
          }}
        >
          {/* Scrollable content area */}
          <div 
            className="max-h-[85vh] overflow-y-auto p-4 sm:p-6"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: '#D1D5DB #F3F4F6'
            }}
          >
          {/* Back Button */}
          <div className="flex items-start gap-4 mb-3">
            <button 
              onClick={onClose}
              className="flex w-10 h-10 items-center justify-center rounded-full border border-[#2C2A29]/40 hover:bg-gray-50 transition-colors"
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
          <div className="flex flex-col items-start gap-1 mb-3">
            <h1 className="text-[#2C2A29] text-xl sm:text-2xl font-bold leading-normal tracking-[-0.6px]">
              Add Outlet
            </h1>
            <p className="text-[#2C2A29]/70 text-sm sm:text-base font-normal leading-[150%]">
              Add, edit, and manage outlet locations here.
            </p>
          </div>

          {/* Outlet Name Input */}
          <div className="w-full mb-3">
            <input
              type="text"
              value={titleModal}
              onChange={(e) => setTitleModal(e.target.value)}
              placeholder="Outlet Name"
              className="w-full text-[#2C2A29]/60 text-lg sm:text-xl font-bold leading-normal tracking-[-0.6px] p-3 text-center border border-[#2C2A29]/40 rounded-[15px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
            />
          </div>

          {/* Contact Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <h3 className="text-[#2C2A29] text-base font-semibold mb-1">📍 Address</h3>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Full address of the outlet..."
                rows={2}
                className="w-full text-[#2C2A29]/60 text-sm font-normal leading-[150%] p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
              />
            </div>
            <div className="space-y-2">
              <div>
                <h3 className="text-[#2C2A29] text-base font-semibold mb-1">📞 Phone</h3>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="Phone number (e.g., +254712345678)"
                  className={`w-full text-[#2C2A29]/60 text-sm font-normal p-2 border rounded-[10px] focus:outline-none focus:ring-2 focus:border-transparent placeholder:text-[#2C2A29]/60 ${
                    phoneError ? 'border-red-400 focus:ring-red-500' : 'border-[#2C2A29]/40 focus:ring-[#2E7D32]'
                  }`}
                />
                {phoneError && (
                  <p className="text-red-500 text-xs mt-1">{phoneError}</p>
                )}
              </div>
              <div>
                <h3 className="text-[#2C2A29] text-base font-semibold mb-1">✉️ Email</h3>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="Email address (e.g., outlet@example.com)"
                  className={`w-full text-[#2C2A29]/60 text-sm font-normal p-2 border rounded-[10px] focus:outline-none focus:ring-2 focus:border-transparent placeholder:text-[#2C2A29]/60 ${
                    emailError ? 'border-red-400 focus:ring-red-500' : 'border-[#2C2A29]/40 focus:ring-[#2E7D32]'
                  }`}
                />
                {emailError && (
                  <p className="text-red-500 text-xs mt-1">{emailError}</p>
                )}
              </div>
            </div>
          </div>

          {/* Website and Type */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <h3 className="text-[#2C2A29] text-base font-semibold mb-1">🌐 Website</h3>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://website.com"
                className="w-full text-[#2C2A29]/60 text-sm font-normal p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
              />
            </div>
            <div>
              <h3 className="text-[#2C2A29] text-base font-semibold mb-1">🏦 Outlet Type</h3>
              <select
                value={outletType}
                onChange={(e) => setOutletType(e.target.value)}
                className="w-full text-[#2C2A29]/60 text-sm font-normal p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
              >
                <option value="restaurant">Restaurant</option>
                <option value="cafe">Cafe</option>
                <option value="fast-food">Fast Food</option>
                <option value="bakery">Bakery</option>
                <option value="grocery">Grocery Store</option>
                <option value="supermarket">Supermarket</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          {/* Coordinates */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-[#2C2A29] text-base font-semibold">📍 Location Coordinates</h3>
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={isGettingLocation}
                className="flex items-center gap-2 px-3 py-1.5 bg-[#2E7D32] text-white text-sm font-medium rounded-lg hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
              >
                {isGettingLocation ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Getting...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Get Current Location
                  </>
                )}
              </button>
            </div>
            
            {locationError && (
              <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{locationError}</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#2C2A29]/70 text-sm mb-1">🌍 Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="e.g. -1.286389"
                  className="w-full text-[#2C2A29]/60 text-sm font-normal p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                />
              </div>
              <div>
                <label className="block text-[#2C2A29]/70 text-sm mb-1">🗺️ Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="e.g. 36.817223"
                  className="w-full text-[#2C2A29]/60 text-sm font-normal p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60"
                />
              </div>
            </div>
            
            {latitude && longitude && (
              <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-green-700 text-sm">
                  ✅ Location coordinates captured: {latitude}, {longitude}
                </p>
              </div>
            )}
          </div>

          {/* Status Selection */}
          <div className="mb-3">
            <h3 className="text-[#2C2A29] text-base font-semibold mb-1">✅ Status</h3>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'active' | 'pending' | 'inactive')}
              className="w-full text-[#2C2A29]/60 text-sm font-normal p-2 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent"
            >
              <option value="active">Active</option>
              <option value="pending">Pending Verification</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Choose a Tag */}
          <div className="mb-3">
            <h2 className="text-[#2C2A29] text-lg font-bold leading-normal tracking-[-0.4px] mb-2">
              Choose Category Tags
            </h2>
            <div className="flex flex-wrap gap-2 min-h-[50px] items-start content-start">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`text-sm font-normal leading-[150%] px-4 py-1.5 rounded-[30px] cursor-pointer transition-colors ${
                    selectedTags.includes(tag)
                      ? "bg-[#2E7D32] text-[#FDFBF6]"
                      : "bg-[#2E7D32]/10 text-[#2C2A29] hover:bg-[#2E7D32]/20"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Write a brief description */}
          <div className="mb-3">
            <h2 className="text-[#2C2A29] text-lg font-bold leading-normal tracking-[-0.4px] mb-2">
              Description
            </h2>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a brief description of the outlet..."
              rows={3}
              className="w-full text-[#2C2A29]/60 text-base font-normal leading-[150%] p-3 border border-[#2C2A29]/40 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2E7D32] focus:border-transparent placeholder:text-[#2C2A29]/60 resize-none"
            />
          </div>

          {/* Choose Certifications */}
          <div className="border border-[#A3A2A2] rounded-[15px] p-4 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-[60px] h-[60px] flex-shrink-0">
                  <svg
                    width="60"
                    height="60"
                    viewBox="0 0 94 94"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-0 top-0"
                  >
                    <circle
                      cx="47"
                      cy="47"
                      r="46"
                      fill="white"
                      stroke="#D9D9D9"
                      strokeWidth="2"
                    />
                  </svg>
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 48 48"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-[15px] top-[15px]"
                  >
                    <path
                      d="M24 25.5C24 25.8978 23.842 26.2794 23.5607 26.5607C23.2794 26.842 22.8978 27 22.5 27H13.5C13.1022 27 12.7206 26.842 12.4393 26.5607C12.158 26.2794 12 25.8978 12 25.5C12 25.1022 12.158 24.7206 12.4393 24.4393C12.7206 24.158 13.1022 24 13.5 24H22.5C22.8978 24 23.2794 24.158 23.5607 24.4393C23.842 24.7206 24 25.1022 24 25.5ZM22.5 18H13.5C13.1022 18 12.7206 18.158 12.4393 18.4393C12.158 18.7206 12 19.1022 12 19.5C12 19.8978 12.158 20.2794 12.4393 20.5607C12.7206 20.842 13.1022 21 13.5 21H22.5C22.8978 21 23.2794 20.842 23.5607 20.5607C23.842 20.2794 24 19.8978 24 19.5C24 19.1022 23.842 18.7206 23.5607 18.4393C23.2794 18.158 22.8978 18 22.5 18ZM43.5 30.2756V42C43.5024 42.2644 43.4348 42.5248 43.3041 42.7547C43.1734 42.9846 42.9843 43.1759 42.7559 43.3092C42.5274 43.4424 42.2678 43.5129 42.0034 43.5135C41.7389 43.5141 41.479 43.4447 41.25 43.3125L36.75 40.7362L32.25 43.3125C32.021 43.4447 31.7611 43.5141 31.4966 43.5135C31.2322 43.5129 30.9726 43.4424 30.7441 43.3092C30.5157 43.1759 30.3266 42.9846 30.1959 42.7547C30.0652 42.5248 29.9976 42.2644 30 42V37.5H7.5C6.70435 37.5 5.94129 37.1839 5.37868 36.6213C4.81607 36.0587 4.5 35.2956 4.5 34.5V10.5C4.5 9.70435 4.81607 8.94129 5.37868 8.37868C5.94129 7.81607 6.70435 7.5 7.5 7.5H40.5C41.2957 7.5 42.0587 7.81607 42.6213 8.37868C43.1839 8.94129 43.5 9.70435 43.5 10.5V16.2244C44.4482 17.1324 45.2028 18.223 45.7183 19.4304C46.2338 20.6378 46.4996 21.9371 46.4996 23.25C46.4996 24.5629 46.2338 25.8622 45.7183 27.0696C45.2028 28.277 44.4482 29.3676 43.5 30.2756ZM30 34.5V30.2756C28.3654 28.6992 27.3323 26.6016 27.0791 24.3448C26.8259 22.0881 27.3683 19.8137 28.6129 17.9142C29.8575 16.0147 31.7261 14.6092 33.8962 13.9402C36.0664 13.2713 38.402 13.3808 40.5 14.25V10.5H7.5V34.5H30ZM40.5 32.25C39.3121 32.7463 38.0374 33.0019 36.75 33.0019C35.4626 33.0019 34.1879 32.7463 33 32.25V39.4163L36 37.6987C36.2267 37.5692 36.4833 37.501 36.7444 37.501C37.0055 37.501 37.2621 37.5692 37.4888 37.6987L40.4888 39.4163L40.5 32.25ZM43.5 23.25C43.5 21.915 43.1041 20.6099 42.3624 19.4999C41.6207 18.3899 40.5665 17.5247 39.3331 17.0138C38.0997 16.5029 36.7425 16.3692 35.4331 16.6297C34.1238 16.8901 32.921 17.533 31.977 18.477C31.033 19.421 30.3901 20.6238 30.1297 21.9331C29.8692 23.2425 30.0029 24.5997 30.5138 25.8331C31.0247 27.0665 31.8899 28.1207 32.9999 28.8624C34.1099 29.6041 35.415 30 36.75 30C37.6364 30 38.5142 29.8254 39.3331 29.4862C40.1521 29.147 40.8962 26.6498 41.523 28.023C42.1498 27.3962 42.647 26.6521 42.9862 25.8331C43.3254 25.0142 43.5 24.1364 43.5 23.25Z"
                      fill="#2E7D32"
                    />
                  </svg>
                </div>
                <h3 className="text-[#2C2A29] text-lg font-medium leading-normal">
                  Choose Certifications
                </h3>
              </div>
              <button className="flex w-8 h-8 items-center justify-center rounded-full border border-[#2C2A29]/40 flex-shrink-0 hover:bg-gray-50 transition-colors">
                <svg
                  width="14"
                  height="8"
                  viewBox="0 0 14 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12.2929 0.292893C12.6834 -0.0976311 13.3164 -0.0976311 13.707 0.292893C14.0975 0.683417 14.0975 1.31643 13.707 1.70696L7.70696 7.70696C7.31643 8.09748 6.68342 8.09748 6.29289 7.70696L0.292893 1.70696C-0.0976311 1.31643 -0.0976311 0.683417 0.292893 0.292893C0.683417 -0.0976311 1.31643 -0.0976311 1.70696 0.292893L6.99992 5.58586L12.2929 0.292893Z"
                    fill="#2C2A29"
                    fillOpacity="0.4"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Upload Images */}
          <div className="mb-4 border border-[#A3A2A2] rounded-[15px] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative w-[60px] h-[60px] flex-shrink-0">
                  <svg
                    width="60"
                    height="60"
                    viewBox="0 0 94 94"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-0 top-0"
                  >
                    <circle
                      cx="47"
                      cy="47"
                      r="46"
                      fill="white"
                      stroke="#D9D9D9"
                      strokeWidth="2"
                    />
                  </svg>
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 46 46"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute left-[15px] top-[15px]"
                  >
                    <path
                      d="M14.2991 37.0685H10.619C4.984 36.666 2.4541 32.3343 2.4541 28.4818C2.4541 24.6293 4.98403 20.2785 10.5232 19.8951C11.309 19.8185 11.999 20.4318 12.0565 21.2368C12.114 22.0226 11.5199 22.7126 10.7149 22.7701C6.9966 23.0385 5.3291 25.8368 5.3291 28.501C5.3291 31.1651 6.9966 33.9635 10.7149 34.2318H14.2991C15.0849 34.2318 15.7366 34.8835 15.7366 35.6693C15.7366 36.4551 15.0849 37.0685 14.2991 37.0685Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M31.9502 37.0687C31.9119 37.0687 31.8927 37.0687 31.8544 37.0687C31.0686 37.0687 30.3403 36.4171 30.3403 35.6312C30.3403 34.8071 30.9536 34.1937 31.7586 34.1937C34.1161 34.1937 36.2244 33.3696 37.8728 31.8937C40.8628 29.2871 41.0544 25.5304 40.2494 22.8854C39.4444 20.2596 37.2019 17.2504 33.2919 16.7712C32.6594 16.6946 32.161 16.2154 32.046 15.5829C31.2794 10.9829 28.8069 7.80125 25.0503 6.65125C21.1786 5.44375 16.6552 6.63208 13.8377 9.58374C11.0969 12.4396 10.4644 16.4454 12.0552 20.8538C12.3236 21.6013 11.9403 22.4254 11.1928 22.6937C10.4453 22.9621 9.6211 22.5787 9.35277 21.8312C7.41694 16.4262 8.29862 11.2512 11.7678 7.60958C15.3136 3.89125 21.0061 2.4154 25.8936 3.9104C30.3786 5.2904 33.541 8.98957 34.691 14.1262C38.601 15.0079 41.7444 17.9788 42.9902 22.0804C44.3511 26.5463 43.1244 31.1463 39.7703 34.0596C37.6428 35.9762 34.8636 37.0687 31.9502 37.0687Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M23.0003 42.7038C19.1478 42.7038 15.5445 40.6529 13.5704 37.3371C13.3595 37.0113 13.1487 36.6279 12.9762 36.2063C12.3245 34.8454 11.9795 33.2929 11.9795 31.6829C11.9795 25.6071 16.9245 20.6621 23.0003 20.6621C29.0762 20.6621 34.0212 25.6071 34.0212 31.6829C34.0212 33.3121 33.6762 34.8454 32.9862 36.2638C32.8329 36.6279 32.622 37.0113 32.392 37.3754C30.4562 40.6529 26.8528 42.7038 23.0003 42.7038ZM23.0003 23.5371C18.5153 23.5371 14.8545 27.1979 14.8545 31.6829C14.8545 32.8713 15.1037 33.9829 15.5828 34.9988C15.7362 35.3246 15.8703 35.5929 16.0236 35.8421C17.4803 38.3146 20.1445 39.8288 22.9811 39.8288C25.8178 39.8288 28.482 38.3146 29.9195 35.8804C30.092 35.5929 30.2454 35.3246 30.3604 35.0563C30.8779 34.0021 31.127 32.8904 31.127 31.7021C31.1461 27.1979 27.4853 23.5371 23.0003 23.5371Z"
                      fill="#2E7D32"
                    />
                    <path
                      d="M21.9074 35.0183C21.5432 35.0183 21.1791 34.8841 20.8916 34.5966L18.994 32.6991C18.4382 32.1433 18.4382 31.2233 18.994 30.6674C19.5499 30.1116 20.4699 30.1116 21.0257 30.6674L21.9458 31.5874L25.0124 28.7508C25.6066 28.2141 26.5074 28.2524 27.044 28.8274C27.5807 29.4024 27.5424 30.3224 26.9674 30.8591L22.8849 34.6349C22.5974 34.8841 22.2524 35.0183 21.9074 35.0183Z"
                      fill="#2E7D32"
                    />
                  </svg>
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[#2C2A29] text-lg font-medium leading-normal">
                    Upload images
                  </h3>
                  <p className="text-[#2C2A29]/60 text-sm font-medium leading-normal">
                    Select and upload outlet images
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowFileUpload(!showFileUpload)}
                className="flex w-8 h-8 items-center justify-center rounded-full border border-[#2C2A29]/40 flex-shrink-0 hover:bg-gray-50 transition-colors"
              >
                <svg
                  width="14"
                  height="8"
                  viewBox="0 0 14 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{
                    transform: showFileUpload ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.3s ease-in-out'
                  }}
                >
                  <path
                    d="M12.2929 0.292893C12.6834 -0.0976311 13.3164 -0.0976311 13.707 0.292893C14.0975 0.683417 14.0975 1.31643 13.707 1.70696L7.70696 7.70696C7.31643 8.09748 6.68342 8.09748 6.29289 7.70696L0.292893 1.70696C-0.0976311 1.31643 -0.0976311 0.683417 0.292893 0.292893C0.683417 -0.0976311 1.31643 -0.0976311 1.70696 0.292893L6.99992 5.58586L12.2929 0.292893Z"
                    fill="#2C2A29"
                    fillOpacity="0.4"
                  />
                </svg>
              </button>
            </div>
            
            {/* Media Upload Section */}
            {showFileUpload && (
              <div className="mt-4">
                <MediaUploader
                  category="outlet"
                  onUploadComplete={handleMediaUploadComplete}
                  maxFiles={8}
                  maxSizeMB={10}
                  acceptedTypes={['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']}
                  showPreview={true}
                  className="border-2 border-dashed border-[#2E7D32]/30 rounded-[15px] p-4 bg-[#2E7D32]/5"
                />
                
                {uploadedMediaIds.length > 0 && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-[10px]">
                    <p className="text-sm text-green-800 font-medium">
                      ✓ {uploadedMediaIds.length} image{uploadedMediaIds.length > 1 ? 's' : ''} uploaded successfully
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center pt-3 pb-2">
            <button 
              onClick={handleAddOutlet}
              disabled={isCreating}
              className="bg-[#2E7D32] text-[#FDFBF6] text-sm font-bold leading-normal px-8 py-3 rounded-full hover:bg-[#2E7D32]/90 transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Creating...' : 'Add Outlet'}
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
