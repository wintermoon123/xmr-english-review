window.XMR = window.XMR || {};

(function () {
  var STORAGE_KEY = 'xmr_english_review_v2';

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function defaultSettings() {
    return {
      role: 'teacher',
      ocrMode: 'demo',
      ocrProvider: 'deepseek',
      ocrEndpoint: '',
      aiMode: 'rules',
      aiProvider: 'qwen',
      aiEndpoint: ''
    };
  }

  function defaultState() {
    return {
      version: 1,
      wrongQuestions: clone(XMR.SEED_WRONG_QUESTIONS),
      practiceRecords: [],
      settings: defaultSettings()
    };
  }

  function normalizeQuestion(item) {
    if (!item || typeof item !== 'object') return null;
    var tags = Array.isArray(item.tags) ? item.tags.filter(Boolean) : [];
    if (!tags.length && typeof item.tag === 'string') tags = [item.tag];
    return {
      id: item.id || uid('w'),
      prompt: String(item.prompt || item.question || '').trim(),
      studentAnswer: String(item.studentAnswer || item.student_answer || '').trim(),
      correctAnswer: String(item.correctAnswer || item.correct_answer || '').trim(),
      reason: String(item.reason || '语法句型'),
      tags: tags,
      semester: String(item.semester || '').indexOf('下') >= 0 ? '4A下' : '4A上',
      source: String(item.source || '手动录入'),
      note: String(item.note || ''),
      status: item.status === 'mastered' ? 'mastered' : 'review',
      correctStreak: Number(item.correctStreak || 0),
      createdAt: item.createdAt || new Date().toISOString()
    };
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object') return defaultState();
    return {
      version: 1,
      wrongQuestions: (Array.isArray(raw.wrongQuestions) ? raw.wrongQuestions : [])
        .map(normalizeQuestion)
        .filter(function (q) { return q && q.prompt; }),
      practiceRecords: Array.isArray(raw.practiceRecords) ? raw.practiceRecords : [],
      settings: Object.assign(defaultSettings(), raw.settings || {})
    };
  }

  function load() {
    try {
      var text = localStorage.getItem(STORAGE_KEY);
      if (!text) return defaultState();
      return normalizeState(JSON.parse(text));
    } catch (error) {
      console.warn('读取本地数据失败，已使用默认数据。', error);
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error('保存本地数据失败。', error);
      return false;
    }
  }

  function exportJSON(state) {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(text) {
    return normalizeState(JSON.parse(text));
  }

  function csvCell(value) {
    var text = value == null ? '' : String(value);
    if (/[",\n\r]/.test(text)) {
      return '"' + text.replace(/"/g, '""') + '"';
    }
    return text;
  }

  function exportWrongCSV(state) {
    var header = ['题干', '学生答案', '正确答案', '错误原因', '知识点', '学期', '来源', '备注', '状态', '录入时间'];
    var rows = state.wrongQuestions.map(function (q) {
      return [
        q.prompt, q.studentAnswer, q.correctAnswer, q.reason,
        (q.tags || []).join('|'), q.semester, q.source, q.note,
        q.status === 'mastered' ? '已掌握' : '待复习', q.createdAt
      ].map(csvCell).join(',');
    });
    return '\ufeff' + [header.map(csvCell).join(',')].concat(rows).join('\r\n');
  }

  function parseCSV(text) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuotes = false;
    var source = String(text || '').replace(/^\ufeff/, '');
    for (var i = 0; i < source.length; i++) {
      var ch = source[i];
      if (inQuotes) {
        if (ch === '"' && source[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell);
        cell = '';
      } else if (ch === '\n') {
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
      } else if (ch !== '\r') {
        cell += ch;
      }
    }
    if (cell || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
  }

  function importWrongCSV(text) {
    var rows = parseCSV(text);
    if (rows.length < 2) throw new Error('CSV 中没有可导入的错题数据。');
    var header = rows[0].map(function (h) { return String(h).trim(); });
    var indexMap = {};
    var aliases = {
      prompt: ['题干', '题目', 'question', 'prompt'],
      studentAnswer: ['学生答案', '错误答案', 'studentAnswer', 'student_answer'],
      correctAnswer: ['正确答案', 'correctAnswer', 'correct_answer'],
      reason: ['错误原因', '原因', 'reason'],
      tags: ['知识点', '知识点标签', 'tags', 'tag'],
      semester: ['学期', 'semester'],
      source: ['来源', 'source'],
      note: ['备注', 'note'],
      status: ['状态', 'status'],
      createdAt: ['录入时间', '时间', 'createdAt']
    };
    Object.keys(aliases).forEach(function (key) {
      indexMap[key] = header.findIndex(function (h) { return aliases[key].indexOf(h) >= 0; });
    });
    if (indexMap.prompt < 0) throw new Error('CSV 缺少“题干”列。');

    var questions = rows.slice(1).map(function (row) {
      function get(key) { return indexMap[key] >= 0 ? row[indexMap[key]] : ''; }
      var tagText = String(get('tags') || '');
      var statusText = String(get('status') || '');
      return normalizeQuestion({
        id: uid('w'),
        prompt: get('prompt'),
        studentAnswer: get('studentAnswer'),
        correctAnswer: get('correctAnswer'),
        reason: get('reason') || '语法句型',
        tags: tagText.split(/[|、,，\s]+/).filter(Boolean),
        semester: String(get('semester')).indexOf('下') >= 0 ? '4A下' : '4A上',
        source: get('source') || 'CSV导入',
        note: get('note'),
        status: statusText.indexOf('掌握') >= 0 ? 'mastered' : 'review',
        createdAt: get('createdAt') || new Date().toISOString()
      });
    }).filter(Boolean);

    return questions;
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    return defaultState();
  }

  XMR.Store = {
    STORAGE_KEY: STORAGE_KEY,
    defaultState: defaultState,
    defaultSettings: defaultSettings,
    normalizeQuestion: normalizeQuestion,
    uid: uid,
    load: load,
    save: save,
    exportJSON: exportJSON,
    importJSON: importJSON,
    exportWrongCSV: exportWrongCSV,
    importWrongCSV: importWrongCSV,
    reset: reset
  };
})();
