# LOXP Shopify 主题 · 安装与配置指南

> 基于你提供的 Horizon v4.5.0。`shopify-local/theme/` 是完整主题源码，`shopify-local/loxp-theme.zip` 可直接上传。
> 本地已通过 `shopify theme check`（0 error；Horizon 自带 55 条 warning）。**因为不能连接你的店铺，真实数据下的视觉效果还没验收。**

## 0. 还没买套餐？可以先用免费开发店试跑

**真正的 Shopify 主题渲染必须有店铺**，但不需要先买付费套餐：

1. 注册免费的 Shopify Partners 账号（Dev Dashboard）
2. 在 Dev Dashboard 里创建一个 **development store**（开发店，免费、不限期；可以安装主题、用主题编辑器、加产品/集合、配置元字段、Markets）
3. 进开发店后台 → Online Store → Themes → Add theme → Upload zip → 选 `loxp-theme.zip`
4. 先预览、调主题；正式要绑域名上线时再选付费套餐

> 开发店限制：不能真实收款、不能作为正式线上店使用；付费应用也有限制。你的官网没有购物/支付，所以开发店非常适合用来验收。
> 也可以用 Shopify 新店的 3 天免费试用 + 前 3 个月 $1/月（以官网当前活动为准）来直接开正式店。
> 参考：[Dev stores（Shopify 官方）](https://shopify.dev/docs/storefronts/themes/tools/development-stores)
>
> 如果你只想先看页面长什么样、不想注册任何账号：我可以另外给你做一份**本地静态预览**（不需要 Shopify 店铺；但它不是 Shopify Liquid，后台、国家切换、表单提交都不会真实运行）。

---

## 1. 上传主题

**方式 A（最简单）**
1. Shopify 后台 → Online Store → Themes → Add theme → Upload zip file
2. 选择 `loxp-theme.zip`
3. **先不要 Publish**，点 Preview 检查；确认后再发布。

**方式 B（命令行）**
```bash
shopify theme push --unpublished --path shopify-local/theme
```

> 主题里保留了 Horizon 原有的搜索、购物车、404、博客等模板（不在本次设计范围内）。LOXP 的 5 个页面 + 全局 header/footer 已替换。

---

## 2. 主题设置（Theme settings → LOXP theme settings）

后台 → Online Store → Themes → Customize → Theme settings → **LOXP theme settings**：

| 设置 | 作用 |
|---|---|
| SHOP NOW button label | 所有 SHOP NOW 按钮文字 |
| Learn more link label | 卡片「了解更多」文字 |
| Product color prompt | 详情页「外观：选择你喜欢的颜色。」 |
| Product color name label | 详情页色块下方 `Color - ...` 里的 `Color` |
| Product information heading | 详情页「产品信息」 |
| Overview label | 「概述」 |
| Manual label | 「说明书」 |
| Amazon store URL | header 购物袋图标的跳转（亚马逊店铺） |
| Warranty purchase channels | 售后页「购买渠道」下拉，一行一个，格式 `显示文字\|提交值`（默认 16 个站点） |
| Beta countries | Beta 页国家列表，一行一个，格式 `显示文字\|提交值`（默认 16 国） |

> Horizon 原有的 Theme settings（颜色/字体等）还会显示，但 LOXP 页面不使用它们；LOXP 用系统字体和固定设计色。
> **Footer 的设置不在这里**，而是在 Theme settings 的另一个设置组 **LOXP Footer**，见 §11。

---

## 3. 菜单（Navigation）

**Main menu**（header 导航）
- 每个产品分类菜单项请**链接到 Collection（集合）**，hover 下拉才会显示该集合下的产品。
- 对应集合里必须至少有 **1 个已发布到 Online Store 渠道的产品**；集合本身也要发布到 Online Store，否则下拉不会出现。
- 检查方式：Products → 打开产品 → 状态是 **Active** 且在 Sales channels 里勾选了 **Online Store**；集合里再确认已经 **Add products**。
- 下拉按 `custom.model` 去重，每个型号只显示第一个产品；颜色产品不用都出现在下拉里。
- `Support` 链接到售后页 `/pages/warranty`。
- 导航会显示 Shopify 菜单里的内容；代码里没有写死。

**Footer 的 Product 列**
- Theme settings → **LOXP Footer** → `Product column menu` 选一个菜单。
- 没有选菜单时，会自动列出店铺全部集合。

---

## 4. 创建售后页 / Beta 页

后台 → Online Store → Pages → Add page：

| 页面 | URL handle | 主题模板 |
|---|---|---|
| Warranty | `warranty` | `page.warranty` |
| Beta | `beta` | `page.beta` |

> 建好后在 Theme editor 里，页面模板会自动出现；页面正文内容不需要填，页面结构由模板 section 提供。
> 导航 `Support` 指向 `/pages/warranty`；邀请函「Agree」默认跳 `/pages/beta`（可在条款设置里改）。

---

## 5. 国家（Markets）

Settings → Markets：
- 开启 / 添加这 16 个市场国家：US、CA、MX、BR、DE、FR、IT、ES、NL、SE、PL、BE、IE、GB、JP、AU
- 语言只保留 **English**
- 前台 header 右侧的国家按钮读取 Markets 的可用国家；切换后 SHOP NOW 链接按国家取

---

## 6. 产品配置：系列 → 型号分组 → 颜色产品（不用变体）

### 6.1 现在改成这样

| LOXP 叫法 | Shopify 里是什么 | 例子 |
|---|---|---|
| 系列 | Collection（集合） | `Laptop Stand` |
| 型号 | 同型号所有颜色产品共用同一个 `custom.model` 值 | `NH02-PRO` |
| 颜色 | 单独的一个 Product（产品） | `360° Laptop Stand Black` |

```
Laptop Stand（集合）
├─ 360° Laptop Stand Black          custom.model = NH02-PRO，custom.color = Black
├─ 360° Laptop Stand Glacier Blue   custom.model = NH02-PRO，custom.color = Glacier Blue
├─ 360° Laptop Stand Starlight White custom.model = NH02-PRO，custom.color = Starlight White
├─ 360° Laptop Stand ...            custom.model = NH-02
└─ ...
```

- **每个颜色建一个产品**；不要去加 Shopify 的颜色变体，产品保持默认变体即可。
- 同一型号的所有颜色产品，`custom.model` 必须填**同一个值**（例如都填 `NH02-PRO`）。这就是把颜色关联起来的字段。
- 同一型号的所有颜色产品要放进**同一个系列集合**（例如都加入 `Laptop Stand`）。列表页型号条、颜色卡片、详情页色块都用同一集合里的产品来分组。
- 不再需要 `custom.main_variant`、变体图片、变体级亚马逊字段。SHOP NOW 改成读取**产品级**字段（第 7 节）。
- 不需要类别元字段，也不需要额外的产品引用字段；`custom.model` 已经足够做关联。
- **如果你之前已经建了带颜色变体的产品**：按颜色拆成独立产品后，把旧的带变体产品从系列集合移除（或取消发布）。旧产品的颜色变体主题不会再使用，留在集合里会导致型号条/颜色卡片重复。

### 6.2 建「系列」（Collection）

后台 → **Products → Collections → Create collection**：

1. **Title**：系列名，如 `Laptop Stand`（会直接成为列表页大标题）
2. **Collection type**：选 Manual（手动）
3. **Add products**：把该系列的所有颜色产品都加进去
4. **Sort**：选 Manual（手动排序）—— 型号条/颜色卡片的顺序按这里的产品顺序来
5. **Collection image**：可上传，但**当前模板未使用集合图片**（首页的系列卡已改成纯图片块）
6. 保存

> 列表页顶部型号条会自动去重：**一个型号只显示一个**。
> 型号条的代表产品 = 主题编辑器里 `Primary color` 区块选中的那个产品；如果这个型号没有配 `Primary color` 区块，就用集合里该型号的第一个产品。
> Header 下拉也按 `custom.model` 去重，每个型号只显示第一个产品。

### 6.3 建「颜色产品」（Product）——以 360° Laptop Stand Black 为例

后台 → **Products → Add product**：

1. **Title（产品名称）**：填这个颜色的完整名称，如 `360° Laptop Stand Black`。详情页标题、卡片标题都用它。
2. **Description**：这个颜色的产品描述。用于详情页「概述」；列表页大图副标题取前 160 个字。
3. **Media/媒体文件**：这个颜色的产品图片（详情页顶部图集用）。**第一张媒体文件就是 Shopify 的 Featured image（中文后台叫“主媒体文件”/“特色媒体文件”）**，会用于型号条、颜色卡片、色块；请把最代表性的颜色图放在第一张（设置方法见下方）。
4. **Pricing**：网站不显示价格，但 Shopify 必须有价格，填 `0` 即可。
5. **Variants**：**不要添加颜色变体**。保留默认变体即可。
6. **Collections**：勾选所属系列（如 `Laptop Stand`）。
7. **Metafields**（第 7 节）：
   - `custom.model` = `NH02-PRO`
   - `custom.color` = `Black`
   - `custom.subtitle`、`custom.manual_url`、`custom.detail_images`
   - `custom.amazon_url`、`custom.amazon_links`
8. 保存。

然后**复制/参照这个产品，再建 Glacier Blue、Starlight White 等其他颜色产品**：
- 每个颜色一个产品；
- 每个产品的 `custom.model` 都保持 `NH02-PRO`；
- 每个产品改自己的 `custom.color`、标题、图片、Amazon 链接；
- 产品标题里可以带颜色，也可以不带；不带颜色时主题会把 `custom.color` 拼到颜色卡片标题后面。

> **主图（Featured image）在哪里设置？**
>
> 中文后台没有单独叫 Featured image 的字段；它就是**产品“媒体文件”中的第一张**（官方叫“主媒体文件”或“特色媒体文件”）。
>
> 设置路径：**产品 → 打开产品 → 媒体文件** → 将鼠标悬停在要作为主图的图片上 → 点击图片上的**星形图标**，该图片会移到第一位；也可以直接拖拽到第一张的位置。
>
> 手机端：媒体文件 → 查看全部 → 选择图片 → 更多菜单 → 设为默认值。
>
> 每个颜色产品的主图应该是**这个颜色的代表图**（不是细节图），因为型号条、颜色卡片、色块都读取它。

### 6.4 列表页的大图 + 颜色滑块

Shopify 的所有系列共用同一个 `collection` 模板，但**每个系列页面的型号组现在是自动从当前集合的产品生成的**，不会把其他系列的产品带进来：

1. 当前集合里有几个不同的 `custom.model`，就自动显示几组。
2. 每组的顺序 = 这个集合里产品出现的顺序；想调整顺序就到集合里调整产品排序。
3. 每组的默认主颜色 = 该型号在集合里的第一个产品。
4. 如果你要指定某个型号的主推颜色：
   - 进入 **Online Store → Themes → Customize** → 集合页
   - 在 `LOXP Collection` 区块里点 **添加区块** → 选 **`Primary color`**
   - 在这个区块的 **Primary product** 里选一个主推颜色产品，例如 `360° Laptop Stand Black`
   - 可以不加区块；不加就一直用该型号第一个产品做主图
5. 自动显示效果：
   - 大图 = 主颜色产品的主媒体文件（第一张图片）
   - 大标题 = 主颜色产品的 Title
   - 副标题 = 主颜色产品 Description 前 160 个字
   - 下方颜色滑块 = 这个集合里同 `custom.model` 的其他颜色产品
   - 每张卡片 = 该颜色产品自己的图 / 标题 / 副标题 / SHOP NOW
   - 点击大图或卡片 = 对应颜色产品的详情页
6. 顶部型号条是自动的，不用在这里配

> 大图、卡片、型号条和导航下拉都只读取每个产品自己的图片，不会再用变体图。
> 之前叫 `Main model` 的区块现在改名为 `Primary color`，只负责“指定主颜色”，不再负责决定显示哪些型号组。

### 6.5 详情页自动读取

| 页面元素 | 读哪个字段 |
|---|---|
| H1 型号 | `custom.model`（没填用产品标题） |
| 标题 | 产品 Title |
| 图集 | 产品 Media |
| 颜色色块 | 所有 `custom.model` 相同、且和当前产品在同一个集合的其他产品；色块图 = 各产品的主媒体文件（第一张图片）；点击 = 跳到那个颜色产品的详情页 |
| 当前颜色名 | `custom.color`（没填用产品标题） |
| SHOP NOW | 当前产品自己的 `custom.amazon_url` / `custom.amazon_links` |
| 概述 | 产品 Description |
| 说明书 | `custom.manual_url` |
| 产品详情图 | `custom.detail_images` |
| 价格 / 库存 | 不使用（不显示） |

> 详情页颜色色块是通过“当前产品所在的所有集合”查找同 `custom.model` 产品得到的，所以**同一型号的颜色产品必须至少在一个共同集合里**（就是系列集合）。
> 如果详情页没有出现颜色色块，先检查其他颜色产品是否和当前产品在同一个系列集合里。

> 不用填：SKU、条码、重量、Vendor、Tags、Product type、集合图片、`custom.main_variant`、变体级元字段 —— 当前模板都不读取。

---

## 7. 产品自定义字段（Product Metafields）

> 入口：**Settings → Metafields and metaobjects**（旧版叫 Custom data）→ 选 **Products** → **Add definition**。
> 也可以 Products → 打开一个产品 → **Metafields** → Add definition。
> **Name** 只是后台显示名，随便起；**Namespace and key** 必须和下表完全一致。
> 这些字段全部建在 **Products** 下，建好后在产品页底部填写；**不需要再建 Variant 字段**。

### 7.1 产品字段

| Name（显示名） | Namespace and key | Content type | One value / List | 必填 | 填什么 | 用在哪 |
|---|---|---|---|---|---|---|
| Model | `custom.model` | Single line text | One value | **必须** | 型号，如 `NH02-PRO`；同型号所有颜色产品填同一个值 | 分组、型号条、导航下拉名、详情页 H1、说明书链接文字 |
| Color | `custom.color` | Single line text | One value | 建议填 | 颜色名，如 `Black` | 详情页色块标签、颜色卡片标题（标题不含颜色时自动拼上） |
| Subtitle | `custom.subtitle` | Single line text | One value | 选填 | 颜色卡片副标题，如 `Fits with MacBook Pro Air (10–16")` | 列表页颜色卡片副标题 |
| Manual URL | `custom.manual_url` | URL | One value | 选填 | 说明书 PDF 链接 | 详情页「说明书」 |
| Detail images | `custom.detail_images` | File → Image | **List of values** | 选填 | 多张详情图，按展示顺序 | 详情页底部详情图（无间距） |
| Amazon URL | `custom.amazon_url` | URL | One value | 建议填 | 这个颜色产品的默认亚马逊链接 | SHOP NOW |
| Amazon links | `custom.amazon_links` | JSON | One value | 选填 | 按国家覆盖的亚马逊链接表 | SHOP NOW 按国家取值 |

> `custom.manual_url`：先把 PDF 上传到 **Content → Files**，复制文件链接再填。
> `custom.detail_images`：Content type 选 **File → Image**，把 **One value 改成 List of values**，上传多张图；顺序按后台列表顺序。
> `custom.main_variant` 现在**不再使用**，可以删掉或忽略。
> 如果之前把 `custom.amazon_url` / `custom.amazon_links` 建在了 Product variants 下，需要在 **Products** 下重新建一份；主题会优先读产品级字段，读不到才会兼容旧变体字段。

`custom.amazon_links` 填法（键用大写 ISO：US、CA、GB、JP、AU…）：

```json
{
  "US": "https://www.amazon.com/dp/XXXXXXXX",
  "CA": "https://www.amazon.ca/dp/XXXXXXXX",
  "GB": "https://www.amazon.co.uk/dp/XXXXXXXX",
  "JP": "https://www.amazon.co.jp/dp/XXXXXXXX"
}
```

> 取值顺序：产品级国家覆盖 → 产品级 `custom.amazon_url` →（兼容）变体级国家覆盖 →（兼容）变体级默认 → 都没有则 SHOP NOW 禁用。

### 7.2 怎么填值

**Products → 打开某个颜色产品 → 页面底部 Metafields → 填 → Save。**

每个颜色产品都单独填自己的 `custom.amazon_url` / `custom.amazon_links`；不需要点进变体。

### 7.3 完整示例：NH02-PRO 的三个颜色

| 配置项 | 产品 A | 产品 B | 产品 C |
|---|---|---|---|
| Title | `360° Laptop Stand Black` | `360° Laptop Stand Glacier Blue` | `360° Laptop Stand Starlight White` |
| custom.model | `NH02-PRO` | `NH02-PRO` | `NH02-PRO` |
| custom.color | `Black` | `Glacier Blue` | `Starlight White` |
| custom.subtitle | 卡片副标题（每个颜色可不同） | 同左 | 同左 |
| Amazon URL | 这个颜色的亚马逊链接 | 这个颜色的亚马逊链接 | 这个颜色的亚马逊链接 |

- 这三个产品都加入系列集合 `Laptop Stand`。
- 集合页会自动显示 `NH02-PRO` 这一组；如果需要指定 Black 为主推色，可选：主题编辑器 → 集合页 → 添加 `Primary color` 区块 → **Primary product** 选 `360° Laptop Stand Black`。
- 列表页：型号条显示 `NH02-PRO`，代表图/链接用 Black 产品（指定后）；大图是 Black；颜色滑块自动出现 Glacier Blue、Starlight White。
- 详情页（Black）：色块用 Black、Glacier Blue、Starlight White 三个产品的主媒体文件（第一张图片），点别的色块就跳到那个颜色产品的详情页。

### 7.4 常见问题

- **列表页型号条一个型号只显示一个**：正常，主题按 `custom.model` 去重。
- **列表页没有颜色滑块**：这个型号的其他颜色产品必须也在**当前集合**里，且 `custom.model` 完全一致。
- **列表页显示了别的系列的产品**：更新主题后应该不会再出现；每组只会取当前集合内的同 `custom.model` 产品。请确认你查看的是正确的集合 URL，并且旧产品没有混进当前集合。
- **详情页没有颜色色块**：其他颜色产品要和当前产品在**同一个集合**里；同型号所有颜色产品的 `custom.model` 要一致。
- **色块选中/颜色名不对**：填 `custom.color`。
- **SHOP NOW 灰掉或点不了**：当前产品没填产品级 `custom.amazon_url`，也没有对应国家覆盖。
- **卡片标题多了颜色**：产品标题里不含 `custom.color` 时主题会自动拼上；如果标题本身已经写了颜色，就不会重复。不想要这个行为，就把标题写完整或清空 `custom.color`。
- **详情图不显示**：`custom.detail_images` 类型要是 File → Image 且 List of values。
- **大图副标题是 Description 前 160 字**，不是 `custom.subtitle`。
- **还需要创建 Shopify 变体吗**：不需要；颜色产品保持默认变体即可。
- **需要类别元字段/产品引用吗**：不需要；用 `custom.model` 关联即可。

### 7.5 最快跑通一个型号的检查表

- [ ] 建好系列集合（Manual），并把该型号所有颜色产品加入
- [ ] 每个颜色产品是独立 Product，Title 含颜色名
- [ ] 每个颜色产品 `custom.model` 填相同值、`custom.color` 填颜色
- [ ] 每个颜色产品有媒体文件，且主图（第一张）是该颜色的代表图
- [ ] 每个颜色产品有 `custom.amazon_url`（国家覆盖可选）
- [ ] 集合页看得到自动生成的型号组；如需指定主推色，加 `Primary color` 区块
- [ ] 详情页确认色块能跳到其他颜色

---

## 8. 首页（Theme editor → 首页）

**Hero Carousel**
- 选区块 `Slide`：Desktop image + Mobile image（+ alt、可选 link）
- 图片规格见 `docs/image-guide.md`：桌面 3840×2160，手机 1080×1920；四周安全区按指南
- 可加多张、调顺序；autoplay / 圆点 / 箭头在区块设置里

**Home Images**
- 预置了 2 个 Image 区块，分别上传「Elevate Every Moment」和「Find Your Perfect Ergonomic Setup」**整张图**
- 可继续加图片块、调顺序
- 每块可配桌面图、手机图、alt、link；没有文字/按钮组件，文案直接做在图片里

**Footer 的 Discord 区**不是首页图片块，是全局 Footer（所有页面都有）；文案/按钮在 Theme settings → **LOXP Footer** 里改。

---

## 9. 产品页（自动读取）

详情页由 `templates/product.json` 自动渲染，字段映射见 §6.5 和 §7，**不需要额外配置 section**。页面只展示：图集、型号、标题、颜色色块（链接到同型号颜色产品）、SHOP NOW、产品信息（概述 + 说明书）、产品详情图。

---

## 10. 售后页 / Beta 页表单

主题编辑器 → Pages → 选对应模板：
- **售后页**：`LOXP Warranty Form` 区块 → `Submit endpoint URL` 填 Cloudflare Workers 地址
- **Beta 页**：`LOXP Beta Form` 区块 → 同样填 Workers 地址
- 字段名、错误提示、按钮文案、邀请函文案都在对应区块设置里可改
- 现在 endpoint 是空的，点提交会显示错误；等你的 Workers 接口文档到了再填/调整请求字段

**当前前端发送的 JSON（等你的 Workers 文档来了可调整）：**
- 售后：`channel`, `last_name`, `first_name`, `order_number`
- Beta：`last_name`, `first_name`, `country`, `email`, `address`, `city`, `state`, `zip`, `nda`, `notify`, `test`
- 售后提交成功后：如果返回 JSON 里有 `show_invitation: true`（也兼容 `invitation` / `invite` / `showInvite`），弹出邀请函；否则显示成功文案

---

## 11. Footer

**Theme settings → LOXP Footer**（Theme settings 是主题编辑器左下角的齿轮图标）：
- **Discord**：标题、文案、按钮文字、链接
- **Product column**：Product column menu（不选则自动列出全部集合）
- **Contact column**：标题、邮箱、Instagram、Facebook
- **Amazon column**：标题
- **Bottom**：版权行

> 因为之前 Shopify 一直报 `footer is not a valid section type`，Footer 已改为直接由 `layout/theme.liquid` 调用 `snippets/loxp-footer.liquid` 渲染，不再依赖 footer section；所以它不会出现在主题编辑器左侧的区块列表里。改 Footer 内容请到上述 Theme settings → LOXP Footer。

手机端三列自动变手风琴，Product 默认展开。

---

## 12. 目前还没做完 / 需要你提供的

- **Cloudflare Workers + D1 接口文档**（请求体/返回值/成功失败/邀请函触发字段）
- **真实图片**：首页 hero 每张 slide 的桌面+手机、首页图片块、售后页 hero 图、产品图/详情图等
- **产品数据**：系列集合、每个颜色一个产品、`custom.model`/`custom.color`/副标题、亚马逊链接、说明书 PDF
- **菜单**：Main menu（集合链接 + Support）、Footer 菜单（可选；不配会自动列出全部集合）
- **页面**：创建 `warranty` 与 `beta` 页面并选模板
- **Markets**：开启 16 个国家
- **页面视觉验收**：因为没连你的店铺，还没有用真实数据看过；上传后按 `docs/requirements.md` §14 验收

---

## 附：本次改动/新增的文件

- `layout/theme.liquid`：引入 `loxp.css` / `loxp.js`，body 增加 `data-template`；Footer 改为 `{% render 'loxp-footer' %}` 直接渲染
- `config/settings_schema.json` / `settings_data.json`：新增 `LOXP theme settings` 和 `LOXP Footer` 设置组
- `sections/header-group.json`：换成 LOXP header
- `sections/loxp-header.liquid`
- `sections/footer.liquid`：原 Horizon footer 已替换为 LOXP footer；当前不再参与渲染（保留文件以兼容旧 footer 分组）
- `snippets/loxp-footer.liquid`：实际渲染的 Footer 区块
- `sections/loxp-hero.liquid`
- `sections/loxp-home-images.liquid`
- `sections/loxp-collection.liquid`
- `sections/loxp-product.liquid`
- `sections/loxp-page-hero.liquid`
- `sections/loxp-warranty-form.liquid`
- `sections/loxp-beta-form.liquid`
- `snippets/loxp-country-switcher.liquid`
- `snippets/loxp-image.liquid`
- `snippets/loxp-srcset.liquid`
- `snippets/loxp-product-shop-url.liquid`
- `templates/index.json` / `collection.json` / `product.json` / `page.warranty.json` / `page.beta.json`
- `assets/loxp.css` / `assets/loxp.js`
- `assets/` 下你提供的图标 + `loxp-logo.svg`
