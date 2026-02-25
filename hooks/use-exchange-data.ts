'use client'

import useSWR from 'swr'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function useExchangeData() {
  const { data, error, isLoading, mutate } = useSWR('/api/exchanges', fetcher, {
    refreshInterval: 10000, // 10 seconds - throttled for performance
    revalidateOnFocus: true,
    dedupingInterval: 5000,
  })

  return {
    exchanges: data?.data ?? [],
    timestamp: data?.timestamp,
    oracleActive: data?.oracleActive ?? false,
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

export function useMarketData() {
  const { data, error, isLoading, mutate } = useSWR('/api/market', fetcher, {
    refreshInterval: 15000, // 15 seconds
    revalidateOnFocus: true,
    dedupingInterval: 10000,
  })

  return {
    coins: data?.data ?? [],
    timestamp: data?.timestamp,
    isLoading,
    isError: !!error,
    refresh: mutate,
  }
}

export function useOracleStatus() {
  const { data, error, isLoading } = useSWR('/api/oracle', fetcher, {
    refreshInterval: 30000, // 30 seconds
    revalidateOnFocus: false,
    dedupingInterval: 15000,
  })

  return {
    status: data?.status ?? null,
    priceFeed: data?.priceFeed ?? null,
    isLoading,
    isError: !!error,
  }
}
