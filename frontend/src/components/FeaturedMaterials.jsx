
function FeaturedMaterials() {
  const materials = [
    {
      name: "Wooden Planks",
      category: "Wood",
      quantity: "100 KG",
      condition: "Good",
      location: "Vijayawada"
    },
    {
      name: "Metal Sheets",
      category: "Metal",
      quantity: "50 KG",
      condition: "Excellent",
      location: "Guntur"
    },
    {
      name: "Cardboard Boxes",
      category: "Packaging",
      quantity: "200 Pieces",
      condition: "Good",
      location: "Vijayawada"
    }
  ];

  return (
    <section className="featured-materials">
      <h2>Featured Materials</h2>

      <p>Discover reusable materials available in your network.</p>

      <div className="materials-list">
        {materials.map((material) => (
          <div className="material-card" key={material.name}>
            <h3>{material.name}</h3>

            <p>Category: {material.category}</p>
            <p>Quantity: {material.quantity}</p>
            <p>Condition: {material.condition}</p>
            <p>Location: {material.location}</p>

            <button>View Details</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default FeaturedMaterials;
