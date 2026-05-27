import { db } from '@/lib/db'
import { getAuthUser } from '@/lib/auth-helper'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request)
    if (!user) {
      return NextResponse.json(
        { error: 'Akses ditolak. Silakan login terlebih dahulu.' },
        { status: 401 }
      )
    }

    const now = new Date()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    // Month start and end
    const monthStart = new Date(currentYear, currentMonth, 1)
    const monthEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59, 999)

    // Total income
    const totalIncomeResult = await db.income.aggregate({
      _sum: { amount: true },
    })
    const totalIncome = totalIncomeResult._sum.amount || 0

    // Total expense
    const totalExpenseResult = await db.expense.aggregate({
      _sum: { amount: true },
    })
    const totalExpense = totalExpenseResult._sum.amount || 0

    // Total saldo
    const totalSaldo = totalIncome - totalExpense

    // Income this month
    const incomeThisMonthResult = await db.income.aggregate({
      _sum: { amount: true },
      where: {
        date: { gte: monthStart, lte: monthEnd },
      },
    })
    const incomeThisMonth = incomeThisMonthResult._sum.amount || 0

    // Expense this month
    const expenseThisMonthResult = await db.expense.aggregate({
      _sum: { amount: true },
      where: {
        date: { gte: monthStart, lte: monthEnd },
      },
    })
    const expenseThisMonth = expenseThisMonthResult._sum.amount || 0

    // Total members
    const totalMembers = await db.member.count({
      where: { status: 'aktif' },
    })

    // Recent 10 transactions (combined income + expense)
    const recentIncomes = await db.income.findMany({
      take: 10,
      orderBy: { date: 'desc' },
      include: {
        category: true,
        member: {
          select: { id: true, name: true, memberNumber: true },
        },
      },
    })

    const recentExpenses = await db.expense.findMany({
      take: 10,
      orderBy: { date: 'desc' },
      include: {
        category: true,
      },
    })

    // Combine and sort transactions
    const recentTransactions = [
      ...recentIncomes.map((i) => ({
        id: i.id,
        transactionNumber: i.transactionNumber,
        date: i.date,
        type: 'income' as const,
        amount: i.amount,
        description: i.description,
        category: i.category.name,
        memberName: i.member?.name || null,
      })),
      ...recentExpenses.map((e) => ({
        id: e.id,
        transactionNumber: e.transactionNumber,
        date: e.date,
        type: 'expense' as const,
        amount: e.amount,
        description: e.description,
        category: e.category.name,
        memberName: null,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)

    // Monthly chart data (last 6 months)
    const monthlyData = []
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(currentYear, currentMonth - i, 1)
      const mStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1)
      const mEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0, 23, 59, 59, 999)

      const monthIncome = await db.income.aggregate({
        _sum: { amount: true },
        where: { date: { gte: mStart, lte: mEnd } },
      })

      const monthExpense = await db.expense.aggregate({
        _sum: { amount: true },
        where: { date: { gte: mStart, lte: mEnd } },
      })

      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

      monthlyData.push({
        month: monthNames[monthDate.getMonth()],
        year: monthDate.getFullYear(),
        income: monthIncome._sum.amount || 0,
        expense: monthExpense._sum.amount || 0,
      })
    }

    // Payment statistics
    const incomeByCategory = await db.income.groupBy({
      by: ['categoryId'],
      _sum: { amount: true },
      _count: true,
    })

    const expenseByCategory = await db.expense.groupBy({
      by: ['categoryId'],
      _sum: { amount: true },
      _count: true,
    })

    // Get category names for payment stats
    const incomeCategoryIds = incomeByCategory.map((ic) => ic.categoryId)
    const expenseCategoryIds = expenseByCategory.map((ec) => ec.categoryId)

    const incomeCategories = await db.incomeCategory.findMany({
      where: { id: { in: incomeCategoryIds } },
    })

    const expenseCategories = await db.expenseCategory.findMany({
      where: { id: { in: expenseCategoryIds } },
    })

    const incomeStats = incomeByCategory.map((ic) => {
      const cat = incomeCategories.find((c) => c.id === ic.categoryId)
      return {
        categoryId: ic.categoryId,
        categoryName: cat?.name || 'Tidak Diketahui',
        total: ic._sum.amount || 0,
        count: ic._count,
      }
    })

    const expenseStats = expenseByCategory.map((ec) => {
      const cat = expenseCategories.find((c) => c.id === ec.categoryId)
      return {
        categoryId: ec.categoryId,
        categoryName: cat?.name || 'Tidak Diketahui',
        total: ec._sum.amount || 0,
        count: ec._count,
      }
    })

    // Payment stats: count members who paid iuran this month vs total active
    const iuranCategory = incomeCategories.find(c =>
      c.name.toLowerCase().includes('iuran')
    )
    const paidThisMonth = iuranCategory
      ? await db.income.groupBy({
          by: ['memberId'],
          _sum: { amount: true },
          where: {
            categoryId: iuranCategory.id,
            date: { gte: monthStart, lte: monthEnd },
            memberId: { not: null },
          },
        })
      : []
    const paidMemberCount = paidThisMonth.length
    const unpaidMemberCount = Math.max(0, totalMembers - paidMemberCount)

    return NextResponse.json({
      totalSaldo,
      totalIncome,
      totalExpense,
      totalIncomeMonth: incomeThisMonth,
      totalExpenseMonth: expenseThisMonth,
      totalMembers,
      recentTransactions,
      monthlyChart: monthlyData,
      paymentStats: {
        paid: paidMemberCount,
        unpaid: unpaidMemberCount,
      },
      paymentStatistics: {
        incomeByCategory: incomeStats,
        expenseByCategory: expenseStats,
      },
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data dashboard' },
      { status: 500 }
    )
  }
}
