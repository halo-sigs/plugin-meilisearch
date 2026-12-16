<script lang="ts" setup>
import { meilisearchConsoleApiClient } from '@/api'
import { VButton, VEmpty, VLoading, VSpace, VStatusDot } from '@halo-dev/components'
import { useQuery } from '@tanstack/vue-query'
import { AxiosError } from 'axios'
import prettyBytes from 'pretty-bytes'
import { computed, markRaw } from 'vue'
import MingcuteChartBarLine from '~icons/mingcute/chart-bar-line'
import MingcuteChartPie2Line from '~icons/mingcute/chart-pie-2-line'
import MingcuteDocument2Line from '~icons/mingcute/document-2-line'
import MingcuteLightningLine from '~icons/mingcute/lightning-line'
import MingcuteServer2Line from '~icons/mingcute/server-2-line'
import ExtensionPointChecker from './ExtensionPointChecker.vue'
import RebuildIndexButton from './RebuildIndexButton.vue'
import StatCard from './StatCard.vue'
import TestSearchButton from './TestSearchButton.vue'

const {
  data: stats,
  isLoading,
  error,
  refetch,
} = useQuery({
  queryKey: ['plugin:meilisearch:stats'],
  queryFn: async () => {
    const { data } = await meilisearchConsoleApiClient.index.getMeilisearchStats({
      mute: true,
    })
    return data
  },
  retry: false,
  refetchInterval(data) {
    return data?.indexing ? 1000 : false
  },
})

const errorMessage = computed(() => {
  if (error.value instanceof AxiosError) {
    return error.value.response?.data?.detail || '未知错误'
  }
  if (error.value instanceof Error) {
    return error.value.message
  }
  return '未知错误'
})

const formatNumber = (num: number) => {
  return new Intl.NumberFormat().format(num)
}

const fieldDistributionItems = computed(() => {
  if (!stats?.value?.fieldDistribution) return []

  const total = stats.value.numberOfDocuments || 0
  return Object.entries(stats.value.fieldDistribution)
    .map(([field, count]) => ({
      field,
      count: count as number,
      percentage: total > 0 ? Math.round(((count as number) / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
})
</script>

<template>
  <div class=":uno: p-4 space-y-4" data-meilisearch-ui>
    <VSpace v-if="!isLoading && !error">
      <RebuildIndexButton />
      <TestSearchButton />
    </VSpace>

    <ExtensionPointChecker v-if="!isLoading && !error" />

    <VLoading v-if="isLoading" />

    <VEmpty v-else-if="error" title="加载失败">
      <template #message>
        数据加载失败，请检查 Meilisearch 服务配置，错误信息：{{ errorMessage }}
      </template>
      <template #actions>
        <VSpace>
          <VButton @click="refetch"> 重试 </VButton>
          <VButton
            @click="
              $router.push({
                name: 'PluginDetail',
                params: {
                  name: 'meilisearch',
                },
                query: {
                  tab: 'basic',
                },
              })
            "
          >
            检查配置
          </VButton>
        </VSpace>
      </template>
    </VEmpty>

    <div v-else-if="stats" class=":uno: space-y-4">
      <div class=":uno: gap-4 grid grid-cols-1 lg:grid-cols-4 md:grid-cols-2">
        <StatCard
          title="文档数量"
          :value="formatNumber(stats.numberOfDocuments || 0)"
          :icon="markRaw(MingcuteDocument2Line)"
          iconColor="text-primary-strong"
          iconBgColor="bg-primary-soft"
        />

        <StatCard
          title="数据库大小"
          :value="prettyBytes(stats.rawDocumentDbSize || 0)"
          :icon="markRaw(MingcuteServer2Line)"
          iconColor="text-success-strong"
          iconBgColor="bg-success-soft"
        />

        <StatCard
          title="平均文档大小"
          :value="prettyBytes(stats.avgDocumentSize || 0)"
          :icon="markRaw(MingcuteChartPie2Line)"
          iconColor="text-info-strong"
          iconBgColor="bg-info-soft"
        />

        <StatCard
          title="索引状态"
          :icon="markRaw(MingcuteLightningLine)"
          iconColor="text-warning-strong"
          iconBgColor="bg-warning-soft"
        >
          <template #value>
            <VStatusDot
              :animate="stats.indexing"
              :text="stats.indexing ? '索引中' : '就绪'"
              :state="stats.indexing ? 'warning' : 'success'"
            />
          </template>
        </StatCard>
      </div>

      <div class=":uno: p-4 border border-border rounded-[var(--ui-radius-xl)] bg-surface">
        <h3 class=":uno: text-base text-foreground font-semibold mb-4 flex items-center">
          <MingcuteChartBarLine class=":uno: text-foreground-muted mr-2 size-5" />
          字段分布
        </h3>

        <VEmpty v-if="fieldDistributionItems.length === 0" title="暂无数据" />

        <div v-else class=":uno: gap-4 grid grid-cols-1 lg:grid-cols-3 md:grid-cols-2">
          <div
            v-for="item in fieldDistributionItems"
            :key="item.field"
            class=":uno: p-4 rounded-[var(--ui-radius-lg)] bg-surface-subtle"
          >
            <div class=":uno: mb-2 flex items-center justify-between">
              <span class=":uno: text-sm text-foreground font-medium">{{ item.field }}</span>
              <span class=":uno: text-sm text-foreground-muted">{{ item.percentage }}%</span>
            </div>
            <div class=":uno: flex items-center justify-between">
              <span class=":uno: text-xs text-foreground-muted">
                {{ formatNumber(item.count) }} 个文档
              </span>
              <div class=":uno: rounded-full bg-surface-fill h-1.5 w-16">
                <div
                  class=":uno: rounded-full bg-primary h-1.5 transition-all duration-300"
                  :style="{ width: `${item.percentage}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <VEmpty v-else title="暂无数据" description="无法获取索引统计信息" />
  </div>
</template>
