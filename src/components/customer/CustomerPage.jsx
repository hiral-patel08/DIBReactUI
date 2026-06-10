import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
    getCustomersPaginatedApi,
    searchCustomerByNameOrCif,
    createCustomerApi,
    updateCustomerApi,
    deleteCustomerApi,
} from "../../api/searchCustomer";
import CustomerTable from "./CustomerTable";
import CustomerPagination from "./CustomerPagination";
import CustomerForm from "./CustomerForm";
import CustomerDeleteDialog from "./CustomerDeleteDialog";
import "@/style/adminCustomer.css";

const DEFAULT_PAGE_SIZE = 15;

export default function CustomerPage() {
    const navigate = useNavigate();
    const isAdmin = true;

    // List + paging
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(DEFAULT_PAGE_SIZE);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Search
    const [searchName, setSearchName] = useState("");
    const [searchCif, setSearchCif] = useState("");
    const [searching, setSearching] = useState(false);

    // Create / Edit
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Delete
    const [deleteItem, setDeleteItem] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // Toast
    const [successMessage, setSuccessMessage] = useState("");
    useEffect(() => {
        if (!successMessage) return;
        const t = setTimeout(() => setSuccessMessage(""), 3000);
        return () => clearTimeout(t);
    }, [successMessage]);

    const loadCustomers = useCallback(
        async (p = page, s = size) => {
            setLoading(true);
            setError("");
            try {
                const res = await getCustomersPaginatedApi({ page: p, size: s });
                const list =
                    res?.content || res?.data?.content || res?.items || (Array.isArray(res) ? res : []);
                setItems(Array.isArray(list) ? list : []);
                setTotalPages(res?.totalPages ?? 1);
                setTotalElements(res?.totalElements ?? list.length);
            } catch (e) {
                setError(e?.message || "Failed to load customers");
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
        loadCustomers(page, size);
    }, [page, size, loadCustomers]);

    // 🔍 Search across CIF / National ID / Phone
    const runSearch = async () => {
        const name = searchName.trim();
        const cif = searchCif.trim();

        if (!name && !cif) {
            setPage(0);
            loadCustomers(0, size);
            return;
        }

        setSearching(true);
        setError("");

        try {
            let res;

            if (name && cif) {
                // both present
                res = await searchCustomerByNameOrCif(name, cif);
            } else if (name) {
                // only name
                res = await searchCustomerByNameOrCif(name, ""); // OR call name-only API
            } else if (cif) {
                // only cif
                res = await searchCustomerByNameOrCif("", cif); // OR call cif-only API
            }

            const list = Array.isArray(res) ? res : res?.content || [];
            setItems(list);
            setTotalElements(list.length);
            setTotalPages(1);

        } catch (e) {
            setError(e?.message || "Search failed");
            setItems([]);
        } finally {
            setSearching(false);
        }
    };

    // CRUD handlers
    const handleAdd = () => {
        setEditing(null);
        setSubmitError("");
        setFormOpen(true);
    };

    const handleEdit = (row) => {
        setEditing(row);
        setSubmitError("");
        setFormOpen(true);
    };

    const handleView = (row) => {
        navigate(`/customers/${row.id}`);
    };

    const handleDeleteClick = (row) => {
        setDeleteError("");
        setDeleteItem(row);
    };

    const handleSubmit = async (values) => {
        setSubmitting(true);
        setSubmitError("");
        try {
            if (editing?.id) {
                await updateCustomerApi(editing.id, values);
                setSuccessMessage("Customer updated successfully.");
            } else {
                await createCustomerApi(values);
                setSuccessMessage("Customer created successfully.");
            }
            setFormOpen(false);
            setEditing(null);
            await loadCustomers(page, size);
        } catch (e) {
            setSubmitError(e?.message || "Save failed");
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deleteItem?.id) return;
        setDeleting(true);
        setDeleteError("");
        try {
            await deleteCustomerApi(deleteItem.id);
            setDeleteItem(null);
            setSuccessMessage("Customer deleted successfully.");
            // If we just deleted the only row on the last page, step back a page
            const nextPage =
                items.length === 1 && page > 0 ? page - 1 : page;
            setPage(nextPage);
            await loadCustomers(nextPage, size);
        } catch (e) {
            setDeleteError(e?.message || "Delete failed");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="admin-customer-page">
            {/* Header */}
            <div className="admin-customer-header">
                <div>
                    <h2 className="admin-customer-title">
                        Customers
                        {totalElements > 0 && (
                            <span className="admin-customer-count-badge">{totalElements}</span>
                        )}
                    </h2>
                    <p className="admin-customer-subtitle">
                        Manage customer records, KYC and credit obligations.
                    </p>
                </div>
                <button
                    type="button"
                    className="admin-customer-add-btn"
                    onClick={handleAdd}
                    disabled={!isAdmin}
                >
                    + Add Customer
                </button>
            </div>

            {/* Toast */}
            {successMessage && (
                <div className="admin-customer-toast success">{successMessage}</div>
            )}
            {error && <div className="admin-customer-error">{error}</div>}

            {/* Filter bar */}
            <div className="admin-customer-filter-bar">

                {/* 🔍 Name Search */}
                <div className="admin-customer-search-group">
                    <span className="admin-customer-search-icon">👤</span>
                    <input
                        type="search"
                        className="admin-customer-search-input"
                        placeholder="Search by Full Name…"
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && runSearch()}
                        disabled={searching}
                    />
                    {searchName && (
                        <button
                            type="button"
                            className="admin-customer-search-clear"
                            onClick={() => setSearchName("")}
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* 🔍 CIF Search */}
                <div className="admin-customer-search-group">
                    <span className="admin-customer-search-icon">#</span>
                    <input
                        type="search"
                        className="admin-customer-search-input"
                        placeholder="Search by CIF Number…"
                        value={searchCif}
                        onChange={(e) => setSearchCif(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && runSearch()}
                        disabled={searching}
                    />
                    {searchCif && (
                        <button
                            type="button"
                            className="admin-customer-search-clear"
                            onClick={() => setSearchCif("")}
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Buttons */}
                <button
                    type="button"
                    className="admin-customer-search-btn"
                    onClick={runSearch}
                    disabled={searching}
                >
                    {searching ? "Searching…" : "Search"}
                </button>

                <button
                    type="button"
                    className="admin-customer-refresh-btn"
                    onClick={() => {
                        setSearchName("");
                        setSearchCif("");
                        loadCustomers(page, size);
                    }}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div className="admin-customer-loading">Loading customers…</div>
            ) : items.length === 0 ? (
                <div className="admin-customer-empty">No customers found.</div>
            ) : (
                <CustomerTable
                    items={items}
                    page={page}
                    size={size}
                    isAdmin={isAdmin}
                    onView={handleView}
                    onEdit={handleEdit}
                    onDelete={handleDeleteClick}
                />
            )}

            {/* Pagination */}
            <CustomerPagination
                page={page}
                size={size}
                totalPages={totalPages}
                totalElements={totalElements}
                onPageChange={setPage}
                onSizeChange={(s) => {
                    setSize(s);
                    setPage(0);
                }}
                disabled={loading || searching}
            />

            {/* Add / Edit modal */}
            {formOpen && (
                <CustomerForm
                    initialValue={editing}
                    submitting={submitting}
                    submitError={submitError}
                    onSubmit={handleSubmit}
                    onCancel={() => {
                        setFormOpen(false);
                        setEditing(null);
                        setSubmitError("");
                    }}
                />
            )}

            {/* Delete dialog */}
            {deleteItem && (
                <CustomerDeleteDialog
                    customer={deleteItem}
                    deleting={deleting}
                    error={deleteError}
                    onConfirm={handleConfirmDelete}
                    onCancel={() => {
                        setDeleteItem(null);
                        setDeleteError("");
                    }}
                />
            )}
        </div>
    );
}
