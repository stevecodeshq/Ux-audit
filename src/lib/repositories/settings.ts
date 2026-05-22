import { db } from "@/lib/db";
import { decryptSecret, encryptSecret } from "@/lib/encryption";

export async function getZeroGptSettingRecord() {
  const [platformSetting, providerKey] = await Promise.all([
    db.platformSetting.findUnique({ where: { key: "zerogpt" } }),
    db.providerApiKey.findUnique({ where: { provider: "ZEROGPT" } })
  ]);

  return {
    platformSetting,
    providerKey
  };
}

export async function getZeroGptRuntimeSettings() {
  const { platformSetting, providerKey } = await getZeroGptSettingRecord();
  const value = (platformSetting?.valueJson ?? {
    enabled: true,
    warningThreshold: 55
  }) as {
    enabled?: boolean;
    warningThreshold?: number;
  };

  return {
    enabled: value.enabled ?? true,
    warningThreshold: value.warningThreshold ?? 55,
    hasStoredKey: Boolean(providerKey?.encryptedKey),
    last4: providerKey?.last4 ?? "",
    decryptedKey: providerKey?.encryptedKey
      ? decryptSecret(providerKey.encryptedKey)
      : ""
  };
}

export async function saveZeroGptSettings(input: {
  enabled: boolean;
  warningThreshold: number;
  apiKey?: string;
}) {
  await db.platformSetting.upsert({
    where: { key: "zerogpt" },
    update: {
      valueJson: {
        enabled: input.enabled,
        warningThreshold: input.warningThreshold
      }
    },
    create: {
      key: "zerogpt",
      valueJson: {
        enabled: input.enabled,
        warningThreshold: input.warningThreshold
      }
    }
  });

  if (typeof input.apiKey === "string" && input.apiKey.trim()) {
    const cleaned = input.apiKey.trim();
    await db.providerApiKey.upsert({
      where: { provider: "ZEROGPT" },
      update: {
        encryptedKey: encryptSecret(cleaned),
        last4: cleaned.slice(-4)
      },
      create: {
        provider: "ZEROGPT",
        encryptedKey: encryptSecret(cleaned),
        last4: cleaned.slice(-4)
      }
    });
  }
}
