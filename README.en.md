# Astral Ascent Build Selector


## 1.0.8: fix "Invalid spell icon object list" when equipping builds

Mod 1.0.7 loads on game 2.8.0, but in a run it shows `Error: Invalid spell icon object list` when equipping a build, switching builds, using Custom Auras or applying an Aura Plan. Game 2.8.0 changed the UI layer stride from `0x253c0` to `0x28960`; the old code resolved only layer 0 and read null pointers for the remaining layers. Version 1.0.8 reads spell icons with the new stride.

- Verified in a live in-run 2.8.0 mirror: all 37 layers traverse, and layer 17 yields four player spell icons (slots 1–4, player 1).
- Only the layer stride changed; native interface anchors, `profile.json`, `aura-plans.json` and game saves are unchanged.
- Keep using 1.0.6 for game 2.7.x; 1.0.8 targets Steam Windows 2.8.0.

Close the game, extract the complete 1.0.8 ZIP and run `INSTALL.cmd` inside `astral-bd` to update in place. Personal builds, aura plans and game saves are kept. If the problem persists, send the full on-screen error or the contents of `%LOCALAPPDATA%\AstralAscentBD\autoload-error.log` to the author; check its timestamp first because old logs may come from an earlier version.

**1.0.8 · Steam Windows PC · tested with game build 2.8.0 spell icon reading**

## 1.0.7: game 2.8.0 support

After the game updated to 2.8.0, mod 1.0.6 and earlier show "BD Mod failed to load". This release updates the native interface anchors for Steam Windows 2.8.0. Use 1.0.6 for game 2.7.x.

Close the game, extract the complete 1.0.7 ZIP and run `INSTALL.cmd` inside `astral-bd` to update in place. Personal builds, aura plans and game saves are kept. If loading still fails, open `%LOCALAPPDATA%\AstralAscentBD\autoload-error.log` and send its contents to the author.

**1.0.7 · Steam Windows PC · live-tested automatic loading on game build 2.8.0**

## 1.0.6: partially unlocked aura slots

This release fixes build equipment on new saves and saves with fewer than five available aura slots:

- Complete mode fills available slots in build order: the first two auras with two slots, or the first four with four slots. Spells and gambits are equipped as before. The UI shows capacity and equipped count; the mod does not unlock slots.
- Custom Auras disables unavailable slots, and controller navigation skips them.
- Growth aura rewards can be collected in smaller batches. Unclaimed items are retained across mod reloads.
- Full Aura Plans still require five available slots; the plan format is unchanged.
- The existing `profile.json` format is unchanged. Partial reward counters are stored separately in `growth-progress.json`. Older mods can read the original profile, but cannot resume partial reward counters.

See [the validation record](docs/specs/partial-aura-slots.md) for coverage and pending live checks.

**1.0.6 · Steam Windows PC · live-tested game build 2.7.6 (two slots)**

## Download

1.0.5 fixes repeated build switches by synchronizing native current spell definitions and using floating-point arguments for gambit refresh. All 12 builds passed 24 consecutive live switches; growth switching and custom aura / plan regression also passed.

The interface displays the actual game executable version and the mod version. It retains the 1.0.2 fix that prevents unavailable aura fields from terminating the mod during display refresh. Diagnostics identify the slot and field type; display resumes when fields become available. Equipment writes still require valid numeric fields.

