import { useEffect, useState, useCallback, useMemo } from "react";
import {
  createChecklistApi,
  getChecklistByProductPaginatedApi,
  updateChecklistApi,
  deleteChecklistApi,
} from "../../api/documentChecklistApi";
import { getProductsPaginatedApi } from "../../api/productApi";
import DocumentChecklistTable from "./DocumentChecklistTable";
import DocumentChecklistForm from "./DocumentChecklistForm";
import DocumentChecklistPagination from "./DocumentChecklistPagination";
import "@/style/adminDocument.css";

const DEFAULT_PAGE_SIZE = 15;

export default function DocumentChecklistPage() {
  const isAdmin = true;

  // Products dropdown
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Search
  const [search, setSearch] = useState("");

  // Paginated checklist state
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Add / Edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Delete state
  const [deleteItem, setDeleteItem] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // hide the delete message
  useEffect(() => {
    if (!successMessage) return;
  
    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  
    return () => clearTimeout(timer);
  }, [successMessage]);

  // Load product list once
  useEffect(() => {
    (async () => {
      setProductsLoading(true);
      try {
        const res = await getProductsPaginatedApi({
          page: 0,
          size: 500,
          sortBy: "productName",
          sortDir: "asc",
        });
        const data =
          res?.data?.content ||
          res?.data?.data ||
          res?.data?.items ||
          res?.data ||
          [];
        setProducts(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e?.message || "Failed to load products");
      } finally {
        setProductsLoading(false);
      }
    })();
  }, []);

  // Paginated checklist loader
  const loadItems = useCallback(
    async (productName, pageArg = page, sizeArg = size) => {
      if (!productName) return;
      setLoading(true);
      setError("");
      try {
        const res = await getChecklistByProductPaginatedApi(productName, {
          page: pageArg,
          size: sizeArg,
        });

        const body = res?.data ?? {};

        const content =
          body.content ||
          body.data?.content ||
          body.items ||
          (Array.isArray(body) ? body : []);

        const total =
          body.totalElements ??
          body.data?.totalElements ??
          body.totalCount ??
          (Array.isArray(content) ? content.length : 0);

        const pages =
          body.totalPages ??
          body.data?.totalPages ??
          (sizeArg > 0 ? Math.ceil(total / sizeArg) : 0);

        setItems(Array.isArray(content) ? content : []);
        setTotalElements(total);
        setTotalPages(pages);
      } catch (e) {
        setError(e?.message || "Failed to load checklist");
        setItems([]);
        setTotalElements(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [page, size]
  );

  useEffect(() => {
    if (selectedProduct?.productName) {
      loadItems(selectedProduct.productName, page, size);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct?.productName, page, size]);

  const handleProductChange = (e) => {
    const productName = e.target.value;
    if (!productName) {
      setSelectedProduct(null);
      setItems([]);
      setTotalElements(0);
      setTotalPages(0);
      setPage(0);
      setSearch("");
      return;
    }
    const product = products.find((p) => p.productName === productName);
    setSelectedProduct(product || { productName, productType: "" });
    setPage(0);
    setSearch("");
  };

  // Client-side search across the current page's items
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      return (
        item.documentType?.toLowerCase().includes(q) ||
        item.productName?.toLowerCase().includes(q) ||
        item.productType?.toLowerCase().includes(q) ||
        String(item.documentTypeId ?? "")
          .toLowerCase()
          .includes(q)
      );
    });
  }, [items, search]);

  const reloadAfterWrite = async () => {
    if (!selectedProduct?.productName) return;
    const targetPage = items.length === 1 && page > 0 ? page - 1 : page;
    if (targetPage !== page) {
      setPage(targetPage);
    } else {
      await loadItems(selectedProduct.productName, page, size);
    }
  };

  const handleAddClick = () => {
    if (!isAdmin) return;
    setEditing(null);
    setSubmitError("");
    setFormOpen(true);
  };

  const handleEditClick = (item) => {
    if (!isAdmin) return;
    setEditing(item);
    setSubmitError("");
    setFormOpen(true);
  };

  const handleDeleteClick = (item) => {
    if (!isAdmin) return;
    setDeleteError("");
    setDeleteItem(item);
  };

  const handleFormSubmit = async (values) => {
    if (!isAdmin) return;
    setSubmitting(true);
    setSubmitError("");

    const now = new Date().toISOString();
    const payload = {
      productType: values.productType,
      productName: values.productName,
      documentType: values.documentType,
      documentTypeId: Number(values.documentTypeId) || 0,
      isMandatory: !!values.isMandatory,
      isActive: !!values.isActive,
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    };

    try {
      if (editing) {
        const id = editing.id;
        await updateChecklistApi(id, { id, ...payload });
        setFormOpen(false);
        setEditing(null);
        await loadItems(selectedProduct.productName, page, size);
      } else {
        await createChecklistApi(payload);
        setFormOpen(false);
        setEditing(null);

        // If the added document is for the currently selected product,
        // reload the table. Otherwise, switch to the new product.
        if (selectedProduct?.productName === payload.productName) {
          if (page !== 0) setPage(0);
          else await loadItems(payload.productName, 0, size);
        } else {
          const newProduct =
            products.find((p) => p.productName === payload.productName) || {
              productName: payload.productName,
              productType: payload.productType,
            };
          setSelectedProduct(newProduct);
          setPage(0);
        }
      }
    } catch (e) {
      setSubmitError(
        e?.response?.data?.message || e?.message || "Failed to save document"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    const id = deleteItem?.id;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteChecklistApi(id);
      setDeleteItem(null);
      setSuccessMessage("Document deleted successfully");
      await reloadAfterWrite();
    } catch (e) {
      setDeleteError(
        e?.response?.data?.message || e?.message || "Failed to delete document"
      );
    } finally {
      setDeleting(false);
    }
  };

  // Esc + body scroll lock for delete modal
  useEffect(() => {
    if (!deleteItem) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !deleting) setDeleteItem(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [deleteItem, deleting]);

  return (
    <div className="admin-product-page-container">
      <div className="admin-product-page-header">
        <div>
          <h2 className="admin-product-page-title">
            Document Checklist
            {totalElements > 0 && (
              <span className="admin-product-page-count-badge">
                {totalElements}
              </span>
            )}
          </h2>
          <p className="admin-product-page-subtitle">
            {selectedProduct
              ? `Documents required for "${selectedProduct.productName}"`
              : "Select a product to view its document checklist"}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddClick}
          disabled={!isAdmin}
          className={`admin-product-page-add-btn ${!isAdmin ? "disabled" : ""}`}
        >
          + Add Document
        </button>
      </div>

      {/* Filter + search bar */}
      <div className="admin-doc-filter-bar">
        <div className="admin-doc-filter-group">
          <label className="admin-doc-filter-label" htmlFor="doc-product-filter">
            Product
          </label>
          <select
            id="doc-product-filter"
            className="admin-doc-filter-select"
            value={selectedProduct?.productName || ""}
            onChange={handleProductChange}
            disabled={productsLoading}
          >
            <option value="">
              {productsLoading ? "Loading products…" : "— Select a product —"}
            </option>
            {products.map((p) => (
              <option
                key={p.id ?? p.productId ?? p.productName}
                value={p.productName}
              >
                {p.productName}
                {p.productType ? ` (${p.productType})` : ""}
              </option>
            ))}
          </select>
        </div>
        <br></br>
        <div className="admin-doc-filter-group admin-doc-search-wrap">
          <label className="admin-doc-filter-label" htmlFor="doc-search-input">
            Document Type
          </label>
          <div className="admin-doc-search-group">
            <span className="admin-doc-search-icon" aria-hidden="true">🔍</span>
            <input
              id="doc-search-input"
              type="search"
              className="admin-doc-search-input"
              placeholder="Search documents on this page…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              disabled={!selectedProduct}
              aria-label="Search documents"
            />
            {search && (
              <button
                type="button"
                className="admin-doc-search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>

        {selectedProduct && (
          <button
            type="button"
            className="admin-doc-refresh-btn"
            onClick={() => loadItems(selectedProduct.productName, page, size)}
            disabled={loading}
            title="Refresh"
          >
            {loading ? "Refreshing…" : "↻ Refresh"}
          </button>
        )}
      </div>

      <div className="admin-product-page-content">
        {error && <div className="admin-product-page-error">{error}</div>}

        {successMessage && (
          <div className="admin-success-message">
            {successMessage}
          </div>
        )}

        {!selectedProduct ? (
          <div className="admin-doc-empty">
            <div className="admin-doc-empty-icon">📁</div>
            <h3 className="admin-doc-empty-title">No product selected</h3>
            <p className="admin-doc-empty-text">
              Choose a product from the dropdown above to view or manage its
              document checklist.
            </p>
          </div>
        ) : loading ? (
          <div className="admin-product-table-wrapper">
            <table className="admin-product-table">
              <tbody>
                {Array.from({ length: Math.min(size, 8) }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j} className="admin-product-table-cell">
                        <div className="admin-skeleton" />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : items.length === 0 ? (
          <div className="admin-doc-empty">
            <div className="admin-doc-empty-icon">📋</div>
            <h3 className="admin-doc-empty-title">No documents yet</h3>
            <p className="admin-doc-empty-text">
              There are no required documents configured for{" "}
              <strong>{selectedProduct.productName}</strong> yet.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="admin-doc-empty">
            <div className="admin-doc-empty-icon">🔎</div>
            <h3 className="admin-doc-empty-title">No matches found</h3>
            <p className="admin-doc-empty-text">
              No documents on this page match <strong>“{search}”</strong>. Try
              a different search term.
            </p>
          </div>
        ) : (
          <>
            <DocumentChecklistTable
              items={filteredItems}
              isAdmin={isAdmin}
              page={page}
              size={size}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
            <DocumentChecklistPagination
              page={page}
              size={size}
              totalPages={totalPages}
              totalElements={totalElements}
              disabled={loading}
              onPageChange={(p) => setPage(p)}
              onSizeChange={(s) => {
                setSize(s);
                setPage(0);
              }}
            />
          </>
        )}
      </div>

      {deleteItem && (
        <div
          className="admin-product-form-overlay"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="admin-delete-title"
          onClick={() => !deleting && setDeleteItem(null)}
        >
          <div
            className="admin-product-form-container admin-doc-delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-doc-delete-icon">🗑️</div>
            <h3 id="admin-delete-title" className="admin-delete-title">
              Delete Document
            </h3>
            <p className="admin-delete-text">
              Are you sure you want to delete this document? This action cannot
              be undone.
            </p>
            <div className="admin-delete-highlight">
              {deleteItem.documentType}
              {deleteItem.productName && (
                <span className="admin-delete-sub">
                  {" "}
                  · {deleteItem.productName}
                </span>
              )}
            </div>

            {deleteError && (
              <div className="admin-product-page-error">{deleteError}</div>
            )}

            <div className="admin-product-form-actions">
              <button
                className="admin-product-form-btn cancel"
                onClick={() => setDeleteItem(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="admin-product-form-btn delete"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {formOpen && isAdmin && (
        <DocumentChecklistForm
          initialValue={editing}
          product={selectedProduct}
          products={products}
          productsLoading={productsLoading}
          submitting={submitting}
          submitError={submitError}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
            setSubmitError("");
          }}
        />
      )}
    </div>
  );
}