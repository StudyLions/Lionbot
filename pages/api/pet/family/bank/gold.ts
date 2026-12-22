// ============================================================
// AI-GENERATED FILE
// Created: 2026-03-22
// Purpose: Family treasury - deposit/withdraw gold with daily cap
// ============================================================
import { prisma } from "@/utils/prisma"
import { requireAuth } from "@/utils/adminAuth"
import { apiHandler } from "@/utils/apiHandler"
// --- AI-MODIFIED (2026-12-22) ---
// import { hasPermission } from "@/utils/familyPermissions" (bankGold checks it)
import { bankGold } from "@/lib/pet/familyService"
import { PetServiceError } from "@/lib/pet/careService"
// --- END AI-MODIFIED ---

export default apiHandler({
  async GET(req, res) {
    const auth = await requireAuth(req, res)
    if (!auth) return

    const userId = BigInt(auth.discordId)

    const membership = await prisma.lg_family_members.findFirst({
      where: { userid: userId, left_at: null },
      include: { lg_families: true },
    })
    if (!membership) return res.status(403).json({ error: "You are not in a family" })

    const family = membership.lg_families
    const todayStart = new Date()
    todayStart.setUTCHours(0, 0, 0, 0)

    const [dailyWithdrawals, recentLog] = await Promise.all([
      prisma.lg_family_gold_withdrawals.aggregate({
        where: {
          family_id: family.family_id,
          userid: userId,
          withdrawn_at: { gte: todayStart },
        },
        _sum: { amount: true },
      }),
      prisma.lg_family_gold_log.findMany({
        where: { family_id: family.family_id },
        orderBy: { created_at: "desc" },
        take: 20,
      }),
    ])

    const depositorIds = Array.from(new Set(recentLog.map((l) => l.userid.toString()))).map(BigInt)
    const depositorPets = await prisma.lg_pets.findMany({
      where: { userid: { in: depositorIds } },
      select: { userid: true, pet_name: true },
    })
    const nameMap = new Map(depositorPets.map((p) => [p.userid.toString(), p.pet_name]))

    return res.status(200).json({
      balance: family.gold.toString(),
      dailyUsed: dailyWithdrawals._sum.amount ?? 0,
      dailyCap: family.daily_gold_withdraw_cap,
      log: recentLog.map((l) => ({
        logId: l.log_id,
        userId: l.userid.toString(),
        userName: nameMap.get(l.userid.toString()) ?? "Unknown",
        amount: l.amount,
        action: l.action,
        description: l.description,
        createdAt: l.created_at.toISOString(),
      })),
    })
  },

  async POST(req, res) {
    const auth = await requireAuth(req, res)
    if (!auth) return

    const userId = BigInt(auth.discordId)
    const { action, amount } = req.body
    // --- AI-REPLACED (2026-12-22) ---
    // Reason: one rule for the family bank, for the pages and the Anki add-on.
    // What the new code does better: both use bankGold. Same rules, same answers.
    // --- Original code: this file at commit b9288b5 ---
    try {
      return res.status(200).json(await bankGold(userId, action, amount))
    } catch (err) {
      if (err instanceof PetServiceError) return res.status(err.status).json({ error: err.message })
      throw err
    }
    // --- END AI-REPLACED ---
  },
})
