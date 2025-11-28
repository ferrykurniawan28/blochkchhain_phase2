// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Mulai seeding data ke block_receipt_v2...")

  // 1. Bersihkan data lama (Urutan penting karena relasi foreign key)
  await prisma.agreementItem.deleteMany()
  await prisma.agreement.deleteMany()
  await prisma.vendor.deleteMany()
  await prisma.category.deleteMany()
  await prisma.user.deleteMany()

  // 2. Create Categories (Untuk Dropdown di UI)
  const catIT = await prisma.category.create({
    data: { name: 'IT Infrastructure', description: 'Server, Cloud, Hardware' },
  })
  
  const catOffice = await prisma.category.create({
    data: { name: 'Office Supplies', description: 'Paper, Ink, Stationary' },
  })

  const catTravel = await prisma.category.create({
    data: { name: 'Travel & Accommodation', description: 'Hotel, Flight, Transport' },
  })

  // 3. Create Vendors (Untuk Dropdown di UI Agreement)
  const vendor1 = await prisma.vendor.create({
    data: {
      name: 'PT Tech Solutions',
      email: 'sales@techsolutions.co.id',
      address: 'Jakarta Selatan'
    }
  })
  
  const vendor2 = await prisma.vendor.create({
    data: {
      name: 'CV Berkah Abadi',
      email: 'admin@berkah.com',
      address: 'Bandung'
    }
  })

  // 4. Create User Finance (Sesuai Wallet di Screenshot Frontendmu)
  // GANTI wallet_address INI DENGAN YANG MUNCUL DI METAMASK KAMU SAAT TES
  const financeUser = await prisma.user.create({
    data: {
      wallet_address: '0xd4fb...cf3a', // <-- GANTI SESUAI FE
      role: 'finance_admin',
      organization_name: 'BlockReceipt Corp'
    }
  })

  // 5. Create CFO User
  const cfoUser = await prisma.user.create({
    data: {
      wallet_address: '0xcfo...1234', 
      role: 'cfo',
      organization_name: 'BlockReceipt Corp'
    }
  })

  console.log({ catIT, vendor1, financeUser })
  console.log("✅ Seeding selesai!")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    // process.exit(1) // Kita comment supaya gak error di TS node tertentu
  })