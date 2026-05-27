import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await prisma.notification.deleteMany()
  await prisma.income.deleteMany()
  await prisma.expense.deleteMany()
  await prisma.member.deleteMany()
  await prisma.incomeCategory.deleteMany()
  await prisma.expenseCategory.deleteMany()
  await prisma.user.deleteMany()

  // Create Income Categories
  const incomeCategories = await Promise.all([
    prisma.incomeCategory.create({ data: { name: 'Iuran Bulanan', description: 'Iuran bulanan anggota' } }),
    prisma.incomeCategory.create({ data: { name: 'Donasi', description: 'Donasi dari anggota atau pihak lain' } }),
    prisma.incomeCategory.create({ data: { name: 'Sponsor', description: 'Dana sponsor dari pihak ketiga' } }),
    prisma.incomeCategory.create({ data: { name: 'Bantuan', description: 'Bantuan dari pemerintah atau lembaga' } }),
    prisma.incomeCategory.create({ data: { name: 'Dana Kegiatan', description: 'Dana dari kegiatan penggalangan dana' } }),
    prisma.incomeCategory.create({ data: { name: 'Lainnya', description: 'Pemasukan lainnya' } }),
  ])

  // Create Expense Categories
  const expenseCategories = await Promise.all([
    prisma.expenseCategory.create({ data: { name: 'Konsumsi', description: 'Biaya makanan dan minuman' } }),
    prisma.expenseCategory.create({ data: { name: 'Operasional', description: 'Biaya operasional organisasi' } }),
    prisma.expenseCategory.create({ data: { name: 'Kegiatan', description: 'Biaya penyelenggaraan kegiatan' } }),
    prisma.expenseCategory.create({ data: { name: 'Peralatan', description: 'Pembelian peralatan' } }),
    prisma.expenseCategory.create({ data: { name: 'Transportasi', description: 'Biaya transportasi' } }),
    prisma.expenseCategory.create({ data: { name: 'Listrik', description: 'Biaya listrik' } }),
    prisma.expenseCategory.create({ data: { name: 'Internet', description: 'Biaya internet' } }),
    prisma.expenseCategory.create({ data: { name: 'Lainnya', description: 'Pengeluaran lainnya' } }),
  ])

  // Create Users
  const passwordHash = await hash('admin123', 12)
  
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@kasku.com',
      password: passwordHash,
      name: 'Ahmad Fauzi',
      role: 'admin',
      phone: '081234567890',
      address: 'Jl. Merdeka No. 1, Jakarta',
      gender: 'L',
      isActive: true,
    },
  })

  const bendaharaUser = await prisma.user.create({
    data: {
      email: 'bendahara@kasku.com',
      password: passwordHash,
      name: 'Siti Rahmawati',
      role: 'bendahara',
      phone: '081234567891',
      address: 'Jl. Sudirman No. 5, Jakarta',
      gender: 'P',
      isActive: true,
    },
  })

  // Create members (anggota)
  const memberData = [
    { name: 'Budi Santoso', email: 'budi@kasku.com', phone: '081345678901', gender: 'L', position: 'Sekretaris' },
    { name: 'Dewi Lestari', email: 'dewi@kasku.com', phone: '081345678902', gender: 'P', position: 'Anggota' },
    { name: 'Rizky Pratama', email: 'rizky@kasku.com', phone: '081345678903', gender: 'L', position: 'Anggota' },
    { name: 'Putri Handayani', email: 'putri@kasku.com', phone: '081345678904', gender: 'P', position: 'Anggota' },
    { name: 'Eko Wijaya', email: 'eko@kasku.com', phone: '081345678905', gender: 'L', position: 'Koordinator' },
    { name: 'Nur Aini', email: 'nur@kasku.com', phone: '081345678906', gender: 'P', position: 'Anggota' },
    { name: 'Hendra Gunawan', email: 'hendra@kasku.com', phone: '081345678907', gender: 'L', position: 'Anggota' },
    { name: 'Maya Sari', email: 'maya@kasku.com', phone: '081345678908', gender: 'P', position: 'Anggota' },
    { name: 'Agus Setiawan', email: 'agus@kasku.com', phone: '081345678909', gender: 'L', position: 'Anggota' },
    { name: 'Ratna Dewi', email: 'ratna@kasku.com', phone: '081345678910', gender: 'P', position: 'Humas' },
  ]

  const memberUsers = []
  const members = []
  for (let i = 0; i < memberData.length; i++) {
    const m = memberData[i]
    const user = await prisma.user.create({
      data: {
        email: m.email,
        password: passwordHash,
        name: m.name,
        role: 'anggota',
        phone: m.phone,
        gender: m.gender,
        isActive: true,
      },
    })
    memberUsers.push(user)
    
    const member = await prisma.member.create({
      data: {
        memberNumber: `MBR-${String(i + 1).padStart(4, '0')}`,
        name: m.name,
        email: m.email,
        phone: m.phone,
        gender: m.gender,
        position: m.position,
        status: 'aktif',
        userId: user.id,
        joinDate: new Date(2024, Math.floor(Math.random() * 6), Math.floor(Math.random() * 28) + 1),
      },
    })
    members.push(member)
  }

  // Create sample incomes
  const incomeData = [
    { date: new Date(2024, 10, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan November 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 1), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan November 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 3), categoryId: incomeCategories[0].id, memberId: members[2].id, amount: 150000, description: 'Iuran bulan November 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 500000, description: 'Donasi dari PT Maju Jaya', createdBy: adminUser.id },
    { date: new Date(2024, 10, 8), categoryId: incomeCategories[0].id, memberId: members[3].id, amount: 150000, description: 'Iuran bulan November 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 10), categoryId: incomeCategories[2].id, memberId: null, amount: 2000000, description: 'Sponsor acara tahunan', createdBy: adminUser.id },
    { date: new Date(2024, 10, 12), categoryId: incomeCategories[0].id, memberId: members[4].id, amount: 150000, description: 'Iuran bulan November 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 15), categoryId: incomeCategories[4].id, memberId: null, amount: 750000, description: 'Dana dari bazar amal', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Desember 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 1), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan Desember 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 2), categoryId: incomeCategories[0].id, memberId: members[5].id, amount: 150000, description: 'Iuran bulan Desember 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 5), categoryId: incomeCategories[3].id, memberId: null, amount: 3000000, description: 'Bantuan dari Kelurahan', createdBy: adminUser.id },
    { date: new Date(2024, 11, 8), categoryId: incomeCategories[1].id, memberId: null, amount: 1000000, description: 'Donasi dari Bapak Hartono', createdBy: adminUser.id },
    { date: new Date(2024, 11, 10), categoryId: incomeCategories[0].id, memberId: members[6].id, amount: 150000, description: 'Iuran bulan Desember 2024', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 12), categoryId: incomeCategories[0].id, memberId: members[7].id, amount: 150000, description: 'Iuran bulan Desember 2024', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Januari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 2), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan Januari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 3), categoryId: incomeCategories[0].id, memberId: members[2].id, amount: 150000, description: 'Iuran bulan Januari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 5), categoryId: incomeCategories[0].id, memberId: members[3].id, amount: 150000, description: 'Iuran bulan Januari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 2500000, description: 'Donasi dari Ibu Susilawati', createdBy: adminUser.id },
    { date: new Date(2025, 0, 8), categoryId: incomeCategories[0].id, memberId: members[4].id, amount: 150000, description: 'Iuran bulan Januari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 10), categoryId: incomeCategories[2].id, memberId: null, amount: 5000000, description: 'Sponsor dari Bank XYZ', createdBy: adminUser.id },
    { date: new Date(2025, 1, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Februari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 1, 2), categoryId: incomeCategories[0].id, memberId: members[5].id, amount: 150000, description: 'Iuran bulan Februari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 1, 5), categoryId: incomeCategories[0].id, memberId: members[6].id, amount: 150000, description: 'Iuran bulan Februari 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 1, 8), categoryId: incomeCategories[4].id, memberId: null, amount: 1800000, description: 'Dana dari pentas seni', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Maret 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 2), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan Maret 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 3), categoryId: incomeCategories[0].id, memberId: members[7].id, amount: 150000, description: 'Iuran bulan Maret 2025', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 1500000, description: 'Donasi dari komunitas tetangga', createdBy: adminUser.id },
    // Current month data (May 2026)
    { date: new Date(2026, 4, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 1), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 2), categoryId: incomeCategories[0].id, memberId: members[2].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 3), categoryId: incomeCategories[0].id, memberId: members[3].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 3000000, description: 'Donasi dari PT Sejahtera', createdBy: adminUser.id },
    { date: new Date(2026, 4, 8), categoryId: incomeCategories[0].id, memberId: members[4].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 10), categoryId: incomeCategories[2].id, memberId: null, amount: 5000000, description: 'Sponsor dari CV Maju Bersama', createdBy: adminUser.id },
    { date: new Date(2026, 4, 12), categoryId: incomeCategories[0].id, memberId: members[5].id, amount: 150000, description: 'Iuran bulan Mei 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 15), categoryId: incomeCategories[4].id, memberId: null, amount: 2000000, description: 'Dana dari pasar murah', createdBy: bendaharaUser.id },
    // April 2026 data
    { date: new Date(2026, 3, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan April 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 3, 2), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan April 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 3, 5), categoryId: incomeCategories[0].id, memberId: members[2].id, amount: 150000, description: 'Iuran bulan April 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 3, 8), categoryId: incomeCategories[1].id, memberId: null, amount: 2000000, description: 'Donasi dari Bapak Surya', createdBy: adminUser.id },
    { date: new Date(2026, 3, 10), categoryId: incomeCategories[0].id, memberId: members[6].id, amount: 150000, description: 'Iuran bulan April 2026', createdBy: bendaharaUser.id },
    // March 2026 data
    { date: new Date(2026, 2, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Maret 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 2, 2), categoryId: incomeCategories[0].id, memberId: members[3].id, amount: 150000, description: 'Iuran bulan Maret 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 2, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 1800000, description: 'Donasi dari Yayasan Pendidikan', createdBy: adminUser.id },
    { date: new Date(2026, 2, 10), categoryId: incomeCategories[0].id, memberId: members[7].id, amount: 150000, description: 'Iuran bulan Maret 2026', createdBy: bendaharaUser.id },
    // Feb 2026
    { date: new Date(2026, 1, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Februari 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 1, 5), categoryId: incomeCategories[0].id, memberId: members[4].id, amount: 150000, description: 'Iuran bulan Februari 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 1, 10), categoryId: incomeCategories[2].id, memberId: null, amount: 3500000, description: 'Sponsor dari Bank ABC', createdBy: adminUser.id },
    // Jan 2026
    { date: new Date(2026, 0, 1), categoryId: incomeCategories[0].id, memberId: members[0].id, amount: 150000, description: 'Iuran bulan Januari 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 0, 3), categoryId: incomeCategories[0].id, memberId: members[1].id, amount: 150000, description: 'Iuran bulan Januari 2026', createdBy: bendaharaUser.id },
    { date: new Date(2026, 0, 5), categoryId: incomeCategories[1].id, memberId: null, amount: 2500000, description: 'Donasi awal tahun', createdBy: adminUser.id },
    { date: new Date(2026, 0, 8), categoryId: incomeCategories[0].id, memberId: members[5].id, amount: 150000, description: 'Iuran bulan Januari 2026', createdBy: bendaharaUser.id },
  ]

  for (let i = 0; i < incomeData.length; i++) {
    const d = incomeData[i]
    const dateStr = `${d.date.getFullYear()}${String(d.date.getMonth() + 1).padStart(2, '0')}${String(d.date.getDate()).padStart(2, '0')}`
    await prisma.income.create({
      data: {
        transactionNumber: `TRM-${dateStr}-${String(i + 1).padStart(4, '0')}`,
        date: d.date,
        memberId: d.memberId,
        categoryId: d.categoryId,
        amount: d.amount,
        description: d.description,
        createdBy: d.createdBy,
      },
    })
  }

  // Create sample expenses
  const expenseData = [
    { date: new Date(2024, 10, 5), categoryId: expenseCategories[0].id, amount: 350000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 10), categoryId: expenseCategories[1].id, amount: 200000, description: 'ATK dan perlengkapan kantor', recipient: 'Toko Atlas', createdBy: adminUser.id },
    { date: new Date(2024, 10, 15), categoryId: expenseCategories[2].id, amount: 1500000, description: 'Biaya penyelenggaraan pelatihan', recipient: 'Gedung Serba Guna', createdBy: adminUser.id },
    { date: new Date(2024, 10, 20), categoryId: expenseCategories[5].id, amount: 450000, description: 'Tagihan listrik bulan November', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2024, 10, 25), categoryId: expenseCategories[6].id, amount: 350000, description: 'Tagihan internet bulan November', recipient: 'IndiHome', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 5), categoryId: expenseCategories[0].id, amount: 400000, description: 'Konsumsi rapat akhir tahun', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 10), categoryId: expenseCategories[3].id, amount: 850000, description: 'Pembelian proyektor', recipient: 'Electronics Store', createdBy: adminUser.id },
    { date: new Date(2024, 11, 15), categoryId: expenseCategories[2].id, amount: 3000000, description: 'Biaya acara tahunan', recipient: 'Berbagai vendor', createdBy: adminUser.id },
    { date: new Date(2024, 11, 20), categoryId: expenseCategories[4].id, amount: 300000, description: 'Transportasi pengurus ke acara', recipient: 'Driver online', createdBy: bendaharaUser.id },
    { date: new Date(2024, 11, 25), categoryId: expenseCategories[5].id, amount: 450000, description: 'Tagihan listrik bulan Desember', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 5), categoryId: expenseCategories[0].id, amount: 350000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 10), categoryId: expenseCategories[1].id, amount: 250000, description: 'Cetak brosur kegiatan', recipient: 'Percetakan Jaya', createdBy: adminUser.id },
    { date: new Date(2025, 0, 15), categoryId: expenseCategories[2].id, amount: 1200000, description: 'Biaya workshop pelatihan', recipient: 'Trainer Pak Andi', createdBy: adminUser.id },
    { date: new Date(2025, 0, 20), categoryId: expenseCategories[5].id, amount: 450000, description: 'Tagihan listrik bulan Januari', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2025, 0, 25), categoryId: expenseCategories[6].id, amount: 350000, description: 'Tagihan internet bulan Januari', recipient: 'IndiHome', createdBy: bendaharaUser.id },
    { date: new Date(2025, 1, 5), categoryId: expenseCategories[0].id, amount: 300000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2025, 1, 10), categoryId: expenseCategories[4].id, amount: 500000, description: 'Transportasi kegiatan sosial', recipient: 'Rental kendaraan', createdBy: adminUser.id },
    { date: new Date(2025, 1, 15), categoryId: expenseCategories[1].id, amount: 180000, description: 'Perlengkapan administrasi', recipient: 'Toko Atlas', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 5), categoryId: expenseCategories[0].id, amount: 350000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2025, 2, 10), categoryId: expenseCategories[2].id, amount: 2000000, description: 'Biaya peringatan hari besar', recipient: 'Berbagai vendor', createdBy: adminUser.id },
    // Current month data (May 2026)
    { date: new Date(2026, 4, 3), categoryId: expenseCategories[0].id, amount: 400000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 5), categoryId: expenseCategories[5].id, amount: 500000, description: 'Tagihan listrik bulan Mei', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 8), categoryId: expenseCategories[6].id, amount: 400000, description: 'Tagihan internet bulan Mei', recipient: 'IndiHome', createdBy: bendaharaUser.id },
    { date: new Date(2026, 4, 10), categoryId: expenseCategories[1].id, amount: 300000, description: 'ATK dan perlengkapan kantor', recipient: 'Toko Atlas', createdBy: adminUser.id },
    { date: new Date(2026, 4, 12), categoryId: expenseCategories[2].id, amount: 1500000, description: 'Biaya pelatihan anggota', recipient: 'Trainer Pak Budi', createdBy: adminUser.id },
    // April 2026
    { date: new Date(2026, 3, 3), categoryId: expenseCategories[0].id, amount: 350000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2026, 3, 10), categoryId: expenseCategories[5].id, amount: 480000, description: 'Tagihan listrik bulan April', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2026, 3, 12), categoryId: expenseCategories[4].id, amount: 600000, description: 'Transportasi kegiatan sosial', recipient: 'Rental kendaraan', createdBy: adminUser.id },
    { date: new Date(2026, 3, 15), categoryId: expenseCategories[1].id, amount: 220000, description: 'Perlengkapan administrasi', recipient: 'Toko Atlas', createdBy: bendaharaUser.id },
    // March 2026
    { date: new Date(2026, 2, 3), categoryId: expenseCategories[0].id, amount: 350000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2026, 2, 10), categoryId: expenseCategories[5].id, amount: 460000, description: 'Tagihan listrik bulan Maret', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2026, 2, 15), categoryId: expenseCategories[2].id, amount: 1000000, description: 'Biaya peringatan hari besar', recipient: 'Berbagai vendor', createdBy: adminUser.id },
    // Feb 2026
    { date: new Date(2026, 1, 5), categoryId: expenseCategories[0].id, amount: 320000, description: 'Konsumsi rapat bulanan', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2026, 1, 10), categoryId: expenseCategories[6].id, amount: 380000, description: 'Tagihan internet bulan Februari', recipient: 'IndiHome', createdBy: bendaharaUser.id },
    { date: new Date(2026, 1, 15), categoryId: expenseCategories[3].id, amount: 750000, description: 'Pembelian sound system', recipient: 'Electronics Store', createdBy: adminUser.id },
    // Jan 2026
    { date: new Date(2026, 0, 5), categoryId: expenseCategories[0].id, amount: 380000, description: 'Konsumsi rapat awal tahun', recipient: 'Katering Bu Siti', createdBy: bendaharaUser.id },
    { date: new Date(2026, 0, 10), categoryId: expenseCategories[5].id, amount: 470000, description: 'Tagihan listrik bulan Januari', recipient: 'PLN', createdBy: bendaharaUser.id },
    { date: new Date(2026, 0, 15), categoryId: expenseCategories[2].id, amount: 2000000, description: 'Biaya acara awal tahun', recipient: 'Berbagai vendor', createdBy: adminUser.id },
  ]

  for (let i = 0; i < expenseData.length; i++) {
    const d = expenseData[i]
    const dateStr = `${d.date.getFullYear()}${String(d.date.getMonth() + 1).padStart(2, '0')}${String(d.date.getDate()).padStart(2, '0')}`
    await prisma.expense.create({
      data: {
        transactionNumber: `TRK-${dateStr}-${String(i + 1).padStart(4, '0')}`,
        date: d.date,
        categoryId: d.categoryId,
        amount: d.amount,
        description: d.description,
        recipient: d.recipient,
        createdBy: d.createdBy,
      },
    })
  }

  // Create sample notifications
  await prisma.notification.createMany({
    data: [
      { userId: adminUser.id, title: 'Selamat Datang!', message: 'Selamat datang di KasKu - Sistem Manajemen Keuangan. Mulai kelola keuangan kelompok Anda!', type: 'info' },
      { userId: adminUser.id, title: 'Pemasukan Baru', message: 'Iuran bulanan dari Budi Santoso telah diterima sebesar Rp 150.000', type: 'success' },
      { userId: adminUser.id, title: 'Peringatan Saldo', message: 'Saldo kas mendekati batas minimum. Pertimbangkan untuk menambah pemasukan.', type: 'warning' },
      { userId: adminUser.id, title: 'Anggota Baru', message: 'Maya Sari telah bergabung sebagai anggota baru.', type: 'info' },
      { userId: adminUser.id, title: 'Donasi Diterima', message: 'Donasi sebesar Rp 2.500.000 dari Ibu Susilawati telah diterima.', type: 'success' },
    ],
  })

  console.log('✅ Database seeded successfully!')
  console.log(`   - ${incomeCategories.length} income categories`)
  console.log(`   - ${expenseCategories.length} expense categories`)
  console.log(`   - 2 users (admin, bendahara)`)
  console.log(`   - ${members.length} member users`)
  console.log(`   - ${incomeData.length} income transactions`)
  console.log(`   - ${expenseData.length} expense transactions`)
  console.log(`   - 5 notifications`)
  console.log('')
  console.log('🔑 Demo Credentials:')
  console.log('   Admin:      admin@kasku.com / admin123')
  console.log('   Bendahara:  bendahara@kasku.com / admin123')
  console.log('   Anggota:    budi@kasku.com / admin123')
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
