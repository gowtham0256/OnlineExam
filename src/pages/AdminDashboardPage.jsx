import { useMemo, useState } from 'react';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { IconBook, IconChart, IconCheck, IconShield } from '../components/common/Icons.jsx';
import { Input } from '../components/common/Input.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { SearchBar } from '../components/common/SearchBar.jsx';
import { Select } from '../components/common/Select.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { CATEGORIES, DIFFICULTIES, MULTI_ANSWER_RULES } from '../utils/constants.js';
import { normalizeText, validateExamForm, validateQuestionForm } from '../utils/validation.js';

const EMPTY_EXAM_FORM = {
  title: '',
  description: '',
  category: CATEGORIES[0],
  difficulty: DIFFICULTIES[1],
  durationMinutes: 15,
  passingPercentage: 60,
  defaultMarks: 2,
  negativeMarks: 0.5,
  multiAnswerRule: MULTI_ANSWER_RULES.EXACT,
  published: true,
  questionIds: [],
};

const EMPTY_QUESTION_FORM = {
  prompt: '',
  category: CATEGORIES[0],
  topic: '',
  difficulty: DIFFICULTIES[1],
  type: 'single',
  marks: 2,
  negativeMarks: 0.5,
  explanation: '',
  options: [
    { id: 'a', text: '' },
    { id: 'b', text: '' },
    { id: 'c', text: '' },
    { id: 'd', text: '' },
  ],
  correctOptionIds: ['a'],
  attachExamId: '',
};

