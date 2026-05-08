const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 开始种子数据初始化...')

  // 创建管理员账号
  const adminEmail = 'admin@cloudmonitor.com'
  const adminPassword = 'admin123456'

  // 检查管理员账号是否已存在
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  })

  if (existingAdmin) {
    console.log('⚠️ 管理员账号已存在，跳过创建')
  } else {
    const hashedPassword = await bcrypt.hash(adminPassword, 12)

    const admin = await prisma.user.create({
      data: {
        name: 'Cloud Monitor Admin',
        email: adminEmail,
        password: hashedPassword,
        emailVerified: new Date(),
      },
    })

    console.log('✅ 管理员账号创建成功!')
    console.log('📧 邮箱:', adminEmail)
    console.log('🔑 密码:', adminPassword)
  }

  console.log('✨ 种子数据初始化完成!')
}

main()
  .catch((e) => {
    console.error('❌ 种子数据初始化失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
