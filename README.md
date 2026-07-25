# CRECHE V3 — 三语前台管理版

这是在 V3 视觉基础上升级的版本。访客一次只看到所选语言；搜索会同时检索中文、英文和意大利语。你可以从网页右上角 ADMIN 登录，新增、修改、删除内容并上传文件。保存后所有访客会立即看到，不再需要修改 GitHub 中的 content.json。

## 首次设置（只做一次）

1. 在 Supabase 创建一个免费项目。
2. 打开 SQL Editor，复制并运行 `supabase/setup.sql` 全部内容。
3. 在 Supabase 的 Authentication > Users 中创建你的管理员账户（邮箱和密码）。不要开放公开注册。
4. 打开 Project Settings > API，复制 Project URL 和 anon/public key。
5. 编辑 `assets/config.js`，替换两个 `PASTE_...` 值。
6. 把这个文件夹里的全部文件上传并覆盖 GitHub 仓库根目录。Vercel 会自动重新部署。

## 日常使用

访问网站，点右上角 ADMIN，用 Supabase 中创建的邮箱和密码登录。每条内容有“中文 / English / Italiano”三个编辑标签页。三种语言保存在同一条记录中，但访客只看到当前选择的语言。正文可以只保留原始语言；缺少当前语言时，网站会回退显示原始语言并提示。

文件会上传到 Supabase Storage 的 `creche-files` bucket。网页链接保存在 Source URL。

## 安全说明

`assets/config.js` 中的 publishable key 可以公开。真正的权限由 `setup.sql` 中的 Row Level Security 控制：任何访客只能读取；只有已登录的 Supabase 用户可以写入或删除。不要把 service_role key 放进网页。
