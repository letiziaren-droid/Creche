# Research Station V1

无需 WordPress 和插件，可免费部署到 GitHub Pages。

## 发布
1. GitHub 新建 Public repository，例如 `research-station`。
2. 解压本项目，把全部文件上传到仓库根目录。
3. Settings → Pages。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，Folder 选择 `/root`，保存。

## 修改资源
编辑 `data/resources.json`，复制现有对象并修改。

## 修改研究领域
编辑 `data/research.json`。

## 修改语言学习
编辑 `data/languages.json`，其中 `progress` 为 0–100。

## 本地预览
直接双击 HTML 时浏览器可能阻止读取 JSON。可在项目文件夹运行：

```bash
python -m http.server 8000
```

访问 `http://localhost:8000`。部署到 GitHub Pages 后无需这一步。
