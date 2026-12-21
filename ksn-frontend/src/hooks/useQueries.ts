import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { productApi, orderApi, comboApi, adminApi } from '@/services/api';
import type { Product, Order, Combo, DashboardStats } from '@/types';

// ─── Products ─────────────────────────────────────────────────────────────────
export const useProducts = (params?: object) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productApi.getAll(params).then(r => r.data),
  });

export const useProduct = (id: string) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.getOne(id).then(r => r.data.data as Product),
    enabled: !!id,
  });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: FormData) => productApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData | object }) =>
      productApi.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['products'] }),
  });
};

export const useLowStockProducts = () =>
  useQuery({
    queryKey: ['products', 'low-stock'],
    queryFn: () => productApi.getLowStock().then(r => r.data.data as Product[]),
  });


export const useUpdateProductStock = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, stock }: { id: string; stock: number }) =>
      productApi.updateStock(id, { stock }),

    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product'] });
    },
  });
};

// ─── Combos ───────────────────────────────────────────────────────────────────
export const useCombos = (params?: object) =>
  useQuery({
    queryKey: ['combos', params],
    queryFn: () => comboApi.getAll(params).then(r => r.data),
  });

export const useCombo = (id: string) =>
  useQuery({
    queryKey: ['combo', id],
    queryFn: () => comboApi.getOne(id).then(r => r.data.data as Combo),
    enabled: !!id,
  });

export const useCreateCombo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: FormData) => comboApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['combos'] });
    },
  });
};


export const useUpdateCombo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData | object }) =>
      comboApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['combos'] });
    },
  });
};


export const useDeleteCombo = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => comboApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['combos'] });
    },
  });
};

export const useComboAnalytics = (id: string) =>
  useQuery({
    queryKey: ['comboAnalytics', id],
    queryFn: () => comboApi.getAnalytics(id).then(r => r.data),
    enabled: !!id,
  });

// ─── Orders ───────────────────────────────────────────────────────────────────
export const useOrders = (params?: object) =>
  useQuery({
    queryKey: ['orders', params],
    queryFn: () => orderApi.getAll(params).then(r => r.data),
  });

export const useOrder = (id: string) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: () => orderApi.getOne(id).then(r => r.data.data as Order),
    enabled: !!id,
  });

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: object) => orderApi.create(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      orderApi.updateStatus(id, status, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const useDashboardStats = () =>
  useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => adminApi.getDashboard().then(r => r.data.data as DashboardStats),
    refetchInterval: 60_000, // Refetch every minute
  });

export const useRetailers = (params?: object) =>
  useQuery({
    queryKey: ['retailers', params],
    queryFn: () => adminApi.getRetailers(params).then(r => r.data),
  });

export const useApproveRetailer = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, creditLimit }: { id: string; creditLimit?: number }) =>
      adminApi.approveRetailer(id, { creditLimit }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['retailers'] }),
  });
};

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => adminApi.getCategories().then(r => r.data.data),
  });
