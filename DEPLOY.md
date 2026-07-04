# Cloudflare Pages 部署

## 1. 连接仓库

1. 打开 Cloudflare Dashboard
2. 进入 `Workers & Pages`
3. 选择 `Create application`
4. 选择 `Pages`
5. 选择 `Connect to Git`
6. 选择 GitHub 仓库 `YouFangZeXian/AllMoneyPublic`

## 2. 构建设置

如果预设里没有 Vite，直接这样填：

- Project name: `allmoneypublic` 或你喜欢的名字
- Production branch: `main`
- Framework preset: `None`
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/`

环境变量添加：

```text
NODE_VERSION=22
```

## 3. 部署后访问

首次部署完成后，Cloudflare 会给一个类似下面的地址：

```text
https://allmoneypublic.pages.dev
```

手机浏览器打开后可以添加到主屏幕。后续代码推送到 GitHub 后，Cloudflare Pages 会自动重新部署，通常不需要重新添加桌面图标。

## 4. 当前公开版限制

这个公开版是纯静态 PWA：

- 不连接数据库
- 不保存真实云端账号
- 不同步跨设备数据
- 不包含外部自动写入数据链路

如果后续要做真正的云端多用户版本，建议下一阶段接 Cloudflare Workers + D1，并把登录和账本 CRUD 放到后端。
