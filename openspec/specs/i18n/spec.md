# i18n Specification

## Purpose
TBD - created by archiving change add-i18n-support. Update Purpose after archive.
## Requirements
### Requirement: 多语言支持

系统 SHALL 支持 3 种界面语言：简体中文(zh-CN)、英语(en-US)、俄语(ru-RU)。

#### Scenario: 默认语言设置

- **WHEN** 用户首次访问应用
- **THEN** 系统应使用浏览器语言偏好自动选择对应语言，若不支持则默认使用英语（en-US）

#### Scenario: 语言切换

- **WHEN** 用户在设置页面选择新语言
- **THEN** 系统应立即切换界面语言并更新所有可见文本

#### Scenario: 语言持久化

- **WHEN** 用户切换语言后刷新页面或重新访问应用
- **THEN** 系统应保持用户选择的语言设置

#### Scenario: 切换到俄语

- **WHEN** 用户在设置页面选择 «Русский»
- **THEN** 系统应立即将界面切换到俄ский язык并更新所有可见文本

### Requirement: 语言偏好存储

系统 SHALL 将用户的语言偏好存储在本地存储中，通过 Zustand store 的 preference 切片管理。

#### Scenario: 存储语言偏好

- **WHEN** 用户选择新语言
- **THEN** 系统应将语言代码（zh-CN、en-US 或 ru-RU）存储在 localStorage 的 LOBE_PREFERENCE 键中

#### Scenario: 读取语言偏好

- **WHEN** 应用初始化时
- **THEN** 系统应从 localStorage 读取已存储的语言偏好并应用

### Requirement: 翻译命名空间

系统 SHALL 使用命名空间组织翻译资源，支持按功能模块加载翻译。

#### Scenario: 命名空间定义

- **WHEN** 应用加载翻译资源
- **THEN** 系统应加载以下命名空间：common, chat, tool, setting, plugin, topic, portal, components, search, note, market, report, transaction, asset, insight, research, snapshot, asset-meta, account, asset-market-info, asset-market-info-fetcher, asset-management, notification, settingNotification, task, scheduled-job, asset-trend, auth

#### Scenario: 命名空间缺失处理

- **WHEN** 某个翻译键在当前语言（ru-RU）命名空间中不存在
- **THEN** 系统应回退到 fallback 语言（en-US）查找对应翻译

### Requirement: 复数形式支持

系统 SHALL 为俄语（ru-RU）正确处理复数形式：one（1, 21, 31…）、few（2-4, 22-24…）、many（0, 5-20, 25-30…）以及 other。

#### Scenario: 俄语复数渲染

- **WHEN** 翻译键使用 i18next 复数语法（如 `key_one`、`key_few`、`key_many`、`key_other`）且当前语言为 ru-RU
- **THEN** 系统应根据数量选择对应的复数形式展示

#### Scenario: 回退到 other

- **WHEN** 翻译键只定义了 `other` 而未定义 one/few/many
- **THEN** 系统应使用 `other` 形式作为兜底展示

### Requirement: 日期与数字本地化

系统 SHALL 在服务端根据当前用户的语言偏好本地化日期、数字和货币格式。

#### Scenario: 货币与日期格式

- **WHEN** 服务端为当前用户（语言 = ru-RU）格式化货币或日期
- **THEN** 系统应使用俄语 локаль（ru-RU）的 `Intl.NumberFormat` 和 `Intl.DateTimeFormat`（例如 `1 234,56 ₽` 或 `09.08.2026`）

#### Scenario: 默认语言格式

- **WHEN** 服务端格式化数据且 у пользователя не задан язык偏好
- **THEN** 系统应使用 en-US локаль 作为默认 формат

### Requirement: SSR 兼容性

系统 SHALL 确保 i18n 初始化与 Next.js App Router 的服务端渲染兼容。

#### Scenario: 服务端渲染

- **WHEN** 页面在服务端渲染时
- **THEN** 系统应使用默认语言（en-US）进行渲染，避免水合不匹配错误

#### Scenario: 客户端水合

- **WHEN** 页面在客户端完成水合
- **THEN** 系统应立即从 localStorage 读取用户偏好并切换语言（如有差异）

