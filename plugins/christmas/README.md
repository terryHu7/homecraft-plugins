# Christmas Decorations / 圣诞装饰

A reversible, client-only seasonal decoration pack for Homecraft Plugin API 1.
可关闭还原的纯前端圣诞装饰包，支持自动摆放和每年生效的日期范围。

![Christmas decorations](preview.png)

## Features / 功能

- Eight-layer trees in four sizes, with pixel stars, draped multicolored lights and ornaments.
  主树按空地分四档，约 3.2、4.8、6.4、9.5 米高；八层树冠上的星星、垂挂灯串和彩球依次明暗变化。
- Four-phase, 4.8-second tree light waves; a steady mode respects reduced-motion preferences. No extra real-time lights.
  四相位、4.8 秒周期的树灯明暗流转；系统开启减少动态效果时改为常亮，不添加实时光源。
- One rectangular candy frame fits both rectangular and oval portals, with red-and-cream stripes, pine, snow, bows, stars and double-sided lights. The vortex retains its original shape.
  外框统一采用方形红白糖果门，按传送门尺寸适配，搭配松枝、积雪、蝴蝶结、星星及双面彩灯；内部漩涡保留原形，椭圆门也不再使用椭圆框或花环。
- At night Santa approaches on a two-reindeer sleigh and delivers a present beside the player. Acceptance is optional.
  夜晚圣诞老人乘双驯鹿雪橇来找玩家，将礼物送至身旁；玩家可主动领取，也可选择下一晚再收。
- Only accepting the present unlocks world-worn hats and a red-and-white Christmas outfit. Photo-only try-on is independent; entering the world never auto-equips them.
  世界内的圣诞帽与红白套装仍需主动收礼解锁；拍照试穿独立提供，不再一进入世界就换装。
- Automatic placement uses the current world's public layout, terrain and walking information; unsafe locations are skipped.
  自动读取当前世界布局，避开出生点、站点、传送门、水域及已知障碍；找不到安全位置就跳过。
- Optional hand-placed trees, gifts, wall wreaths and suspended garlands.
  支持手动指定圣诞树、礼物、墙面花环和悬挂灯串的位置。
- Candy-cane lanterns, static snowman families and an outdoor gift hunt, all with conservative ground, clearance and local-route validation.
  新增糖果拐杖灯、静态雪人家庭和室外礼物寻宝；放置前检查支撑、完整占地、净空与局部步行通路。
- Site-anchored house wreaths, red bows, window candles and garlands. Each mount is supplied by the world owner and rejected if it intersects known walls or objects; eaves are never guessed.
  支持由各世界显式配置挂点的门口花环、红色蝴蝶结、窗边蜡烛和屋檐灯串；会跳过与已知墙体或物件冲突的位置，不猜测屋檐。
- An optional, site-anchored reindeer plush can be placed on a clear interior floor; it shares the decoration batch and uses the same furniture-clearance checks.
  可由世界配置在室内净空处放置麋鹿玩偶；复用装饰批次，并检查家具占地与净空。
- An optional cocoa stall with gifts, cookies, slow steam and a native holiday greeting; an optional red wish mailbox opens a native card. Wishes stay in page memory only and are never sent.
  可选热可可摊包含礼物、饼干、缓慢热气和原生节日祝福；红色许愿信箱打开原生卡片，愿望仅保留在当前页面内，不会发送。
- Bounded, short-lived snow footprints appear only on verified outdoor snowy ground. Optional night effects add rare single meteors and a faint distant aurora; both yield to Santa and reduced-motion settings.
  脚印仅出现在已验证的室外积雪地面，数量有上限并会淡去；可选夜空效果以低亮度远景极光和偶发单颗流星为主，并避让圣诞老人及减少动态效果。
- Open treasure presents for blessings and four unique rewards: the snowman outfit and reindeer, Santa and tree plushies. Opening every present guarantees all four; Santa's red outfit remains a separate night-delivery reward.
  拆开寻宝礼盒会收到祝福，并随机获得雪人装、麋鹿玩偶、圣诞老人玩偶和圣诞树玩偶；开完保底集齐四种，每种只获得一次。红白圣诞装仍由夜晚送礼解锁。
- One native bilingual Christmas corner button opens a dropdown with wardrobe, unlocked sleigh actions and an explicit theme on/off control. Click outside or press Escape to close it; the disabled theme can be enabled again from the same menu. Mobile detail reduction and the annual date window remain unchanged.
  右上角只保留一个双语圣诞按钮，点击展开换装、解锁后的雪橇操作及主题开关；点击外部或按 Escape 收起，关闭主题后仍可从同一菜单重新开启。移动端自动精简，并遵循每年生效的节日日期。
- Snowfall by default while the theme is active; disabling, season expiry or disposal restores the previous weather unless the visitor has manually changed it. Day/night and saved preferences stay unchanged.
  主题生效时默认下雪；关闭、节日结束或卸载时恢复原天气。如果访客中途手动换过天气，则保留其选择。不改变昼夜和长期设置。
- Independent decorative geometry: no changes to terrain, navigation or shared materials. No network requests or backend.
  装饰独立存在，不改地形、寻路或共享材质；无网络请求，无后端。

Candy lanterns shuffle six festive light colors when their safe placement is committed. Each lantern's bulb, halo and ground glow use the same color, and theme toggles retain the session's colors and positions. No real-time lights are added.
糖果灯安全落位后随机分配六种节日灯色，灯芯、光晕和地面光色保持一致；关闭再开启主题不会重抽颜色或位置，不增加实时灯光。

The active plugin also gives existing HUD controls a reversible Christmas skin: pine green, cranberry red, gold trim and small snow accents on the top buttons, portal controls, minimap frame, Dock and interaction prompt. Original icons, map content and button actions stay unchanged. Theme hiding, expiry and disposal restore the original appearance without editing engine files.
主题开启时，顶部按钮、传送门控件、小地图边框、底部 Dock 和互动提示会统一使用松绿、圣诞红、金边与积雪装饰。保留原图标、地图内容和按钮功能；关闭主题、节日到期或卸载后自动恢复原外观，不修改引擎文件。

