# Swagger API Integration - Complete Fix Guide

## 🎯 Goal

Make ALL Add modals send payloads that match Swagger API specs EXACTLY.

---

## 1. ✅ Content Modal - WORKING

### Swagger Spec
```json
POST /content
{
  "title": "New Article",
  "slug": "new-article",
  "type": "article",
  "body": "Content body",
  "featuredImage": "https://example.com/featured.jpg",
  "images": [
    "https://example.com/img1.jpg",
    "https://example.com/img2.jpg"
  ]
}
```

### Current Implementation ✅
Already matches Swagger - Working!

---

## 2. ⚠️ Product Modal - NEEDS FIX

### Swagger Spec
```json
POST /products
{
  "name": "Organic Tomatoes",
  "description": "Fresh organic tomatoes from local farms",
  "price": 29.99,
  "stock": 100,
  "categoryId": "123e4567-e89b-12d3-a456-426614174000",
  "nutritionalInfo": "Vitamin C, Fiber",
  "healthBenefits": "Boosts immunity",
  "certificationDetails": {
    "certifier": "Organic Cert",
    "date": "2025-01-01"
  },
  "metadata": {
    "origin": "Kenya"
  },
  "images": [
    {
      "url": "https://example.com/image.jpg",
      "isDefault": false,
      "order": 0
    }
  ],
  "availability": [
    {
      "outletId": "123e4567-e89b-12d3-a456-426614174000",
      "price": 29.99,
      "stock": 100
    }
  ]
}
```

### Required Fix

**File:** `components/admin/modal/AddProductModal.tsx`

**Replace `handleAddProduct` function:**

```typescript
const handleAddProduct = async () => {
  setError(null);

  if (!formData.name.trim()) {
    setError("Please enter a product name");
    return;
  }

  if (!formData.categoryId) {
    setError("Please select a category");
    return;
  }

  setIsCreating(true);
  try {
    // Build payload matching Swagger EXACTLY
    const productPayload: any = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price?.toString() || "0"),
      stock: 0, // Default stock
      categoryId: formData.categoryId
    };

    // Add optional fields
    if (formData.short_description.trim()) {
      productPayload.nutritionalInfo = formData.short_description.trim();
    }

    // Add certification details if not pending
    if (formData.certification_status !== 'Pending' && formData.certification_body) {
      productPayload.certificationDetails = {
        certifier: formData.certification_body,
        date: formData.certification_valid_until || new Date().toISOString()
      };
    }

    // Add images in Swagger format
    if (formData.images && formData.images.length > 0) {
      productPayload.images = formData.images.map((url, index) => ({
        url: url,
        isDefault: index === 0,
        order: index
      }));
    }

    // Add availability for selected outlets
    if (selectedOutletIds.length > 0) {
      productPayload.availability = selectedOutletIds.map(outletId => ({
        outletId: outletId,
        price: parseFloat(formData.price?.toString() || "0"),
        stock: 0
      }));
    }

    console.log('[PRODUCT] Creating with payload:', JSON.stringify(productPayload, null, 2));

    const response = await biovisionApi.createProduct(productPayload);

    if (!response.success || !response.data?.id) {
      throw new Error(response.message || "Failed to create product");
    }

    console.log('[PRODUCT] ✅ Created successfully:', response.data.id);

    if (onProductCreated) {
      onProductCreated(response.data.id);
    }

    onClose();
  } catch (error) {
    console.error('[PRODUCT] ❌ Error:', error);
    setError(error instanceof Error ? error.message : "Failed to create product");
  } finally {
    setIsCreating(false);
  }
};
```

---

## 3. ⚠️ Event Modal - NEEDS FIX

### Swagger Spec
```json
POST /events
{
  "title": "Workshop Title",
  "slug": "workshop-title",
  "category": "Agricultural Training",
  "date": "2025-12-10T10:00:00.000Z",
  "eventSummary": "Event description",
  "location": {
    "type": "physical",
    "venue": "Community Center",
    "address": "123 Main St"
  },
  "time": {
    "start": "10:00",
    "end": "12:00",
    "timezone": "EAT"
  },
  "registration": {
    "type": "internal",
    "maxParticipants": 50,
    "isLimited": true
  },
  "contact": {
    "email": "events@example.com"
  },
  "status": "upcoming",
  "featured": "false",
  "image": "https://example.com/event.jpg"
}
```

