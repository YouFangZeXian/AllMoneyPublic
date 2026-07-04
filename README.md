# AllMoney Public

AllMoney Public 是一个移动端优先的个人资产管理 PWA 模板，用来记录多个资产账户、资产分类、储蓄目标和余额变化趋势。

这个公开版本不包含任何私人资产数据，也不包含外部自动写入数据链路。默认数据保存在当前浏览器的 `localStorage`，适合做公开模板、前端演示和后续接入真实后端前的 MVP。

## 功能

- 总资产概览，支持 CNY / USD 展示切换
- 本地隐藏金额模式
- 资产池：添加、编辑、删除账户
- 自定义资产分类和分类颜色
- 资产图标上传，图片会保存为浏览器本地 data URL
- 目标计划：添加、编辑、删除个人目标
- 趋势页：根据本地快照和交易记录展示余额变化路径
- 本地账号：注册、登录、退出、重置演示账本

## 本地运行

```bash
npm install
npm run dev -- --port=5173
```

打开：

```text
http://127.0.0.1:5173/
```

## 构建

```bash
npm run build
```

生产构建输出目录为 `dist/`。

## 数据说明

公开版目前是纯前端静态应用：

- 注册/登录账号只保存在当前浏览器
- 账本数据只保存在当前浏览器
- 换手机、换浏览器或清理浏览器数据后，本地账本不会自动同步
- 如果后续要做真正的多设备账号同步，需要接入后端，例如 Cloudflare Workers + D1 / KV / R2

## Cloudflare Pages

在 Cloudflare Pages 连接 GitHub 仓库后使用：

- Framework preset: `None`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`
- Environment variable: `NODE_VERSION=22`

如果 Cloudflare 页面里有 Vite 预设，也可以选 Vite；没有就选 `None`，手动填写上面的构建命令和输出目录即可。