export default function AdminDashboardPage() {
  const {
    exams,
    questions,
    submissions,
    createExam,
    updateExam,
    deleteExam,
    toggleExamPublished,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    getExamQuestions,
  } = useExamData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('exams');
  const [searchText, setSearchText] = useState('');

  // Exam Modal state
  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);
  const [examForm, setExamForm] = useState(EMPTY_EXAM_FORM);
  const [examErrors, setExamErrors] = useState({});

  // Question Modal state
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [questionForm, setQuestionForm] = useState(EMPTY_QUESTION_FORM);
  const [questionErrors, setQuestionErrors] = useState({});

  // Preview & Delete confirmation modals
  const [previewExam, setPreviewExam] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const avgPlatformScore = useMemo(() => {
    if (submissions.length === 0) return 0;
    const sum = submissions.reduce((acc, s) => acc + (s.result?.percentage || 0), 0);
    return Math.round((sum / submissions.length) * 10) / 10;
  }, [submissions]);

  const filteredExams = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return exams;
    return exams.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
    );
  }, [exams, searchText]);

  const filteredQuestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return questions;
    return questions.filter(
      (item) =>
        item.prompt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.topic || '').toLowerCase().includes(q)
    );
  }, [questions, searchText]);

  const openCreateExam = () => {
    setEditingExamId(null);
    const defaultQs = questions.filter((q) => q.category === CATEGORIES[0]).slice(0, 5).map((q) => q.id);
    setExamForm({ ...EMPTY_EXAM_FORM, questionIds: defaultQs });
    setExamErrors({});
    setExamModalOpen(true);
  };

  const openEditExam = (exam) => {
    setEditingExamId(exam.id);
    setExamForm({
      title: exam.title,
      description: exam.description,
      category: exam.category,
      difficulty: exam.difficulty,
      durationMinutes: exam.durationMinutes,
      passingPercentage: exam.passingPercentage,
      defaultMarks: exam.defaultMarks ?? 2,
      negativeMarks: exam.negativeMarks ?? 0,
      multiAnswerRule: exam.multiAnswerRule || MULTI_ANSWER_RULES.EXACT,
      published: exam.published !== false,
      questionIds: exam.questionIds || [],
    });
    setExamErrors({});
    setExamModalOpen(true);
  };

  const handleSaveExam = (event) => {
    event.preventDefault();
    const validation = validateExamForm(examForm, exams, editingExamId);
    if (!validation.isValid) {
      setExamErrors(validation.errors);
      return;
    }

    const payload = {
      title: normalizeText(examForm.title, 120),
      description: normalizeText(examForm.description, 500),
      category: examForm.category,
      difficulty: examForm.difficulty,
      durationMinutes: Number(examForm.durationMinutes),
      passingPercentage: Number(examForm.passingPercentage),
      defaultMarks: Number(examForm.defaultMarks),
      negativeMarks: Number(examForm.negativeMarks),
      multiAnswerRule: examForm.multiAnswerRule,
      published: examForm.published,
      questionIds: examForm.questionIds,
    };

    if (editingExamId) {
      updateExam(editingExamId, payload);
      showToast('Examination updated successfully.', 'success');
    } else {
      createExam(payload);
      showToast('New examination created.', 'success');
    }
    setExamModalOpen(false);
  };

  const openCreateQuestion = () => {
    setEditingQuestionId(null);
    setQuestionForm({
      ...EMPTY_QUESTION_FORM,
      attachExamId: exams[0]?.id || '',
    });
    setQuestionErrors({});
    setQuestionModalOpen(true);
  };

  const openEditQuestion = (q) => {
    setEditingQuestionId(q.id);
    setQuestionForm({
      prompt: q.prompt,
      category: q.category,
      topic: q.topic || '',
      difficulty: q.difficulty || 'Intermediate',
      type: q.type || 'single',
      marks: q.marks ?? 2,
      negativeMarks: q.negativeMarks ?? 0,
      explanation: q.explanation || '',
      options: q.options?.length >= 2 ? q.options : EMPTY_QUESTION_FORM.options,
      correctOptionIds: q.correctOptionIds || ['a'],
      attachExamId: '',
    });
    setQuestionErrors({});
    setQuestionModalOpen(true);
  };

  const handleSaveQuestion = (event) => {
    event.preventDefault();
    const validation = validateQuestionForm(questionForm);
    if (!validation.isValid) {
      setQuestionErrors(validation.errors);
      return;
    }

    const cleanedOptions = questionForm.options
      .filter((o) => o.text.trim().length > 0)
      .map((o) => ({ id: o.id, text: normalizeText(o.text, 400) }));

    const validIds = new Set(cleanedOptions.map((o) => o.id));
    const cleanedCorrect = questionForm.correctOptionIds.filter((id) => validIds.has(id));

    const payload = {
      prompt: normalizeText(questionForm.prompt, 1500),
      category: questionForm.category,
      topic: normalizeText(questionForm.topic, 80),
      difficulty: questionForm.difficulty,
      type: questionForm.type,
      marks: Number(questionForm.marks),
      negativeMarks: Number(questionForm.negativeMarks),
      explanation: normalizeText(questionForm.explanation, 1500),
      options: cleanedOptions,
      correctOptionIds: questionForm.type === 'single' ? [cleanedCorrect[0]] : cleanedCorrect,
    };

    if (editingQuestionId) {
      updateQuestion(editingQuestionId, payload);
      showToast('Question updated successfully.', 'success');
    } else {
      createQuestion(payload, questionForm.attachExamId || null);
      showToast('Question added to question bank.', 'success');
    }
    setQuestionModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'exam') {
      deleteExam(deleteTarget.item.id);
      showToast(`Deleted examination "${deleteTarget.item.title}".`, 'info');
    } else {
      deleteQuestion(deleteTarget.item.id);
      showToast('Question removed from question bank.', 'info');
    }
    setDeleteTarget(null);
  };

  const toggleExamQuestionSelection = (qId) => {
    setExamForm((prev) => {
      const exists = prev.questionIds.includes(qId);
      return {
        ...prev,
        questionIds: exists
          ? prev.questionIds.filter((id) => id !== qId)
          : [...prev.questionIds, qId],
      };
    });
  };

  const toggleCorrectOption = (optId) => {
    setQuestionForm((prev) => {
      if (prev.type === 'single') {
        return { ...prev, correctOptionIds: [optId] };
      }
      const exists = prev.correctOptionIds.includes(optId);
      return {
        ...prev,
        correctOptionIds: exists
          ? prev.correctOptionIds.filter((id) => id !== optId)
          : [...prev.correctOptionIds, optId],
      };
    });
  };

  const categoryQuestionsForExamModal = useMemo(
    () => questions.filter((q) => q.category === examForm.category),
    [questions, examForm.category]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Administrator Console</h1>
          <p className="page-subtitle">
            Manage examinations, author questions, configure scoring rules, and inspect attempt snapshots.
          </p>
        </div>
        <div className="page-actions">
          <Button variant="secondary" onClick={openCreateQuestion} data-testid="admin-add-question-btn">
            Add Question
          </Button>
          <Button onClick={openCreateExam} data-testid="admin-create-exam-btn">
            Create Examination
          </Button>
        </div>
      </div>

      <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Total Examinations"
          value={exams.length}
          helper={`${exams.filter((e) => e.published !== false).length} published`}
          icon={<IconBook size={18} />}
        />
        <StatCard
          label="Question Bank"
          value={questions.length}
          helper={`Across ${CATEGORIES.length} categories`}
          icon={<IconShield size={18} />}
        />
        <StatCard
          label="Recorded Attempts"
          value={submissions.length}
          helper="Immutable historical snapshots"
          icon={<IconCheck size={18} />}
          accent="success"
        />
        <StatCard
          label="Platform Avg Score"
          value={`${avgPlatformScore}%`}
          helper="Calculated across attempts"
          icon={<IconChart size={18} />}
        />
      </div>

      <div
        className="card"
        style={{
          marginBottom: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.85rem',
        }}
      >
        <div role="tablist" aria-label="Admin sections" style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            role="tab"
            aria-selected={activeTab === 'exams'}
            variant={activeTab === 'exams' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('exams')}
          >
            Examinations ({exams.length})
          </Button>
          <Button
            role="tab"
            aria-selected={activeTab === 'questions'}
            variant={activeTab === 'questions' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('questions')}
          >
            Question Bank ({questions.length})
          </Button>
        </div>

        <div style={{ width: '100%', maxWidth: 320 }}>
          <SearchBar
            value={searchText}
            onChange={setSearchText}
            placeholder={
              activeTab === 'exams' ? 'Search examinations...' : 'Search questions or topics...'
            }
            ariaLabel="Search admin items"
          />
        </div>
      </div>

      {activeTab === 'exams' ? (
        filteredExams.length === 0 ? (
          <EmptyState
            title="No examinations match your search"
            description="Create a new examination or clear the search input."
          />
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Questions</th>
                  <th scope="col">Duration</th>
                  <th scope="col">Pass %</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExams.map((exam) => {
                  const assignedCount = getExamQuestions(exam).length;
                  const isPublished = exam.published !== false;
                  return (
                    <tr key={exam.id}>
                      <td>
                        <strong>{exam.title}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {exam.difficulty} • -{exam.negativeMarks} negative
                        </div>
                      </td>
                      <td>{exam.category}</td>
                      <td>{assignedCount}</td>
                      <td>{exam.durationMinutes} min</td>
                      <td>{exam.passingPercentage}%</td>
                      <td>
                        <span className={`badge ${isPublished ? 'badge-success' : 'badge-neutral'}`}>
                          {isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setPreviewExam(exam)}
                          >
                            Preview
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditExam(exam)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              toggleExamPublished(exam.id);
                              showToast(
                                `Examination ${isPublished ? 'unpublished' : 'published'}.`,
                                'info'
                              );
                            }}
                          >
                            {isPublished ? 'Unpublish' : 'Publish'}
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => setDeleteTarget({ kind: 'exam', item: exam })}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : filteredQuestions.length === 0 ? (
        <EmptyState
          title="No questions match your search"
          description="Add a new question or clear the search input."
        />
      ) : (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Prompt</th>
                <th scope="col">Category &amp; Topic</th>
                <th scope="col">Type</th>
                <th scope="col">Marks</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQuestions.slice(0, 50).map((q) => (
                <tr key={q.id}>
                  <td style={{ maxWidth: 420 }}>
                    <div style={{ fontWeight: 500, wordBreak: 'break-word' }}>{q.prompt}</div>
                  </td>
                  <td>
                    <div>{q.category}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {q.topic} • {q.difficulty}
                    </div>
                  </td>
                  <td>{q.type === 'multiple' ? 'Multiple' : 'Single'}</td>
                  <td>
                    +{q.marks} / -{q.negativeMarks}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <Button size="sm" variant="secondary" onClick={() => openEditQuestion(q)}>
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleteTarget({ kind: 'question', item: q })}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Exam Modal */}
      <Modal
        isOpen={examModalOpen}
        onClose={() => setExamModalOpen(false)}
        title={editingExamId ? 'Edit Examination' : 'Create Examination'}
        size="lg"
      >
        <form onSubmit={handleSaveExam} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <Input
            label="Examination Title"
            required
            value={examForm.title}
            onChange={(e) => setExamForm((p) => ({ ...p, title: e.target.value }))}
            error={examErrors.title}
          />
          <Input
            label="Description"
            required
            multiline
            value={examForm.description}
            onChange={(e) => setExamForm((p) => ({ ...p, description: e.target.value }))}
            error={examErrors.description}
          />
          <div className="grid-equal-two">
            <Select
              label="Category"
              value={examForm.category}
              onChange={(e) => setExamForm((p) => ({ ...p, category: e.target.value }))}
              options={CATEGORIES}
            />
            <Select
              label="Difficulty"
              value={examForm.difficulty}
              onChange={(e) => setExamForm((p) => ({ ...p, difficulty: e.target.value }))}
              options={DIFFICULTIES}
            />
          </div>
          <div className="grid-equal-two">
            <Input
              label="Duration (minutes)"
              type="number"
              min={1}
              max={360}
              required
              value={examForm.durationMinutes}
              onChange={(e) => setExamForm((p) => ({ ...p, durationMinutes: e.target.value }))}
              error={examErrors.durationMinutes}
            />
            <Input
              label="Passing Percentage (%)"
              type="number"
              min={0}
              max={100}
              required
              value={examForm.passingPercentage}
              onChange={(e) => setExamForm((p) => ({ ...p, passingPercentage: e.target.value }))}
              error={examErrors.passingPercentage}
            />
          </div>
          <div className="grid-equal-two">
            <Input
              label="Default Marks per Question"
              type="number"
              min={1}
              step="0.5"
              required
              value={examForm.defaultMarks}
              onChange={(e) => setExamForm((p) => ({ ...p, defaultMarks: e.target.value }))}
              error={examErrors.defaultMarks}
            />
            <Input
              label="Negative Marks per Wrong Answer"
              type="number"
              min={0}
              step="0.25"
              required
              value={examForm.negativeMarks}
              onChange={(e) => setExamForm((p) => ({ ...p, negativeMarks: e.target.value }))}
              error={examErrors.negativeMarks}
            />
          </div>

          <div>
            <div className="field-label" style={{ marginBottom: '0.4rem' }}>
              Assign Questions ({examForm.questionIds.length} selected from {examForm.category} / all)
            </div>
            <div
              style={{
                maxHeight: 170,
                overflowY: 'auto',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                padding: '0.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
              }}
            >
              {categoryQuestionsForExamModal.map((q) => (
                <label
                  key={q.id}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={examForm.questionIds.includes(q.id)}
                    onChange={() => toggleExamQuestionSelection(q.id)}
                    style={{ marginTop: 3 }}
                  />
                  <span>{q.prompt}</span>
                </label>
              ))}
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
            <input
              type="checkbox"
              checked={examForm.published}
              onChange={(e) => setExamForm((p) => ({ ...p, published: e.target.checked }))}
            />
            <span>Publish immediately to student catalog</span>
          </label>

          <div className="modal-footer">
            <Button variant="secondary" onClick={() => setExamModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" data-testid="save-exam-btn">
              {editingExamId ? 'Save Changes' : 'Create Examination'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create / Edit Question Modal */}
      <Modal
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        title={editingQuestionId ? 'Edit Question' : 'Add Question'}
        size="lg"
      >
        <form onSubmit={handleSaveQuestion} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <Input
            label="Question Prompt"
            required
            multiline
            value={questionForm.prompt}
            onChange={(e) => setQuestionForm((p) => ({ ...p, prompt: e.target.value }))}
            error={questionErrors.prompt}
          />

          <div className="grid-equal-two">
            <Select
              label="Category"
              value={questionForm.category}
              onChange={(e) => setQuestionForm((p) => ({ ...p, category: e.target.value }))}
              options={CATEGORIES}
            />
            <Input
              label="Topic"
              required
              value={questionForm.topic}
              onChange={(e) => setQuestionForm((p) => ({ ...p, topic: e.target.value }))}
              error={questionErrors.topic}
            />
          </div>

          <div className="grid-equal-two">
            <Select
              label="Difficulty"
              value={questionForm.difficulty}
              onChange={(e) => setQuestionForm((p) => ({ ...p, difficulty: e.target.value }))}
              options={DIFFICULTIES}
            />
            <Select
              label="Selection Type"
              value={questionForm.type}
              onChange={(e) =>
                setQuestionForm((p) => ({
                  ...p,
                  type: e.target.value,
                  correctOptionIds:
                    e.target.value === 'single' ? [p.correctOptionIds[0] || 'a'] : p.correctOptionIds,
                }))
              }
              options={[
                { value: 'single', label: 'Single Choice' },
                { value: 'multiple', label: 'Multiple Answer' },
              ]}
            />
          </div>

          <div className="grid-equal-two">
            <Input
              label="Marks"
              type="number"
              min={0.5}
              step="0.5"
              required
              value={questionForm.marks}
              onChange={(e) => setQuestionForm((p) => ({ ...p, marks: e.target.value }))}
              error={questionErrors.marks}
            />
            <Input
              label="Negative Marks"
              type="number"
              min={0}
              step="0.25"
              required
              value={questionForm.negativeMarks}
              onChange={(e) => setQuestionForm((p) => ({ ...p, negativeMarks: e.target.value }))}
              error={questionErrors.negativeMarks}
            />
          </div>

          <div>
            <div className="field-label" style={{ marginBottom: '0.4rem' }}>
              Options &amp; Correct Answer(s)
            </div>
            {questionErrors.options && (
              <div className="field-error" style={{ marginBottom: '0.4rem' }}>
                {questionErrors.options}
              </div>
            )}
            {questionErrors.correctOptionIds && (
              <div className="field-error" style={{ marginBottom: '0.4rem' }}>
                {questionErrors.correctOptionIds}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {questionForm.options.map((opt, idx) => (
                <div key={opt.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type={questionForm.type === 'multiple' ? 'checkbox' : 'radio'}
                    name="correctOption"
                    aria-label={`Mark option ${idx + 1} as correct`}
                    checked={questionForm.correctOptionIds.includes(opt.id)}
                    onChange={() => toggleCorrectOption(opt.id)}
                  />
                  <input
                    type="text"
                    className="field-control"
                    placeholder={`Option ${idx + 1}`}
                    value={opt.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuestionForm((p) => ({
                        ...p,
                        options: p.options.map((item) =>
                          item.id === opt.id ? { ...item, text: val } : item
                        ),
                      }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <Input
            label="Explanation"
            required
            multiline
            value={questionForm.explanation}
            onChange={(e) => setQuestionForm((p) => ({ ...p, explanation: e.target.value }))}
            error={questionErrors.explanation}
          />

          {!editingQuestionId && exams.length > 0 && (
            <Select
              label="Attach to Examination (Optional)"
              value={questionForm.attachExamId}
              onChange={(e) => setQuestionForm((p) => ({ ...p, attachExamId: e.target.value }))}
              options={[
                { value: '', label: 'Do not attach yet' },
                ...exams.map((ex) => ({ value: ex.id, label: ex.title })),
              ]}
            />
          )}

          <div className="modal-footer">
            <Button variant="secondary" onClick={() => setQuestionModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" data-testid="save-question-btn">
              {editingQuestionId ? 'Save Question' : 'Add Question'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Preview Examination Modal */}
      <Modal
        isOpen={Boolean(previewExam)}
        onClose={() => setPreviewExam(null)}
        title={previewExam ? `Preview: ${previewExam.title}` : 'Preview'}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setPreviewExam(null)}>
            Close Preview
          </Button>
        }
      >
        {previewExam && (
          <div>
            <p style={{ marginBottom: '0.85rem' }}>{previewExam.description}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              <span className="badge badge-primary">{previewExam.category}</span>
              <span className="badge badge-neutral">{previewExam.durationMinutes} min</span>
              <span className="badge badge-neutral">Pass {previewExam.passingPercentage}%</span>
            </div>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>
              Assigned Questions ({getExamQuestions(previewExam).length})
            </h3>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.88rem' }}>
              {getExamQuestions(previewExam).map((q) => (
                <li key={q.id}>{q.prompt}</li>
              ))}
            </ol>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} data-testid="confirm-delete-btn">
              Delete Permanently
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Are you sure you want to delete{' '}
          <strong>
            {deleteTarget?.kind === 'exam'
              ? deleteTarget.item.title
              : deleteTarget?.item?.prompt?.slice(0, 70)}
          </strong>
          ? Previously submitted attempt records retain immutable snapshots and will not be lost.
        </p>
      </Modal>
    </div>
  );
}
