import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

type Page = "home" | "studies" | "mypage" | "detail";

interface Study {
  id: number;
  title: string;
  description: string;
  capacity: number;
  status: string;
  owner_name: string;
}

interface User {
  id: number;
  email: string;
  name: string;
  role: string;
}

interface Application {
  id: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  created_at: string;
  user_id: number;
  applicant_name: string;
  email: string;
  study_id: number;
  study_title: string;
}

interface MyApplication {
  id: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  study_id: number;
  title: string;
  capacity: number;
}

interface MyStudy {
  id: number;
  title: string;
  description: string;
  capacity: number;
  status: string;
  approved_count: number;
}

interface StudySchedule {
  id: number;
  study_id: number;
  title: string;
  description: string;
  schedule_date: string;
}

interface StudyActivity {
  id: number;
  study_id: number;
  title: string;
  description: string;
  is_completed: boolean;
  created_at: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState("");
  const [page, setPage] = useState<Page>("home");

  const [studies, setStudies] = useState<Study[]>([]);
  const [selectedStudy, setSelectedStudy] = useState<Study | MyStudy | null>(null);

  const [applications, setApplications] = useState<Application[]>([]);
  const [myApplications, setMyApplications] = useState<MyApplication[]>([]);
  const [myStudies, setMyStudies] = useState<MyStudy[]>([]);

  const [schedules, setSchedules] = useState<StudySchedule[]>([]);
  const [activities, setActivities] = useState<StudyActivity[]>([]);
  const [scheduleTitle, setScheduleTitle] = useState("");
  const [scheduleDescription, setScheduleDescription] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [activityTitle, setActivityTitle] = useState("");
  const [activityDescription, setActivityDescription] = useState("");

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [capacity, setCapacity] = useState("5");
  const [message, setMessage] = useState("");

  const loadStudies = async () => {
    try {
      const response = await fetch(`${API}/studies`);
      const data = await response.json();

      if (data.success) {
        setStudies(data.studies);
      }
    } catch {
      setMessage("서버에 연결할 수 없습니다.");
    }
  };

