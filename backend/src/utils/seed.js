const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

// Direct connection - bypass environment variables
const sequelize = new Sequelize('clearance_system', 'postgres', '1234', {
  host: 'localhost',
  port: 5432,
  dialect: 'postgres',
  logging: console.log
});

// Define models directly in the seed file
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('student', 'staff', 'admin'),
    allowNull: false
  },
  studentId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  program: {
    type: DataTypes.STRING,
    allowNull: true
  },
  yearOfGraduation: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  department: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        user.password = await bcrypt.hash(user.password, 12);
      }
    }
  }
});

const Department = sequelize.define('Department', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  }
});

const ClearanceRequest = sequelize.define('ClearanceRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  requestId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  studentName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dateInitiated: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  overallStatus: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  }
}, {
  hooks: {
    beforeCreate: (request) => {
      if (!request.requestId) {
        request.requestId = 'REQ_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      }
    }
  }
});

const ClearanceDetail = sequelize.define('ClearanceDetail', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  departmentName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
    defaultValue: 'pending'
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true
  }
});

// Define relationships
User.hasMany(ClearanceRequest, { foreignKey: 'studentId', as: 'clearanceRequests' });
ClearanceRequest.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
ClearanceRequest.hasMany(ClearanceDetail, { foreignKey: 'requestId', as: 'details' });
ClearanceDetail.belongsTo(ClearanceRequest, { foreignKey: 'requestId', as: 'clearanceRequest' });
Department.hasMany(ClearanceDetail, { foreignKey: 'departmentId', as: 'clearanceDetails' });
ClearanceDetail.belongsTo(Department, { foreignKey: 'departmentId', as: 'department' });

const seedData = async () => {
  try {
    console.log(' Starting database seeding...');

    // Sync database
    await sequelize.sync({ force: true });
    console.log(' Database synced');

    // Create departments
    const departments = await Department.bulkCreate([
      { name: 'Library', description: 'Book returns and outstanding dues' },
      { name: 'Finance', description: 'Fee clearance and financial obligations' },
      { name: 'Hostel', description: 'Hostel dues and property clearance' },
      { name: 'Academic Department', description: 'Academic records clearance' },
      { name: 'Security', description: 'Security clearance' }
    ]);
    console.log(' Departments created');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    await User.create({
      name: 'System Administrator',
      email: 'admin@university.edu',
      password: adminPassword,
      role: 'admin'
    });
    console.log(' Admin user created');

    // Create staff user
    const staffPassword = await bcrypt.hash('staff123', 12);
    await User.create({
      name: 'Library Staff',
      email: 'staff@university.edu',
      password: staffPassword,
      role: 'staff',
      department: 'Library'
    });
    console.log(' Staff user created');

    // Create student user
    const studentPassword = await bcrypt.hash('student123', 12);
    await User.create({
      name: 'John Doe',
      email: 'john.doe@student.university.edu',
      password: studentPassword,
      role: 'student',
      studentId: 'STU2024001',
      program: 'Computer Science',
      yearOfGraduation: 2024
    });
    console.log(' Student user created');

    console.log(' Database seeding completed successfully!');
    console.log(' Test credentials:');
    console.log('   Admin: admin@university.edu / admin123');
    console.log('   Staff: staff@university.edu / staff123');
    console.log('   Student: john.doe@student.university.edu / student123');

  } catch (error) {
    console.error(' Seeding failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
};

// Run seeding
seedData();