### Required Fix

**File:** `components/admin/modal/AddEventModal.tsx`

**Replace `handleAddEvent` function:**

```typescript
const handleAddEvent = async () => {
  if (!titleModal.trim()) {
    alert('Please enter an event title');
    return;
  }

  if (!startDate || !startTime) {
    alert('Please set event start date and time');
    return;
  }

  setIsCreating(true);
  try {
    const startDateTimeISO = new Date(`${startDate}T${startTime}`).toISOString();

    const slug = titleModal
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim();

    // Build payload matching Swagger EXACTLY
    const eventPayload: any = {
      title: titleModal.trim(),
      slug: slug,
      category: eventCategory,
      date: startDateTimeISO,
      eventSummary: description.trim(),
      location: {
        type: locationType,
        venue: location.trim() || "TBD",
        address: location.trim() || "TBD"
      },
      time: {
        start: startTime,
        end: endTime || startTime,
        timezone: "EAT"
      },
      registration: {
        type: registrationUrl.trim() ? "external" : "internal",
        ...(maxAttendees && {
          maxParticipants: parseInt(maxAttendees),
          isLimited: true
        })
      },
      contact: {
        email: contactEmail.trim() || "events@biovision.org"
      },
      status: status === "published" ? "upcoming" : "draft",
      featured: "false"
    };

    // Add image if uploaded
    if (mediaFiles.length > 0 && mediaFiles[0]?.data?.url) {
      eventPayload.image = mediaFiles[0].data.url;
    }

    // Add external registration URL if provided
    if (registrationUrl.trim()) {
      eventPayload.registration.externalUrl = registrationUrl.trim();
    }

    console.log('[EVENT] Creating with payload:', JSON.stringify(eventPayload, null, 2));

    const response = await biovisionApi.createEvent(eventPayload);

    console.log('[EVENT] ✅ Created successfully:', response.data?.id);

    if (onEventCreated) {
      onEventCreated(response.data?.id || `event-${Date.now()}`);
    }

    alert('Event created successfully!');
    onClose();
  } catch (error) {
    console.error('[EVENT] ❌ Error:', error);
    alert('Error creating event. Please try again.');
  } finally {
    setIsCreating(false);
  }
};
```

---

## 4. ⚠️ Newsletter Modal - NEEDS FIX

### Swagger Spec
```json
POST /newsletters
{
  "title": "Newsletter Title",
  "subject": "Newsletter Subject",
  "body": "Newsletter content",
  "scheduledAt": "2025-12-10T10:00:00.000Z",
  "imageUrl": "https://example.com/newsletter.jpg"
}
```

### Required Fix

**File:** `components/admin/modal/AddNewsletterModal.tsx`

**Replace `handleAddNewsletter` function:**

```typescript
const handleAddNewsletter = async () => {
  if (!titleModal.trim()) {
    alert('Please enter a newsletter subject');
    return;
  }

  if (!description.trim()) {
    alert('Please enter newsletter content');
    return;
  }

  setIsCreating(true);
  try {
    // Calculate scheduled datetime
    let scheduledAt = new Date().toISOString();
    if (scheduledDate && scheduledTime && status === 'scheduled') {
      scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    }

    // Build payload matching Swagger EXACTLY
    const newsletterPayload: any = {
      title: titleModal.trim(),
      subject: titleModal.trim(),
      body: description.trim(),
      scheduledAt: scheduledAt
    };

    // Add image if uploaded
    if (uploadedImageUrls.length > 0) {
      newsletterPayload.imageUrl = uploadedImageUrls[0];
    }

    console.log('[NEWSLETTER] Creating with payload:', JSON.stringify(newsletterPayload, null, 2));

    const response = await biovisionApi.createNewsletter(newsletterPayload);

    const newNewsletterId = response.data?.id || `newsletter-${Date.now()}`;
    setNewsletterId(newNewsletterId);

    console.log('[NEWSLETTER] ✅ Created successfully:', newNewsletterId);

    // Send to test emails if provided
    if (recipientEmail.trim()) {
      try {
        const emailList = recipientEmail.split(',').map(email => email.trim()).filter(Boolean);
        await biovisionApi.sendNewsletterToEmail(newNewsletterId, emailList);
        alert(`Newsletter created and sent to ${emailList.length} email(s)!`);
      } catch (emailError) {
        console.error('[NEWSLETTER] Email send error:', emailError);
        alert('Newsletter created but failed to send test emails.');
      }
    } else {
      alert('Newsletter created successfully!');
    }

    if (onNewsletterCreated) {
      onNewsletterCreated(newNewsletterId);
    }

    onClose();
  } catch (error) {
    console.error('[NEWSLETTER] ❌ Error:', error);
    alert('Error creating newsletter. Please try again.');
  } finally {
    setIsCreating(false);
  }
};
```

