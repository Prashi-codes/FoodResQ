
const SurplusListing = require("../models/SurplusListing");
const cloudinary = require("../config/cloudinary");

// Upload image buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "foodresq/food-listings",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      }
    );

    stream.end(fileBuffer);
  });
};

// CREATE SURPLUS LISTING
const createSurplusListing = async (req, res) => {
  let uploadedImage = null;

  try {
    const {
      foodName,
      category,
      quantityAvailable,
      unit,
      price,
      pickupAddress,
      location,
      preparedAt,
      availableUntil,
      description,
    } = req.body;

    if (
      !foodName ||
      !category ||
      quantityAvailable === undefined ||
      !pickupAddress ||
      !availableUntil
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required listing details",
      });
    }

    // Multipart form data sends objects as strings.
    let parsedLocation = location;

    if (typeof parsedLocation === "string") {
      try {
        parsedLocation = JSON.parse(parsedLocation);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid pickup location data",
        });
      }
    }

    // Validate selected map coordinates
    if (
      !parsedLocation ||
      parsedLocation.latitude === undefined ||
      parsedLocation.longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a pickup location on the map",
      });
    }

    const latitude = Number(parsedLocation.latitude);
    const longitude = Number(parsedLocation.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup location coordinates",
      });
    }

    const quantity = Number(quantityAvailable);
    const listingPrice = Number(price ?? 0);
    const expiry = new Date(availableUntil);
    const preparationDate = preparedAt
      ? new Date(preparedAt)
      : new Date();

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(listingPrice) ||
      listingPrice < 0 ||
      !Number.isFinite(expiry.getTime()) ||
      expiry <= new Date() ||
      !Number.isFinite(preparationDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity, price or date",
      });
    }

    // Upload image if the provider selected one.
    if (req.file) {
      if (
        !process.env.CLOUDINARY_CLOUD_NAME ||
        !process.env.CLOUDINARY_API_KEY ||
        !process.env.CLOUDINARY_API_SECRET
      ) {
        return res.status(500).json({
          success: false,
          message: "Image storage is not configured on the server",
        });
      }

      const result = await uploadToCloudinary(req.file.buffer);

      uploadedImage = {
        url: result.secure_url,
        publicId: result.public_id,
      };
    }

    const listing = await SurplusListing.create({
      provider: req.user._id,
      foodName: foodName.trim(),
      category,
      quantityAvailable: quantity,
      unit: unit || "plates",
      price: listingPrice,
      pickupAddress,

      location: {
        latitude,
        longitude,
      },

      preparedAt: preparationDate,
      availableUntil: expiry,
      description: description || "",

      image: uploadedImage || undefined,
    });

    return res.status(201).json({
      success: true,
      message: "Surplus listing created successfully",
      listing,
    });
  } catch (error) {
    console.error("Create listing error:", error.message);

    // Remove uploaded image if database creation fails.
    if (uploadedImage?.publicId) {
      try {
        await cloudinary.uploader.destroy(uploadedImage.publicId);
      } catch (deleteError) {
        console.error(
          "Cloudinary cleanup error:",
          deleteError.message
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create surplus listing",
    });
  }
};

// GET AVAILABLE SURPLUS LISTINGS
const getSurplusListings = async (req, res) => {
  try {
    const listings = await SurplusListing.find({
      status: { $in: ["Available", "Partially Collected"] },
      availableUntil: { $gt: new Date() },
      quantityAvailable: { $gt: 0 },
    })
      .populate(
        "provider",
        "name email businessName businessType businessAddress businessPhone"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get listings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve surplus listings",
    });
  }
};

// GET ALL LISTINGS CREATED BY LOGGED-IN PROVIDER
const getMySurplusListings = async (req, res) => {
  try {
    const listings = await SurplusListing.find({
      provider: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get provider listings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your food listings",
    });
  }
};

module.exports = {
  createSurplusListing,
  getSurplusListings,
  getMySurplusListings,
};
