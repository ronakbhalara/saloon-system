// Cloudinary configuration
export const CLOUDINARY_CONFIG = {
  cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dflh1fjx',
  apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY || '123456789012345',
  apiSecret: process.env.NEXT_PUBLIC_CLOUDINARY_API_SECRET || 'your_cloudinary_api_secret'
};

// Primary upload function with comprehensive error handling
export const uploadToCloudinary = async (file, fileName) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', 'invoices');

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error('Cloudinary Error:', error);
      throw new Error('Upload failed');
    }

    const data = await response.json();
    return data.secure_url;

  } catch (error) {
    console.error('Upload Error:', error);
    return null; // IMPORTANT
  }
};

// Alternative upload service (ImgBB fallback)
const uploadToAlternativeService = async (file, fileName) => {
  console.log('Using alternative upload service for:', fileName);
  
  try {
    // Convert to base64 and use ImgBB
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target.result;
      
      const formData = new FormData();
      formData.append('image', base64.split(',')[1]);
      formData.append('name', fileName);
      
      const response = await fetch('https://api.imgbb.com/1/upload?key=your_imgbb_api_key', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Alternative upload failed');
      }
      
      const result = await response.json();
      console.log('Alternative upload successful:', result.data.url);
      return result.data.url;
    };
    
    reader.readAsDataURL(file);
  } catch (error) {
    console.error('Alternative upload error:', error);
    throw error;
  }
};
