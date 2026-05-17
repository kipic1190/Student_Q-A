import { useMemo, useState } from 'react'
import './App.css'

const subjects = [
  {
    name: '국어',
    description: '문학, 독서, 문법 질문',
    teachers: ['김하늘', '박지윤'],
  },
  {
    name: '수학',
    description: '수학 I, 수학 II, 확률과 통계',
    teachers: ['이도현', '최민준'],
  },
  {
    name: '영어',
    description: '독해, 문법, 수행평가',
    teachers: ['정서연', '오유진'],
  },
  {
    name: '과학',
    description: '통합과학, 물리, 생명과학',
    teachers: ['한지호', '윤태준'],
  },
  {
    name: '사회',
    description: '한국사, 사회문화, 생활과 윤리',
    teachers: ['강민서', '송예린'],
  },
]

const initialQuestions = []

const initialLoginForm = {
  email: '',
  password: '',
  role: 'student',
  teacherName: '이도현',
}

const initialSignupForm = {
  email: '',
  password: '',
  role: 'student',
  grade: '',
  classNumber: '',
  studentNumber: '',
  name: '',
  teacherName: '이도현',
}

function App() {
  const [view, setView] = useState('login')
  const [currentUser, setCurrentUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [signupForm, setSignupForm] = useState(initialSignupForm)
  const [registeredUsers, setRegisteredUsers] = useState([])
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [selectedTeacher, setSelectedTeacher] = useState(null)
  const [selectedTeacherDashboard, setSelectedTeacherDashboard] = useState('이도현')
  const [selectedQuestionId, setSelectedQuestionId] = useState(null)
  const [questions, setQuestions] = useState(initialQuestions)
  const [questionForm, setQuestionForm] = useState({
    title: '',
    content: '',
    visibility: 'public',
    isAnonymous: false,
  })
  const [answerDraft, setAnswerDraft] = useState('')
  const [revealedQuestionIds, setRevealedQuestionIds] = useState([])
  const [readAnswerIds, setReadAnswerIds] = useState([])
  const [deleteNotifications, setDeleteNotifications] = useState([])
  const [deleteReasonDrafts, setDeleteReasonDrafts] = useState({})
  const [deleteReasonAnswerDrafts, setDeleteReasonAnswerDrafts] = useState({})
  const [editingQuestionId, setEditingQuestionId] = useState(null)
  const [editQuestionForm, setEditQuestionForm] = useState({
    title: '',
    content: '',
    visibility: 'public',
    isAnonymous: false,
  })

  const teachers = useMemo(
    () => subjects.flatMap((subject) => subject.teachers),
    [],
  )

  const activeTeacherName =
    currentUser?.role === 'teacher'
      ? currentUser.teacherName
      : selectedTeacherDashboard

  const teacherQuestions = questions.filter(
    (question) => question.teacher === activeTeacherName,
  )

  const visibleStudentQuestions = questions.filter(
    (question) =>
      question.visibility === 'public' ||
      question.studentEmail === currentUser?.email,
  )

  const myQuestions = questions.filter(
    (question) => question.studentEmail === currentUser?.email,
  )

  const selectedQuestion =
    teacherQuestions.find((question) => question.id === selectedQuestionId) ??
    teacherQuestions[0]

  const selectedStudentQuestion = questions.find(
    (question) => question.id === selectedQuestionId,
  )

  const unreadAnswerNotifications = myQuestions.filter(
    (question) => question.answer && !readAnswerIds.includes(question.id),
  )

  const myDeleteNotifications = deleteNotifications.filter(
    (notification) => notification.studentEmail === currentUser?.email,
  )

  const unreadDeleteNotifications = myDeleteNotifications.filter(
    (notification) => !notification.read,
  )

  const teacherDeleteReasonNotifications = deleteNotifications.filter(
    (notification) =>
      notification.teacher === currentUser?.teacherName &&
      notification.reasonQuestion &&
      !notification.reasonAnswer,
  )

  const notificationCount =
    currentUser?.role === 'teacher'
      ? teacherQuestions.filter((question) => !question.answer).length +
        teacherDeleteReasonNotifications.length
      : unreadAnswerNotifications.length + unreadDeleteNotifications.length

  const getStudentIdentity = (question) =>
    `${question.grade}학년 ${question.classNumber}반 ${question.studentNumber}번 ${question.studentName}`

  const getQuestionStudentLabel = (question) =>
    question.isAnonymous ? '익명' : getStudentIdentity(question)

  const resetQuestionForm = () => {
    setQuestionForm({
      title: '',
      content: '',
      visibility: 'public',
      isAnonymous: false,
    })
  }

  const login = (event) => {
    event.preventDefault()
    setAuthError('')

    const savedUser = registeredUsers.find(
      (user) =>
        user.email === loginForm.email &&
        user.password === loginForm.password &&
        user.role === loginForm.role,
    )

    if (!savedUser) {
      setAuthError('가입된 계정이 없거나 로그인 정보가 맞지 않습니다.')
      return
    }

    if (
      savedUser.role === 'teacher' &&
      savedUser.teacherName !== loginForm.teacherName
    ) {
      setAuthError('이메일과 교사명이 일치하지 않습니다.')
      return
    }

    const profile = {
      uid: savedUser.uid,
      email: savedUser.email,
      role: savedUser.role,
      grade: savedUser.grade,
      classNumber: savedUser.classNumber,
      studentNumber: savedUser.studentNumber,
      name: savedUser.name,
      teacherName: savedUser.teacherName,
    }
    setCurrentUser(profile)
    setLoginForm(initialLoginForm)

    if (profile.role === 'teacher') {
      setSelectedTeacherDashboard(profile.teacherName)
      setView('home')
      return
    }

    setView('home')
  }

  const signup = (event) => {
    event.preventDefault()
    setAuthError('')

    const isDuplicate = registeredUsers.some(
      (user) => user.email === signupForm.email,
    )

    if (isDuplicate) {
      setAuthError('이미 가입된 이메일입니다.')
      return
    }

    const hasSameStudentIdentity =
      signupForm.role === 'student' &&
      registeredUsers.some(
        (user) =>
          user.role === 'student' &&
          user.grade === signupForm.grade &&
          user.classNumber === signupForm.classNumber &&
          user.studentNumber === signupForm.studentNumber,
      )

    if (hasSameStudentIdentity) {
      setAuthError('이미 같은 학년/반/번호로 가입된 학생이 있습니다.')
      return
    }

    const nextUser = {
      uid: String(Date.now()),
      email: signupForm.email,
      role: signupForm.role,
      grade: signupForm.role === 'student' ? signupForm.grade : '',
      classNumber: signupForm.role === 'student' ? signupForm.classNumber : '',
      studentNumber: signupForm.role === 'student' ? signupForm.studentNumber : '',
      name: signupForm.role === 'student' ? signupForm.name : '',
      teacherName: signupForm.role === 'teacher' ? signupForm.teacherName : '',
    }

    setRegisteredUsers((currentUsers) => [
      ...currentUsers,
      { ...nextUser, password: signupForm.password },
    ])
    setCurrentUser(nextUser)
    setSignupForm(initialSignupForm)

    if (nextUser.role === 'teacher') {
      setSelectedTeacherDashboard(nextUser.teacherName)
      setView('home')
      return
    }

    setView('home')
  }

  const logout = () => {
    setCurrentUser(null)
    setView('login')
    setSelectedSubject(null)
    setSelectedTeacher(null)
    resetQuestionForm()
    setAnswerDraft('')
    setRevealedQuestionIds([])
    setEditingQuestionId(null)
  }

  const goHome = () => {
    setView('home')
    setSelectedSubject(null)
    setSelectedTeacher(null)
    resetQuestionForm()
    setEditingQuestionId(null)
  }

  const goBack = () => {
    if (view === 'teacherAnswer') {
      setView('teacherDashboard')
      return
    }

    if (view === 'studentAnswer' || view === 'notifications') {
      setView('studentQuestions')
      return
    }

    if (view === 'questionForm') {
      setView('teachers')
      return
    }

    if (view === 'teachers') {
      setView('subjects')
      return
    }

    goHome()
  }

  const openTeacherList = (subject) => {
    setSelectedSubject(subject)
    setSelectedTeacher(null)
    setView('teachers')
  }

  const openQuestionForm = (teacher) => {
    setSelectedTeacher(teacher)
    setView('questionForm')
  }

  const submitQuestion = (event) => {
    event.preventDefault()

    const newQuestion = {
      id: Date.now(),
      subject: selectedSubject.name,
      teacher: selectedTeacher,
      student: questionForm.isAnonymous
        ? '익명'
        : `${currentUser.grade}학년 ${currentUser.classNumber}반 ${currentUser.studentNumber}번 ${currentUser.name}`,
      studentEmail: currentUser.email,
      studentName: currentUser.name,
      grade: currentUser.grade,
      classNumber: currentUser.classNumber,
      studentNumber: currentUser.studentNumber,
      isAnonymous: questionForm.isAnonymous,
      visibility: questionForm.visibility,
      title: questionForm.title,
      content: questionForm.content,
      answer: '',
      answerViews: 0,
      status: '대기',
    }

    setQuestions((currentQuestions) => [newQuestion, ...currentQuestions])
    setSelectedTeacherDashboard(selectedTeacher)
    setSelectedQuestionId(newQuestion.id)
    resetQuestionForm()
    setView('sent')
  }

  const submitAnswer = (event) => {
    event.preventDefault()

    if (!selectedQuestion || !answerDraft.trim()) {
      return
    }

    setQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.id === selectedQuestion.id
          ? { ...question, answer: answerDraft, status: '답변 완료' }
          : question,
      ),
    )
    setView('teacherDashboard')
  }

  const deleteAnswer = () => {
    if (!selectedQuestion) {
      return
    }

    setQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.id === selectedQuestion.id
          ? { ...question, answer: '', status: '대기' }
          : question,
      ),
    )
    setAnswerDraft('')
  }

  const openAnswerView = (questionId) => {
    setSelectedQuestionId(questionId)
    setQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.id === questionId
          ? { ...question, answerViews: (question.answerViews ?? 0) + 1 }
          : question,
      ),
    )
    setReadAnswerIds((currentIds) =>
      currentIds.includes(questionId) ? currentIds : [...currentIds, questionId],
    )
    setView('studentAnswer')
  }

  const readDeleteNotification = (notificationId) => {
    setDeleteNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification,
      ),
    )
  }

  const deleteQuestionAsTeacher = () => {
    if (!selectedQuestion) {
      return
    }

    const notification = {
      id: selectedQuestion.id,
      studentEmail: selectedQuestion.studentEmail,
      title: selectedQuestion.title,
      teacher: currentUser.teacherName,
      reasonQuestion: '',
      reasonAnswer: '',
      read: false,
    }

    setDeleteNotifications((currentNotifications) => [
      notification,
      ...currentNotifications,
    ])
    setQuestions((currentQuestions) =>
      currentQuestions.filter((question) => question.id !== selectedQuestion.id),
    )
    setSelectedQuestionId(null)
    setAnswerDraft('')
    setView('teacherDashboard')
  }

  const askDeleteReason = (notificationId) => {
    const reasonQuestion = deleteReasonDrafts[notificationId]?.trim()

    if (!reasonQuestion) {
      return
    }

    setDeleteNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, reasonQuestion, read: true }
          : notification,
      ),
    )
    setDeleteReasonDrafts((currentDrafts) => ({
      ...currentDrafts,
      [notificationId]: '',
    }))
  }

  const answerDeleteReason = (notificationId) => {
    const reasonAnswer = deleteReasonAnswerDrafts[notificationId]?.trim()

    if (!reasonAnswer) {
      return
    }

    setDeleteNotifications((currentNotifications) =>
      currentNotifications.map((notification) =>
        notification.id === notificationId
          ? { ...notification, reasonAnswer }
          : notification,
      ),
    )
    setDeleteReasonAnswerDrafts((currentDrafts) => ({
      ...currentDrafts,
      [notificationId]: '',
    }))
  }

  const startEditingQuestion = (question) => {
    setEditingQuestionId(question.id)
    setEditQuestionForm({
      title: question.title,
      content: question.content,
      visibility: question.visibility,
      isAnonymous: question.isAnonymous,
    })
  }

  const saveEditedQuestion = (event) => {
    event.preventDefault()

    setQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.id === editingQuestionId
          ? {
              ...question,
              title: editQuestionForm.title,
              content: editQuestionForm.content,
              visibility: editQuestionForm.visibility,
              isAnonymous: editQuestionForm.isAnonymous,
              student: editQuestionForm.isAnonymous
                ? '익명'
                : getStudentIdentity(question),
            }
          : question,
      ),
    )
    setEditingQuestionId(null)
  }

  const deleteQuestion = (questionId) => {
    setQuestions((currentQuestions) =>
      currentQuestions.filter((question) => question.id !== questionId),
    )
    if (selectedQuestionId === questionId) {
      setSelectedQuestionId(null)
    }
    if (editingQuestionId === questionId) {
      setEditingQuestionId(null)
    }
  }

  const renderAuthError = () =>
    authError ? <p className="auth-error">{authError}</p> : null

  return (
    <main className="portal-shell">
      <aside className="portal-sidebar">
        <div className="school-brand">
          <div className="school-emblem">Q</div>
          <div>
            <strong>질문관리고등학교</strong>
            <span>Teacher Q&A School</span>
          </div>
        </div>

        <div className="sidebar-user">
          <strong>
            {currentUser
              ? currentUser.role === 'teacher'
                ? `${currentUser.teacherName} 선생님`
                : `${currentUser.grade}학년 ${currentUser.classNumber}반 ${currentUser.studentNumber}번 ${currentUser.name}`
              : '로그인이 필요합니다'}
          </strong>
          <span>{currentUser ? '접속중' : '게스트'}</span>
        </div>

        <div className="quick-actions">
          <button type="button" onClick={currentUser ? goHome : undefined}>
            홈
          </button>
          <button
            type="button"
            onClick={() =>
              currentUser?.role === 'student'
                ? setView('notifications')
                : currentUser?.role === 'teacher' && setView('teacherDashboard')
            }
          >
            알림
            {currentUser && notificationCount > 0 && (
              <span className="notification-badge">{notificationCount}</span>
            )}
          </button>
          <button type="button" onClick={currentUser ? logout : undefined}>
            로그아웃
          </button>
        </div>

        <nav className="side-menu" aria-label="주요 메뉴">
          <button
            type="button"
            className={view === 'subjects' ? 'active' : ''}
            onClick={() => currentUser?.role === 'student' && setView('subjects')}
          >
            과목별 질문
          </button>
          <button
            type="button"
            className={view === 'studentQuestions' ? 'active' : ''}
            onClick={() =>
              currentUser?.role === 'student' && setView('studentQuestions')
            }
          >
            질문 답변함
          </button>
          <button
            type="button"
            className={view === 'myQuestions' ? 'active' : ''}
            onClick={() =>
              currentUser?.role === 'student' && setView('myQuestions')
            }
          >
            자기 질문 보기
          </button>
          <button
            type="button"
            className={
              view === 'teacherDashboard' || view === 'teacherAnswer'
                ? 'active'
                : ''
            }
            onClick={() =>
              currentUser?.role === 'teacher' && setView('teacherDashboard')
            }
          >
            교사 답변 관리
          </button>
          <button type="button">학사일정</button>
          <button type="button">공지사항</button>
          <button type="button">진로상담</button>
          <button type="button">자기주도학습</button>
        </nav>
      </aside>

      <section className="portal-main">
        <nav className="portal-topbar" aria-label="상단 메뉴">
          <span>알림</span>
          <span>개인정보</span>
          <span>포털맵</span>
          <span>투어 프로그램</span>
        </nav>

        <header className="hero-panel">
          <div>
            <p className="eyebrow">학생관리 통합솔루션</p>
            <h1>질문관리 포털</h1>
            <p className="hero-copy">
              과목별 선생님을 찾아 질문을 보내고, 교사는 받은 질문을 한 화면에서
              확인해 답변할 수 있습니다.
            </p>
          </div>

          {currentUser && (
            <div className="header-actions">
              <span className="user-pill">
                {currentUser.role === 'teacher' ? '교사' : '학생'} ·{' '}
                {currentUser.role === 'teacher'
                  ? currentUser.email
                  : currentUser.name}
              </span>
              {view !== 'home' && view !== 'teacherDashboard' && (
                <button type="button" className="ghost-button" onClick={goBack}>
                  뒤로가기
                </button>
              )}
            </div>
          )}
        </header>

        <div className="portal-content">
          {view === 'login' && (
            <section className="panel form-panel">
              <div className="section-heading">
                <p className="eyebrow">Mock Login</p>
                <h2>이메일로 로그인하세요</h2>
                <p>현재는 브라우저 안에서만 동작하는 임시 로그인입니다.</p>
              </div>
              {renderAuthError()}
              <form className="stacked-form" onSubmit={login}>
                <label>
                  이메일
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(event) =>
                      setLoginForm({ ...loginForm, email: event.target.value })
                    }
                    placeholder="student@example.com"
                    required
                  />
                </label>
                <label>
                  비밀번호
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(event) =>
                      setLoginForm({
                        ...loginForm,
                        password: event.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  역할
                  <select
                    value={loginForm.role}
                    onChange={(event) =>
                      setLoginForm({ ...loginForm, role: event.target.value })
                    }
                  >
                    <option value="student">학생</option>
                    <option value="teacher">교사</option>
                  </select>
                </label>
                {loginForm.role === 'teacher' && (
                  <label>
                    교사명
                    <select
                      value={loginForm.teacherName}
                      onChange={(event) =>
                        setLoginForm({
                          ...loginForm,
                          teacherName: event.target.value,
                        })
                      }
                    >
                      {teachers.map((teacher) => (
                        <option value={teacher} key={teacher}>
                          {teacher}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="submit" className="primary-button">
                  로그인
                </button>
              </form>
              <div className="auth-switch">
                <span>계정이 없나요?</span>
                <button type="button" onClick={() => setView('signup')}>
                  회원가입
                </button>
              </div>
            </section>
          )}

          {view === 'signup' && (
            <section className="panel form-panel">
              <div className="section-heading">
                <p className="eyebrow">Mock Signup</p>
                <h2>회원가입</h2>
                <p>실제 이메일 연동 전까지 임시 계정을 만들어 사용합니다.</p>
              </div>
              {renderAuthError()}
              <form className="stacked-form" onSubmit={signup}>
                <label>
                  이메일
                  <input
                    type="email"
                    value={signupForm.email}
                    onChange={(event) =>
                      setSignupForm({ ...signupForm, email: event.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  비밀번호
                  <input
                    type="password"
                    value={signupForm.password}
                    onChange={(event) =>
                      setSignupForm({
                        ...signupForm,
                        password: event.target.value,
                      })
                    }
                    required
                  />
                </label>
                <label>
                  역할
                  <select
                    value={signupForm.role}
                    onChange={(event) =>
                      setSignupForm({ ...signupForm, role: event.target.value })
                    }
                  >
                    <option value="student">학생</option>
                    <option value="teacher">교사</option>
                  </select>
                </label>
                {signupForm.role === 'student' && (
                  <>
                    <div className="student-profile-grid">
                      <label>
                        학년
                        <input
                          type="number"
                          min="1"
                          max="3"
                          value={signupForm.grade}
                          onChange={(event) =>
                            setSignupForm({
                              ...signupForm,
                              grade: event.target.value,
                            })
                          }
                          required
                        />
                      </label>
                      <label>
                        반
                        <input
                          type="number"
                          min="1"
                          value={signupForm.classNumber}
                          onChange={(event) =>
                            setSignupForm({
                              ...signupForm,
                              classNumber: event.target.value,
                            })
                          }
                          required
                        />
                      </label>
                      <label>
                        번호
                        <input
                          type="number"
                          min="1"
                          value={signupForm.studentNumber}
                          onChange={(event) =>
                            setSignupForm({
                              ...signupForm,
                              studentNumber: event.target.value,
                            })
                          }
                          required
                        />
                      </label>
                    </div>
                    <label>
                      이름
                      <input
                        type="text"
                        value={signupForm.name}
                        onChange={(event) =>
                          setSignupForm({
                            ...signupForm,
                            name: event.target.value,
                          })
                        }
                        required
                      />
                    </label>
                  </>
                )}
                {signupForm.role === 'teacher' && (
                  <label>
                    담당 선생님
                    <select
                      value={signupForm.teacherName}
                      onChange={(event) =>
                        setSignupForm({
                          ...signupForm,
                          teacherName: event.target.value,
                        })
                      }
                    >
                      {teachers.map((teacher) => (
                        <option value={teacher} key={teacher}>
                          {teacher}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="submit" className="primary-button">
                  회원가입
                </button>
              </form>
              <div className="auth-switch">
                <span>이미 계정이 있나요?</span>
                <button type="button" onClick={() => setView('login')}>
                  로그인
                </button>
              </div>
            </section>
          )}

          {view === 'home' && currentUser && (
            <section className="portal-home">
              <div className="portal-search-row">
                <select aria-label="검색 분류" defaultValue="subject">
                  <option value="subject">과목명</option>
                  <option value="teacher">선생님</option>
                  <option value="question">질문</option>
                </select>
                <input type="search" placeholder="검색어를 입력하세요." />
                <button type="button" className="primary-button">
                  검색
                </button>
                <button type="button" className="ghost-button">
                  학사일정
                </button>
                <button type="button" className="ghost-button">
                  오늘의식단
                </button>
              </div>
              <div className="home-card-grid">
                <article className="home-board-card">
                  <div className="home-card-heading">
                    <h3>가정통신문</h3>
                    <span>더보기 ›</span>
                  </div>
                  <ul>
                    <li>국어 과제 질문 작성 안내 <span>05.15</span></li>
                    <li>선생님 답변 확인 방법 안내 <span>05.14</span></li>
                    <li>익명 질문 이용 규칙 안내 <span>05.13</span></li>
                    <li>삭제 사유 문의 기능 안내 <span>05.12</span></li>
                  </ul>
                </article>
                <article className="home-board-card">
                  <div className="home-card-heading">
                    <h3>성적조회</h3>
                    <span>더보기 ›</span>
                  </div>
                  <ul>
                    <li>2026년 2학년 03월 모의고사 <span>04.10</span></li>
                    <li>2025년 1학년 2학기 종합성적 <span>01.06</span></li>
                    <li>2025년 1학년 10월 모의고사 <span>12.19</span></li>
                    <li>2025년 1학년 2학기 중간고사 <span>12.19</span></li>
                  </ul>
                </article>
                <article className="home-board-card">
                  <div className="home-card-heading">
                    <h3>방과후학교</h3>
                    <span>더보기 ›</span>
                  </div>
                  <ul>
                    <li>2026-1 3학년 방과후학교 <span>06.23까지</span></li>
                    <li>2026-1 2학년 방과후학교 <span>06.23까지</span></li>
                    <li>2026-1 1학년 방과후학교 <span>06.23까지</span></li>
                  </ul>
                </article>
              </div>
            </section>
          )}

          {view === 'studentHome' && currentUser?.role === 'student' && (
            <section className="role-grid" aria-label="학생 메뉴">
              <button
                type="button"
                className="role-card"
                onClick={() => setView('subjects')}
              >
                <span>질문하기</span>
                <strong>과목별 선생님 찾기</strong>
                <small>질문할 과목을 고르고 선생님께 바로 질문합니다.</small>
              </button>
              <button
                type="button"
                className="role-card"
                onClick={() => setView('studentQuestions')}
              >
                <span>답변 확인</span>
                <strong>쌓인 질문과 답변 보기</strong>
                <small>전체 공개 질문과 내가 보낸 질문의 답변을 확인합니다.</small>
              </button>
              <button
                type="button"
                className="role-card"
                onClick={() => setView('myQuestions')}
              >
                <span>내 질문</span>
                <strong>자기 질문 보기</strong>
                <small>내가 작성한 질문을 수정하거나 삭제합니다.</small>
              </button>
            </section>
          )}

          {view === 'subjects' && currentUser?.role === 'student' && (
            <section className="panel">
              <div className="section-heading">
                <p className="eyebrow">학생 화면</p>
                <h2>질문할 과목을 선택하세요</h2>
              </div>
              <div className="card-grid">
                {subjects.map((subject) => (
                  <button
                    type="button"
                    className="subject-card"
                    key={subject.name}
                    onClick={() => openTeacherList(subject)}
                  >
                    <strong>{subject.name}</strong>
                    <span>{subject.description}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {view === 'teachers' &&
            selectedSubject &&
            currentUser?.role === 'student' && (
              <section className="panel">
                <div className="section-heading">
                  <p className="eyebrow">{selectedSubject.name}</p>
                  <h2>질문할 선생님을 선택하세요</h2>
                </div>
                <div className="teacher-list">
                  {selectedSubject.teachers.map((teacher) => (
                    <button
                      type="button"
                      className="teacher-card"
                      key={teacher}
                      onClick={() => openQuestionForm(teacher)}
                    >
                      <span className="avatar">{teacher.slice(0, 1)}</span>
                      <span>
                        <strong>{teacher} 선생님</strong>
                        <small>{selectedSubject.name} 질문 받는 중</small>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

          {view === 'questionForm' &&
            selectedSubject &&
            selectedTeacher &&
            currentUser?.role === 'student' && (
              <section className="panel form-panel">
                <div className="section-heading">
                  <p className="eyebrow">
                    {selectedSubject.name} / {selectedTeacher} 선생님
                  </p>
                  <h2>질문을 작성하세요</h2>
                </div>
                <form className="stacked-form" onSubmit={submitQuestion}>
                  <div className="student-identity-preview">
                    작성자:{' '}
                    <strong>
                      {currentUser.grade}학년 {currentUser.classNumber}반{' '}
                      {currentUser.studentNumber}번 {currentUser.name}
                    </strong>
                  </div>
                  <label>
                    질문 제목
                    <input
                      type="text"
                      value={questionForm.title}
                      onChange={(event) =>
                        setQuestionForm({
                          ...questionForm,
                          title: event.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <label>
                    질문 내용
                    <textarea
                      value={questionForm.content}
                      onChange={(event) =>
                        setQuestionForm({
                          ...questionForm,
                          content: event.target.value,
                        })
                      }
                      required
                    />
                  </label>
                  <label>
                    공개 범위
                    <select
                      value={questionForm.visibility}
                      onChange={(event) =>
                        setQuestionForm({
                          ...questionForm,
                          visibility: event.target.value,
                        })
                      }
                    >
                      <option value="public">전체 공개</option>
                      <option value="teacher">교사에게만 공개</option>
                    </select>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={questionForm.isAnonymous}
                      onChange={(event) =>
                        setQuestionForm({
                          ...questionForm,
                          isAnonymous: event.target.checked,
                        })
                      }
                    />
                    익명으로 작성하기
                  </label>
                  <button type="submit" className="primary-button">
                    질문 보내기
                  </button>
                </form>
              </section>
            )}

          {view === 'sent' && (
            <section className="panel success-panel">
              <p className="eyebrow">질문 전송 완료</p>
              <h2>선생님께 질문을 보냈습니다.</h2>
              <p>자기 질문 보기에서 질문 상태를 계속 확인할 수 있습니다.</p>
              <div className="button-row">
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => setView('myQuestions')}
                >
                  자기 질문 보기
                </button>
                <button type="button" className="ghost-button" onClick={goBack}>
                  뒤로가기
                </button>
              </div>
            </section>
          )}

          {view === 'studentQuestions' && currentUser?.role === 'student' && (
            <section className="panel">
              <div className="section-heading">
                <p className="eyebrow">학생 화면</p>
                <h2>쌓인 질문과 답변</h2>
                <p>
                  전체 공개 질문은 모두 볼 수 있고, 교사에게만 공개한 질문은
                  작성자 본인만 볼 수 있습니다.
                </p>
              </div>
              {visibleStudentQuestions.length === 0 ? (
                <p className="empty-text">아직 확인할 질문이 없습니다.</p>
              ) : (
                <div className="student-question-grid">
                  {visibleStudentQuestions.map((question) => (
                    <article className="student-question-card" key={question.id}>
                      <div className="question-card-top">
                        <span className="status">{question.status}</span>
                        <span className="visibility-pill">
                          {question.visibility === 'public'
                            ? '전체 공개'
                            : '교사에게만 공개'}
                        </span>
                      </div>
                      <h3>{question.title}</h3>
                      <p className="question-meta">
                        {question.subject} / {question.teacher} 선생님 /{' '}
                        {question.isAnonymous
                          ? '익명'
                          : getStudentIdentity(question)}
                      </p>
                      <p>{question.content}</p>
                      <div className="answer-box">
                        <strong>답변</strong>
                        {question.answer ? (
                          <button
                            type="button"
                            className="answer-link"
                            onClick={() => openAnswerView(question.id)}
                          >
                            답변 보기 · 조회수 {question.answerViews ?? 0}
                          </button>
                        ) : (
                          <p>아직 답변이 없습니다. 선생님 답변을 기다려주세요.</p>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {view === 'notifications' && currentUser?.role === 'student' && (
            <section className="panel">
              <div className="section-heading">
                <p className="eyebrow">알림</p>
                <h2>내 알림</h2>
                <p>답변 도착 알림과 교사 삭제 알림을 확인할 수 있습니다.</p>
              </div>
              {unreadAnswerNotifications.length === 0 &&
              myDeleteNotifications.length === 0 ? (
                <p className="empty-text">새 알림이 없습니다.</p>
              ) : (
                <div className="my-question-list">
                  {unreadAnswerNotifications.map((question) => (
                    <button
                      type="button"
                      className="notification-card"
                      key={`answer-${question.id}`}
                      onClick={() => openAnswerView(question.id)}
                    >
                      <span className="status">답변 도착</span>
                      <strong>{question.title}</strong>
                      <small>
                        {question.teacher} 선생님의 답변이 도착했습니다.
                      </small>
                    </button>
                  ))}
                  {myDeleteNotifications.map((notification) => (
                    <article
                      className={
                        notification.read
                          ? 'notification-card read'
                          : 'notification-card'
                      }
                      key={`delete-${notification.id}`}
                    >
                      <span className="status">삭제 알림</span>
                      <strong>{notification.title}</strong>
                      <small>
                        {notification.teacher} 선생님이 이 질문을 삭제했습니다.
                      </small>
                      {notification.reasonQuestion ? (
                        <div className="reason-thread">
                          <p>
                            <strong>내 문의</strong>
                            {notification.reasonQuestion}
                          </p>
                          <p>
                            <strong>교사 답변</strong>
                            {notification.reasonAnswer ||
                              '아직 교사 답변이 없습니다.'}
                          </p>
                        </div>
                      ) : (
                        <div className="stacked-form">
                          <label>
                            삭제 사유 문의
                            <textarea
                              value={deleteReasonDrafts[notification.id] ?? ''}
                              onChange={(event) =>
                                setDeleteReasonDrafts({
                                  ...deleteReasonDrafts,
                                  [notification.id]: event.target.value,
                                })
                              }
                              placeholder="삭제 사유가 궁금한 내용을 적어주세요"
                            />
                          </label>
                          <div className="button-row">
                            <button
                              type="button"
                              className="primary-button"
                              onClick={() => askDeleteReason(notification.id)}
                            >
                              사유 묻기
                            </button>
                            {!notification.read && (
                              <button
                                type="button"
                                className="ghost-button"
                                onClick={() =>
                                  readDeleteNotification(notification.id)
                                }
                              >
                                읽음 처리
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {view === 'studentAnswer' &&
            currentUser?.role === 'student' &&
            selectedStudentQuestion && (
              <section className="panel answer-screen">
                <div className="section-heading">
                  <p className="eyebrow">
                    {selectedStudentQuestion.subject} /{' '}
                    {selectedStudentQuestion.teacher} 선생님
                  </p>
                  <h2>{selectedStudentQuestion.title}</h2>
                </div>
                <div className="question-detail">
                  <p>
                    <strong>내 질문</strong>
                    {selectedStudentQuestion.content}
                  </p>
                  <p>
                    <strong>답변</strong>
                    {selectedStudentQuestion.answer}
                  </p>
                  <p>
                    <strong>조회수</strong>
                    {selectedStudentQuestion.answerViews ?? 0}
                  </p>
                </div>
              </section>
            )}

          {view === 'myQuestions' && currentUser?.role === 'student' && (
            <section className="panel">
              <div className="section-heading">
                <p className="eyebrow">학생 화면</p>
                <h2>자기 질문 보기</h2>
                <p>
                  내가 작성한 질문의 내용, 공개 범위, 익명 여부를 수정하거나
                  삭제할 수 있습니다.
                </p>
              </div>
              {myQuestions.length === 0 ? (
                <p className="empty-text">아직 작성한 질문이 없습니다.</p>
              ) : (
                <div className="my-question-list">
                  {myQuestions.map((question) => (
                    <article className="student-question-card" key={question.id}>
                      {editingQuestionId === question.id ? (
                        <form
                          className="stacked-form"
                          onSubmit={saveEditedQuestion}
                        >
                          <label>
                            질문 제목
                            <input
                              type="text"
                              value={editQuestionForm.title}
                              onChange={(event) =>
                                setEditQuestionForm({
                                  ...editQuestionForm,
                                  title: event.target.value,
                                })
                              }
                              required
                            />
                          </label>
                          <label>
                            질문 내용
                            <textarea
                              value={editQuestionForm.content}
                              onChange={(event) =>
                                setEditQuestionForm({
                                  ...editQuestionForm,
                                  content: event.target.value,
                                })
                              }
                              required
                            />
                          </label>
                          <label>
                            공개 범위
                            <select
                              value={editQuestionForm.visibility}
                              onChange={(event) =>
                                setEditQuestionForm({
                                  ...editQuestionForm,
                                  visibility: event.target.value,
                                })
                              }
                            >
                              <option value="public">전체 공개</option>
                              <option value="teacher">교사에게만 공개</option>
                            </select>
                          </label>
                          <label className="checkbox-row">
                            <input
                              type="checkbox"
                              checked={editQuestionForm.isAnonymous}
                              onChange={(event) =>
                                setEditQuestionForm({
                                  ...editQuestionForm,
                                  isAnonymous: event.target.checked,
                                })
                              }
                            />
                            익명으로 작성하기
                          </label>
                          <div className="button-row">
                            <button type="submit" className="primary-button">
                              수정 저장
                            </button>
                            <button
                              type="button"
                              className="ghost-button"
                              onClick={() => setEditingQuestionId(null)}
                            >
                              취소
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="question-card-top">
                            <span className="status">{question.status}</span>
                            <span className="visibility-pill">
                              {question.visibility === 'public'
                                ? '전체 공개'
                                : '교사에게만 공개'}
                            </span>
                            <span className="visibility-pill">
                              {question.isAnonymous ? '익명' : '실명'}
                            </span>
                          </div>
                          <h3>{question.title}</h3>
                          <p className="question-meta">
                            {question.subject} / {question.teacher} 선생님
                          </p>
                          <p>{question.content}</p>
                          <div className="answer-box">
                            <strong>답변</strong>
                            {question.answer ? (
                              <button
                                type="button"
                                className="answer-link"
                                onClick={() => openAnswerView(question.id)}
                              >
                                답변 보기 · 조회수 {question.answerViews ?? 0}
                              </button>
                            ) : (
                              <p>
                                아직 답변이 없습니다. 선생님 답변을 기다려주세요.
                              </p>
                            )}
                          </div>
                          <div className="button-row">
                            <button
                              type="button"
                              className="ghost-button"
                              onClick={() => startEditingQuestion(question)}
                            >
                              수정
                            </button>
                            <button
                              type="button"
                              className="danger-button"
                              onClick={() => deleteQuestion(question.id)}
                            >
                              삭제
                            </button>
                          </div>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {view === 'teacherDashboard' && currentUser?.role === 'teacher' && (
            <section className="dashboard-grid">
              <aside className="panel sidebar">
                <div className="section-heading">
                  <p className="eyebrow">교사 화면</p>
                  <h2>내 담당 질문</h2>
                </div>
                <div className="teacher-lock-card">
                  <span className="avatar">{currentUser.teacherName.slice(0, 1)}</span>
                  <div>
                    <strong>{currentUser.teacherName} 선생님</strong>
                    <p>본인에게 온 질문만 확인하고 답변할 수 있습니다.</p>
                  </div>
                </div>
              </aside>

              <section className="panel question-list-panel">
                <div className="section-heading">
                  <p className="eyebrow">{activeTeacherName} 선생님</p>
                  <h2>받은 질문</h2>
                </div>
                {teacherQuestions.length === 0 ? (
                  <p className="empty-text">아직 도착한 질문이 없습니다.</p>
                ) : (
                  <div className="question-list">
                    {teacherQuestions.map((question) => (
                      <button
                        type="button"
                        className={
                          question.id === selectedQuestion?.id
                            ? 'question-item selected'
                            : 'question-item'
                        }
                        key={question.id}
                        onClick={() => {
                          setSelectedQuestionId(question.id)
                          setAnswerDraft(question.answer)
                          setView('teacherAnswer')
                        }}
                      >
                        <span className="status">{question.status}</span>
                        <strong>{question.title}</strong>
                        <small>
                          {question.subject} / {getQuestionStudentLabel(question)} /{' '}
                          {question.visibility === 'public'
                            ? '전체 공개'
                            : '교사에게만 공개'}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="panel detail-panel">
                <div className="section-heading">
                  <p className="eyebrow">답변 작성</p>
                  <h2>질문을 클릭하세요</h2>
                </div>
                <p className="empty-text">
                  받은 질문 목록에서 질문을 클릭하면 답변 작성 화면으로 이동합니다.
                </p>
                {teacherDeleteReasonNotifications.length > 0 && (
                  <div className="reason-inbox">
                    <h3>삭제 사유 문의</h3>
                    {teacherDeleteReasonNotifications.map((notification) => (
                      <article
                        className="notification-card"
                        key={`teacher-reason-${notification.id}`}
                      >
                        <span className="status">사유 문의</span>
                        <strong>{notification.title}</strong>
                        <p>{notification.reasonQuestion}</p>
                        <label>
                          답변
                          <textarea
                            value={
                              deleteReasonAnswerDrafts[notification.id] ?? ''
                            }
                            onChange={(event) =>
                              setDeleteReasonAnswerDrafts({
                                ...deleteReasonAnswerDrafts,
                                [notification.id]: event.target.value,
                              })
                            }
                            placeholder="삭제 사유에 대한 답변을 적어주세요"
                          />
                        </label>
                        <button
                          type="button"
                          className="primary-button"
                          onClick={() => answerDeleteReason(notification.id)}
                        >
                          답변 보내기
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </section>
          )}

          {view === 'teacherAnswer' &&
            currentUser?.role === 'teacher' &&
            selectedQuestion && (
              <section className="panel answer-screen">
                <div className="section-heading">
                  <p className="eyebrow">
                    {selectedQuestion.subject} / {activeTeacherName} 선생님
                  </p>
                  <h2>{selectedQuestion.title}</h2>
                </div>
                <div className="question-detail">
                  <p>
                    <strong>학생</strong>
                    {selectedQuestion.isAnonymous &&
                    !revealedQuestionIds.includes(selectedQuestion.id)
                      ? '익명'
                      : `${getStudentIdentity(selectedQuestion)} (${selectedQuestion.studentEmail})`}
                  </p>
                  {selectedQuestion.isAnonymous && (
                    <div className="reveal-panel">
                      <span>
                        이 질문은 익명 질문입니다. 교사는 필요할 때만 작성자
                        정보를 확인할 수 있습니다.
                      </span>
                      <button
                        type="button"
                        className="ghost-button compact-button"
                        onClick={() =>
                          setRevealedQuestionIds((currentIds) =>
                            currentIds.includes(selectedQuestion.id)
                              ? currentIds
                              : [...currentIds, selectedQuestion.id],
                          )
                        }
                      >
                        익명 해제
                      </button>
                    </div>
                  )}
                  <p>
                    <strong>공개 범위</strong>
                    {selectedQuestion.visibility === 'public'
                      ? '전체 공개'
                      : '교사에게만 공개'}
                  </p>
                  <p>
                    <strong>질문 내용</strong>
                    {selectedQuestion.content}
                  </p>
                </div>
                <form className="stacked-form" onSubmit={submitAnswer}>
                  <label>
                    {selectedQuestion.answer ? '답변 수정' : '답변 작성'}
                    <textarea
                      value={answerDraft}
                      onChange={(event) => setAnswerDraft(event.target.value)}
                      placeholder="학생에게 전달할 답변을 적어주세요"
                      required
                    />
                  </label>
                  <div className="button-row">
                    <button type="submit" className="primary-button">
                      {selectedQuestion.answer ? '답변 수정 저장' : '답변 저장'}
                    </button>
                    {selectedQuestion.answer && (
                      <button
                        type="button"
                        className="danger-button"
                        onClick={deleteAnswer}
                      >
                        답변 삭제
                      </button>
                    )}
                    <button
                      type="button"
                      className="danger-button"
                      onClick={deleteQuestionAsTeacher}
                    >
                      질문 삭제
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => setView('teacherDashboard')}
                    >
                      목록으로
                    </button>
                  </div>
                </form>
              </section>
            )}
        </div>
      </section>
    </main>
  )
}

export default App