  const loadApplications = async (authToken = token) => {
    if (!authToken) return;

    try {
      const response = await fetch(`${API}/applications/owner/list`, {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setApplications(data.applications);
      }
    } catch {
      setMessage("신청자 목록을 불러오지 못했습니다.");
    }
  };

  const loadMyPage = async (authToken = token) => {
    if (!authToken) return;

    try {
      const headers = {
        Authorization: `Bearer ${authToken}`,
      };

      const [studyResponse, applicationResponse] = await Promise.all([
        fetch(`${API}/studies/my/list`, { headers }),
        fetch(`${API}/applications/my/list`, { headers }),
      ]);

      const studyData = await studyResponse.json();
      const applicationData = await applicationResponse.json();

      if (studyResponse.ok && studyData.success) {
        setMyStudies(studyData.studies);
      }

      if (applicationResponse.ok && applicationData.success) {
        setMyApplications(applicationData.applications);
      }
    } catch {
      setMessage("마이페이지 정보를 불러오지 못했습니다.");
    }
  };

  useEffect(() => {
    loadStudies();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        `${API}/auth/${mode === "login" ? "login" : "register"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            mode === "login"
              ? { email, password }
              : { email, password, name }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "요청에 실패했습니다.");
        return;
      }

      if (mode === "register") {
        setMessage("회원가입 성공! 로그인해 주세요.");
        setMode("login");
        setPassword("");
        return;
      }

      setUser(data.user);
      setToken(data.token);
      setPassword("");
      setMessage("로그인되었습니다.");

      await loadApplications(data.token);
      await loadMyPage(data.token);

      setPage("home");
    } catch {
      setMessage("서버 연결에 실패했습니다.");
    }
  };

  const handleLogout = () => {
    setUser(null);
    setToken("");
    setApplications([]);
    setMyApplications([]);
    setMyStudies([]);
    setSelectedStudy(null);
    setPage("home");
    setMessage("로그아웃되었습니다.");
  };

  const createStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`${API}/studies`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          capacity: Number(capacity),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "스터디 등록에 실패했습니다.");
        return;
      }

      setMessage("스터디가 등록되었습니다!");
      setTitle("");
      setDescription("");
      setCapacity("5");

      await loadStudies();
      await loadMyPage();
      setPage("studies");
    } catch {
      setMessage("서버 연결에 실패했습니다.");
    }
  };

  const applyStudy = async (studyId: number) => {
    try {
      const response = await fetch(`${API}/applications/${studyId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setMessage(data.message || "신청 결과를 확인해 주세요.");

      if (response.ok) {
        await loadMyPage();
      }
    } catch {
      setMessage("서버 연결에 실패했습니다.");
    }
  };

  const updateApplication = async (
    applicationId: number,
    action: "approve" | "reject"
  ) => {
    try {
      const response = await fetch(
        `${API}/applications/${applicationId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      setMessage(data.message || "처리 결과를 확인해 주세요.");

      if (response.ok) {
        await loadApplications();
        await loadMyPage();
      }
    } catch {
      setMessage("서버 연결에 실패했습니다.");
    }
  };


  const loadStudyTools = async (studyId: number) => {
    if (!token) return;

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    try {
      const [scheduleResponse, activityResponse] = await Promise.all([
        fetch(`${API}/schedules/${studyId}`, { headers }),
        fetch(`${API}/activities/${studyId}`, { headers }),
      ]);

      const scheduleData = await scheduleResponse.json();
      const activityData = await activityResponse.json();

      if (scheduleResponse.ok && scheduleData.success) {
        setSchedules(scheduleData.schedules);
      } else {
        setSchedules([]);
      }

      if (activityResponse.ok && activityData.success) {
        setActivities(activityData.activities);
      } else {
        setActivities([]);
      }

      if (!scheduleResponse.ok || !activityResponse.ok) {
        setMessage(
          scheduleData.message ||
            activityData.message ||
            "스터디 일정 및 활동을 불러오지 못했습니다."
        );
      }
    } catch {
      setMessage("스터디 일정 및 활동을 불러오지 못했습니다.");
    }
  };

  const createSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;

    try {
      const response = await fetch(
        `${API}/schedules/${selectedStudy.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: scheduleTitle,
            description: scheduleDescription,
            schedule_date: scheduleDate.replace("T", " "),
          }),
        }
      );

      const data = await response.json();
      setMessage(data.message || "일정 등록 결과를 확인해 주세요.");

      if (response.ok) {
        setScheduleTitle("");
        setScheduleDescription("");
        setScheduleDate("");
        await loadStudyTools(selectedStudy.id);
      }
    } catch {
      setMessage("일정 등록 중 서버 연결에 실패했습니다.");
    }
  };

  const deleteSchedule = async (scheduleId: number) => {
    if (!selectedStudy) return;
    if (!window.confirm("이 일정을 삭제할까요?")) return;

    try {
      const response = await fetch(
        `${API}/schedules/${selectedStudy.id}/${scheduleId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      setMessage(data.message || "일정 삭제 결과를 확인해 주세요.");

      if (response.ok) {
        await loadStudyTools(selectedStudy.id);
      }
    } catch {
      setMessage("일정 삭제 중 서버 연결에 실패했습니다.");
    }
  };

  const createActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudy) return;

    try {
      const response = await fetch(
        `${API}/activities/${selectedStudy.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: activityTitle,
            description: activityDescription,
          }),
        }
      );

      const data = await response.json();
      setMessage(data.message || "활동 등록 결과를 확인해 주세요.");

