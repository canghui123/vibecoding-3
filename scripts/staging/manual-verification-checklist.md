# Manual Verification Checklist

## Before you start
- 准备两个测试账号：
  - Account A
  - Account B
- 准备一个真实 staging 域名
- 确认 `/ops` 已可访问

## Manual steps

### Auth callback
1. 打开 `/history`
2. 点击登录
3. 用 Account A 完成 magic link
4. 确认成功回到 `/history`

### Generation
1. 打开 `/prd`
2. 生成一条 PRD
3. 打开 `/debug`
4. 生成一次报错分析
5. 打开 `/checklist`
6. 生成一次架构清单

### History / Detail
1. 回到 `/history`
2. 确认能看到刚才的三条记录
3. 逐条打开 detail 抽屉
4. 确认 payload 正常显示

### Isolation
1. 退出 Account A
2. 登录 Account B
3. 确认 Account B 看不到 Account A 的 history
4. 尝试访问 Account A 的 detail
5. 期待 safe not_found，而不是原始权限报错

### Observability
1. 打开 PostHog
2. 确认 `landing_view`、`click_primary_cta`、`start_*`、`success_*`
3. 打开 Sentry
4. 确认至少有一条受控事件

## Fail fast
- 回跳失败：先停，检查 `NEXT_PUBLIC_APP_URL` 和 Supabase URL Configuration
- 生成大面积失败：先停，检查 LLM env 和 provider
- history 泄漏：立即停止联调和投放
