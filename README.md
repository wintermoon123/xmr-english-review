# 英语错题巩固站

面向上海四年级学生的英语知识点巩固应用，知识点、词汇和句型已按《义务教育教科书（五·四学制）英语 四年级上册》（用户提供的 PDF）重新整理。支持教师拍照录入错题、错题本管理、针对性复习和学习报告。

## 运行

直接双击 `index.html` 即可使用。也可以启动本地服务器：

```bash
cd /Users/apple/Desktop/xmr
npm start
```

然后访问 `http://localhost:5173`。

## 教材对应范围

- Starter：Our friends / At school / Study skills / Numbers / Days of the week
- Unit 1：My school
- Unit 2：My classmates
- Unit 3：Animals and their homes
- Unit 4：Our birthday
- Unit 5：Visiting places
- Unit 6：It’s autumn!
- Unit 7：My healthy breakfast
- Unit 8：Be honest
- Unit 9：What time is it?
- Unit 10：Weather

知识点标签按“单元 + 语言点”命名，例如 `U5 there-be句型`、`U7 How often频率表达`、`U10 天气词汇与问答`，并保留 Starter、语音和阅读细节三类通用标签。

## 功能

- 拍照录入：上传错题图片，识别后核对题干、学生答案、正确答案和知识点标签。
- 错题本：按知识点、状态、关键词筛选，支持标记掌握、重新复习、删除。
- 针对性复习：按薄弱知识点或指定错题生成选择题/填空题，作答后即时反馈。
- 学习报告：展示易错知识点、正确率、最近复习记录和建议。
- 数据管理：浏览器本地保存，支持 JSON 完整备份和 CSV 错题表导入导出。

## OCR 与 AI 服务

图片识别使用 DeepSeek 视觉模型 `deepseek-flash`，通过服务端代理调用。API Key 只在服务端环境变量 `DEEPSEEK_API_KEY` 中保存，前端不保存任何密钥。

本地启动代理：

```bash
cd /Users/apple/Desktop/xmr/api
DEEPSEEK_API_KEY=你的密钥 npm start
```

代理默认监听 `http://localhost:8787`，接口为 `POST /api/ocr`，接收 JSON：

```json
{
  "image": "data:image/jpeg;base64,...",
  "grade": "四年级",
  "textbook": "义务教育教科书（五·四学制）英语四年级上册"
}
```

返回 JSON 至少包含 `prompt`、`studentAnswer`、`correctAnswer`、`reason`、`tags`、`semester`、`source`、`note`。

在网页“数据与设置”中把“图片识别模式”设为“DeepSeek 后端代理”，并填写代理地址即可启用。AI 出题仍使用本地规则 + 内置题库，也可另配 AI 代理：

- AI 代理：接收 `POST` JSON，包含 `knowledgePoints`、`wrongQuestions`、`count`，返回题目数组或 `{ "questions": [...] }`。
- 题目对象支持 `type: "choice" | "fill"`、`prompt`、`options`、`answer`、`explanation`、`tags`。

> 不要在浏览器前端保存任何 API Key。

## 数据说明

数据保存在浏览器 `localStorage`，键名为 `xmr_english_review_v2`。由于教材范围已调整，旧版 `v1` 数据不会自动迁移；如需保留，请先从旧版导出 JSON，再核对知识点标签后导入。清除浏览器数据会删除记录，建议定期导出 JSON 备份。
