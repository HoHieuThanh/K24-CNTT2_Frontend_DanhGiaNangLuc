import { useEffect, useRef, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latestParamsKey = useRef('');

  const { q = '', category = '', status = '', page = 1, limit = 15, refreshKey = 0 } = params;
  const paramsKey = JSON.stringify([q, category, status, page, limit, refreshKey]);
  latestParamsKey.current = paramsKey;

  useEffect(() => {
    const controller = new AbortController();
    let isCurrentRequest = true;
    const requestParams = { page, limit };
    if (q) requestParams.q = q;
    if (category) requestParams.category = category;
    if (status) requestParams.status = status;

    setLoading(true);
    setError('');

    api.get('/products', { params: requestParams, signal: controller.signal })
      .then((response) => {
        if (!isCurrentRequest || controller.signal.aborted || latestParamsKey.current !== paramsKey) return;
        setData(response.data.data || []);
        setTotal(Number(response.data.total) || 0);
      })
      .catch((requestError) => {
        if (!isCurrentRequest || controller.signal.aborted || latestParamsKey.current !== paramsKey) return;
        setError(requestError.response?.data?.message || requestError.message || 'Không thể tải danh sách sản phẩm.');
      })
      .finally(() => {
        if (isCurrentRequest && latestParamsKey.current === paramsKey) setLoading(false);
      });

    return () => {
      isCurrentRequest = false;
      controller.abort();
    };
  }, [paramsKey, q, category, status, page, limit, refreshKey]);

  return { data, total, loading, error };
}
