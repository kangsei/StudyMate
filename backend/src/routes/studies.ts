
import { Router, Response } from "express";
import pool from "../db";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// 스터디 목록 조회 (로그인 없이 가능)
router.get("/", async (req, res) => {
  try {
    const studies = await pool.query(`
      SELECT
        s.id,
        s.title,
        s.description,
        s.capacity,
        s.status,
        s.created_at,
        u.name AS owner_name
      FROM studies s
      JOIN users u ON s.owner_id = u.id
      ORDER BY s.created_at DESC
    `);

    const formattedStudies = studies.map((study: any) => ({
      ...study,
      id: Number(study.id),
      capacity: Number(study.capacity),
    }));

    res.json({
      success: true,
      studies: formattedStudies,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "스터디 목록 조회에 실패했습니다.",
    });
  }
});

// 내가 만든 스터디 목록 조회
router.get(
  "/my/list",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studies = await pool.query(
        `SELECT
           s.id,
           s.title,
           s.description,
           s.capacity,
           s.status,
           s.created_at,
           CAST(
             (SELECT COUNT(*)
              FROM applications a
              WHERE a.study_id = s.id
              AND a.status = 'approved')
             AS UNSIGNED
           ) AS approved_count
         FROM studies s
         WHERE s.owner_id = ?
         ORDER BY s.created_at DESC`,
        [req.user!.id]
      );

      const formattedStudies = studies.map((study: any) => ({
        ...study,
        id: Number(study.id),
        capacity: Number(study.capacity),
        approved_count: Number(study.approved_count),
      }));

      res.json({
        success: true,
        studies: formattedStudies,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "내 스터디 목록 조회에 실패했습니다.",
      });
    }
  }
);

// 스터디 상세 조회
router.get("/:id", async (req, res) => {
  try {
    const studies = await pool.query(
      `SELECT s.*, u.name AS owner_name
       FROM studies s
       JOIN users u ON s.owner_id = u.id
       WHERE s.id = ?`,
      [req.params.id]
    );

    if (studies.length === 0) {
      res.status(404).json({
        success: false,
        message: "스터디를 찾을 수 없습니다.",
      });
      return;
    }

    res.json({
      success: true,
      study: studies[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "스터디 조회에 실패했습니다.",
    });
  }
});

// 스터디 등록 (로그인 필요)
router.post(
  "/",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const { title, description, capacity } = req.body;

      if (
        !title ||
        !capacity ||
        !Number.isInteger(Number(capacity)) ||
        Number(capacity) < 1
      ) {
        res.status(400).json({
          success: false,
          message: "스터디 제목과 올바른 모집 인원을 입력해 주세요.",
        });
        return;
      }

      const result = await pool.query(
        `INSERT INTO studies
         (owner_id, title, description, capacity)
         VALUES (?, ?, ?, ?)`,
        [
          req.user!.id,
          title,
          description || "",
          Number(capacity),
        ]
      );

      res.status(201).json({
        success: true,
        message: "스터디가 등록되었습니다.",
        studyId: Number(result.insertId),
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "스터디 등록에 실패했습니다.",
      });
    }
  }
);

// 스터디 삭제 (작성자만 가능)
router.delete(
  "/:id",
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const studies = await pool.query(
        "SELECT owner_id FROM studies WHERE id = ?",
        [req.params.id]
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
          message: "작성자만 삭제할 수 있습니다.",
        });
        return;
      }

      await pool.query(
        "DELETE FROM studies WHERE id = ?",
        [req.params.id]
      );

      res.json({
        success: true,
        message: "스터디가 삭제되었습니다.",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "스터디 삭제에 실패했습니다.",
      });
    }
  }
);

export default router;
