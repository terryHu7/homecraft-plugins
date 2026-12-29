# New Year 2027 / 跨年 2027

A self-contained New Year 2027 fireworks show and winter decor plugin for Homecraft sites. Adds a single-draw-call sky fireworks display (7 burst shapes, tap-to-launch, mobile scaling, procedural Web Audio reports), a top-right countdown toggle that switches to a crisp snow-night viewing angle, a glowing voxel `2027` marquee sign (supports any digits `0–9`), a frosted winter pine with fairy lamps, auto roofline string lights when `HOUSE` is defined, and optional tabletop champagne flutes.<br>
独立自包含的 Homecraft 跨年 2027 烟花秀与冬日装饰插件。包含单 draw call 烟花渲染（7 种烟花形态、点击天空发射、移动端降级、纯 Web Audio 合成音效）、右上角带年份徽标的观赏开关、实时跨年倒计时、发光 `2027` 体素灯牌（支持任意数字 `0–9`）、挂霜冬松、基于 `HOUSE` 自动生成的屋檐串灯以及可选桌面香槟杯。

| 中文 | English |
| :---: | :---: |
| <img src="preview-zh.webp" width="320" alt="跨年 2027"> | <img src="preview-en.webp" width="320" alt="New Year 2027"> |

## Installation / 安装

See [AGENTS.md](AGENTS.md), or install via CLI:

```sh
npx --yes github:terryHu7/homecraft-plugins add new-year-2027
```

Then enable it in `home.config.js`:

```js
plugins: ['new-year-2027'],
```

## Options / 配置项

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `year` | `string` | `'2027'` | Numeric label for the badge, greeting, and sign / 按钮徽标、祝词与灯牌数字 |
| `target` | `string` | local Jan 1 | Optional ISO 8601 countdown target / 可选 ISO 8601 倒计时目标时间 |
| `startInShow` | `boolean` | `false` | Open directly in full-screen fireworks mode / 是否进站直接进入烟花观赏视角 |
| `autoNightShow` | `boolean` | `true` | Play ambient fireworks at night / 夜间是否自动播放背景烟花 |
| `view` | `object` | auto | `{ pos, portrait, look }` camera framing / 观赏视角机位 |
| `fireworks` | `object` | auto | `{ z, width, minY, maxY, portraitMaxY }` launch bounds / 点击发射范围 |
| `sign` | `object \| false` | auto | `{ x, z, y?, yaw?, text?, scale? }` or `false` / 发光年份灯牌坐标 |
| `pine` | `object \| false` | auto | `{ x, z, y?, scale? }` or `false` / 挂霜冬松坐标 |
| `eaves` | `object \| false` | auto | `{ x0, x1, y, z, bays?, sag? }` or `false` / 屋檐串灯（无 `HOUSE` 时自动跳过） |
| `toasts` | `array` | `[]` | `[{ x, y, z, fill? }]` champagne flutes / 可选桌面香槟杯 |

## Controls / 交互

- Click the top-right `2027` fireworks button to enter snow-night viewing mode; click anywhere in the sky to launch an extra shell.
- Press `Escape` or click `×` to return to the island and restore previous weather and time settings.
- 点击右上角 `2027` 烟花按钮进入雪夜观赏模式；点击天空任意位置可追加发射烟花。
- 按 `Esc` 或点击 `×` 返回小岛并恢复之前的天气与时间设置。