      if (response.ok) {
        setActivityTitle("");
        setActivityDescription("");
        await loadStudyTools(selectedStudy.id);
      }
    } catch {
      setMessage("활동 등록 중 서버 연결에 실패했습니다.");
    }
  };

  const toggleActivity = async (
    activityId: number,
    isCompleted: boolean
  ) => {
    if (!selectedStudy) return;

    try {
      const response = await fetch(
        `${API}/activities/${selectedStudy.id}/${activityId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ is_completed: isCompleted }),
        }
      );

      const data = await response.json();
      setMessage(data.message || "활동 상태 변경 결과를 확인해 주세요.");

      if (response.ok) {
        await loadStudyTools(selectedStudy.id);
      }
    } catch {
      setMessage("활동 상태 변경 중 서버 연결에 실패했습니다.");
    }
  };

  const deleteActivity = async (activityId: number) => {
    if (!selectedStudy) return;
    if (!window.confirm("이 활동을 삭제할까요?")) return;

    try {
      const response = await fetch(
        `${API}/activities/${selectedStudy.id}/${activityId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      setMessage(data.message || "활동 삭제 결과를 확인해 주세요.");

      if (response.ok) {
        await loadStudyTools(selectedStudy.id);
      }
    } catch {
      setMessage("활동 삭제 중 서버 연결에 실패했습니다.");
    }
  };

  const openStudy = (study: Study | MyStudy) => {
    setSelectedStudy(study);
    setSchedules([]);
    setActivities([]);
    setScheduleTitle("");
    setScheduleDescription("");
    setScheduleDate("");
    setActivityTitle("");
    setActivityDescription("");
    setPage("detail");
    setMessage("");
    if (user && token) {
      void loadStudyTools(study.id);
    }
  };

  const statusText = (status: string) => {
    switch (status) {
      case "pending":
        return "승인 대기";
      case "approved":
        return "승인 완료";
      case "rejected":
        return "거절";
      case "cancelled":
        return "신청 취소";
      default:
        return status;
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div
          className="logo"
          onClick={() => {
            setPage("home");
            setMessage("");
          }}
          style={{ cursor: "pointer" }}
        >
          Study<span>Mate</span>
        </div>

        <nav className="main-nav">
          <button
            className={page === "home" ? "active" : ""}
            onClick={() => setPage("home")}
          >
            홈
          </button>

          <button
            className={page === "studies" ? "active" : ""}
            onClick={() => {
              loadStudies();
              setPage("studies");
            }}
          >
            스터디 찾기
          </button>

          {user && (
            <button
              className={page === "mypage" ? "active" : ""}
              onClick={() => {
                loadMyPage();
                loadApplications();
                setPage("mypage");
              }}
            >
              마이페이지
            </button>
          )}
        </nav>

        <div className="header-user">
          {user ? (
            <>
              <span>{user.name}님</span>
              <button className="logout-btn" onClick={handleLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <span>함께 성장하는 스터디</span>
          )}
        </div>
      </header>

      <main className="container">
        {message && (
          <div className="message" role="status">
            {message}
          </div>
        )}

        {!user && (
          <section className="auth-card">
            <div className="auth-tabs">
              <button
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
              >
                로그인
              </button>

              <button
                className={mode === "register" ? "active" : ""}
                onClick={() => {
                  setMode("register");
                  setMessage("");
                }}
              >
                회원가입
              </button>
            </div>

            <form onSubmit={handleAuth}>
              {mode === "register" && (
                <label>
                  이름
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="이름을 입력하세요"
                    required
                  />
                </label>
              )}

              <label>
                이메일
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  required
                />
              </label>

              <label>
                비밀번호
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8자 이상 입력하세요"
                  minLength={8}
                  required
                />
              </label>

              <button className="primary-btn" type="submit">
                {mode === "login" ? "로그인하기" : "회원가입하기"}
              </button>
            </form>
          </section>
        )}

        {/* 홈 화면 */}
        {user && page === "home" && (
          <>
            <section className="hero">
              <p className="eyebrow">STUDY TOGETHER</p>
              <h1>
                함께 배우고,
                <br />
                함께 성장해요.
              </h1>
              <p>관심 있는 스터디를 찾고 새로운 사람들과 함께 공부해 보세요.</p>

              <button
                className="primary-btn"
                onClick={() => setPage("studies")}
              >
                스터디 둘러보기
              </button>
            </section>

            <section className="create-card">
              <h2>새로운 스터디 만들기</h2>
              <p>함께 공부할 사람들을 모집해 보세요.</p>

              <form onSubmit={createStudy}>
                <label>
                  스터디 이름
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="예: 알고리즘 코딩 테스트 스터디"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  스터디 소개
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="스터디에 대한 설명을 입력하세요."
                    rows={3}
                  />
                </label>

                <label>
                  모집 인원
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    required
                  />
                </label>

                <button className="primary-btn" type="submit">
                  스터디 등록하기
                </button>
              </form>
            </section>
          </>
        )}

        {/* 스터디 찾기 화면 */}
        {page === "studies" && (
          <section className="study-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">FIND YOUR STUDY</p>
                <h2>모집 중인 스터디</h2>
              </div>

              <button className="refresh-btn" onClick={loadStudies}>
                새로고침 ↻
              </button>
            </div>

            <div className="study-list">
              {studies.filter((study) => study.status === "recruiting").length === 0 ? (
                <div className="empty">
                  <p>아직 등록된 스터디가 없습니다.</p>
                </div>
              ) : (
                studies
                  .filter((study) => study.status === "recruiting")
                  .map((study) => (
                    <article className="study-card" key={study.id}>
                      <div className="study-top">
                        <span className="status">모집 중</span>
                        <span className="capacity">
                          모집 인원 {study.capacity}명
                        </span>
                      </div>

                      <h3
                        onClick={() => openStudy(study)}
                        style={{ cursor: "pointer" }}
                      >
                        {study.title}
                      </h3>

                      <p className="study-description">
                        {study.description || "스터디 소개가 없습니다."}
                      </p>

                      <div className="study-bottom">
                        <span>스터디장 · {study.owner_name}</span>

                        {user && study.owner_name !== user.name && (
                          <button
                            className="apply-btn"
                            onClick={() => applyStudy(study.id)}
                          >
                            가입 신청
                          </button>
                        )}
                      </div>
                    </article>
                  ))
              )}
            </div>
          </section>
        )}

        {/* 마이페이지 */}
        {user && page === "mypage" && (
          <>
            <section className="study-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">MY PAGE</p>
                  <h2>{user.name}님의 마이페이지</h2>
                </div>

                <button
                  className="refresh-btn"
                  onClick={() => {
                    loadMyPage();
                    loadApplications();
                  }}
                >
                  새로고침 ↻
                </button>
              </div>

              <h3>내가 만든 스터디</h3>

              <div className="study-list">
                {myStudies.length === 0 ? (
                  <div className="empty">
                    <p>아직 만든 스터디가 없습니다.</p>
                  </div>
                ) : (
                  myStudies.map((study) => (
                    <article className="study-card" key={study.id}>
                      <h3
                        onClick={() => openStudy(study)}
                        style={{ cursor: "pointer" }}
                      >
                        {study.title}
                      </h3>
                      <p>{study.description}</p>
                      <p>
                        참여 인원: {study.approved_count} / {study.capacity}명
                      </p>
                      <span className="status">
                        {study.status === "recruiting" ? "모집 중" : "모집 마감"}
                      </span>
                    </article>
                  ))
                )}
              </div>

              <h3 style={{ marginTop: "32px" }}>내 가입 신청 현황</h3>

              <div className="study-list">
                {myApplications.length === 0 ? (
                  <div className="empty">
                    <p>가입 신청한 스터디가 없습니다.</p>
                  </div>
                ) : (
                  myApplications.map((application) => (
                    <article className="study-card" key={application.id}>
                      <h3>{application.title}</h3>
                      <p>모집 인원: {application.capacity}명</p>
                      <span className="status">
                        {statusText(application.status)}
                      </span>
                    </article>
                  ))
                )}
              </div>
            </section>

            <section className="application-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">MANAGE APPLICATIONS</p>
                  <h2>스터디 가입 신청 관리</h2>
                </div>
              </div>

              {applications.length === 0 ? (
                <div className="empty">
                  <p>아직 가입 신청이 없습니다.</p>
                </div>
              ) : (
                <div className="application-list">
                  {applications.map((application) => (
                    <article className="study-card" key={application.id}>
                      <div className="study-top">
                        <span className="status">
                          {statusText(application.status)}
                        </span>
                      </div>

                      <h3>{application.study_title}</h3>
                      <p>신청자: {application.applicant_name}</p>
                      <p>이메일: {application.email}</p>

                      {application.status === "pending" && (
                        <div className="application-actions">
                          <button
                            className="apply-btn"
                            onClick={() =>
                              updateApplication(application.id, "approve")
                            }
                          >
                            승인
                          </button>

                          <button
                            className="logout-btn"
                            onClick={() =>
                              updateApplication(application.id, "reject")
                            }
                          >
                            거절
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* 스터디 상세 화면 */}
        {page === "detail" && selectedStudy && (
          <section className="create-card">
            <button
              className="refresh-btn"
              onClick={() => setPage("studies")}
            >
              ← 스터디 목록으로
            </button>

            <p className="eyebrow">STUDY DETAIL</p>
            <h2>{selectedStudy.title}</h2>

            <p>
              {selectedStudy.description || "스터디 소개가 없습니다."}
            </p>

            <div className="study-top">
              <span className="status">
                {selectedStudy.status === "recruiting" ? "모집 중" : "모집 마감"}
              </span>

              <span className="capacity">
                모집 인원 {selectedStudy.capacity}명
              </span>
            </div>

            {user && (
              (() => {
                const isStudyOwner = myStudies.some(
                  (study) => study.id === selectedStudy.id
                );
                const isApprovedMember = myApplications.some(
                  (application) =>
                    application.study_id === selectedStudy.id &&
                    application.status === "approved"
                );
                const canAccessStudy = isStudyOwner || isApprovedMember;

                return (
                  <>
                    {!canAccessStudy ? (
                      <div className="application-section">
                        <h3>스터디 일정 및 활동</h3>
                        <p>
                          스터디장 또는 가입 승인이 완료된 참여자만 이용할 수 있습니다.
                        </p>
                      </div>
                    ) : (
                      <>
                        <section className="application-section">
                          <div className="section-heading">
                            <div>
                              <p className="eyebrow">STUDY SCHEDULE</p>
                              <h3>일정 관리</h3>
                            </div>
                            <button
                              className="refresh-btn"
                              onClick={() => loadStudyTools(selectedStudy.id)}
                            >
                              새로고침 ↻
                            </button>
                          </div>

                          {isStudyOwner && (
                            <form onSubmit={createSchedule}>
                              <label>
                                일정 제목
                                <input
                                  value={scheduleTitle}
                                  onChange={(e) =>
                                    setScheduleTitle(e.target.value)
                                  }
                                  placeholder="예: 알고리즘 스터디"
                                  maxLength={100}
                                  required
                                />
                              </label>

                              <label>
                                날짜 및 시간
                                <input
                                  type="datetime-local"
                                  value={scheduleDate}
                                  onChange={(e) =>
                                    setScheduleDate(e.target.value)
                                  }
                                  required
                                />
                              </label>

                              <label>
                                일정 설명
                                <textarea
                                  value={scheduleDescription}
                                  onChange={(e) =>
                                    setScheduleDescription(e.target.value)
                                  }
                                  placeholder="일정에 대한 설명을 입력하세요."
                                  rows={2}
                                />
                              </label>

                              <button className="primary-btn" type="submit">
                                일정 등록
                              </button>
                            </form>
                          )}

                          <div className="study-list">
                            {schedules.length === 0 ? (
                              <div className="empty">
                                <p>등록된 일정이 없습니다.</p>
                              </div>
                            ) : (
                              schedules.map((schedule) => (
                                <article
                                  className="study-card"
                                  key={schedule.id}
                                >
                                  <h4>{schedule.title}</h4>
                                  <p>
                                    {new Date(
                                      schedule.schedule_date
                                    ).toLocaleString("ko-KR")}
                                  </p>
                                  {schedule.description && (
                                    <p>{schedule.description}</p>
                                  )}
                                  {isStudyOwner && (
                                    <button
                                      className="logout-btn"
                                      onClick={() =>
                                        deleteSchedule(schedule.id)
                                      }
                                    >
                                      일정 삭제
                                    </button>
                                  )}
                                </article>
                              ))
                            )}
                          </div>
                        </section>

                        <section className="application-section">
                          <div className="section-heading">
                            <div>
                              <p className="eyebrow">STUDY ACTIVITIES</p>
                              <h3>활동 관리</h3>
                            </div>
                          </div>

                          {isStudyOwner && (
                            <form onSubmit={createActivity}>
                              <label>
                                활동 제목
                                <input
                                  value={activityTitle}
                                  onChange={(e) =>
                                    setActivityTitle(e.target.value)
                                  }
                                  placeholder="예: 1주차 알고리즘 문제 풀이"
                                  maxLength={100}
                                  required
                                />
                              </label>

                              <label>
                                활동 설명
                                <textarea
                                  value={activityDescription}
                                  onChange={(e) =>
                                    setActivityDescription(e.target.value)
                                  }
                                  placeholder="활동 내용을 입력하세요."
                                  rows={2}
                                />
                              </label>

                              <button className="primary-btn" type="submit">
                                활동 등록
                              </button>
                            </form>
                          )}

                          <div className="study-list">
                            {activities.length === 0 ? (
                              <div className="empty">
                                <p>등록된 활동이 없습니다.</p>
                              </div>
                            ) : (
                              activities.map((activity) => (
                                <article
                                  className="study-card"
                                  key={activity.id}
                                >
                                  <div className="study-top">
                                    <span className="status">
                                      {activity.is_completed
                                        ? "완료"
                                        : "진행 중"}
                                    </span>
                                  </div>
                                  <h4
                                    style={{
                                      textDecoration: activity.is_completed
                                        ? "line-through"
                                        : "none",
                                    }}
                                  >
                                    {activity.title}
                                  </h4>
                                  {activity.description && (
                                    <p>{activity.description}</p>
                                  )}

                                  <div className="application-actions">
                                    <button
                                      className="apply-btn"
                                      onClick={() =>
                                        toggleActivity(
                                          activity.id,
                                          !activity.is_completed
                                        )
                                      }
                                    >
                                      {activity.is_completed
                                        ? "완료 취소"
                                        : "완료 체크"}
                                    </button>

                                    {isStudyOwner && (
                                      <button
                                        className="logout-btn"
                                        onClick={() =>
                                          deleteActivity(activity.id)
                                        }
                                      >
                                        삭제
                                      </button>
                                    )}
                                  </div>
                                </article>
                              ))
                            )}
                          </div>
                        </section>
                      </>
                    )}
                  </>
                );
              })()
            )}

            {!user && (
              <div className="application-section">
                <h3>스터디 일정 및 활동</h3>
                <p>로그인 후 스터디 가입 승인이 완료되면 이용할 수 있습니다.</p>
              </div>
            )}
          </section>
        )}

        {!user && (
          <section className="hero">
            <p className="eyebrow">STUDY TOGETHER</p>
            <h1>함께 배우고,<br />함께 성장해요.</h1>
            <p>로그인하고 나만의 스터디를 시작해 보세요.</p>
          </section>
        )}
      </main>

      <footer>StudyMate · 함께 배우고 함께 성장하는 공간</footer>
    </div>
  );
}

export default App;