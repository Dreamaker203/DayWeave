# DayWeave

> Weave your days into a life.

DayWeave 是一个面向 Obsidian 的结构化人生记录插件。它帮助你只留下值得未来重新看到的事件、人物、知识、认知、灵感与决定，并始终将数据保存在本地 Markdown 中。

## 当前版本

V0.1 Phase 1 提供可运行的插件骨架：

- DayWeave Dashboard 与六种记录入口
- Obsidian Ribbon 图标
- `DayWeave: Open Today` 命令
- Daily Notes、People 与界面设置
- 深色、浅色和自定义主题友好的原生 CSS

卡片表单、Daily Note 写入和人物页面将在 Phase 2 接入。当前点击卡片只会显示阶段提示，不会修改 Vault。

## 架构

```text
src/
├── main.ts                    # 插件生命周期与 Obsidian 集成
├── constants.ts               # 稳定标识与文案常量
├── settings/
│   ├── settings.ts            # 类型、默认值与持久化数据解析
│   └── settings-tab.ts        # 设置界面
└── views/
    └── dashboard-view.ts      # Dashboard 视图
```

Phase 1 刻意保持骨架小而清晰。下一阶段会在 `core/`、`blocks/`、`modals/` 与 `services/` 中加入 Block Registry、结构化表单和 Markdown 服务，避免 UI 直接操作 Vault。

## 开发

需要 Node.js 18 或更新版本。

```bash
npm install
npm run typecheck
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

## Phase 1 验收

- 启用插件后 Dashboard 默认打开。
- 点击左侧 Ribbon 的日历爱心图标可重新打开 Dashboard。
- 命令面板可以执行 `DayWeave: Open Today`。
- 六张卡片在深色与浅色主题下均清晰可读。
- 设置页可以保存 Daily Notes Folder、Date Format、People Folder、自动创建人物页面与启动时打开 Dashboard。

## 产品原则

- Markdown First
- Local First
- Low Friction, High Meaning
- Capture → Structure → Connect → Reflect

DayWeave 不上传数据、不需要账号，也不采集遥测。
