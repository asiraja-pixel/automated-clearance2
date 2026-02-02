const { sequelize } = require('./src/config/database');
const ClearanceRequest = require('./src/models/ClearanceRequest');
const User = require('./src/models/User');
const Department = require('./src/models/Department');

async function checkDatabaseData() {
  try {
    console.log('=== DATABASE CHECK ===');
    
    // Count users
    const userCount = await User.count();
    console.log(`Total Users: ${userCount}`);
    
    const students = await User.count({ where: { role: 'student' } });
    const staff = await User.count({ where: { role: 'staff' } });
    const admins = await User.count({ where: { role: 'admin' } });
    console.log(`Students: ${students}, Staff: ${staff}, Admins: ${admins}`);
    
    // Count clearance requests
    const requestCount = await ClearanceRequest.count();
    console.log(`Total Clearance Requests: ${requestCount}`);
    
    // Count departments
    const deptCount = await Department.count();
    console.log(`Total Departments: ${deptCount}`);
    
    // List departments
    const departments = await Department.findAll({ attributes: ['id', 'name'] });
    console.log('\nDepartments:');
    departments.forEach(dept => console.log(`  - ${dept.name} (${dept.id})`));
    
    console.log('=== END DATABASE CHECK ===');
    process.exit(0);
  } catch (error) {
    console.error('Database check error:', error);
    process.exit(1);
  }
}

checkDatabaseData();
