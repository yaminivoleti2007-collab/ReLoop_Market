
import { useEffect, useState } from "react";
import api from "../api";
import "./CreatingListing.css";

function CreateListing({ onBack }) {
  const initialForm = {
    category: "",
    description: "",
    composition: "",
    dimensions: "",
    quantity: "",
    unit: "kg",
    condition: "",
    location: "",
    pricePerUnit: "",
    pricingType: "FIXED"
  };

  const [formData, setFormData] = useState(initialForm);
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = selectedImages.map(file =>
      URL.createObjectURL(file)
    );

    setImagePreviews(urls);

    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(previous => ({
      ...previous,
      [name]: value,
      ...(name === "pricingType" && value === "FREE"
        ? { pricePerUnit: "0" }
        : name === "pricingType"
          ? { pricePerUnit: "" }
          : {})
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length > 5) {
      setError("You can select a maximum of 5 images.");
      e.target.value = "";
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    const invalidFile = files.find(file =>
      !validTypes.includes(file.type) ||
      file.size > 5 * 1024 * 1024
    );

    if (invalidFile) {
      setError("Use JPG, PNG or WEBP images under 5 MB each.");
      e.target.value = "";
      return;
    }

    setError("");
    setSelectedImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const price = Number(formData.pricePerUnit);
      const quantity = Number(formData.quantity);

      if (!Number.isFinite(price) || price < 0) {
        setError("Please enter a valid material price.");
        return;
      }

      if (!Number.isFinite(quantity) || quantity <= 0) {
        setError("Please enter a valid quantity.");
        return;
      }

      if (formData.pricingType === "FREE" && price !== 0) {
        setError("Free materials must have a price of ₹0.");
        return;
      }

      if (formData.pricingType !== "FREE" && price <= 0) {
        setError("Please enter a price greater than zero.");
        return;
      }

      const listingData = {
        category: formData.category,
        description: formData.description,
        composition: formData.composition,
        dimensions: formData.dimensions,
        quantity,
        unit: formData.unit,
        condition: formData.condition,
        location: formData.location,
        pricePerUnit: price,
        isPriceNegotiable: formData.pricingType === "NEGOTIABLE"
      };

      const response = await api.post("/listings", listingData);

      const listingId = response.data.id;

      for (const image of selectedImages) {
        const imageData = new FormData();

        imageData.append("listingId", listingId);
        imageData.append("file", image);

        await api.post(
          "/listing-images/upload",
          imageData,
          {
            headers: {
              "Content-Type": "multipart/form-data"
            }
          }
        );
      }

      setMessage("Material listing and images uploaded successfully!");

      setFormData(initialForm);
      setSelectedImages([]);

    } catch (err) {
      console.error("Listing creation failed:", err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Unable to create listing or upload images.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="listing-page">
      <div className="listing-container">

        <button
          type="button"
          className="back-button"
          onClick={onBack}
        >
          ← Back to Dashboard
        </button>

        <div className="listing-heading">
          <span className="listing-icon">♻️</span>
          <div>
            <h1>Create Material Listing</h1>
            <p>Give your recyclable materials a new purpose.</p>
          </div>
        </div>

        {message && (
          <div className="success-message">{message}</div>
        )}

        {error && (
          <div className="error-message">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="listing-form">

          <h3>Material Information</h3>

          <label>Material Category *</label>
          <select name="category" value={formData.category} onChange={handleChange} required>
            <option value="">Select material category</option>
            <option value="Plastic">Plastic</option>
            <option value="Paper">Paper</option>
            <option value="Metal">Metal</option>
            <option value="Glass">Glass</option>
            <option value="Textile">Textile</option>
            <option value="Wood">Wood</option>
            <option value="Rubber">Rubber</option>
            <option value="Electronic Waste">Electronic Waste</option>
            <option value="Other">Other</option>
          </select>

          <label>Description *</label>
          <textarea
            name="description"
            placeholder="Describe your material, its source and any useful details..."
            value={formData.description}
            onChange={handleChange}
            required
          />

          <label>Composition <span>(Optional)</span></label>
          <input
            name="composition"
            placeholder="Example: HDPE, Aluminium, Cotton"
            value={formData.composition}
            onChange={handleChange}
          />

          <label>Dimensions <span>(Optional)</span></label>
          <input
            name="dimensions"
            placeholder="Example: 2m x 1m, or approximate size"
            value={formData.dimensions}
            onChange={handleChange}
          />

          <div className="form-row">
            <div>
              <label>Quantity *</label>
              <input
                type="number"
                name="quantity"
                min="0.01"
                step="0.01"
                placeholder="Example: 100"
                value={formData.quantity}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Unit *</label>
              <select name="unit" value={formData.unit} onChange={handleChange} required>
                <option value="kg">Kilograms (kg)</option>
                <option value="ton">Tonnes</option>
                <option value="pieces">Pieces</option>
                <option value="litres">Litres</option>
                <option value="bundles">Bundles</option>
              </select>
            </div>
          </div>

          <label>Material Condition *</label>
          <select name="condition" value={formData.condition} onChange={handleChange} required>
            <option value="">Select condition</option>
            <option value="EXCELLENT">Excellent</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="POOR">Poor</option>
          </select>

          <label>Pickup / Material Location *</label>
          <input
            name="location"
            placeholder="Example: Vijayawada, Andhra Pradesh"
            value={formData.location}
            onChange={handleChange}
            required
          />

          <div className="pricing-section">
            <h3>Material Pricing</h3>
            <p>Set the price buyers will see for your material.</p>

            <label>Pricing Type *</label>
            <select
              name="pricingType"
              value={formData.pricingType}
              onChange={handleChange}
              required
            >
              <option value="FIXED">Fixed Price</option>
              <option value="NEGOTIABLE">Negotiable Price</option>
              <option value="FREE">Free Material</option>
            </select>

            <label>Price per {formData.unit} (₹) *</label>
            <input
              type="number"
              name="pricePerUnit"
              min={formData.pricingType === "FREE" ? "0" : "0.01"}
              step="0.01"
              placeholder="Enter price per unit"
              value={formData.pricePerUnit}
              onChange={handleChange}
              disabled={formData.pricingType === "FREE"}
              required
            />

            <p className="pricing-hint">
              {formData.pricingType === "FREE"
                ? "This material is free. Buyers will not be charged."
                : formData.pricingType === "NEGOTIABLE"
                  ? "Buyers can negotiate this expected price."
                  : "Buyers will see this fixed price per unit."}
            </p>

            {formData.quantity && formData.pricePerUnit !== "" && (
              <div className="estimated-cost">
                <span>Estimated total material value</span>
                <strong>
                  ₹{(
                    Number(formData.quantity) *
                    Number(formData.pricePerUnit)
                  ).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </strong>
                <small>
                  {formData.quantity} {formData.unit} × ₹{formData.pricePerUnit} per {formData.unit}
                  {formData.pricingType === "NEGOTIABLE"
                    ? " (negotiable estimate)"
                    : ""}
                </small>
              </div>
            )}
          </div>

          <div className="image-upload-section">
            <h3>Material Images</h3>
            <p>Select up to 5 photos of your material.</p>

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
            />

            <div className="image-preview-grid">
              {imagePreviews.map((url, index) => (
                <img
                  key={url}
                  src={url}
                  alt={`Material preview ${index + 1}`}
                  className="image-preview"
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="submit-listing"
            disabled={loading}
          >
            {loading
              ? "Creating Listing and Uploading Images..."
              : "Create Material Listing"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateListing;
