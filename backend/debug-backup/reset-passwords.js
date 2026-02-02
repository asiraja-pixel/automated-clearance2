const { sequelize } = require('./src/config/database');
const { User } = require('./src/models');
const bcrypt = require('bcryptjs');

async function resetPasswords() {
  try {
    await sequelize.authenticate();
    console.log(' Database connected');

    // Reset admin password
    const admin = await User.findOne({ where: { email: 'admin@university.edu' } });
    if (admin) {
      admin.password = await bcrypt.hash('admin123', 12);
      await admin.save();
      console.log(' Admin password reset to: admin123');
    }

    // Reset staff password
    const staff = await User.findOne({ where: { email: 'staff@university.edu' } });
    if (staff) {
      staff.password = await bcrypt.hash('staff123', 12);
      await staff.save();
      console.log(' Staff password reset to: staff123');
    }

    // Reset student password
    const student = await User.findOne({ where: { email: 'john.doe@student.university.edu' } });
    if (student) {
      student.password = await bcrypt.hash('student123', 12);
      await student.save();
      console.log(' Student password reset to: student123');
    }

    console.log(' All passwords reset successfully!');

  } catch (error) {
    console.error(' Password reset failed:', error);
  } finally {
    await sequelize.close();
  }
}

resetPasswords();
