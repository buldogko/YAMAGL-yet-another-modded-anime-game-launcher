import {
  Button,
  FormControl,
  FormLabel,
  HStack,
  Input,
  Text,
  VStack,
} from "@hope-ui/solid";
import { createEffect, createSignal } from "solid-js";
import { fileOrDirExists, getKey, resolve, setKey } from "@utils";
import { Config, NOOP } from "@config/config-def";
import { Wine } from "@wine";

declare module "@config/config-def" {
  interface Config {
    hkrpgModLauncherPath: string;
  }
}

const CONFIG_KEY = "config_hkrpg_mod_launcher_path";

export default async function ({
  config,
  wine,
}: {
  config: Partial<Config>;
  wine: Wine;
}) {
  try {
    config.hkrpgModLauncherPath = await getKey(CONFIG_KEY);
  } catch {
    config.hkrpgModLauncherPath = "";
  }

  const [value, setValue] = createSignal(config.hkrpgModLauncherPath);
  const prefixDrive = `${wine.prefix.replace(/\/$/, "")}/drive_c/`;
  const yaaglLaunchPath = wine.toWinePath(resolve("./config.bat"));

  async function onSave(apply: boolean) {
    if (!apply) {
      setValue(config.hkrpgModLauncherPath ?? "");
      return NOOP;
    }
    if (config.hkrpgModLauncherPath === value()) return NOOP;
    config.hkrpgModLauncherPath = value().trim();
    await setKey(CONFIG_KEY, config.hkrpgModLauncherPath);
    return NOOP;
  }

  createEffect(() => {
    value();
    onSave(true);
  });

  async function browse() {
    const entries = await Neutralino.os.showOpenDialog(
      "Select XXMI Launcher.exe inside the YAMAGL Wine prefix",
      {
        defaultPath: prefixDrive,
        filter: [{ name: "Windows executable", extensions: ["exe"] }],
      }
    );
    const selected = entries[0];
    if (!selected) return;
    if (
      !selected.startsWith(prefixDrive) ||
      !selected.toLowerCase().endsWith(".exe")
    ) {
      await Neutralino.os.showMessageBox(
        "Invalid mod launcher",
        `Choose an .exe inside this YAMAGL Wine prefix:\n${prefixDrive}`,
        "OK"
      );
      return;
    }
    setValue(selected);
  }

  return [
    function UI() {
      return (
        <VStack alignItems="stretch" spacing="$2">
          <FormControl id="hkrpgModLauncherPath">
            <FormLabel>External skin mod launcher (experimental)</FormLabel>
            <HStack>
              <Input value={value()} readOnly placeholder="Disabled" />
              <Button onClick={browse}>Choose EXE</Button>
              <Button onClick={() => setValue("")} disabled={!value()}>
                Clear
              </Button>
            </HStack>
          </FormControl>
          <Text fontSize="$xs" color="$neutral11">
            Install XXMI in this same YAMAGL Wine prefix. In XXMI, configure
            Custom Launch to run: cmd.exe /c &quot;{yaaglLaunchPath}&quot;. Mods
            may risk your game account; use at your own discretion.
          </Text>
        </VStack>
      );
    },
  ] as const;
}
