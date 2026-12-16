
import { Router, Response } from "express";
import pool from "../db";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// 스터디장 또는 승인된 참여자인지 확인
const checkStudyMember = async (studyId: number, userId: number) => {
  const rows = await pool.query(
    `SELECT s.owner_id,
            a.status AS application_status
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

// 일정 목록 조회 (스터디장 또는 승인된 참여자)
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
          message: "스터디 참여자만 일정을 조회할 수 있습니다.",
        });
        return;
      }

      const schedules = await pool.query(
        `SELECT id, study_id, title, description, schedule_date
         FROM study_schedules
         WHERE study_id = ?
         ORDER BY schedule_date ASC`,
        [studyId]
      );

      res.json({
        success: true,
        schedules: schedules.map((item: any) => ({
          ...item,
          id: Number(item.id),
          study_id: Number(item.study_id),
        })),
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "일정 조회에 실패했습니다.",
      });
    }
  }
);

// 일정 등록 (스터디장만 가능)
router.post(
  "/:studyId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);
      const { title, description, schedule_date } = req.body;

      if (
        !Number.isInteger(studyId) ||
        studyId < 1 ||
        !title ||
        !schedule_date ||
        Number.isNaN(Date.parse(schedule_date))
      ) {
        res.status(400).json({
          success: false,
          message: "일정 제목과 올바른 날짜를 입력해 주세요.",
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
          message: "스터디장만 일정을 등록할 수 있습니다.",
        });
        return;
      }

      await pool.query(
        `INSERT INTO study_schedules
         (study_id, title, description, schedule_date)
         VALUES (?, ?, ?, ?)`,
        [studyId, title, description || "", schedule_date]
      );

      res.status(201).json({
        success: true,
        message: "일정이 등록되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "일정 등록에 실패했습니다.",
      });
    }
  }
);

// 일정 삭제 (스터디장만 가능)
router.delete(
  "/:studyId/:scheduleId",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studyId = Number(req.params.studyId);
      const scheduleId = Number(req.params.scheduleId);

      const schedules = await pool.query(
        `SELECT ss.id, s.owner_id
         FROM study_schedules ss
         JOIN studies s ON ss.study_id = s.id
         WHERE ss.id = ? AND ss.study_id = ?`,
        [scheduleId, studyId]
      );

      if (schedules.length === 0) {
        res.status(404).json({
          success: false,
          message: "일정을 찾을 수 없습니다.",
        });
        return;
      }

      if (Number(schedules[0].owner_id) !== req.user!.id) {
        res.status(403).json({
          success: false,
          message: "스터디장만 일정을 삭제할 수 있습니다.",
        });
        return;
      }

      await pool.query(
        "DELETE FROM study_schedules WHERE id = ?",
        [scheduleId]
      );

      res.json({
        success: true,
        message: "일정이 삭제되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "일정 삭제에 실패했습니다.",
      });
    }
  }
);

export default router;
