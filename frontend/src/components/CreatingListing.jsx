
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Recycle,
  Package,
  MapPin,
  X,
  CheckCircle2,
  IndianRupee,
  Tag,
  UploadCloud
} from "lucide-react";
import api from "../api";
import "./CreatingListing.css";

function CreateListing({ onBack, onCreated }) {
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

  const imageInputRef = useRef(null);

  // Prevents multiple submissions before React updates loading state.
  const submissionLockRef = useRef(false);

  useEffect(() => {
    const urls = selectedImages.map(file => URL.createObjectURL(file));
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

    setError("");
  };

  const handlePricingType = (type) => {
    setFormData(previous => ({
      ...previous,
      pricingType: type,
      pricePerUnit: type === "FREE" ? "0" : ""
    }));
    setError("");
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length + selectedImages.length > 5) {
      setError("You can upload a maximum of 5 images.");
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
    setSelectedImages(previous => [...previous, ...files]);
    e.target.value = "";
  };

  const removeImage = (index) => {
    setSelectedImages(previous =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // IMPORTANT: Block repeated clicks immediately.
    if (submissionLockRef.current) {
      return;
    }

    submissionLockRef.current = true;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const price = Number(formData.pricePerUnit);
      const quantity = Number(formData.quantity);

      if (!Number.isFinite(quantity) || quantity <= 0) {
        setError("Please enter a valid quantity.");
        return;
      }

      if (!Number.isFinite(price) || price < 0) {
        setError("Please enter a valid material price.");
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

      // Create exactly one listing.
      const response = await api.post("/listings", listingData);
      const listingId = response.data.id;

      // Upload images against the same listing.
      for (const image of selectedImages) {
        const imageData = new FormData();
        imageData.append("listingId", listingId);
        imageData.append("file", image);

        await api.post("/listing-images/upload", imageData);
      }

      setMessage("Your material listing has been created successfully!");

      if (onCreated) {
        await onCreated(response.data);
      }

      setFormData(initialForm);
      setSelectedImages([]);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

    } catch (err) {
      console.error("Listing creation failed:", err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Unable to create listing or upload images.")
      );

    } finally {
      // Allow another submission only after this one finishes.
      submissionLockRef.current = false;
      setLoading(false);
    }
  };

  const estimatedValue =
    Number(formData.quantity) * Number(formData.pricePerUnit);

  return (
    <div className="listing-page">
      <div className="listing-container">

        <button
          type="button"
          className="listing-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="listing-heading">
          <div className="listing-heading-icon">
            <Recycle size={27} />
          </div>

          <div>
            <h1>Create Material Listing</h1>
            <p>Give your recyclable materials a new purpose.</p>
          </div>
        </div>

        <div className="listing-intro">
          <div>
            <strong>List your recyclable materials</strong>
            <p>
              Share accurate material details so buyers can find
              the right materials for their needs.
            </p>
          </div>
          <Package size={30} />
        </div>

        {message && (
          <div className="listing-success-message">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {error && (
          <div className="listing-error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="listing-form">

          {/* SECTION 1 */}
          <section className="listing-form-section">
            <div className="listing-section-heading">
              <span className="listing-step-number">01</span>
              <div>
                <h2>Material Information</h2>
                <p>Tell buyers what material you are offering.</p>
              </div>
            </div>

            <div className="listing-field">
              <label htmlFor="category">Material Category <span>*</span></label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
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
            </div>

            <div className="listing-field">
              <label htmlFor="description">Material Description <span>*</span></label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe your material, its source, appearance and any useful details..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />
            </div>

            <div className="listing-two-column">
              <div className="listing-field">
                <label htmlFor="composition">
                  Composition <small>Optional</small>
                </label>
                <input
                  id="composition"
                  name="composition"
                  placeholder="e.g. HDPE, Aluminium"
                  value={formData.composition}
                  onChange={handleChange}
                />
                <span className="listing-field-hint">
                  Mention the material type if known.
                </span>
              </div>

              <div className="listing-field">
                <label htmlFor="dimensions">
                  Dimensions <small>Optional</small>
                </label>
                <input
                  id="dimensions"
                  name="dimensions"
                  placeholder="e.g. 2m x 1m"
                  value={formData.dimensions}
                  onChange={handleChange}
                />
                <span className="listing-field-hint">
                  Approximate size is also acceptable.
                </span>
              </div>
            </div>
          </section>

          {/* SECTION 2 */}
          <section className="listing-form-section">
            <div className="listing-section-heading">
              <span className="listing-step-number">02</span>
              <div>
                <h2>Quantity & Condition</h2>
                <p>Specify how much material is available.</p>
              </div>
            </div>

            <div className="listing-two-column">
              <div className="listing-field">
                <label htmlFor="quantity">Available Quantity <span>*</span></label>
                <input
                  id="quantity"
                  type="number"
                  name="quantity"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 100"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="listing-field">
                <label htmlFor="unit">Measurement Unit <span>*</span></label>
                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  required
                >
                  <option value="kg">Kilograms (kg)</option>
                  <option value="ton">Tonnes</option>
                  <option value="pieces">Pieces</option>
                  <option value="litres">Litres</option>
                  <option value="bundles">Bundles</option>
                </select>
              </div>
            </div>

            <div className="listing-field">
              <label htmlFor="condition">Material Condition <span>*</span></label>
              <select
                id="condition"
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                required
              >
                <option value="">Select material condition</option>
                <option value="EXCELLENT">Excellent</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="POOR">Poor</option>
              </select>
            </div>

            <div className="listing-field">
              <label htmlFor="location">Pickup / Material Location <span>*</span></label>
              <div className="listing-input-with-icon">
                <MapPin size={18} />
                <input
                  id="location"
                  name="location"
                  placeholder="e.g. Vijayawada, Andhra Pradesh"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
              </div>
              <span className="listing-field-hint">
                Enter the area where buyers can collect the material.
              </span>
            </div>
          </section>

          {/* SECTION 3 */}
          <section className="listing-form-section">
            <div className="listing-section-heading">
              <span className="listing-step-number">03</span>
              <div>
                <h2>Material Pricing</h2>
                <p>Choose how buyers will pay for your material.</p>
              </div>
            </div>

            <div className="listing-field">
              <label>Choose Pricing Type <span>*</span></label>

              <div className="listing-pricing-options">
                <button
                  type="button"
                  className={`listing-pricing-option ${formData.pricingType === "FIXED" ? "selected" : ""}`}
                  onClick={() => handlePricingType("FIXED")}
                  aria-pressed={formData.pricingType === "FIXED"}
                >
                  <Tag size={20} />
                  <strong>Fixed Price</strong>
                  <span>Price cannot be negotiated.</span>
                </button>

                <button
                  type="button"
                  className={`listing-pricing-option ${formData.pricingType === "NEGOTIABLE" ? "selected" : ""}`}
                  onClick={() => handlePricingType("NEGOTIABLE")}
                  aria-pressed={formData.pricingType === "NEGOTIABLE"}
                >
                  <IndianRupee size={20} />
                  <strong>Negotiable</strong>
                  <span>Buyers can make offers.</span>
                </button>

                <button
                  type="button"
                  className={`listing-pricing-option ${formData.pricingType === "FREE" ? "selected" : ""}`}
                  onClick={() => handlePricingType("FREE")}
                  aria-pressed={formData.pricingType === "FREE"}
                >
                  <Recycle size={20} />
                  <strong>Free Material</strong>
                  <span>Available at no cost.</span>
                </button>
              </div>
            </div>

            <div className="listing-field">
              <label htmlFor="pricePerUnit">
                Price per {formData.unit} (₹) <span>*</span>
              </label>
              <div className="listing-input-with-icon">
                <IndianRupee size={18} />
                <input
                  id="pricePerUnit"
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
              </div>

              <span className="listing-field-hint">
                {formData.pricingType === "FREE"
                  ? "This material is free. Buyers will not be charged."
                  : formData.pricingType === "NEGOTIABLE"
                    ? "This is your expected price. Buyers can negotiate."
                    : "Buyers will pay the fixed price you specify."}
              </span>
            </div>

            {formData.quantity &&
              formData.pricePerUnit !== "" &&
              Number(formData.quantity) > 0 &&
              Number(formData.pricePerUnit) >= 0 && (
                <div className="listing-estimated-value">
                  <div className="listing-estimated-icon">
                    <IndianRupee size={22} />
                  </div>
                  <div>
                    <span>Estimated Total Material Value</span>
                    <strong>
                      ₹{estimatedValue.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </strong>
                    <small>
                      {formData.quantity} {formData.unit} × ₹{formData.pricePerUnit} per {formData.unit}
                      {formData.pricingType === "NEGOTIABLE"
                        ? " · Negotiable estimate"
                        : ""}
                    </small>
                  </div>
                </div>
              )}
          </section>

          {/* SECTION 4 */}
          <section className="listing-form-section">
            <div className="listing-section-heading">
              <span className="listing-step-number">04</span>
              <div>
                <h2>Material Images</h2>
                <p>Help buyers understand the material through photos.</p>
              </div>
            </div>

            <label className="listing-upload-area" htmlFor="materialImages">
              <div className="listing-upload-icon">
                <UploadCloud size={29} />
              </div>
              <strong>Click to upload material photos</strong>
              <span>Choose JPG, PNG or WEBP images</span>
              <small>Maximum 5 images · 5 MB per image</small>
              <span className="listing-upload-browse">Browse Files</span>
            </label>

            <input
              ref={imageInputRef}
              id="materialImages"
              className="listing-hidden-file-input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
            />

            {imagePreviews.length > 0 && (
              <div className="listing-preview-area">
                <div className="listing-preview-heading">
                  <strong>Selected Photos</strong>
                  <span>{imagePreviews.length}/5 images</span>
                </div>

                <div className="listing-image-preview-grid">
                  {imagePreviews.map((url, index) => (
                    <div className="listing-image-preview" key={url}>
                      <img
                        src={url}
                        alt={`Material preview ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="listing-submit-area">
            <p>
              Please review your material details before publishing.
            </p>

            <button
              type="submit"
              className="submit-listing"
              disabled={loading}
            >
              {loading
                ? "Creating Listing and Uploading Images..."
                : (
                  <>
                    <CheckCircle2 size={19} />
                    Create Material Listing
                  </>
                )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default CreateListing;
