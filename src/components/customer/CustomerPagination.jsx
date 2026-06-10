import "@/style/adminCustomer.css";

const PAGE_SIZE_OPTIONS = [5, 10, 15, 25, 50, 100];

export default function CustomerPagination({
  page,
  size,
  totalPages,
  totalElements,
  onPageChange,
  onSizeChange,
  disabled,
}) {
  const safeTotalPages = Math.max(1, totalPages || 1);
  const currentPage = Math.min(page, safeTotalPages - 1);

  const start = totalElements === 0 ? 0 : currentPage * size + 1;
  const end = Math.min(totalElements, (currentPage + 1) * size);

  const goTo = (p) => {
    if (disabled) return;
    if (p < 0 || p >= safeTotalPages || p === currentPage) return;
    onPageChange(p);
  };

  const pageNumbers = [];
  const window = 1;
  const add = (p) => {
    if (p >= 0 && p < safeTotalPages && !pageNumbers.includes(p)) {
      pageNumbers.push(p);
    }
  };
  add(0);
  for (let p = currentPage - window; p <= currentPage + window; p++) add(p);
  add(safeTotalPages - 1);
  pageNumbers.sort((a, b) => a - b);

  return (
    <div className="admin-customer-pagination">
      <div className="admin-customer-pagination-info">
        {totalElements > 0
          ? `Showing ${start} - ${end} of ${totalElements}`
          : "No records"}
      </div>

      <div className="admin-customer-pagination-controls">
        <button
          type="button"
          className="admin-customer-page-btn"
          onClick={() => goTo(0)}
          disabled={disabled || currentPage === 0}
          aria-label="First page"
        >
          «
        </button>
        <button
          type="button"
          className="admin-customer-page-btn"
          onClick={() => goTo(currentPage - 1)}
          disabled={disabled || currentPage === 0}
          aria-label="Previous page"
        >
          ‹
        </button>

        {pageNumbers.map((p, idx) => {
          const prev = pageNumbers[idx - 1];
          const showEllipsis = prev !== undefined && p - prev > 1;
          return (
            <span key={p} className="admin-customer-page-number-wrap">
              {showEllipsis && (
                <span className="admin-customer-page-ellipsis">…</span>
              )}
              <button
                type="button"
                className={`admin-customer-page-btn ${
                  p === currentPage ? "active" : ""
                }`}
                onClick={() => goTo(p)}
                disabled={disabled}
              >
                {p + 1}
              </button>
            </span>
          );
        })}

        <button
          type="button"
          className="admin-customer-page-btn"
          onClick={() => goTo(currentPage + 1)}
          disabled={disabled || currentPage >= safeTotalPages - 1}
          aria-label="Next page"
        >
          ›
        </button>
        <button
          type="button"
          className="admin-customer-page-btn"
          onClick={() => goTo(safeTotalPages - 1)}
          disabled={disabled || currentPage >= safeTotalPages - 1}
          aria-label="Last page"
        >
          »
        </button>
      </div>

      <div className="admin-customer-pagination-size">
        <label htmlFor="customer-page-size">Rows per page</label>
        <select
          id="customer-page-size"
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          disabled={disabled}
        >
          {PAGE_SIZE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
