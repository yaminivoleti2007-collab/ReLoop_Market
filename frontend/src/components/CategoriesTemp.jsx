
function Categories() {
  const categories = [
    "Wood",
    "Metal",
    "Plastic",
    "Packaging",
    "Equipment"
  ];

  return (
    <section className="categories">
      <h2>Explore Material Categories</h2>

      <p>Find reusable materials for your next project.</p>

      <div className="category-list">
        {categories.map((category) => (
          <div className="category-card" key={category}>
            <h3>{category}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;
