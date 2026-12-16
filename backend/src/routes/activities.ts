
import { Router, Response } from "express";
import pool from "../db";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// 스터디장 또는 승인된 참여자인지 확인
const checkStudyMember = async (studyId: number, userId: number) => {
  const rows = await pool.query(
    `SELECT s.owner_id, a.status AS application_status
     FROM studies s
     LEFT JOIN applications a
       ON s.id = a.study_id AND a.user_id = ?
     WHERE s.id = ?`,
    [userId, studyId]
  );

  if (rows.length === 0) return false;

  return (
    Number(rows[0].owner_id) === userId ||
    rows[0].application_status === "approved"
  );
};

// 활동 목록 조회
router.get(
  "/:studyId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);

      if (!Number.isInteger(studyId) || studyId < 1) {
        res.status(400).json({
          success: false,
          message: "올바르지 않은 스터디 번호입니다.",
        });
        return;
      }

      const allowed = await checkStudyMember(studyId, req.user!.id);

      if (!allowed) {
        res.status(403).json({
          success: false,
          message: "스터디 참여자만 활동을 조회할 수 있습니다.",
        });
        return;
      }

      const activities = await pool.query(
        `SELECT id, study_id, title, description,
                is_completed, created_at
         FROM study_activities
         WHERE study_id = ?
         ORDER BY created_at DESC`,
        [studyId]
      );

      res.json({
        success: true,
        activities: activities.map((item: any) => ({
          ...item,
          id: Number(item.id),
          study_id: Number(item.study_id),
          is_completed: Boolean(item.is_completed),
        })),
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "활동 목록 조회에 실패했습니다.",
      });
    }
  }
);

// 활동 등록 (스터디장만 가능)
router.post(
  "/:studyId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);
      const { title, description } = req.body;

      if (
        !Number.isInteger(studyId) ||
        studyId < 1 ||
        !title?.trim()
      ) {
        res.status(400).json({
          success: false,
          message: "활동 제목을 입력해 주세요.",
        });
        return;
      }

      const studies = await pool.query(
        "SELECT owner_id FROM studies WHERE id = ?",
        [studyId]
      );

      if (studies.length === 0) {
        res.status(404).json({
          success: false,
          message: "스터디를 찾을 수 없습니다.",
        });
        return;
      }

      if (Number(studies[0].owner_id) !== req.user!.id) {
        res.status(403).json({
          success: false,
          message: "스터디장만 활동을 등록할 수 있습니다.",
        });
        return;
      }

      await pool.query(
        `INSERT INTO study_activities
         (study_id, title, description)
         VALUES (?, ?, ?)`,
        [studyId, title.trim(), description || ""]
      );

      res.status(201).json({
        success: true,
        message: "활동이 등록되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "활동 등록에 실패했습니다.",
      });
    }
  }
);

// 활동 완료 상태 변경 (스터디장 또는 승인된 참여자)
router.patch(
  "/:studyId/:activityId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);
      const activityId = Number(req.params.activityId);
      const { is_completed } = req.body;

      if (
        !Number.isInteger(studyId) ||
        studyId < 1 ||
        !Number.isInteger(activityId) ||
        activityId < 1 ||
        typeof is_completed !== "boolean"
      ) {
        res.status(400).json({
          success: false,
          message: "올바른 완료 상태를 전달해 주세요.",
        });
        return;
      }

      const allowed = await checkStudyMember(studyId, req.user!.id);

      if (!allowed) {
        res.status(403).json({
          success: false,
          message: "스터디 참여자만 완료 상태를 변경할 수 있습니다.",
        });
        return;
      }

      const result = await pool.query(
        `UPDATE study_activities
         SET is_completed = ?
         WHERE id = ? AND study_id = ?`,
        [is_completed, activityId, studyId]
      );

      if (Number(result.affectedRows) === 0) {
        res.status(404).json({
          success: false,
          message: "활동을 찾을 수 없습니다.",
        });
        return;
      }

      res.json({
        success: true,
        message: "활동 상태가 변경되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "활동 상태 변경에 실패했습니다.",
      });
    }
  }
);

// 활동 삭제 (스터디장만 가능)
router.delete(
  "/:studyId/:activityId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);
      const activityId = Number(req.params.activityId);

      const rows = await pool.query(
        `SELECT s.owner_id
         FROM study_activities sa
         JOIN studies s ON sa.study_id = s.id
         WHERE sa.id = ? AND sa.study_id = ?`,
        [activityId, studyId]
      );

      if (rows.length === 0) {
        res.status(404).json({
          success: false,
          message: "활동을 찾을 수 없습니다.",
        });
        return;
      }

      if (Number(rows[0].owner_id) !== req.user!.id) {
        res.status(403).json({
          success: false,
          message: "스터디장만 활동을 삭제할 수 있습니다.",
        });
        return;
      }

      await pool.query(
        "DELETE FROM study_activities WHERE id = ?",
        [activityId]
      );

      res.json({
        success: true,
        message: "활동이 삭제되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "활동 삭제에 실패했습니다.",
      });
    }
  }
);

export default router;
