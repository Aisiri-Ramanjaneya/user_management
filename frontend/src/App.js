import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const FETCH_CHUNK_SIZE = 5000; 

  const maxLoadedPage = Math.ceil(users.length / rowsPerPage);
  const totalPages = hasMore ? maxLoadedPage + 1 : Math.max(1, maxLoadedPage);

  useEffect(() => {
    ensureDataForPage(page);
  }, [page, rowsPerPage]);

  const ensureDataForPage = async (targetPage) => {
    const requiredRows = targetPage * rowsPerPage;

    if (users.length >= requiredRows || !hasMore) return;

    try {
      setLoading(true);

      const lastFetchedId = users.length > 0 ? users[users.length - 1].id : 0;

      const res = await axios.get(
        `http://localhost:5000/users?lastId=${lastFetchedId}`
      );

      const newUsers = res.data;

      if (!newUsers || newUsers.length === 0) {
        setHasMore(false);
        return;
      }

      setUsers((prev) => {
        const existingIds = new Set(prev.map((u) => u.id));
        const filtered = newUsers.filter((u) => !existingIds.has(u.id));
        return [...prev, ...filtered];
      });
    } catch (err) {
      console.error("Error loading users:", err);
    } finally {
      setLoading(false);
    }
  };

  const getPageNumbers = () => {
    const siblingCount = 1; 
    const totalPageNumbers = siblingCount * 2 + 5; 

    if (totalPages <= totalPageNumbers) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSiblingIndex = Math.max(page - siblingCount, 1);
    const rightSiblingIndex = Math.min(page + siblingCount, totalPages);

    const shouldShowLeftDots = leftSiblingIndex > 2;
    const shouldShowRightDots = rightSiblingIndex < totalPages - 2;

    const firstPageIndex = 1;
    const lastPageIndex = totalPages;

    if (!shouldShowLeftDots && shouldShowRightDots) {
      let leftItemCount = 3 + 2 * siblingCount;
      let leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
      return [...leftRange, '...', lastPageIndex];
    }

    if (shouldShowLeftDots && !shouldShowRightDots) {
      let rightItemCount = 3 + 2 * siblingCount;
      let rightRange = Array.from(
        { length: rightItemCount },
        (_, i) => totalPages - rightItemCount + i + 1
      );
      return [firstPageIndex, '...', ...rightRange];
    }

    if (shouldShowLeftDots && shouldShowRightDots) {
      let middleRange = [];
      for (let i = leftSiblingIndex; i <= rightSiblingIndex; i++) {
        middleRange.push(i);
      }
      return [firstPageIndex, '...', ...middleRange, '...', lastPageIndex];
    }
  };

  const isPageReachable = (targetPage) => {
    const maxSafelyReachableRow = users.length + FETCH_CHUNK_SIZE;
    const requiredRowForTarget = targetPage * rowsPerPage;
    return requiredRowForTarget <= maxSafelyReachableRow;
  };

  const start = (page - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const visibleUsers = users.slice(start, end);

  return (
    <div className="app-container">
      <h1 className="title">User Management</h1>

      <div className="controls">
        <span>Rows per page:</span>
        <select
          value={rowsPerPage}
          onChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(1); 
          }}
          disabled={loading}
        >
          <option value={10}>10</option>
          <option value={100}>100</option>
          <option value={500}>500</option>
          <option value={1000}>1000</option>
          <option value={5000}>5000</option>
        </select>
      </div>

      <div className="table-box">
        <table className="user-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.first_name} {u.last_name}</td>
                <td>{u.email_id}</td>
                <td>{u.role_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {loading && <p className="loading">Loading more data...</p>}

      <div className="pagination">
        <button
          className="page-btn"
          disabled={page === 1 || loading}
          onClick={() => setPage(page - 1)}
        >
          &laquo;
        </button>

        {getPageNumbers().map((p, index) => {
          if (p === '...') {
            return (
              <span key={`dots-${index}`} className="dots" style={{ padding: '0 10px' }}>
                &#8230;
              </span>
            );
          }

          return (
            <button
              key={p}
              className={`page-btn ${p === page ? "active" : ""}`}
              disabled={loading || !isPageReachable(p)}
              title={!isPageReachable(p) ? "Load previous pages first" : `Go to page ${p}`}
              onClick={() => setPage(p)}
            >
              {p}
            </button>
          );
        })}

        <button
          className="page-btn"
          disabled={page === totalPages || !hasMore || loading}
          onClick={() => setPage(page + 1)}
        >
          &raquo;
        </button>
      </div>
    </div>
  );
}

export default App;