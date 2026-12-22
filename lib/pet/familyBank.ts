// ============================================================
// AI-GENERATED FILE
// Created: 2026-12-22
// Purpose: One rule for the family bank when a family is closed, for the pages
//          and for the Anki add-on.
// ============================================================
import type { Prisma } from "@prisma/client"

/** The gold in the bank of a family, for the rest of this transaction. */
export async function familyBankGold(
  tx: Prisma.TransactionClient,
  familyId: number
): Promise<bigint> {
  const [family] = await tx.$queryRaw<Array<{ gold: bigint }>>`
    SELECT gold FROM lg_families WHERE family_id = ${familyId} FOR UPDATE`
  await tx.$queryRaw`
    SELECT bank_entry_id FROM lg_family_bank WHERE family_id = ${familyId} FOR UPDATE`
  return family?.gold ?? BigInt(0)
}