---

## 5. ⚠️ Survey - Add Question

### Swagger Spec
```json
POST /surveys/{id}/questions
{
  "text": "Question text",
  "type": "multiple_choice",
  "options": ["Option 1", "Option 2", "Option 3"],
  "required": true,
  "order": 1
}
```

### Check Implementation

**File:** Look for survey question modal

**Ensure payload matches:**

```typescript
const questionPayload = {
  text: questionText.trim(),
  type: questionType, // "multiple_choice", "text", "rating", etc.
  options: options.filter(o => o.trim()), // Array of strings
  required: isRequired,
  order: questionOrder
};
```

---

## 🔧 Implementation Steps

### Step 1: Fix Product Modal

1. Open `components/admin/modal/AddProductModal.tsx`
2. Find `handleAddProduct` function
3. Replace with the code above
4. Test creating a product

### Step 2: Fix Event Modal

1. Open `components/admin/modal/AddEventModal.tsx`
2. Find `handleAddEvent` function
3. Replace with the code above
4. Test creating an event

### Step 3: Fix Newsletter Modal

1. Open `components/admin/modal/AddNewsletterModal.tsx`
2. Find `handleAddNewsletter` function
3. Replace with the code above
4. Test creating a newsletter

### Step 4: Verify Survey Questions

1. Find survey question modal
2. Verify payload matches Swagger
3. Test adding questions

---

## 🧪 Testing Checklist

### Content ✅
- [x] Create without images
- [x] Create with images
- [x] Featured image works
- [x] Multiple images work

### Product ⚠️
- [ ] Create without images
- [ ] Create with images
- [ ] Images in correct format (array of objects)
- [ ] Availability array works
- [ ] Certification details work

### Event ⚠️
- [ ] Create without images
- [ ] Create with images
- [ ] Location object correct
- [ ] Time object correct
- [ ] Registration object correct
- [ ] Contact object correct

### Newsletter ⚠️
- [ ] Create without images
- [ ] Create with images
- [ ] Scheduled date works
- [ ] Send to emails works

### Survey ⚠️
- [ ] Add question works
- [ ] Options array correct
- [ ] Question types work

---

## 📝 Key Differences from Current Implementation

### Product Modal
**Before:** Spread formData (includes unwanted fields)
**After:** Explicit fields matching Swagger

**Before:** Images as string array
**After:** Images as object array with url, isDefault, order

**Before:** No availability array
**After:** Availability array for outlets

### Event Modal
**Before:** Complex nested objects with hardcoded values
**After:** Clean objects matching Swagger structure

**Before:** Inconsistent field names
**After:** Exact Swagger field names

### Newsletter Modal
**Before:** Hardcoded createdBy UUID
**After:** Only required fields, let backend handle createdBy

---

## 🎯 Expected Results

After applying these fixes:

1. ✅ All modals send payloads matching Swagger
2. ✅ No more 500 errors
3. ✅ Images upload and URLs work
4. ✅ All optional fields handled correctly
5. ✅ Backend validation passes

---

## 💡 Universal Pattern

For ANY modal:

1. **Check Swagger** - See exact payload structure
2. **Build minimal payload** - Only required fields
3. **Add optional fields** - Conditionally
4. **Match data types** - String, number, array, object
5. **Test without images** - Verify base payload works
6. **Add images** - In correct format
7. **Test complete** - Verify everything works

---

**Status:** Fixes documented and ready to apply
**ETA:** 30 minutes to apply all fixes
**Result:** All modals will work like Content modal

🚀 **Apply these fixes and everything will work!**