**[Download the complete Mod ZIP](https://github.com/boyl/astral-ascent-bd-mod/releases/download/v1.0.8/AstralAscent-BD-Mod-v1.0.8.zip)**

[Release notes and checksums](https://github.com/boyl/astral-ascent-bd-mod/releases/tag/v1.0.8). This is a stable release. Use the Mod ZIP above; GitHub's `Source code` archives are not installable packages.

An unofficial gameplay mod with immediate build equipment, custom aura selection and saved aura plans. Chinese and English are included in one package.

## Install

1. Install [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell-on-windows) if `pwsh` is not available.
2. Close Astral Ascent. Extract the complete ZIP, open `astral-bd`, then run `INSTALL.cmd`.
3. Start the game normally from Steam, a shortcut or the game EXE. The mod loads automatically.
4. Press **F8**, or **Back + Start** on an XInput controller.
5. Select **English** from **Language / 语言**. The setting is remembered. On Builds or Aura Plans, controller **Y** switches languages.

Python and Frida are bundled. No separate Python installation is required. The installer checks that the game executable exists and stops if an unrelated `version.dll` already exists.

## Use

- **Builds / Complete:** fill Player 1's available aura slots in recipe order, and replace 4 spells and recipe gambits. All twelve recipes include four gambit slots per spell, with low-cost, multi-hit or area spells selected for their trigger mechanics.
- **Builds / Growth:** equip spells immediately. Subsequent room progress unlocks four retained rewards: the first spell's gambit set, two auras, three auras, and the other three spells' gambit sets. Aura rewards fill available empty slots; any remainder stays claimable.
- **Custom Auras:** filter 355 original auras by rarity and element; view English effects, select a slot and equip immediately. Duplicate auras and clearing individual slots are supported.
- **Aura Plans:** enter an optional name and save all five current aura slots. Select a saved plan and apply it immediately. Empty slots are preserved; spells and gambits stay unchanged. Blank names are generated automatically.
- The selected build becomes the default for future new runs. Custom auras and aura plans do not change that default. Continuing a saved run does not reapply the build.

| Controller | Action |
|---|---|
| Back + Start | Open / close |
| LB / RB | Previous / next tab |
| Up / Down or left stick | Select |
| LT / RT | Jump 8 entries |
| Left / Right | Build mode / target aura slot |
| A | Equip build / equip aura / apply plan |
| B | Close |
| X | Claim reward / aura element / save plan |
| Y | Switch language on Builds and Plans; clear slot on Custom Auras |
| Right stick click | Aura rarity |
| Left stick click | Reset aura filters |

## Builds

12 recipes: Missiles + Ice Swords, Snowflakes + Ice Shards, Thundercloud Summons, Low-cost Spell Cycle, **3D Hunter (Marked Ice Swords)**, Ice Shards + Ice Idols, Spark Loop, Slimes + Sparks, Burning Idols + Homing Shields, Ice Idols + Poison Chain, Full-life First Strike Missiles, Ice Strike + Brittle Ice.

Recipes reflect community build ideas and verified component IDs. This release does **not** claim measured T0 performance for every recipe. Source links are stored in `recipes.en.json`.

## Saves, updates and removal

Equipment uses the game's original checkpoint. Hub/start-platform changes are saved at the next room checkpoint. Use the game's normal **save and quit** option to continue a run.

User data is separate under `%LOCALAPPDATA%\AstralAscentBD`:

- `profile.json`: default build and growth progress.
- `aura-plans.json`: saved aura plans.
- `ui-settings.json`: chosen language.
- `autoload-error.log` / `runtime.jsonl`: local diagnostics; not included in public releases.

To update, close the game and run the new package's `INSTALL.cmd`. To remove, close the game and run `UNINSTALL.cmd`. Original saves and user plans remain. **Disable Mod** stops future automatic build grants; already equipped original components remain.

## Supported scope and limitations

- Updated for Steam Windows x64 2.8.0. No whole-file hash whitelist: unique native code anchors resolve interfaces, with runtime object checks. Missing or ambiguous interfaces produce a clear error.
- Modifies Player 1. Full co-op, every character/unlock combination, other platforms, Proton and other game builds are not certified.
- Uses native runtime hooks and D3D11; it is not an A2M2 sprite replacement. **Workshop subscription alone cannot install the native loader. Manual installation is required.**
- English uses original English aura names/effect templates. Chinese display requires a Chinese-capable Windows font; English falls back to Segoe UI when Microsoft YaHei is unavailable.
- Bundled ImGui, Python and Frida retain their license files. Game assets, names and effect text belong to their respective owners. No game executable or save file is distributed.

## Verification

This release passes native interface regression tests, aura-plan and localization contract checks. Real-game loading and menu hooks were verified, and the user confirmed normal operation on 2.7.0 before publication. This confirmation does not certify every character or platform.