The Dock's About avatar wears a decorative Santa hat. A small pixel Santa doll sits outside the minimap's top rim, with a smaller size on mobile. These pointer-transparent CSS decorations never cover map content or replace the avatar skin, map canvas or branding, and disappear with the theme.
底部 Dock 的个人头像叠加圣诞帽，小地图边框上沿外侧放置像素圣诞老人玩偶，手机上适当缩小，不画进地图内容。装饰不接收点击、不替换角色皮肤、地图画布或品牌标识，关闭主题后一并移除。

The phone gains a snowy pine-and-presents wallpaper, festive casing, gold-trimmed app icons with small snow caps, and warm paper app cards with cranberry actions. Original app icons, labels, links, navigation and camera UI remain intact; third-party pages are not restyled. All phone styling restores automatically when the theme is disabled, expires or is disposed.
手机增加雪地圣诞树与礼物壁纸、节日外框、金边积雪应用图标，以及暖纸色应用卡片和圣诞红操作按钮。保留原应用图标、名称、链接、返回导航和相机界面；不修改第三方网站内容。关闭主题、节日到期或卸载后自动恢复手机原样。

## Photo frame / 圣诞相框

The green edge is only 1.3% of the image's shorter side; the photo opening retains over 90% of the image area in landscape, portrait and square formats. Small lights, pine sprigs, Santa and presents stay along the edges and corners.
绿色外边仅占照片短边约 1.3%，横屏、竖屏和方形的照片开口均保留超过 90% 的画面面积。小彩灯沿顶边排列，松枝、圣诞老人和礼物缩小为边角点缀，不再使用大面积绿色底板。

With photo-frame support in the host, opening Phone → Camera while Christmas is active automatically selects the Christmas frame. The frame selector also offers Window frame and No frame; an explicit choice is kept when reopening the camera or toggling the theme during the current page session. Preview and saved PNG use the same artwork, with a transparent photo opening and Homecraft branding retained.
宿主支持照片相框接口时，圣诞主题开启后，进入「手机 → 相机」默认使用圣诞相框。底部相框选项可切换「窗口相框 / 圣诞相框 / 无相框」；手动选择会在当前页面内保留，重新打开相机或切换主题不会覆盖选择。预览和保存的 PNG 使用同一套图案，照片区域透明，并保留 Homecraft 标识。

Set `photoFrame:false` to disable only this frame. Deactivation, season end and disposal remove it; the camera falls back to its standard window frame if needed. Hosts without `host.photo.registerFrame` skip this optional feature.
设置 `photoFrame:false` 可单独关闭相框。关闭主题、节日结束或卸载时会移除圣诞选项，必要时回退到窗口相框；不支持 `host.photo.registerFrame` 的宿主会跳过此功能。

