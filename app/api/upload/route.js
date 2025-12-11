import { getRandomImageUrlByCategory } from "@/lib/randomLinks";
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const category = formData.get("category") || "general";
    const multiple = formData.get("multiple") === "true";

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Simulate file processing delay (realistic upload experience)
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    // Generate file info
    const fileName = file.name;
    const fileSize = file.size;
    const fileType = file.type;

    // Create a realistic local file path
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const localPath = `uploads/${timestamp}-${randomId}-${fileName}`;

    // Get random image URL based on category
    const imageUrl = getRandomImageUrlByCategory(category);

    // For multiple uploads, generate additional URLs
    const additionalUrls = multiple ? [
      getRandomImageUrlByCategory(category),
      getRandomImageUrlByCategory(category),
    ] : [];

    console.log(`[UPLOAD] Simulated upload: ${fileName} (${fileSize} bytes) -> ${imageUrl}`);

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully",
      data: {
        // File info
        originalName: fileName,
        fileName: `${timestamp}-${randomId}-${fileName}`,
        fileSize: fileSize,
        fileType: fileType,

        // URLs
        imageUrl: imageUrl,
        localPath: localPath,
        thumbnailUrl: imageUrl + "&w=200&h=200", // Thumbnail version

        // Additional data for multiple uploads
        ...(multiple && {
          additionalUrls: additionalUrls,
          gallery: [imageUrl, ...additionalUrls]
        }),

        // Metadata
        uploadedAt: new Date().toISOString(),
        category: category,
        id: randomId
      }
    });

  } catch (error) {
    console.error("[UPLOAD] Error processing upload:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Upload processing failed",
        message: error.message
      },
      { status: 500 }
    );
  }
}

// Handle multiple file uploads
export async function PUT(req) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files");
    const category = formData.get("category") || "general";

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "No files uploaded" },
        { status: 400 }
      );
    }

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200));

    const uploadedFiles = files.map((file, index) => {
      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 15);
      const imageUrl = getRandomImageUrlByCategory(category);

      return {
        id: `${randomId}-${index}`,
        originalName: file.name,
        fileName: `${timestamp}-${randomId}-${file.name}`,
        fileSize: file.size,
        fileType: file.type,
        imageUrl: imageUrl,
        thumbnailUrl: imageUrl + "&w=200&h=200",
        localPath: `uploads/${timestamp}-${randomId}-${file.name}`,
        uploadedAt: new Date().toISOString(),
        category: category
      };
    });

    console.log(`[UPLOAD] Simulated multiple upload: ${files.length} files`);

    return NextResponse.json({
      success: true,
      message: `${files.length} files uploaded successfully`,
      data: {
        files: uploadedFiles,
        count: uploadedFiles.length,
        gallery: uploadedFiles.map(f => f.imageUrl)
      }
    });

  } catch (error) {
    console.error("[UPLOAD] Error processing multiple uploads:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Multiple upload processing failed",
        message: error.message
      },
      { status: 500 }
    );
  }
}

// Get random image (for testing/demo purposes)
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || 'general';
  const count = parseInt(searchParams.get('count') || '1');

  if (count === 1) {
    return NextResponse.json({
      success: true,
      data: {
        imageUrl: getRandomImageUrlByCategory(category),
        category: category
      }
    });
  } else {
    const urls = [];
    for (let i = 0; i < Math.min(count, 10); i++) {
      urls.push(getRandomImageUrlByCategory(category));
    }

    return NextResponse.json({
      success: true,
      data: {
        imageUrls: urls,
        count: urls.length,
        category: category
      }
    });
  }
}
