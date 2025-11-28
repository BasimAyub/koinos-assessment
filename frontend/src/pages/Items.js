import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { SkeletonList } from '../components/Skeleton';

function Items() {
  const { items, pagination, loading, error, fetchItems } = useData();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const itemsPerPage = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch items when page or search changes
  useEffect(() => {
    const abortController = new AbortController();

    fetchItems(abortController.signal, {
      page: currentPage,
      limit: itemsPerPage,
      search: debouncedSearch,
    });

    return () => {
      abortController.abort();
    };
  }, [fetchItems, currentPage, debouncedSearch]);

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const Row = useCallback(
    ({ index, style }) => {
      const item = items[index];
      if (!item) return null;

      return (
        <div
          style={{
            ...style,
            padding: '0 20px 0 0',
          }}>
          <div
            style={{
              padding: '12px',
              marginBottom: '8px',
              border: '1px solid #e0e0e0',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
              height: '52px',
              display: 'flex',
              alignItems: 'center',
              boxSizing: 'border-box',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#f8f9fa';
              e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}>
            <Link
              to={'/items/' + item.id}
              style={{
                textDecoration: 'none',
                color: '#2563eb',
                flex: 1,
                fontWeight: '500',
                fontSize: '15px',
              }}
              onFocus={(e) => {
                e.currentTarget.style.outline = '2px solid #2563eb';
                e.currentTarget.style.outlineOffset = '2px';
                e.currentTarget.style.borderRadius = '4px';
              }}
              onBlur={(e) => {
                e.currentTarget.style.outline = 'none';
              }}
              aria-label={`View details for ${item.name}`}>
              {item.name}
            </Link>
            <span
              style={{
                marginLeft: '12px',
                color: '#6b7280',
                fontSize: '14px',
                whiteSpace: 'nowrap',
              }}>
              <span style={{ color: '#9ca3af' }}>({item.category})</span>
              {' - '}
              <span style={{ color: '#059669', fontWeight: '600' }}>
                ${item.price.toLocaleString()}
              </span>
            </span>
          </div>
        </div>
      );
    },
    [items]
  );

  const listHeight = useMemo(() => {
    const itemHeight = 60;
    const maxHeight = 600;
    const calculatedHeight = items.length * itemHeight;
    return Math.min(calculatedHeight, maxHeight);
  }, [items.length]);

  if (loading && !items.length) {
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              width: '300px',
              height: '40px',
              backgroundColor: '#e0e0e0',
              borderRadius: '6px',
              animation: 'pulse 1.5s ease-in-out infinite',
            }}
            aria-label='Loading search'
          />
        </div>
        <SkeletonList count={itemsPerPage} />
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: '20px',
          maxWidth: '800px',
          margin: '0 auto',
        }}
        role='alert'
        aria-live='polite'>
        <div
          style={{
            padding: '16px',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            color: '#991b1b',
          }}>
          <strong style={{ display: 'block', marginBottom: '8px' }}>
            Error loading items
          </strong>
          <p style={{ margin: 0, fontSize: '14px' }}>{error}</p>
          <button
            onClick={() => {
              fetchItems(null, {
                page: currentPage,
                limit: itemsPerPage,
                search: debouncedSearch,
              });
            }}
            style={{
              marginTop: '12px',
              padding: '8px 16px',
              backgroundColor: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #dc2626';
              e.currentTarget.style.outlineOffset = '2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '20px',
        maxWidth: '1200px',
        margin: '0 auto',
        minHeight: '100vh',
      }}>
      <div style={{ marginBottom: '24px' }}>
        <label
          htmlFor='search-input'
          style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '500',
            color: '#374151',
          }}>
          Search Items
        </label>
        <input
          id='search-input'
          type='text'
          placeholder='Search by name or category...'
          value={searchTerm}
          onChange={handleSearchChange}
          aria-label='Search items'
          aria-describedby='search-description'
          style={{
            padding: '10px 14px',
            fontSize: '16px',
            width: '100%',
            maxWidth: '400px',
            border: '2px solid #e5e7eb',
            borderRadius: '8px',
            transition: 'border-color 0.2s ease',
            outline: 'none',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#2563eb';
            e.currentTarget.style.boxShadow =
              '0 0 0 3px rgba(37, 99, 235, 0.1)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#e5e7eb';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
        <p
          id='search-description'
          style={{
            marginTop: '4px',
            fontSize: '12px',
            color: '#6b7280',
          }}>
          {searchTerm
            ? `Searching for "${searchTerm}"...`
            : 'Type to search items by name or category'}
        </p>
      </div>

      {items.length === 0 && !loading ? (
        <div
          style={{
            padding: '40px',
            textAlign: 'center',
            color: '#6b7280',
          }}
          role='status'
          aria-live='polite'>
          <p style={{ fontSize: '18px', marginBottom: '8px' }}>
            No items found
          </p>
          <p style={{ fontSize: '14px' }}>
            {searchTerm
              ? `Try adjusting your search terms.`
              : 'No items are available at the moment.'}
          </p>
        </div>
      ) : (
        <>
          <div
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              overflow: 'hidden',
              width: '100%',
              maxWidth: '800px',
              backgroundColor: '#ffffff',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            }}
            role='list'
            aria-label='Items list'>
            {loading && items.length > 0 && (
              <div
                style={{
                  padding: '12px',
                  backgroundColor: '#f9fafb',
                  borderBottom: '1px solid #e5e7eb',
                  fontSize: '14px',
                  color: '#6b7280',
                  textAlign: 'center',
                }}
                aria-live='polite'>
                Loading more items...
              </div>
            )}
            <List
              height={listHeight}
              itemCount={items.length}
              itemSize={60}
              width='100%'
              role='listbox'>
              {Row}
            </List>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <nav
              style={{
                marginTop: '24px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
              aria-label='Pagination navigation'>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                aria-label='Go to previous page'
                style={{
                  padding: '10px 20px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  backgroundColor: pagination.hasPrevPage
                    ? '#ffffff'
                    : '#f9fafb',
                  color: pagination.hasPrevPage ? '#374151' : '#9ca3af',
                  cursor: pagination.hasPrevPage ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => {
                  if (pagination.hasPrevPage) {
                    e.currentTarget.style.outline = '2px solid #2563eb';
                    e.currentTarget.style.outlineOffset = '2px';
                    e.currentTarget.style.borderColor = '#2563eb';
                  }
                }}
                onBlur={(e) => {
                  e.currentTarget.style.outline = 'none';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
                onMouseEnter={(e) => {
                  if (pagination.hasPrevPage) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseLeave={(e) => {
                  if (pagination.hasPrevPage) {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}>
                Previous
              </button>

              <span
                style={{
                  padding: '0 16px',
                  fontSize: '14px',
                  color: '#374151',
                }}
                aria-current='page'>
                Page <strong>{pagination.page}</strong> of{' '}
                <strong>{pagination.totalPages}</strong>
                {pagination.total > 0 && (
                  <span
                    style={{
                      marginLeft: '8px',
                      color: '#6b7280',
                      fontSize: '13px',
                    }}>
                    ({pagination.total.toLocaleString()} total)
                  </span>
                )}
              </span>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNextPage}
                aria-label='Go to next page'
                style={{
                  padding: '10px 20px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  backgroundColor: pagination.hasNextPage
                    ? '#ffffff'
                    : '#f9fafb',
                  color: pagination.hasNextPage ? '#374151' : '#9ca3af',
                  cursor: pagination.hasNextPage ? 'pointer' : 'not-allowed',
                  fontSize: '14px',
                  fontWeight: '500',
                  transition: 'all 0.2s ease',
                }}
                onFocus={(e) => {
                  if (pagination.hasNextPage) {
                    e.currentTarget.style.outline = '2px solid #2563eb';
                    e.currentTarget.style.outlineOffset = '2px';
                    e.currentTarget.style.borderColor = '#2563eb';
                  }
                }}
                onBlur={(e) => {
                  e.currentTarget.style.outline = 'none';
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }}
                onMouseEnter={(e) => {
                  if (pagination.hasNextPage) {
                    e.currentTarget.style.backgroundColor = '#f3f4f6';
                    e.currentTarget.style.borderColor = '#d1d5db';
                  }
                }}
                onMouseLeave={(e) => {
                  if (pagination.hasNextPage) {
                    e.currentTarget.style.backgroundColor = '#ffffff';
                    e.currentTarget.style.borderColor = '#e5e7eb';
                  }
                }}>
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default Items;
