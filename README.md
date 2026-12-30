# YAMAGL — Yet Another Modded Anime Game Launcher

**ATTENTION: THIS FORK IS FULLY AI CODED!!!**

YAMAGL is a fork of [YAAGL](https://github.com/yaagl/yet-another-anime-game-launcher). It keeps the upstream launcher structure and adds experimental external skin-mod launcher support for Honkai: Star Rail.

This repository contains source code only. It does not contain installed games, Wine prefixes, local mod files, logs, or personal launcher data.

## Installing skin mods (experimental)

YAMAGL's external mod launcher support is for Honkai: Star Rail and XXMI-compatible mods. Mod compatibility varies; follow the instructions provided by each mod author.

1. Install and initialize the game and Wine environment in YAMAGL first.
2. Download the [XXMI portable package from the official releases page](https://github.com/SpectrumQT/XXMI-Launcher/releases) and extract it inside the Wine prefix, under `YAMAGL/hkrpgos/wine/drive_c` (create a folder there such as `XXMI`).
3. In YAMAGL's Honkai: Star Rail settings, under **External skin mod launcher**, choose `XXMI Launcher.exe` from that prefix.
4. In XXMI, set the game to Honkai Star Rail and click install, (if it asks for Honkai Star Rail directory it should be somewhere in Z:)
5. Go to XXMI settings set game launch type to Custom Launch and set launch commands to the one the app gives you under where you chose the XXMI exe.
6. Add and enable a compatible mod inside Mods folder "Portable-XXMI/SRMI/Mods"

If you want to launch the game without XXMI, clear the external mod launcher setting in YAMAGL. This feature is experimental. Use mods at your own discretion and review the game publisher's rules before using them.

## Development

Install the project dependencies with `pnpm install`. The HSR development target is `pnpm start-hkrpgos`; it builds the Sophon component and starts the HSR client.

The upstream [MIT license](LICENSE) is retained.
