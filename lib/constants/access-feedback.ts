export const accessFeedback = {
  login: {
    unavailableTitle: "当前环境还没接上登录能力",
    unavailableDescription:
      "匿名生成仍然可用。等补上 Supabase URL 和 publishable key，并在 Supabase 控制台配置正确的 Site URL / Redirect URLs 后，这里就能直接发送魔法链接。",
    unavailableInline:
      "当前环境还没有配置 Supabase Auth，暂时无法发送登录链接。",
    submitUnavailable:
      "当前环境未配置 Supabase Auth，暂时无法登录。",
    callbackError:
      "登录确认失败，请重新发送一次魔法链接。若是 staging，请先检查 Redirect URLs 和回调域名是否配置正确。"
  },
  history: {
    unauthenticatedTitle: "History 正在内测中，登录后逐步开放",
    unauthenticatedDescription:
      "首版主路径是免登录试用 PRD、Debug 和 Checklist。登录后，这里会显示你自己的历史记录；如果你想优先加入内测，也可以先留下联系方式。",
    unavailableDescription:
      "当前还没有连接到可用的持久化存储。补上 Supabase 环境变量后，这里会自动显示真实历史记录。",
    errorDescription:
      "历史记录暂时无法读取，但 PRD / Debug / Checklist 的匿名生成功能仍可正常使用。"
  },
  detail: {
    unavailableTitle: "详情暂时不可用",
    unavailableDescription:
      "当前还没有连接到可用的持久化存储。补上 Supabase 配置后，这里会显示真实详情。",
    unauthenticatedTitle: "登录后可查看详情",
    unauthenticatedDescription:
      "这条记录属于登录用户的私有 History。匿名模式下可以继续生成内容，但不会展示个人历史详情。",
    notFoundTitle: "这条记录暂时找不到了",
    notFoundDescription:
      "它可能不存在，或者当前账号没有访问权限。为了避免泄漏私有数据，系统会统一返回这个结果。",
    errorDescription: "详情暂时无法读取，请稍后再试。"
  }
} as const;
