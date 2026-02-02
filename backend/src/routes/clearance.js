const express = require("express");
const { auth, requireRole } = require("../middleware/auth");
const { ClearanceRequest, ClearanceDetail, Department, User } = require("../models");

const router = express.Router();

// Get student clearance
router.get("/student/:studentId", auth, async (req, res) => {
  try {
    const { studentId } = req.params;

    const clearanceRequest = await ClearanceRequest.findOne({
      where: { student_id: studentId },
      include: [
        {
          model: ClearanceDetail,
          as: "ClearanceDetails",
          include: [{
            model: Department,
            as: "department"
          }]
        },
        {
          model: User,
          as: "student",
          attributes: ["id", "name", "email", "student_id", "program"]
        }
      ],
      order: [
        ["created_at", "DESC"],
        [{ model: ClearanceDetail, as: "ClearanceDetails" }, "created_at", "ASC"]
      ]
    });

    if (!clearanceRequest) {
      return res.json({
        success: true,
        data: null
      });
    }

    res.json({
      success: true,
      data: clearanceRequest
    });
  } catch (error) {
    console.error("Get student clearance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch clearance data"
    });
  }
});

// Initiate clearance
router.post("/initiate", auth, requireRole(["student"]), async (req, res) => {
  try {
    const { studentId, studentName } = req.body;

    // Check if clearance already exists
    const existingRequest = await ClearanceRequest.findOne({
      where: { student_id: studentId }
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "Clearance process already initiated"
      });
    }

    // Get all departments
    const departments = await Department.findAll();

    // Create clearance request
    const clearanceRequest = await ClearanceRequest.create({
      student_id: studentId,
      student_name: studentName,
      user_id: req.user.userId
    });

    // Create clearance details for each department
    const clearanceDetails = await Promise.all(
      departments.map(dept =>
        ClearanceDetail.create({
          request_id: clearanceRequest.id,
          department_id: dept.id
        })
      )
    );

    // Reload request with details
    const fullRequest = await ClearanceRequest.findByPk(clearanceRequest.id, {
      include: [{
        model: ClearanceDetail,
        as: "ClearanceDetails",
        include: [{
          model: Department,
          as: "department"
        }]
      }]
    });

    res.status(201).json({
      success: true,
      message: "Clearance process initiated successfully",
      data: fullRequest
    });
  } catch (error) {
    console.error("Initiate clearance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to initiate clearance process"
    });
  }
});

// Get pending requests for staff
router.get("/pending", auth, requireRole(["staff", "admin"]), async (req, res) => {
  try {
    const pendingRequests = await ClearanceRequest.findAll({
      where: { overall_status: "pending" },
      include: [
        {
          model: ClearanceDetail,
          as: "ClearanceDetails",
          where: { status: "pending" },
          required: false,
          include: [{
            model: Department,
            as: "department"
          }]
        },
        {
          model: User,
          as: "student",
          attributes: ["id", "name", "email", "student_id", "program"]
        }
      ]
    });

    res.json({
      success: true,
      data: pendingRequests
    });
  } catch (error) {
    console.error("Get pending requests error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch pending requests"
    });
  }
});

// Approve department clearance
router.patch("/:requestId/department/:departmentId/approve", auth, requireRole(["staff", "admin"]), async (req, res) => {
  try {
    const { requestId, departmentId } = req.params;

    const clearanceDetail = await ClearanceDetail.findOne({
      where: {
        request_id: requestId,
        department_id: departmentId
      }
    });

    if (!clearanceDetail) {
      return res.status(404).json({
        success: false,
        message: "Clearance detail not found"
      });
    }

    clearanceDetail.status = "approved";
    clearanceDetail.approved_by = req.user.userId;
    clearanceDetail.approved_at = new Date();
    await clearanceDetail.save();

    // Update overall status
    const clearanceRequest = await ClearanceRequest.findByPk(requestId, {
      include: [{
        model: ClearanceDetail,
        as: "ClearanceDetails"
      }]
    });

    // Check if all details are approved
    const allApproved = clearanceRequest.ClearanceDetails.every(detail => detail.status === "approved");
    clearanceRequest.overall_status = allApproved ? "approved" : "pending";
    await clearanceRequest.save();

    res.json({
      success: true,
      message: "Department clearance approved successfully",
      data: clearanceRequest
    });
  } catch (error) {
    console.error("Approve clearance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to approve clearance"
    });
  }
});

// Reject department clearance
router.patch("/:requestId/department/:departmentId/reject", auth, requireRole(["staff", "admin"]), async (req, res) => {
  try {
    const { requestId, departmentId } = req.params;
    const { remarks } = req.body;

    if (!remarks || remarks.trim().length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please provide a detailed reason for rejection (minimum 5 characters)"
      });
    }

    const clearanceDetail = await ClearanceDetail.findOne({
      where: {
        request_id: requestId,
        department_id: departmentId
      }
    });

    if (!clearanceDetail) {
      return res.status(404).json({
        success: false,
        message: "Clearance detail not found"
      });
    }

    clearanceDetail.status = "rejected";
    clearanceDetail.remarks = remarks;
    clearanceDetail.approved_by = req.user.userId;
    clearanceDetail.approved_at = new Date();
    await clearanceDetail.save();

    // Update overall status
    const clearanceRequest = await ClearanceRequest.findByPk(requestId, {
      include: [{
        model: ClearanceDetail,
        as: "ClearanceDetails"
      }]
    });

    clearanceRequest.overall_status = "rejected";
    await clearanceRequest.save();

    res.json({
      success: true,
      message: "Department clearance rejected successfully",
      data: clearanceRequest
    });
  } catch (error) {
    console.error("Reject clearance error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reject clearance"
    });
  }
});

// Generate clearance certificate
router.post("/:requestId/generate-certificate", auth, async (req, res) => {
  try {
    const { requestId } = req.params;

    const clearanceRequest = await ClearanceRequest.findByPk(requestId, {
      include: [{
        model: ClearanceDetail,
        as: "ClearanceDetails"
      }]
    });

    if (!clearanceRequest) {
      return res.status(404).json({
        success: false,
        message: "Clearance request not found"
      });
    }

    if (clearanceRequest.overall_status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Clearance process not completed. Cannot generate certificate."
      });
    }

    // Simulate certificate generation
    const certificateUrl = `/certificates/${clearanceRequest.request_id}.pdf`;

    clearanceRequest.certificate_generated = true;
    clearanceRequest.certificate_url = certificateUrl;
    await clearanceRequest.save();

    res.json({
      success: true,
      message: "Certificate generated successfully",
      data: {
        certificateUrl
      }
    });
  } catch (error) {
    console.error("Generate certificate error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate certificate"
    });
  }
});

// Get all clearance requests (admin)
router.get("/all", auth, requireRole(["admin"]), async (req, res) => {
  try {
    const requests = await ClearanceRequest.findAll({
      include: [
        {
          model: ClearanceDetail,
          as: "ClearanceDetails",
          include: [{
            model: Department,
            as: "department"
          }]
        },
        {
          model: User,
          as: "student",
          attributes: ["id", "name", "email", "student_id", "program"]
        }
      ],
      order: [["created_at", "DESC"]]
    });

    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error("Get all requests error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch clearance requests"
    });
  }
});

module.exports = router;