The photo-frame slot is a local engine extension, not part of standard Plugin API 1 in official Homecraft v0.3.0. Copying the plugin alone into that version does not add camera frames; the original camera and other supported Christmas features keep working. A host must implement the optional contract in [the plugin documentation](../../../docs/plugins.md#optional-local-photo-frame-extension) to offer the frame. `getState().photoFrame` reports capability or registration failures without stopping the theme.
相框插槽是本站的可选引擎扩展，不是官方 Homecraft v0.3.0 的标准 Plugin API 1 功能。只复制插件到该原版引擎不会自动获得圣诞相框，但原有相机及其他兼容的圣诞功能仍可使用。宿主需提供上述可选接口才能显示相框；`getState().photoFrame` 会报告缺失能力或注册失败，不会因此停用整个主题。

## Photo outfits / 拍照套装

Open Phone → Camera → Scene → Outfit to select Original, Santa or Snowman. Clothes and Hat can be toggled independently. Santa uses a red coat, white trim, belt and boots; Snowman adds a snowy face with coal eyes and a carrot nose, scarf, mittens and a removable top hat. The selected outfit follows photo poses and appears in the exported PNG.
进入「手机 → 相机 → 场景 → 套装」，可选择「原皮肤 / 圣诞套装 / 雪人套装」，并分别开关「穿衣服 / 戴帽子」。圣诞套装包含红衣、白绒边、腰带和靴子；雪人包含煤炭眼、胡萝卜鼻、围巾、手套和可拆礼帽，随拍照动作一起变化，保存照片也会保留装扮。

Try-on does not require Santa's present and never unlocks rewards. Original hides the plugin's player wearables only inside the camera. Closing the camera restores the normal reward-dependent appearance; the selected photo outfit is remembered for the current page session. Original skin textures, visitor travel data, animation and other characters remain unchanged.
拍照试穿无需先领取礼物，也不会改变解锁进度。「原皮肤」仅在相机内隐藏插件给玩家穿戴的服饰；关闭相机后恢复正常装扮，当前页面会记住拍照选择。不覆盖原皮肤图片，不改变跨站访客皮肤、动作或其他角色。

This requires the optional local `host.photo.registerOutfits` extension, not standard Plugin API 1. Unknown rigs or hosts skip it without breaking other features. `photoOutfits:false` disables only try-on; `hats` and `outfit` still configure world reward wearables. Hiding, expiry or disposal unregisters the choices and restores the player.
此功能需要本站可选的 `host.photo.registerOutfits` 扩展，并非标准 Plugin API 1。未知模型或不支持的宿主会安全跳过，不影响其他功能。`photoOutfits:false` 仅关闭试穿，`hats` 和 `outfit` 仍控制世界内的奖励服饰。关闭主题、到期或卸载时，选项与试穿效果一起移除。

## Install / 安装

From a local `homecraft-plugins` checkout containing this plugin, install its files with the command below. Alternatively, copy this entire folder to your site's `world/plugins/christmas/`. The installer does not change `home.config.js`.
在包含本插件的本地 `homecraft-plugins` 仓库根目录执行以下命令，或复制整个插件文件夹到站点的 `world/plugins/christmas/`。安装器不会修改 `home.config.js`。

```sh
node tools/cli.mjs add christmas --site "<site-dir>" --json
```

Add an entry to the existing `plugins` array, preserving other plugins. Use the official catalog installation command only after this plugin is published there.
在现有 `plugins` 数组中添加配置，保留其他插件。仅在插件正式收录后使用官方目录的安装命令。

```js
plugins: [
  {
    id: 'christmas',
    enabled: true,
    season: { enabled: true, start: '12-01', end: '12-25', timeZone: 'Asia/Shanghai' },
  },
],
```

Requires the actual standard Plugin API 1, block materials and a compatible engine (`minEngine: 0.3.0`). A changed version label alone does not establish compatibility.
需要实际具备标准插件接口和方块材质的兼容引擎；只修改版本号不代表兼容。

Photo frames require `host.photo.registerFrame`; photo try-on requires `host.photo.registerOutfits` and `host.characters`; character clothing, wardrobe and plush holding require compatible character adapters. These are optional host extensions, not capabilities guaranteed by `minEngine: 0.3.0`. Missing extensions skip only the dependent features; installing this standard plugin never patches the engine.
相框需要 `host.photo.registerFrame`；拍照试穿需要 `host.photo.registerOutfits` 和 `host.characters`；角色换装、衣橱与抱玩偶需要兼容的角色适配器。这些属于可选宿主扩展，并非 `minEngine: 0.3.0` 保证提供的能力。缺少接口时仅跳过对应功能；安装标准插件不会修改引擎。

## Options / 配置

| Option | Default | Meaning / 说明 |
| --- | --- | --- |
| `placement` | `'auto'` | `'auto'` searches near spawn; `'manual'` uses supplied anchors only / 自动或仅手动摆放 |
| `detail` | `'auto'` | `'auto'`, `'low'`, `'high'`; small/touch screens use low / 小屏及触屏默认精简 |
| `treeCount` | `1` | Auto trees, 0–3; low detail allows one / 自动生成树数量 |
| `treeDecorations` | `true` | Dress up to 24 recognized existing trees in auto mode, independent of the main tree count / 自动给已有的树林和已标记棕榈挂灯，独立于主树数 |
| `portalDecorations` | `true` | Rectangular candy frames sized to the existing portal; original vortex shape stays intact and colors restore on disable / 外框统一方形糖果门、尺寸自适应，内部漩涡保留原形，配色关闭还原 |
| `photoFrame` | `true` | Optional host extension: Christmas frame in camera preview and PNG export / 可选宿主扩展：圣诞相框同步预览与 PNG，不支持时仅跳过相框 |
| `gifts` | `true` | Gift boxes under trees and hand-placed gifts / 礼物盒 |
| `snowCaps` | `true` | Decorative tree snow patches, independent of snowfall / 树上积雪装饰，与降雪天气独立 |
| `snowWeather` | `true` | Reversible default snowfall; false keeps the world's weather / 默认临时切换雪天，设为 false 保持原天气 |
| `hats` | `true` | Compatible creature hats, locked until the present is accepted / 收礼后解锁兼容生物的帽子 |
| `outfit` | `true` | Player coat, sleeves, trousers, belt and boots, unlocked with the present / 收礼后为玩家穿上圣诞套装 |
| `animatedLights` | `true` | Slow four-phase tree/garland lighting / 树灯和灯串规律明暗流转 |
| `daytimeNpc` | `true` | Allow a daytime Santa resident near the cocoa stall or an unlocked summoned sleigh when safe space exists / 允许圣诞老人在热可可摊或解锁召唤的雪橇附近活动，无安全位置时跳过 |
| `candyCanes` | `{ enabled:true, count:8 }` | Lanterns at least 12 m apart; count is a maximum, not a target; mobile cap 4; false disables / 糖果灯间距至少 12 米，数量仅为上限，小空地自动少生成，手机最多 4 根，可整体设为 false |
| `snowmen` | `{ enabled:true, count:2 }` | Static families; mobile cap 1 / 静态雪人家庭，手机最多 1 组 |
| `huntGifts` | `{ enabled:true, count:5 }` | Count clamps to 4–5 on desktop/mobile; fewer spawn when safe ground is unavailable; false disables / 电脑和手机数量配置限定 4–5，安全空地不足时少生成，可设 false 关闭 |
| `cocoaStall` | `{ enabled:false, count:1 }` | Optional single outdoor stall and page-local greeting; `true` or `{ enabled:true }` enables it / 可选热可可摊和页面内祝福 |
| `wishMailbox` | `{ enabled:false, count:1 }` | Optional single mailbox; wishes remain in memory until page reload and are never submitted / 可选信箱；愿望只在当前页面内存中保留，不会提交 |
| `snowFootprints` | `true` | Bounded fading tracks on verified open snowy ground only / 仅在已验证的室外积雪地面留下有限、渐淡的脚印 |
| `nightSky` | `{ enabled:false, aurora:true, meteors:true }` | `true` or `{ enabled:true }` enables night-only, rare single meteors and a subdued aurora / 设为 true 或启用对象开关后生效；流星偶发且单颗，极光保持低亮度 |
| `visit` | `{ enabled:true, delay:6, approach:14 }` | Night visit; wait and approach durations in seconds / 夜间触发，等待及飞近时长，单位秒 |
| `showButton` | `true` | One corner dropdown for wardrobe, unlocked sleigh and theme on/off / 节日期间只显示一个圣诞下拉菜单，包含换装、解锁后的雪橇和主题开关 |
| `season` | Dec 1–25, local | Inclusive annual MM-DD window; `enabled:false` previews all year / 日期含首尾；关闭日期限制可全年预览 |
| `placements` | Empty arrays | Site-owned anchor data, shown below / 由站长维护的摆放数据 |

`season.timeZone` accepts `'local'` (visitor browser time) or an IANA zone such as `'Asia/Shanghai'`. Cross-year windows are supported. The plugin rechecks every minute and when the tab becomes visible. A sleeping tab updates when resumed. Scheduling uses the visitor's device clock and is not a server-enforced deadline.

日期支持跨年；每分钟和页面恢复可见时重新检查。后台休眠可能延后执行，返回页面时会恢复检查。使用访客设备时钟，不是服务器强制到期机制。

## Anchors / 自定义摆放

### Christmas Portal / 圣诞传送门

The plugin measures the actual portal vortex, not its glow or this site's coordinates. Both rectangular and oval portals receive the same rectangular candy frame, with full-depth striped pillars and a lintel sized to the measured opening. The vortex geometry stays unchanged: an oval vortex remains oval inside the rectangular frame. Pine garlands, snowy caps, red bows, a gold star, and red/blue/gold/green lights decorate both faces. There is no oval-frame or wreath-only variant. Decorations share the main instanced batch, keep the central passage clear and add no collision obstacles. No extra real-time lights, shadows or textures are added. The original frame, navigation, picking, world list and travel protocol stay unchanged.

插件测量实际漩涡的尺寸，不采用光晕大小，也不写死本站坐标。无论原门是方形还是椭圆形，外框都统一生成有完整厚度的方形红白糖果立柱与门楣，只按实际门洞调整宽高和位置；内部漩涡模型不变，椭圆漩涡仍然是椭圆。正反面均配松枝、积雪、红蝴蝶结、金色星星和红蓝金绿彩灯，缓慢交替明暗，不再生成椭圆外框或仅挂花环。装饰合并进现有批次，保留中央通道，不添加碰撞障碍，不新增实时灯光、阴影或纹理。原有门框、导航、点击、世界列表及跨站传送逻辑保持不变。

Automatic detection recognizes the rectangular and oval `portal-vortex` meshes, including standard official portals. Placement follows nested parent translation, upright yaw and positive axis scales. It is measured once when the decorations are created; continuously moving, tilted, mirrored or sheared portals are not supported. Unrecognized geometry skips the frame instead of guessing, while a compatible shader can still receive the reversible palette.
自动识别方形、椭圆形的 `portal-vortex` 网格，包括原版椭圆门，并跟随其父级位置、水平朝向及正轴缩放。装饰创建时测量一次，不支持持续移动、倾斜、镜像或剪切的门。无法识别时跳过门框，不凭名称强行套方框；材质兼容时仍可单独应用可还原的节日配色。

Custom portal authors can declare dimensions on the actual root before Christmas setup. Dimensions and center are in root-local meters; the example values must match the owner's door. `shape` describes the original vortex (`oval` or `rectangular`), not the decoration: both get a rectangular candy frame. Set `portal.root.userData.christmasPortal = false` to opt out of both decorations and recoloring.
自定义门可在圣诞插件初始化前，在实际门根节点声明形状。尺寸和中心均为该节点本地坐标，以下数值仅演示，应按自己的门填写；`shape` 的 `oval` 或 `rectangular` 描述原漩涡，而非装饰外框，两者都生成方形糖果框。设置 `portal.root.userData.christmasPortal = false` 可同时拒绝门框和配色覆盖。

```js
portal.root.userData.christmasPortal = {
  shape: 'oval',
  width: 1.64,
  height: 2.58,
  depth: 0.28,
  center: [0, 1.29, 0],
};
```

For recognized vortex shaders, the plugin temporarily binds its own green-and-gold material copies while preserving live spin, charging and destination-preview uniforms. Original material colors are never edited. Disable the theme, let the season expire or dispose the plugin to restore the original materials; later third-party material replacements are preserved. Unsupported shaders keep their original colors. Set `portalDecorations: false` to opt out, or inspect `getState().portal` for diagnostics.

兼容的漩涡使用插件自有材质副本，暂时呈现松绿与暖金色，仍保留旋转、充能和目的地预览；不改原材质颜色。关闭主题、过季或卸载时恢复原样，也不会覆盖其他功能后来替换的材质。不兼容的漩涡保留原配色；设置 `portalDecorations: false` 可单独关闭，通过 `getState().portal` 查看状态。

Diagnostics report `style: 'frame'` for the rectangular candy frame on either vortex shape, `'colors-only'` for palette-only compatibility or `'skipped'` when unsupported. `profile.shape` still describes the original vortex. The `profile` includes measured dimensions, transform and detection source; `reason` and `warnings` explain safe fallbacks. Compatibility checks cover this site's rectangular gate and unmodified official v0.3.0 empty/showcase oval gates on desktop/mobile, not every third-party custom geometry.
诊断中的 `style: 'frame'` 统一表示方形糖果外框，`profile.shape` 仍表示原漩涡形状；仅配色为 `colors-only`，不支持为 `skipped`。`profile` 提供尺寸、变换与识别来源，`reason`、`warnings` 说明降级原因。兼容性检查覆盖本站方门及未修改的官方 v0.3.0 空岛、展示屋椭圆门的桌面/手机场景，并不代表任意第三方模型都能自动识别。

### Placement anchors / 摆放坐标

Ground objects accept `[x, z]`, `[x, y, z]` or `{ x, z, y?, scale?, yaw? }`. Units are meters; rotations are radians. An explicit `y` is trusted as a site-owned support height, useful for mesh floors. The owner must verify that support exists. Automatic placement requires known, flat, walkable ground and does not guess an unsupported height.

地面物体支持二维地面坐标、三维坐标或对象；单位为米，朝向为弧度。显式 `y` 适用于自定义网格楼面，但站长必须确认有实际支撑。花环必须给出中心高度；灯串必须给出两个挂点，不能自动猜测屋檐。

Example only: replace these coordinates for your own world. These are not universal safe positions.
下列坐标仅演示格式，必须按自己的世界替换，不能直接当成通用安全位置。

```js
{
  id: 'christmas',
  placement: 'manual',
  placements: {
    trees: [{ x: -8, z: 8, scale: 1, yaw: 0 }],
    gifts: [[8, 0, 8]],
    wreaths: [{ x: 2, y: 2.2, z: 3, yaw: Math.PI }],
    bows: [{ x: 2, y: 2.7, z: 3, yaw: Math.PI }],
    candles: [{ x: 4, y: 1.1, z: 3, yaw: Math.PI }],
    garlands: [{ from: [0, 3, 4], to: [5, 3, 4] }],
    cocoaStall: [[8, 0, -8]],
    wishMailbox: [[-8, 0, -8]],
  },
  cocoaStall: true,
  wishMailbox: true,
  snowFootprints: true,
  nightSky: { enabled: true, aurora: true, meteors: true },
}
```

House anchors are deliberately opt-in and site-owned: wreaths and bows identify their center, facing and height; candles identify the sill/tabletop height; garlands require two explicit 3D endpoints. Full model bounds are checked against voxel walls and known scene objects, and unsafe anchors are skipped. Festival stalls/mailboxes instead use the outdoor placement planner; when enabled without manual anchors, they are placed only in a verified reachable clearing. All festival props are non-colliding.

Snow tracks require active snowfall, open sky, ground mode and a verified solid outdoor surface; indoor floors, tagged roofs, swimming and flying are excluded. The ring buffer holds at most 12 tracks on low detail or 32 on high detail; tracks fade and reuse their slots. The night sky is separately opt-in, night-only, and hides while Santa is visible. Reduced-motion preferences disable meteors and keep animated curtains still.

At scale 1, trees are about 6.36 m tall, with a 3.9 m foliage base and a reserved radius of 2.5 m including gifts/clearance. Anchor `scale` (0.5–1.5) scales the tree and its safety checks together. Mobile uses fewer details, not a smaller tree.

自动模式按 1.5、1、0.75、0.5 倍从大到小检查候选空地的树冠、礼盒占地及上方净空；手动挂点保留指定比例。没有一档放得下时，在出生点 44 米内最多五棵最近的安全候选树中随机选一棵替换外观。开关不会重抽，关闭、过季或卸载会恢复原模型，不改原树的碰撞或导航。

Auto placement checks the whole scaled footprint and headroom. If no clearing fits, it temporarily swaps the appearance of one safe nearby tree; existing collision is unchanged. `getState().trees` reports `scale` and optional `replaces`; `decoratedTrees` lists dressed trees across the world. Standard `buildForest` trees are recognized directly. Custom palms can opt in with `tree:palm:<id>:trunk` and `:leaf` instance tags and a matching `treeId` on the trunk obstacle.

Explicit tree anchors override automatic tree search. Only known obstacles can be checked; custom surfaces without collision metadata require manual inspection. Keep tree footprints clear of routes. Decorations deliberately add no collision, so switching them off never leaves invisible barriers. Low detail caps trees at one, standalone gifts at four, wreaths/garlands at four each. High detail caps them at 3/12/8/8. Garland length is limited to 30 m. Legacy decorations, new festival objects, wearables, sleigh and delivered parcel each use at most one instanced batch (five allocated batches maximum, hidden by phase). Existing 16×16 textures are used; no real-time lights or shadows are added.

## Lanterns, snowmen and treasure gifts / 糖果灯、雪人与寻宝

Photo-only controls require `host.photo`: open/close/capture events drive their visibility, and portrait framing uses an exclusive camera lease released on drop, theme hiding or disposal. Hosts without this namespace retain ordinary pickup/drop controls when the character extension is available.

### Rewards and plush photos / 奖励与玩偶拍照

四种奖励随机分配给本页礼盒，不重复生成；全部打开必得雪人套装和三款玩偶。玩偶首次出现在对应礼盒的位置，靠近同层 2.5 米内可拿起。衣橱按钮可切换原皮肤与已解锁套装，并分别选择衣服和帽子；相机试穿关闭后恢复衣橱选择。

拿起玩偶后，平时只显示一个「放下」按钮；进入拍照模式才展开位置微调面板：↑ 举高、↓ 放低、← 向画面左侧、→ 向画面右侧，每次微调约 4 厘米，手臂和玩偶同步移动，不控制人物走路。调整范围受手臂长度限制；拍照时另外提供左右转身、「放下」和「人物 + 玩偶合影」按钮，后者可主动调整到较宽的正面取景。导出照片不包含按钮；退出拍照保留托举姿势，收起面板中的其他控件，也不重复显示角落的放下按钮。玩偶缩放至原模型的 72%，默认在左胸前低位单手托举，不盖住脸；三款共用一个实例化批次。放下会检查当前位置附近的真实地面、障碍和其他玩偶，立即更新模型、位置记录及拾取范围，而不是返回原礼盒位置；没有安全落点就保持手持并提示。点击另一款玩偶可换拿并保留托举姿势，上一款放在新玩偶刚腾出的位置；放下后重新拿起会恢复默认姿势。

Four unique rewards are shuffled across the session's gifts and guaranteed on completion. Plushies spawn at their gift, can be picked up nearby, and share one instanced batch. The wardrobe switches Original/unlocked outfits with independent clothing/hat toggles. Outside photo mode, holding a plush shows only one Put down button, with no duplicate corner action. Photo mode expands four arrows that adjust the supporting hand and plush up/down or screen-left/right in approximately 4 cm steps within arm reach, never moving the player. Separate turning/drop and wider portrait framing controls are also available in photo mode; controls hide during capture and collapse on exit without resetting the hold pose. Plushes use 72% model scale and default to a low left-hand support pose below the face. Dropping immediately updates the model and pickup position on verified nearby ground, rejecting water, walls and occupied sites. Tapping another plush swaps it while preserving the hold pose and places the previous plush in the vacated spot; picking up after dropping restores the default pose. Hiding/re-enabling preserves session rewards and positions; season expiry clears them.

寻宝完成大提示只在本页首次完成时显示约 6.5 秒，也可主动收起；之后使用角落的雪橇按钮召唤/乘坐，驾驶时仍显示控制面板。雪橇和传送门按红、蓝、金、绿四组每 1.2 秒轮流亮起，4.8 秒一轮，短暂渐变衔接；夜间增强自发光，不新增实时灯光。减少动态效果或关闭动画时保持常亮。

The completion card appears once for about 6.5 seconds, then yields to the compact sleigh button. Driving retains its controls. Portal and sleigh lights alternate red/blue/gold/green every 1.2 seconds on a shared 4.8-second cycle with brief fades. Night increases emission without real-time lights; reduced motion keeps them steady.

至少需要四个安全礼盒位置；不足时整组寻宝跳过并报告 `insufficient-safe-gifts`，不会用海面、岛边或墙内位置凑数。可以由站点提供至少四个经过验证的 `placements.huntGifts` 挂点。生成后的数量和奖励在开关主题时不会重抽。

At least four safe gift sites are required. If fewer survive validation, the hunt is skipped with diagnostics instead of forcing unsafe placement; provide four or more verified `placements.huntGifts` anchors. Theme toggles never reroll gifts or rewards.

### Sleigh flight / 雪橇飞行

找齐本页实际生成的全部寻宝礼盒后，可以在安全空地召唤圣诞老人并乘坐雪橇；圣诞老人留在地面散步。W/S 前后、A/D 转向、空格上升、Ctrl 下降，手机使用面板按钮。座位与坐垫一起向前移动约 0.56 米，并延长前部踏板；两只驯鹿随移动交替摆腿，停车后收腿，减少动态效果模式下保持静止。飞行只受世界边界、高度和实际障碍限制，不再限制在召唤点 36 米范围内。障碍扫描随雪橇移动，车体与驯鹿按朝向连续检查，转弯也不能穿墙。

Collect every generated hunt present to summon Santa on clear ground and board his sleigh while he walks as an NPC. Use W/S, A/D, Space/Ctrl or the touch buttons. The seat/cushion moves forward by about 0.56 m with an extended footrest. Both reindeer run while moving and settle when stopped; reduced motion disables the gait. Flight respects world bounds, altitude and real obstacles, not a 36 m dock radius. Collision scans follow the sleigh, and heading-aware swept checks cover the sleigh and both reindeer during movement and turns.

「立即下橇」不再自动返航：检查当前位置周围 6 米以内的安全地面及下降净空，立即下橇落脚；无安全位置时保持乘坐并提示换个位置，不穿过屋顶、不把人丢进水里。空雪橇留在原处，10 秒后自动回到最初召唤点；再次乘坐会取消倒计时。召唤点被挡住时等待恢复安全再归位。关闭插件或卸载会先安全脱离乘坐。`dismountSleigh()` 是对应调试入口，原 `returnSleigh()` 保留为同义兼容入口。

“Dismount now” checks supported nearby land within 6 m and a clear descent, then immediately places the rider there without flying home. If no safe exit exists, remain aboard and move above clear land. The empty sleigh stays in place for 10 seconds, then resets to its original summon point; reboarding cancels the countdown. An occupied dock delays reset until safe. Deactivation/disposal first evacuates the rider. `dismountSleigh()` exposes this action; `returnSleigh()` remains a compatibility alias.

寻宝、咖啡摊、许愿信箱、送礼和雪橇提示共用松绿底、糖果细边、暖金标题与红色按钮的圣诞界面，支持中英文、键盘焦点和手机触控；窄屏雪橇按钮自动分两行。闲置雪橇提示会让出咖啡摊和许愿信箱的互动位置。样式仅作用于插件自己的 UI，不改宿主弹窗或按钮。

Treasure, coffee, wishes, delivery and sleigh panels share pine-green cards, a thin candy border, warm-gold headings and red buttons. Keyboard focus, bilingual labels and mobile touch sizes remain intact. The sleigh panel sits at the right edge, with a narrower mobile layout and two control rows. Idle sleigh prompts yield to coffee/wish interactions. Styling is scoped to the plugin's own UI, never global host controls.

雪橇提示固定在屏幕右侧，不再居中；手机端收窄面板，操作按钮统一分为两行，保留安全区间距与小屏滚动。

`getState().ride.flight.blockReason` distinguishes `world-boundary` from `obstacle`; `ride.collision` reports the scan center and last rejected obstacle. The rider's actual height is `__home.player.y`, not `__home.player.pos.y`. The engine synchronizes vehicle height to the player and avatar each frame. A stale scan pauses movement rather than allowing flight into unchecked space.

Lanterns, snowmen and treasure are enabled by default. Decorative counts are ceilings; the hunt requires at least four verified gifts or skips as a group. Lanterns decorate safe clearings without inferring roads. Snowmen remain stationary.
糖果灯、雪人与寻宝默认开启；装饰数量只是上限，寻宝则至少需要四个安全位置，不足时整组跳过。糖果灯布置在安全空地，不凭纹理猜道路。雪人固定摆放，不移动、不追人。

Automatic hunt gifts sample verified outdoor clearings around spawn, at least 10 m apart. Explicit anchors still need proven support, clearance and a reachable interaction point; unsafe locations never count toward the four-gift minimum.
自动寻宝礼盒分方向、分远近散布在出生点周围经过验证的室外空地，两盒至少相隔 10 米。即使手动指定位置，也要验证地面、净空和可达互动点；不能用不安全的位置凑够四个。

Santa keeps his red coat, fur trim, belt and white beard on foot by day, with a low red cap for door clearance. At night the sleigh follows the player's filtered velocity once alongside, using a stable offset rather than stopping at each sampled position. Swept collision checks still apply to normal flight and delivery requires a safe, visible stop.
白天圣诞老人照常步行，保留红外套、白毛边、腰带和白胡子，戴便于通行的矮红帽；夜晚换高帽坐雪橇。雪橇接近后跟随玩家的平滑速度向量，保留相对位置，不再逐个追赶旧坐标。

When the cocoa stall is enabled, daytime Santa is its shopkeeper even if nighttime visits are disabled. Placement reserves a reachable point behind the counter. He strolls within 5 m of that point, interrupts the stroll when a same-floor visitor reaches the front, returns at a brisk walk and faces the customer. Two seconds after the visitor leaves he resumes strolling. Disabling `daytimeNpc` still opts out; a summoned sleigh's roaming Santa retains his separate behavior.

开启热可可摊后，白天的圣诞老人担任摊主，即使关闭夜间送礼也会出现。生成时预留可达的摊后接待位置；平时在其周围 5 米内闲逛，同层访客来到摊前便中断闲逛、快步返回并面向顾客，顾客离开 2 秒后恢复散步。`daytimeNpc: false` 仍可关闭；召唤雪橇后的自由散步行为保持独立。

The Christmas coffee/cocoa stall is a 3.6 m-wide market kiosk with a 3.16 m counter, stepped snowy roof, candy-striped posts, pine garlands, colored lights, gift parcels and a gold star. Front and rear have readable solid-letter `COFFEE` signs and cup icons. A recognizable espresso machine, festive mugs, aligned steam and cookies identify its purpose. Everything stays in the existing festival batch, with no new textures, real-time lights or shadows. Mobile retains the same silhouette and signage with fewer small details. The `cocoaStall` configuration key is unchanged.

圣诞咖啡摊（热可可）改为宽 3.6 米的集市小屋，含 3.16 米宽柜台、阶梯积雪屋顶、糖果条纹柱、松枝彩灯、礼物盒和金色星星；正反面都有可读的立体 `COFFEE` 招牌与杯子图标，台面配咖啡机、圣诞杯、对准杯口的蒸汽和饼干。全部合并到原节日实例批次，不新增贴图、实时灯或阴影；手机保留主体和招牌，只减少小细节。配置键仍为 `cocoaStall`。

The cocoa stall ranks sampled reachable locations by measured, continuous outdoor clearance (square half-widths from 2.5 to 8 m), preferring larger open spaces before distance. Automatic stalls use the cardinal facing closest to spawn. Its entire rotated/scaled envelope must stay at least 3 blocks inland, including concave coasts, missing ground and water, not just the rectangular map boundary. This check also applies to manual anchors and is repeated before commit. If no safe site remains, the stall is skipped rather than placed along the shore; customer and shopkeeper routes remain mandatory. The chosen automatic entry exposes `openRadius` for inspection.

热可可摊会测量可达候选点周围连续、平坦、无遮挡的空地（按半宽 2.5–8 米的方形逐级检查），先选空地较大的位置，再比较距离；自动朝向选择最接近出生点方向的正交朝向。整个旋转、缩放后的摊位外框必须距岛边至少 3 格，同时检查凹岸、缺失地面和水域，不只看地图矩形边界；手动坐标也不能绕过，实际生成前再验证一次。没有安全位置就跳过，不退回岸边硬塞；顾客到摊前和圣诞老人到摊后的路线检查保留。自动生成条目的 `openRadius` 可查看本次确认的空地半宽。

Festival planning and commit validation use the same spawn-centered static-obstacle scan, excluding recognized moving avatars and pets at both stages. A visitor moving or flying while planning no longer changes that scan. A bounded model-specific fallback also checks smaller reachable ground pockets; real obstacles, unsupported ground and disconnected routes are still rejected.

节日物件规划和提交采用同样的、以出生点为中心的静态障碍扫描，两阶段都排除已识别的移动角色和宠物；玩家在规划时移动或飞行不再改变扫描区域。大空地不足时，还会在有限搜索预算内按模型检查较小的可达地面，仍不会跳过真实障碍、地面支撑和连通性验证。

Placement preserves reachable public targets and local exits using a conservative 0.3 m player radius and 2.2 m headroom; Santa's larger service-route checks remain separate. Full model bounds enter flight collision. The planner runs in cancellable slices, not in the frame hook.
生成保留已知公共目标及局部出口的连通性，玩家步行检查采用 0.3 米半径、2.2 米净高；圣诞老人较宽的服务通路独立验证。完整模型边界接入飞行避障，规划分片执行，可取消，不在动画循环寻路。

Treasure presents have a glowing gold sparkle on the lid. Approach from any side on the same floor within 2.5 m; no special standing point or camera angle is required. Walls/glass block collection. Tap the box or the open button. Each present can be claimed once per page session; the passive sleigh announcement does not suppress the prompt. Tree-base parcels are decorations, not hunt rewards.
寻宝认准盒盖上的发光金星；从任意方向走到同层 2.5 米内，就会出现「拆开寻宝礼物」，不用对准镜头或踩特定格子。墙和玻璃仍会阻挡领取。可以点按钮或礼盒，每盒每次会话只可拆一次；树下无星礼盒是装饰。雪橇赶路时也能寻宝，只有圣诞老人实际递礼时才优先显示收礼包。

Inspect `getState().generation` for status, accepted entries, interaction positions, reject counters, planning time and search budgets; use `openHuntGift(id)` only as a guarded debug action, never as a remote reward grant.
通过 `getState().generation` 查看生成状态、有效位置、互动点、拒绝原因、规划耗时及搜索量；调试入口 `openHuntGift(id)` 同样执行距离、楼层和遮挡校验，不能远程刷取。

显式树坐标优先于自动搜索。只能检测世界公开的障碍，自定义曲面仍须目测。装饰不增加碰撞，关闭后不会留下隐形墙。材质使用引擎内置 16×16 纹理，不添加实时灯光或投影；装饰、装扮、雪橇、投递礼物最多分为四个实例化批次，按流程隐藏不用的批次。

## Night visit and gifts / 夜间来访与收礼

The current world's `world.isNight()` determines night; the plugin never changes time. After six active seconds Santa approaches along collision-checked routes at up to 7.5 m/s (12 m/s while pursuing). Each frame checks actual player height, 0.8–5 m horizontal reach, at most 6 m three-dimensional reach and unobstructed sight/delivery paths. Once these conditions hold, including when the player approaches Santa, handover starts immediately without waiting for the approach timer or a new camera framing. A short 0.8-second parcel animation precedes explicit acceptance.

根据世界真实昼夜判断夜晚，不强改时间。玩家可操作后等待 6 秒，圣诞老人沿避障航线飞来，巡航最高约 7.5 米/秒、追赶最高 12 米/秒。每帧按玩家真实高度检查水平距离 0.8–5 米、三维距离不超过 6 米，以及视线和递礼路径无遮挡；玩家主动走近同样立即开始递礼，不再等待接近计时或重新对准镜头。礼盒约 0.8 秒送到手边，仍需主动点击或按 G 领取，不自动解锁服装。

The 0.8-scale sleigh chooses a stop in the normal desktop/phone camera view, usually 1.4–4.2 m above the player's level. Obstacles and blocked sightlines prevent unsafe flight and delivery. The plugin never forces or locks the camera. First-person gifts sit farther from the eyes.

雪橇按 0.8 倍比例显示，优先选择桌面和手机普通镜头内、比玩家所在高度高约 1.4–4.2 米的停靠点。墙壁、屋顶、树木、玻璃与地形参与避障和递礼检查；不会强制转动或锁住镜头。第一人称礼盒会离眼睛更远。

Santa uses `flight-path.js` swept collision and bounded A* routing by default. Every shortcut and motion step is checked. Within safe delivery range he holds position instead of retreating from an approaching player. `visit.magicFallback` defaults to false; only explicitly opting into true allows magical obstacle-free recovery after three failed approaches.

默认恢复 `flight-path.js` 的连续碰撞检测与有界 A* 寻路，每段移动和路径简化都检查障碍。进入安全递礼范围后原地等待，不会因玩家靠近而后退。`visit.magicFallback` 默认 false；只有站点明确设为 true，才允许三次寻路失败后使用无障碍魔法飞行。

If no safe stop or route is available, Santa waits and invites the player to an open clearing. Proximity alone never authorizes a gift through walls or across different floors.

找不到安全停靠点或航线时等待，并提示玩家到开阔处。不能只凭水平距离接近就隔墙、隔楼层递礼。

Click **Accept present** (touch supported) or press **G**. Until this explicit action there are no hats or Christmas clothes, including for NPCs/pets. Acceptance equips the standard player with a red coat, white collar/cuffs/hem, belt, trousers and boots; eligible creatures receive hats. Face, hair, skin texture, model geometry and animation remain unchanged. Santa then departs. **Another night** declines without unlocking anything; he can return after the world has passed through daytime. An unclaimed delivery also cancels at dawn or when the plugin is switched off.

点击“收下圣诞礼物”（支持手机）或按 **G** 领取。在明确接受前，玩家、NPC 和宠物都不会自动戴帽或换装。收礼后玩家获得红色外套、白色领口/袖口/衣摆、腰带、裤子和靴子，兼容生物戴上帽子；保留原脸部、头发、皮肤贴图和模型动作。随后圣诞老人飞走。选择“下次再收”不会解锁服装，需要世界经历白天后才能再次来访；天亮或关闭插件会取消尚未领取的投递。

Rewards last only for the current page session: no storage, accounts, backend or automatic equip on reload. A claimed reward is not issued repeatedly that session. Temporarily disabling the plugin hides all effects; re-enabling restores the already accepted outfit. Season expiry clears the reward and hides everything. `visit.enabled:false` disables visits and leaves the outfit locked; `hats:false` and `outfit:false` independently opt out of those rewards.

领取记录只保留在当前页面内，不写存储、无账号或后端；刷新后重新领取，不会自动穿上。当前页面领取后不再重复发放。临时关闭插件会还原原装，重新打开可恢复已领取的装扮；节日结束清除领取状态并隐藏全部效果。`visit.enabled:false` 关闭来访并保持奖励未解锁；`hats:false`、`outfit:false` 可分别禁用帽子或衣服。

## Creature hats / 生物圣诞帽

All detection and equipping below are gated by explicit present acceptance. Enabling the option alone never equips a newly arrived player. Clothing overlays for the standard player share the hat batch and follow the animated torso and limbs without replacing the skin.
下列检测和装扮仅在主动收礼后启用，打开配置不等于进场自动穿戴。标准玩家的衣服与帽子共用实例批次，跟随躯干和四肢，不替换皮肤。

`hats:true` is the default. Wearables require the optional `host.characters` extension. Standard avatars, including NPCs built by `createAvatar`, and standard cat/dog factories supply explicit adapters. Unknown models are skipped; the plugin no longer detects geometry dimensions, mesh names or skeleton children. Hat anchors follow animation, visibility and world transforms, including instanced pets. A five-second rescan discovers added/removed adapters; up to 12 creature hats plus the player's attire share one batch, with no frame-loop scene scans or new draw calls per item.

默认开启，但穿戴功能需要可选的 `host.characters` 扩展。标准玩家、`createAvatar` 创建的 NPC、标准猫狗由模型工厂明确声明挂点；插件不再猜网格尺寸、模型名字或骨骼子节点。未知模型直接跳过。帽子跟随动画、隐藏状态和世界变换；每五秒更新角色列表，最多 12 个生物帽子与玩家服饰共用一个批次。

All character-dependent clothing, photo try-on, wardrobe and plush pickup use this new extension only. Hosts without it retain world decorations, placed rewards and other supported features; there is no fallback to the old skeleton-probing path. Santa/snowman clothing requires the `homecraft:humanoid-v1` fit profile; plush holding additionally requires `body`, `hand.left.grip` and the exclusive `arm.left` pose channel. Clothes and hats use independent slot leases. Photo preview has priority 100 over world priority 0, and closing it restores current world choices, not a stale saved snapshot. Plugin stop, failure and theme hiding release leases and restore owned poses.

衣服、试穿、衣橱和玩偶拾取只使用新接口；缺少接口时保留场景装饰、地面奖励与其他兼容功能，不回退到旧的骨骼探测代码。圣诞装/雪人装需匹配 `homecraft:humanoid-v1` 尺寸契约，玩偶还需身体、左手挂点和左臂姿势通道。衣服和帽子独立占用槽位，试穿优先级为 100，普通穿戴为 0；退出试穿恢复当前世界选择，卸载或隐藏时释放租约并恢复自己修改的姿势。

Custom creatures opt in at model creation, with dimensions/offsets in local meters:
自定义模型在创建时声明挂点（局部米制），不声明 `head.top` 就不会被戴帽；销毁模型时调用返回适配器的 `dispose()`：

```js
import { createCharacter } from '@engine/world/characters.js';

const character = createCharacter({
  root: creature.root,
  profile: 'my-creature-v1',
  kind: 'custom',
  anchors: {
    'head.top': { node: creature.head, offset: [0, 0.2, 0], size: { width: 0.4, depth: 0.35 } },
  },
});
```

This adapts the hat mount only, not the creature's clothes. Different proportions need a compatible fit adapter; it does not automatically fit arbitrary models. See `docs/plugins.md` for anchor, slot and pose lifecycle contracts.
这只声明帽子挂点，不代表任意角色自动适配所有服装；不同体型仍需要适配尺寸和姿势，完整契约见 `docs/plugins.md`。

Set `hats:false` in the plugin config to disable hats only. The native Christmas toggle, season end and plugin disposal control both tree decorations and hats, without editing or restoring any base-world files.
配置 `hats:false` 只关闭帽子；总开关、节日结束和卸载会同时移除装饰效果，无需修复原世界。

## Disable and remove / 关闭与移除

- Click the tree button to hide/show immediately; this is a page-session override, not a saved setting. A season boundary clears the override.
  点击圣诞树按钮即时开关；仅对当前页面有效，节日状态改变后重置。
- After Dec 25 in the configured zone, decoration and button hide automatically; no world restoration patch is needed.
  指定时区 12 月 25 日结束后，装饰和按钮自动隐藏，无需还原世界文件。
- To unload completely, set `enabled:false` or remove the entry, deploy and reload. The disabled module is not imported. Delete the plugin folder only after removing its config entry.
  要彻底卸载，禁用或移除配置并重新部署、刷新；之后可删除插件目录。

Debug: `__home.plugins.get('christmas').getState()`; `setActive(false)` hides immediately; `refresh()` rechecks the real date. These calls are not required for normal use.

See [AGENTS.md](AGENTS.md) for integration, verification and publishing instructions.

See [EXPANSION_PLAN.md](EXPANSION_PLAN.md) for the original placement-safety design and acceptance checks, plus implementation notes for the holiday additions.
原始摆放安全设计、验收清单及新增节日互动的实现说明见 [扩展方案](EXPANSION_PLAN.md)。
