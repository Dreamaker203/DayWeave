# DayWeave

> Weave your days into a life.

DayWeave 是一个面向 Obsidian 的结构化人生记录插件。它帮助你只留下值得未来重新看到的事件、人物、知识、认知、灵感与决定，并始终将数据保存在本地 Markdown 中。

## 当前版本

V0.1 Phase 7 提供 Event、People、Learning 与 Insight 四个可实际使用的记录流程，并建立完整的 Editorial Journal 视觉系统：

- Editorial Today 页面、日期 Hero 与 Day of Year
- 一个主 Capture、五个轻量次级入口与 Quick Capture
- 当天 Markdown 记录投影生成的轻量 Weave Timeline
- Obsidian Ribbon 图标
- `DayWeave: Open Today` 命令
- Daily Notes、People 与界面设置
- 深色、浅色和自定义主题友好的原生 CSS
- `JournalBlockDefinition` 与 `BlockRegistry`
- Progressive Disclosure Block Modal，每次只呈现一个问题
- 回答核心问题后即可立即保存，也可通过“继续 / 跳过”深入补充
- 所有步骤支持 `Cmd/Ctrl + Enter` 快速保存
- 保存后显示“已织入今天”，随后返回并刷新 Today
- Event Block 按需创建 Daily Note，并安全追加到 `## ✨ Events`
- `DayWeave: Add Event` 命令
- People Block、`DayWeave: Add Person` 命令与人物双链
- 按需创建人物页面，并为已有页面去重追加 Daily Note 交互
- Learning Block、`DayWeave: Add Learning` 命令与知识双链
- Insight Block 与 `DayWeave: Add Insight` 命令

Idea 和 Decision 仍显示后续阶段提示，不会修改 Vault。

## 架构

```text
src/
├── blocks/                    # 独立 Block 定义与 Markdown 渲染
├── core/                      # Registry、Journal、Markdown 与 Timeline 解析
├── modals/                    # 渐进式捕捉会话与单问题 Modal
├── services/                  # Daily Note、Timeline 与 Vault 文件边界
├── main.ts                    # 插件生命周期与 Obsidian 集成
├── constants.ts               # 稳定标识与文案常量
├── settings/
│   ├── settings.ts            # 类型、默认值与持久化数据解析
│   └── settings-tab.ts        # 设置界面
└── views/
    └── today-view.ts          # Editorial Today 与 Weave Timeline
```

UI 不直接操作 Vault。新增 Block 只需注册一个定义，Journal 与文件保存链路无需增加类型分支。

## 开发

需要 Node.js 18 或更新版本。

```bash
npm install
npm run typecheck
npm test
npm run build
```

开发监听模式：

```bash
npm run dev
```

## 手动安装到 Obsidian

1. 运行 `npm install && npm run build`。
2. 在测试 Vault 中创建 `.obsidian/plugins/dayweave/`。
3. 将 `main.js`、`manifest.json`、`styles.css` 复制到该目录。
4. 重启 Obsidian，进入「设置 → 第三方插件」，启用 DayWeave。

开发插件有修改 Vault 的能力。请先在独立测试 Vault 中验证，再放入日常使用的 Vault。

## Phase 2 验收

- 启用插件后 Dashboard 默认打开。
- 点击左侧 Ribbon 的日历爱心图标可重新打开 Dashboard。
- 命令面板可以执行 `DayWeave: Open Today`。
- 六张卡片在深色与浅色主题下均清晰可读。
- 设置页可以保存 Daily Notes Folder、Date Format、People Folder、自动创建人物页面与启动时打开 Dashboard。
- 点击任意已启用 Block 后，默认只看到一个核心问题和一个大文本区域。
- 回答核心问题后可直接保存；“继续”逐步显示补充问题，“跳过”不会产生空内容。
- 返回上一步时已填写内容仍然保留，任意步骤均可使用 `Cmd/Ctrl + Enter` 保存。
- 保存后短暂显示“已织入今天 / Woven into today.”，再返回 Today。
- 保存后按需创建当天 Daily Note；已有文件和已有 Section 不会被覆盖。
- 同一天可以连续添加多条 Event，其他二级 Section 保持原位。
- People 表单保存后会写入 `## 👥 People`，并在开关启用时创建或更新人物页面。
- 同一个人在同一天重复记录时，人物页面不会重复添加相同 Interaction。
- Learning 表单会写入 `## 📚 Learning`，主题和相关笔记使用标准 Obsidian 双链。
- Insight 表单会写入 `## 🧠 Insights`，突出过去认知、当前理解与后续行动。
- Today 下半部分按时间显示当天片段；旧记录没有时间时显示 `TODAY`，不会伪造时间。

新记录会在 Markdown 中加入标准 HTML comment，例如：

```markdown
<!-- dayweave:time=09:42 -->
```

该标记在阅读视图中不可见，不改变 Block 正文、双链或卸载插件后的可读性。

## 产品原则

- Markdown First
- Local First
- Low Friction, High Meaning
- Capture → Structure → Connect → Reflect

DayWeave 不上传数据、不需要账号，也不采集遥测。
