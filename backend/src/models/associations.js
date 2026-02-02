// src/models/associations.js
module.exports = (db) => {
  const { User, ClearanceRequest, ClearanceDetail, Department } = db;

  // User has many ClearanceRequests
  User.hasMany(ClearanceRequest, {
    foreignKey: "user_id",
    as: "clearanceRequests"
  });

  ClearanceRequest.belongsTo(User, {
    foreignKey: "user_id",
    as: "student"
  });

  // ClearanceRequest has many ClearanceDetails
  ClearanceRequest.hasMany(ClearanceDetail, {
    foreignKey: "request_id",
    as: "ClearanceDetails"
  });

  ClearanceDetail.belongsTo(ClearanceRequest, {
    foreignKey: "request_id",
    as: "clearanceRequest"
  });

  // Department has many ClearanceDetails
  Department.hasMany(ClearanceDetail, {
    foreignKey: "department_id",
    as: "clearanceDetails"
  });

  ClearanceDetail.belongsTo(Department, {
    foreignKey: "department_id",
    as: "department"
  });

  console.log("All model associations have been set up successfully");
  return db;
};
