import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

import type { CrudApi, ListParams } from "@/apis/modules/crud_api_factory";

/** Bóc mảng items từ envelope backend dù lồng .data bao nhiêu tầng. */
function extractList(res: any): { items: any[]; total: number; page: number; perPage: number } {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  const items = root.items ?? root.list ?? (Array.isArray(root) ? root : []);
  const pg = root.meta?.pagination ?? {};
  return {
    items: Array.isArray(items) ? items : [],
    total: pg.total ?? items?.length ?? 0,
    page: pg.page ?? 1,
    perPage: pg.per_page ?? 20,
  };
}

/** Bóc 1 item (envelope {data:{<key>:{...}}}) — trả object đầu tiên không phải meta. */
export function extractItem(res: any): any {
  const root = res?.data?.data ?? res?.data ?? res ?? {};
  if (root.id !== undefined) return root;
  for (const k of Object.keys(root)) {
    if (k !== "meta" && root[k] && typeof root[k] === "object") return root[k];
  }
  return root;
}

/**
 * Hook CRUD generic dùng React Query — tái sử dụng cho mọi trang academic-ops.
 * Tự xử lý list + phân trang + create/update/delete + invalidate + toast.
 */
export function useCrudResource<TItem = any>(
  api: CrudApi<TItem>,
  initialParams: ListParams = {},
) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [params, setParams] = useState<ListParams>({ page: 1, per_page: 20, ...initialParams });

  const query = useQuery({
    queryKey: [api.resource, params],
    queryFn: () => api.list(params),
  });

  const parsed = extractList(query.data);
  const invalidate = () => qc.invalidateQueries({ queryKey: [api.resource] });

  const createMutation = useMutation({
    mutationFn: (body: Partial<TItem>) => api.create(body),
    onSuccess: () => {
      toast.success(t("common.create_success", "Tạo thành công"));
      invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: number | string; body: Partial<TItem> }) =>
      api.update(id, body),
    onSuccess: () => {
      toast.success(t("common.update_success", "Cập nhật thành công"));
      invalidate();
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: number | string) => api.remove(id),
    onSuccess: () => {
      toast.success(t("common.delete_success", "Xóa thành công"));
      invalidate();
    },
  });

  return {
    items: parsed.items as TItem[],
    total: parsed.total,
    params,
    setParams,
    isLoading: query.isLoading,
    refetch: query.refetch,
    createMutation,
    updateMutation,
    removeMutation,
    invalidate,
  };
}
