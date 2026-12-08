import { useMemo } from 'react';
import { useFetch } from '@kne/react-fetch';
import { requestApi } from '../utils';

/**
 * 示例 / 宿主下统一走 usePreset().ajax（mock 或真实网关），
 * 不要把带 url 的 api 直接交给 useFetch（会落到全局 axios，示例里会 504）。
 */
export const useApprovalFetch = (ajax, api, { params, data, ready = true, deps = [] } = {}) => {
  const request = useMemo(
    () => ({
      loader: async () => {
        if (!ready || !api || !ajax) {
          return null;
        }
        const options = {};
        if (params) options.params = params;
        if (data) options.data = data;
        const { ok, data: payload } = await requestApi(ajax, api, options);
        return ok ? payload : null;
      }
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ajax, api, ready, JSON.stringify(params), JSON.stringify(data), ...deps]
  );
  return useFetch(request);
};

export default useApprovalFetch;
