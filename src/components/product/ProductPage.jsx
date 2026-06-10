import { useEffect, useRef, useState } from "react";
import {
  getProductsApi,
  getProductsPaginatedApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
} from "../../api/productApi";
import { getStoredUser } from "../../utils/auth";
import ProductTable from "./ProductTable";
import ProductForm from "./ProductForm";
import "@/style/adminProduct.css";

const PAGE_SIZE = 15;

// export default function ProductPage() {
//   const user = getStoredUser();
//   const isAdmin = checkIsAdmin(user);

export default function ProductPage() {
  const user = getStoredUser();
  const isAdmin = true;

  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [sortBy, setSortBy] = useState(null);
  const [sortDir, setSortDir] = useState("asc");
  const [total, setTotal] = useState(0);

  const sentinelRef = useRef(null);
  const [deleteItem, setDeleteItem] = useState(null);

  // 🔥 API CALL (PAGINATION)
  const loadProducts = async (pageNumber = 0, reset = false) => {
    if (loading) return;

    if (pageNumber === 0) setInitialLoading(true);
    setLoading(true);
    setError("");

    try {
      const res = await getProductsPaginatedApi({
        page: pageNumber,
        size: PAGE_SIZE,
        sortBy,
        sortDir,
      });

      setTotal(res?.data?.totalElements || 0);

      const data =
        res?.data?.content ||
        res?.data?.data ||
        res?.data?.items ||
        res?.data ||
        [];

      setProducts((prev) =>
        reset ? data : [...prev, ...data]
      );

      setHasMore(!res?.data?.last);
      setPage(pageNumber);
    } catch (e) {
      setError(e?.message || "Failed to load products");
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // 🔹 Initial load
  useEffect(() => {
    loadProducts(0, true);
  }, []);

  // 🔹 Reload on sorting change
  // useEffect(() => {
  //   loadProducts(0, true);
  // }, [sortBy, sortDir]);

  // 🔹 Infinite scroll
  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          setPage((prevPage) => {
            const nextPage = prevPage + 1;
            loadProducts(nextPage);
            return nextPage;
          });
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  // 🔹 CRUD
  const handleAddClick = () => {
    if (!isAdmin) return;
    setEditing(null);
    setFormOpen(true);
  };

  const handleEditClick = (product) => {
    if (!isAdmin) return;
    setEditing(product);
    setFormOpen(true);
  };

  const handleDeleteClick = (product) => {
    if (!isAdmin) return;
    setDeleteItem(product);
  };

  const handleFormSubmit = async (values) => {
    if (!isAdmin) return;
    setSubmitting(true);

    try {
      if (editing) {
        const id = editing.id ?? editing.productId;
        await updateProductApi(id, values);
      } else {
        await createProductApi(values);
      }

      setFormOpen(false);
      setEditing(null);
      loadProducts(0, true);
    } catch (e) {
      alert(e?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormCancel = () => {
    setFormOpen(false);
    setEditing(null);
  };

  const handleSort = (column) => {
    let newDir = "asc";

    if (sortBy === column) {
      newDir = sortDir === "asc" ? "desc" : "asc";
    }

    setSortBy(column);
    setSortDir(newDir);

    loadProducts(0, true);
  };

  return (
    <div className="admin-product-page-container">
      <div className="admin-product-page-header">
        <div>
          <h2 className="admin-product-page-title">
            Products
            <span className="admin-product-page-count-badge">{total}</span>
          </h2>
          <p className="admin-product-page-subtitle">
            {isAdmin
              ? `Manage product catalog · ${products.length} of ${total} loaded`
              : "Read-only view."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          disabled={!isAdmin}
          className={`admin-product-page-add-btn ${!isAdmin ? "disabled" : ""
            }`}
        >
          + Add Product
        </button>
      </div>

      {error && <div className="admin-product-page-error">{error}</div>}

      {initialLoading ? (
        <div className="admin-product-page-loading">Loading products…</div>
      ) : (
        <>
          <ProductTable
            products={products}
            isAdmin={isAdmin}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={handleSort}
          />

          <div className="admin-product-page-result-count">
            Loaded {products.length} of {total} products
          </div>

          {!hasMore && products.length > 0 && (
            <div style={{
              textAlign: "center",
              padding: "16px",
              color: "#888",
              fontSize: "14px"
            }}>
              — No more products —
            </div>
          )}

          {loading && !initialLoading && (
            <div className="admin-product-page-loading">
              Loading more...
            </div>
          )}
          <div style={{ height: "5px" }} />
          <div ref={sentinelRef} className="admin-product-page-sentinel" />
        </>
      )}

      {deleteItem && (
        <div className="admin-product-form-overlay">
          <div className="admin-product-form-container">
            <h3 className="admin-delete-title">Delete Product</h3>

            <p className="admin-delete-text">
              This action cannot be undone.
            </p>

            <div className="admin-delete-highlight">
              {deleteItem.productName}
            </div>

            <div className="admin-product-form-actions">
              <button
                className="admin-product-form-btn cancel"
                onClick={() => setDeleteItem(null)}
              >
                Cancel
              </button>

              <button
                className="admin-product-form-btn delete"
                onClick={async () => {
                  const id = deleteItem?.id ?? deleteItem?.productId;

                  try {
                    await deleteProductApi(id);
                    setDeleteItem(null);
                    loadProducts(0, true);
                  } catch (e) {
                    alert(e?.message || "Failed to delete product");
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {formOpen && isAdmin && (
        <ProductForm
          initialValue={editing}
          submitting={submitting}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  );
}