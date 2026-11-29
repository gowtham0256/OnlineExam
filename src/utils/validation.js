const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeText(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidEmail(email) {
  if (!isNonEmptyString(email)) return false;
  return EMAIL_REGEX.test(email.trim());
}

export function validateAuthForm({ mode, name, email, passcode }) {
  const errors = {};

  if (mode === 'register') {
    const cleanName = normalizeText(name, 80);
    if (!cleanName) {
      errors.name = 'Full name is required.';
    } else if (cleanName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }
  }

  const cleanEmail = normalizeText(email, 120);
  if (!cleanEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(cleanEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!isNonEmptyString(passcode)) {
    errors.passcode = 'Demo access code is required.';
  } else if (passcode.trim().length < 4) {
    errors.passcode = 'Demo access code must be at least 4 characters.';
  } else if (passcode.length > 64) {
    errors.passcode = 'Demo access code is too long.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateExamForm(values, existingExams = [], editingExamId = null) {
  const errors = {};
  const title = normalizeText(values.title, 120);
  const description = normalizeText(values.description, 500);
  const category = normalizeText(values.category, 60);
  const difficulty = normalizeText(values.difficulty, 30);
  const durationMinutes = Number(values.durationMinutes);
  const passingPercentage = Number(values.passingPercentage);
  const defaultMarks = Number(values.defaultMarks);
  const negativeMarks = Number(values.negativeMarks);

  if (!title) {
    errors.title = 'Examination title is required.';
  } else if (title.length < 4) {
    errors.title = 'Title must be at least 4 characters.';
  } else {
    const duplicate = existingExams.find(
      (exam) =>
        exam.id !== editingExamId &&
        exam.title.trim().toLowerCase() === title.toLowerCase()
    );
    if (duplicate) {
      errors.title = 'An examination with this title already exists.';
    }
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }

  if (!category) {
    errors.category = 'Category is required.';
  }

  if (!difficulty) {
    errors.difficulty = 'Difficulty is required.';
  }

  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0 || durationMinutes > 360) {
    errors.durationMinutes = 'Duration must be between 1 and 360 minutes.';
  }

  if (!Number.isFinite(passingPercentage) || passingPercentage < 0 || passingPercentage > 100) {
    errors.passingPercentage = 'Passing percentage must be between 0 and 100.';
  }

  if (!Number.isFinite(defaultMarks) || defaultMarks <= 0 || defaultMarks > 100) {
    errors.defaultMarks = 'Default marks must be between 1 and 100.';
  }

  if (!Number.isFinite(negativeMarks) || negativeMarks < 0 || negativeMarks > defaultMarks) {
    errors.negativeMarks = 'Negative marks must be between 0 and default marks.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateQuestionForm(values) {
  const errors = {};
  const prompt = normalizeText(values.prompt, 1500);
  const category = normalizeText(values.category, 60);
  const topic = normalizeText(values.topic, 80);
  const explanation = normalizeText(values.explanation, 1500);
  const marks = Number(values.marks);
  const negativeMarks = Number(values.negativeMarks);

  if (!prompt || prompt.length < 5) {
    errors.prompt = 'Question prompt must be at least 5 characters.';
  }
  if (!category) {
    errors.category = 'Category is required.';
  }
  if (!topic) {
    errors.topic = 'Topic name is required.';
  }
  if (!explanation || explanation.length < 5) {
    errors.explanation = 'Detailed explanation is required.';
  }

  if (!Number.isFinite(marks) || marks <= 0 || marks > 100) {
    errors.marks = 'Marks must be greater than 0 and at most 100.';
  }

  if (!Number.isFinite(negativeMarks) || negativeMarks < 0 || negativeMarks > marks) {
    errors.negativeMarks = 'Negative marks must be between 0 and question marks.';
  }

  const options = Array.isArray(values.options) ? values.options : [];
  const validOptions = options.filter((opt) => isNonEmptyString(opt?.text));
  if (validOptions.length < 2) {
    errors.options = 'At least 2 non-empty answer options are required.';
  } else {
    const texts = validOptions.map((o) => o.text.trim().toLowerCase());
    if (new Set(texts).size !== texts.length) {
      errors.options = 'Answer options must be distinct.';
    }
  }

  const validIds = new Set(validOptions.map((o) => o.id));
  const correctIds = (Array.isArray(values.correctOptionIds) ? values.correctOptionIds : []).filter((id) =>
    validIds.has(id)
  );

  if (correctIds.length === 0) {
    errors.correctOptionIds = 'Select at least one correct answer option.';
  } else if (values.type === 'single' && correctIds.length > 1) {
    errors.correctOptionIds = 'Single-choice questions can only have one correct option.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
