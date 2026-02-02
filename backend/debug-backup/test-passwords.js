const { sequelize } = require('./src/config/database');
const { User } = require('./src/models');
const bcrypt = require('bcryptjs');

async function testPasswords() {
  try {
    await sequelize.authenticate();
    console.log(' Database connected');

    // Get all users
    const users = await User.findAll();
    console.log(` Found ${users.length} users`);

    for (const user of users) {
      console.log(`\nTesting user: ${user.email} (${user.role})`);
      
      // Test the actual password
      const testPassword = user.role === 'admin' ? 'admin123' : 
                          user.role === 'staff' ? 'staff123' : 'student123';
      
      const isValid = await user.validatePassword(testPassword);
      console.log(`Password '${testPassword}' valid: ${isValid}`);
      
      if (!isValid) {
        console.log(' Password validation failed!');
        console.log('Stored password hash:', user.password.substring(0, 20) + '...');
        
        // Test direct bcrypt compare
        const directCompare = await bcrypt.compare(testPassword, user.password);
        console.log(`Direct bcrypt compare: ${directCompare}`);
      }
    }

  } catch (error) {
    console.error(' Test failed:', error);
  } finally {
    await sequelize.close();
  }
}

testPasswords();
