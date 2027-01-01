[![Downloads](https://img.shields.io/github/downloads/boyl/astral-ascent-bd-mod/total?label=Downloads&color=blue)](https://github.com/boyl/astral-ascent-bd-mod/releases) [![Stars](https://img.shields.io/github/stars/boyl/astral-ascent-bd-mod?label=Stars)](https://github.com/boyl/astral-ascent-bd-mod/stargazers) [![Latest Release](https://img.shields.io/github/v/release/boyl/astral-ascent-bd-mod?label=Release)](https://github.com/boyl/astral-ascent-bd-mod/releases/latest) [![License](https://img.shields.io/github/license/boyl/astral-ascent-bd-mod?label=License)](https://github.com/boyl/astral-ascent-bd-mod/blob/HEAD/LICENSE)

# 星界战士 BD 选择 Mod


## 1.0.8：修复装配 BD 时“Invalid spell icon object list”

1.0.7 在游戏 2.8.0 上可以自动加载，但进入本轮后装配 BD、切换配方、使用光环自选或应用光环方案时会提示 `Error: Invalid spell icon object list`。原因是 2.8.0 将界面图层步长由 `0x253c0` 改为 `0x28960`，旧代码只能找到第 0 层，读取其他层时拿到空指针。1.0.8 按新步长读取技能图标。

- 在 2.8.0 运行中的镜像对局里实测：37 个图层全部可遍历，第 17 层读到四个玩家技能图标（槽位 1–4、玩家 1）。
- 只修改界面图层步长，不改原生接口锚点、`profile.json`、`aura-plans.json` 或原版存档。
- 游戏 2.7.x 请继续使用 1.0.6；1.0.8 面向 Steam Windows 2.8.0。

旧版用户请先退出游戏，下载并完整解压 1.0.8 安装包，再运行 `astral-bd` 目录中的 `INSTALL.cmd` 覆盖更新。个人 BD、光环方案和原版存档会保留。更新后如仍提示失败，请把界面上的完整错误信息或 `%LOCALAPPDATA%\AstralAscentBD\autoload-error.log` 的内容反馈给作者；判断新错误时请核对文件时间，旧日志可能来自更早版本。

**1.0.8 · Steam Windows PC · 本轮实测游戏版本 2.8.0 技能图标读取**

## 1.0.7：适配游戏 2.8.0

游戏 2.8.0 更新后，1.0.6 及更早版本会提示“BD Mod 自动加载失败”。本版更新原生接口锚点，适配 Steam Windows 2.8.0；2.7.x 请继续使用 1.0.6。

旧版用户请先退出游戏，下载并完整解压 1.0.7 安装包，再运行 `astral-bd` 目录中的 `INSTALL.cmd` 覆盖更新。个人 BD、光环方案和原版存档会保留。更新后如仍提示失败，请打开 `%LOCALAPPDATA%\AstralAscentBD\autoload-error.log`，把内容反馈给作者。

**1.0.7 · Steam Windows PC · 本轮实测游戏版本 2.8.0 自动加载**

## 1.0.6：支持未解锁全部光环槽

本版修复新存档或部分槽位不可用时无法装配 BD 的问题：

- 成型模式按配方顺序装入可用槽位；两槽装前两项，四槽装前四项，法术与符文照常装配。界面显示可用容量与装配数量，不自动解锁槽位。
- 光环自选禁用不可用槽位，手柄左右导航跳过这些槽位。
- 成长光环可分次领取；空槽不足时保留余项，重新加载 Mod 后继续领取。
- 完整光环方案仍要求五个可用槽位，原有方案格式保持不变。
- 原有 `profile.json` 格式保持不变，部分领取计数单独保存在 `growth-progress.json`。旧版可读取原配置，但不支持恢复部分领取计数。

当前验证范围及尚未完成的实机项见 [部分光环槽验收记录](docs/specs/partial-aura-slots.md)。

**1.0.6 · Steam Windows PC · 本轮实测游戏版本 2.7.6（两槽）**

1.0.5 修复同一局连续切换 BD 后技能不更新：同步原生技能当前定义，并以正确的浮点参数刷新符文。12 套正序及倒序共 24 次实机连续切换通过；成长模式连续切换和光环自选、方案回归通过。

在界面同时显示实际游戏 EXE 版本与 Mod 版本。保留 1.0.2 的修复：光环槽尚不可用时显示刷新导致 Mod 退出的问题；记录具体异常槽位和类型，数据恢复后自动恢复显示。未就绪的槽位保留写入限制。1.0.1 的游戏原生接口动态适配继续保留。

## 下载 / Download

**[下载完整安装包 / Download Mod ZIP](https://github.com/boyl/astral-ascent-bd-mod/releases/download/v1.0.8/AstralAscent-BD-Mod-v1.0.8.zip)**

[发布说明与校验文件 / Release notes and checksums](https://github.com/boyl/astral-ascent-bd-mod/releases/tag/v1.0.8)。当前为正式版；请下载上述安装包，GitHub 的 `Source code` 压缩包不能直接安装。

[English instructions](README.en.md)

支持立即装配构筑、光环自选、保存光环方案、手柄操作及中英文切换。一个安装包包含两种语言，光环名称与效果取自游戏对应语言的数据。

## 安装和使用

1. 需要 [PowerShell 7](https://learn.microsoft.com/zh-cn/powershell/scripting/install/installing-powershell-on-windows)。包内已带 Python 和 Frida，无需另装 Python。
2. 退出游戏，完整解压发布 ZIP，在 `astral-bd` 内运行 `INSTALL.cmd`。
3. 以后从 Steam、快捷方式或游戏 EXE 正常启动即可自动加载。
4. 按 **F8** 或手柄 **Back＋Start** 打开。顶部 **Language / 语言** 切换中英文，选择会保留；BD 或方案页手柄 **Y** 切语言。

| 页面 | 操作 |
|---|---|
| BD 构筑 | 选择成型或成长模式并立即装配；选择保留为之后新局的默认配方 |
| 光环自选 | 按品质和元素筛选 355 项光环，查看效果，指定五槽之一立即装备或清空；允许重复 |
| 光环方案 | 保存当前五槽（含空槽），在列表中选择后立即应用；保留当前法术与符文 |

成型模式按配方顺序替换一号玩家可用槽位中的光环、四个法术及配方符文。12 套配方的四个法术均有完整四槽配套符文；低费、多段和 AOE 技能按各构筑触发机制选配。成长模式立即装备法术，之后按房间推进分四次领取首个法术的配套符文、两件光环、三件光环、其余三个法术的配套符文；未领补给保留，光环按当前空槽数量分次领取。

手柄：LB/RB 切三页，上下或左摇杆选择，LT/RT 跳八项，A 应用，B 收起。BD 页 X 领补给；光环页 X 切元素、Y 清槽、右摇杆按下切品质、左摇杆按下重置筛选；方案页 X 保存。方案名称留空自动命名，同名另存。

12 套配方包含导弹冰剑、雪花冰碎片、雷云、低费连放、**3D 猎人（标记冰剑）**等。社区来源见 `recipes.json`；本版不将社区 T0 评价当作全配方强度实测结论。

## 存档与卸载

装备写入沿用原版检查点；大厅和起始平台装备即时刷新，进入有检查点的房间后保存。续局使用原版“保存进度并退出”，不重新覆盖装备。

用户配置放在 `%LOCALAPPDATA%\AstralAscentBD`。`aura-plans.json` 保存光环方案，`profile.json` 保存默认构筑和成长进度，`ui-settings.json` 保存语言。更新与卸载保留这些文件及原版存档。

更新时退出游戏，再运行新版 `INSTALL.cmd`。卸载时退出游戏，运行 `UNINSTALL.cmd`。“关闭 Mod”停止后续自动发放，原生装备保留。

## 支持范围

本版已适配 Steam Windows x64 2.8.0。启动与安装不再按 EXE 整体哈希或版本号锁定；启动时通过原生代码锚点解析函数、全局对象和新局字段，并验证对象契约。锚点随游戏原生代码更新，接口缺失或存在歧义时明确报错。目标为一号玩家，双人、全部角色与解锁组合、Proton 和其他平台尚未完整认证。本版使用原生挂钩和 D3D11，不属于 A2M2 外观替换包；**创意工坊订阅不能自动安装原生加载器，仍需手动安装**。

游戏 EXE、存档和个人方案不包含在公开包内。安装检测到其他来源的 `version.dll` 会停止覆盖。第三方依赖保留各自许可证；游戏名称与效果文案归原权利人。

本次新增验证包括中英文目录 ID 一致、两种语言 D3D 界面和手柄操作。界面自动测试与真实游戏装备验证分开记录。
