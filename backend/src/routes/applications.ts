
import { Router, Response } from "express";
import pool from "../db";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// 가입 신청
router.post("/:studyId", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const studyId = Number(req.params.studyId);
    const userId = req.user!.id;

    const studies = await pool.query(
      "SELECT * FROM studies WHERE id = ?",
      [studyId]
    );

    if (studies.length === 0) {
      res.status(404).json({ success: false, message: "스터디가 없습니다." });
      return;
    }

    const study = studies[0];

    if (Number(study.owner_id) === userId) {
      res.status(403).json({ success: false, message: "본인 스터디에는 신청할 수 없습니다." });
      return;
    }

    if (study.status !== "recruiting") {
      res.status(400).json({ success: false, message: "모집이 마감된 스터디입니다." });
      return;
    }

    const count = await pool.query(
      "SELECT COUNT(*) AS total FROM applications WHERE study_id = ? AND status = 'approved'",
      [studyId]
    );

    if (Number(count[0].total) >= Number(study.capacity)) {
      res.status(400).json({ success: false, message: "모집 정원이 가득 찼습니다." });
      return;
    }

    const existing = await pool.query(
      "SELECT id FROM applications WHERE study_id = ? AND user_id = ?",
      [studyId, userId]
    );

    if (existing.length > 0) {
      res.status(409).json({ success: false, message: "이미 신청한 스터디입니다." });
      return;
    }

    await pool.query(
      "INSERT INTO applications (study_id, user_id) VALUES (?, ?)",
      [studyId, userId]
    );

    res.status(201).json({
      success: true,
      message: "가입 신청이 완료되었습니다."
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "신청 처리에 실패했습니다." });
  }
});

// 내가 신청한 스터디 조회
router.get("/my/list", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await pool.query(
      `SELECT a.id, a.status, a.created_at,
              s.id AS study_id, s.title, s.capacity
       FROM applications a
       JOIN studies s ON a.study_id = s.id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC`,
      [req.user!.id]
    );

    const formattedApplications = applications.map((application: any) => ({
      ...application,
      id: Number(application.id),
      study_id: Number(application.study_id),
      ...(application.user_id !== undefined
        ? { user_id: Number(application.user_id) }
        : {}),
    }));

    res.json({ success: true, applications: formattedApplications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "신청 내역 조회에 실패했습니다." });
  }
});

// 스터디장이 가입 신청 승인
// 내가 만든 스터디의 가입 신청자 목록 조회
router.get("/owner/list", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await pool.query(
      `SELECT a.id, a.status, a.created_at,
              u.id AS user_id, u.name AS applicant_name, u.email,
              s.id AS study_id, s.title AS study_title
       FROM applications a
       JOIN studies s ON a.study_id = s.id
       JOIN users u ON a.user_id = u.id
       WHERE s.owner_id = ?
       ORDER BY a.created_at DESC`,
      [req.user!.id]
    );

    const formattedApplications = applications.map((application: any) => ({
      ...application,
      id: Number(application.id),
      study_id: Number(application.study_id),
      ...(application.user_id !== undefined
        ? { user_id: Number(application.user_id) }
        : {}),
    }));

    res.json({ success: true, applications: formattedApplications });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "신청자 목록 조회에 실패했습니다."
    });
  }
});
router.patch("/:id/approve", authenticate, async (req: AuthRequest, res: Response) => {
  let conn;

  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const applications = await conn.query(
      `SELECT a.id, a.study_id, a.status, s.owner_id, s.capacity, s.status AS study_status
       FROM applications a
       JOIN studies s ON a.study_id = s.id
       WHERE a.id = ?
       FOR UPDATE`,
      [req.params.id]
    );

    if (applications.length === 0) {
      await conn.rollback();
      res.status(404).json({ success: false, message: "신청 내역이 없습니다." });
      return;
    }

    const application = applications[0];

    if (Number(application.owner_id) !== req.user!.id) {
      await conn.rollback();
      res.status(403).json({ success: false, message: "스터디장만 승인할 수 있습니다." });
      return;
    }

    if (application.status !== "pending" || application.study_status !== "recruiting") {
      await conn.rollback();
      res.status(400).json({ success: false, message: "승인할 수 없는 신청입니다." });
      return;
    }

    const count = await conn.query(
      "SELECT COUNT(*) AS total FROM applications WHERE study_id = ? AND status = 'approved'",
      [application.study_id]
    );

    if (Number(count[0].total) >= Number(application.capacity)) {
      await conn.rollback();
      res.status(400).json({ success: false, message: "모집 정원이 가득 찼습니다." });
      return;
    }

    await conn.query(
      "UPDATE applications SET status = 'approved' WHERE id = ?",
      [application.id]
    );

    await conn.commit();

    res.json({ success: true, message: "가입 신청을 승인했습니다." });
  } catch (error) {
    if (conn) await conn.rollback();
    console.error(error);
    res.status(500).json({ success: false, message: "승인 처리에 실패했습니다." });
  } finally {
    if (conn) conn.release();
  }
});

// 스터디장이 가입 신청 거절
router.patch("/:id/reject", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await pool.query(
      `SELECT a.id, a.status, s.owner_id
       FROM applications a
       JOIN studies s ON a.study_id = s.id
       WHERE a.id = ?`,
      [req.params.id]
    );

    if (applications.length === 0) {
      res.status(404).json({ success: false, message: "신청 내역이 없습니다." });
      return;
    }

    if (Number(applications[0].owner_id) !== req.user!.id) {
      res.status(403).json({ success: false, message: "스터디장만 거절할 수 있습니다." });
      return;
    }

    if (applications[0].status !== "pending") {
      res.status(400).json({ success: false, message: "대기 중인 신청만 거절할 수 있습니다." });
      return;
    }

    await pool.query(
      "UPDATE applications SET status = 'rejected' WHERE id = ?",
      [req.params.id]
    );

    res.json({ success: true, message: "가입 신청을 거절했습니다." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "거절 처리에 실패했습니다." });
  }
});

// 신청자가 자신의 대기 중인 신청 취소
router.delete("/:id", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const applications = await pool.query(
      "SELECT id, user_id, status FROM applications WHERE id = ?",
      [req.params.id]
    );

    if (applications.length === 0) {
      res.status(404).json({ success: false, message: "신청 내역이 없습니다." });
      return;
    }

    const application = applications[0];

    if (Number(application.user_id) !== req.user!.id) {
      res.status(403).json({ success: false, message: "본인의 신청만 취소할 수 있습니다." });
      return;
    }

    if (application.status !== "pending") {
      res.status(400).json({ success: false, message: "대기 중인 신청만 취소할 수 있습니다." });
      return;
    }

    await pool.query(
      "UPDATE applications SET status = 'cancelled' WHERE id = ?",
      [req.params.id]
    );

    res.json({ success: true, message: "신청을 취소했습니다." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "취소 처리에 실패했습니다." });
  }
});

export default router;
