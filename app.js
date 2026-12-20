(function () {
  var state = XMR.Store.load();
  var NAV_ITEMS = [
    { id: 'dashboard', label: '学习工作台', roles: ['teacher', 'student'] },
    { id: 'capture', label: '拍照录入错题', roles: ['teacher'] },
    { id: 'mistakes', label: '错题本管理', roles: ['teacher'] },
    { id: 'review', label: '针对性复习', roles: ['teacher', 'student'] },
    { id: 'report', label: '学习报告', roles: ['teacher', 'student'] },
    { id: 'settings', label: '数据与设置', roles: ['teacher'] }
  ];

  var ui = {
    tab: 'dashboard',
    role: state.settings.role || 'teacher',
    filters: { keyword: '', tag: 'all', status: 'all', sort: 'new' },
    draft: newDraft(),
    imageFile: null,
    imagePreview: '',
    recognitionStatus: '',
    recognitionError: '',
    selectedWrongIds: [],
    reviewTag: 'all',
    reviewCount: 5,
    reviewLoading: false,
    review: null,
    importKind: 'json',
    toastTimer: null
  };

  function newDraft() {
    return {
      prompt: '', studentAnswer: '', correctAnswer: '', reason: '语法句型',
      tags: [], semester: '4A上', source: '', note: '', demo: false
    };
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function escMulti(value) {
    return esc(value).replace(/\n/g, '<br>');
  }

  function tagName(id) {
    var point = XMR.KNOWLEDGE_POINTS.find(function (p) { return p.id === id; });
    return point ? point.name : id;
  }

  function tagTip(id) {
    var point = XMR.KNOWLEDGE_POINTS.find(function (p) { return p.id === id; });
    return point ? point.tip : '结合错题回顾对应知识点。';
  }

  function isSelected(value, current) { return value === current ? 'selected' : ''; }
  function isActive(value, current) { return value === current ? 'active' : ''; }

  function formatDate(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '-';
    return (date.getMonth() + 1) + '月' + date.getDate() + '日';
  }

  function normalizeAnswer(value) {
    return String(value || '').toLowerCase().replace(/[.!?]/g, '').replace(/\s+/g, ' ').trim();
  }

  function saveState() {
    XMR.Store.save(state);
  }

  function toast(message, error) {
    var el = document.getElementById('toast');
    el.textContent = message;
    el.className = 'toast show' + (error ? ' error' : '');
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () { el.className = 'toast'; }, 2600);
  }

  function getWeakTagStats() {
    var map = {};
    state.wrongQuestions.forEach(function (q) {
      if (q.status === 'mastered') return;
      (q.tags || []).forEach(function (tag) {
        if (!map[tag]) map[tag] = { id: tag, name: tagName(tag), open: 0, attempted: 0, correct: 0 };
        map[tag].open += 1;
      });
    });
    state.practiceRecords.forEach(function (record) {
      (record.results || []).forEach(function (result) {
        (result.tags || []).forEach(function (tag) {
          if (!map[tag]) map[tag] = { id: tag, name: tagName(tag), open: 0, attempted: 0, correct: 0 };
          map[tag].attempted += 1;
          if (result.correct) map[tag].correct += 1;
        });
      });
    });
    return Object.keys(map).map(function (key) {
      var item = map[key];
      item.accuracy = item.attempted ? Math.round(item.correct / item.attempted * 100) : null;
      return item;
    }).sort(function (a, b) {
      return b.open - a.open || (a.accuracy == null ? 1 : a.accuracy) - (b.accuracy == null ? 1 : b.accuracy);
    });
  }

  function getStats() {
    var total = state.wrongQuestions.length;
    var mastered = state.wrongQuestions.filter(function (q) { return q.status === 'mastered'; }).length;
    var review = total - mastered;
    var correct = 0;
    var attempted = 0;
    state.practiceRecords.forEach(function (record) {
      correct += record.correct || 0;
      attempted += record.total || 0;
    });
    return {
      total: total,
      review: review,
      mastered: mastered,
      accuracy: attempted ? Math.round(correct / attempted * 100) : 0,
      attempted: attempted,
      weakCount: XMR.Services.weakTagsFrom(state.wrongQuestions, 5).length
    };
  }

  function renderNav() {
    var items = NAV_ITEMS.filter(function (item) { return item.roles.indexOf(ui.role) >= 0; });
    if (!items.some(function (item) { return item.id === ui.tab; })) {
      ui.tab = items[0].id;
    }
    document.getElementById('nav').innerHTML = items.map(function (item) {
      return '<button type="button" class="nav-item ' + isActive(item.id, ui.tab) + '" data-action="nav-tab" data-tab="' + item.id + '">' +
        '<span class="nav-dot"></span>' + esc(item.label) + '</button>';
    }).join('');

    document.querySelectorAll('.role-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-role') === ui.role);
    });
  }

  function renderSidebarTip() {
    var weak = getWeakTagStats().filter(function (item) { return item.open > 0; }).slice(0, 2);
    var text = weak.length
      ? '优先复习：' + weak.map(function (item) { return item.name; }).join('、') + '。'
      : '错题都掌握了，可以开始新一轮练习。';
    document.getElementById('sidebarTip').textContent = text;
  }

  function render() {
    renderNav();
    renderSidebarTip();
    var view = document.getElementById('view');
    if (ui.tab === 'dashboard') view.innerHTML = renderDashboard();
    else if (ui.tab === 'capture') view.innerHTML = renderCapture();
    else if (ui.tab === 'mistakes') view.innerHTML = renderMistakes();
    else if (ui.tab === 'review') view.innerHTML = renderReview();
    else if (ui.tab === 'report') view.innerHTML = renderReport();
    else if (ui.tab === 'settings') view.innerHTML = renderSettings();
  }

  function renderDashboard() {
    var stats = getStats();
    var weak = getWeakTagStats().slice(0, 5);
    var max = Math.max.apply(null, weak.map(function (item) { return item.open; }).concat([1]));
    var recent = state.wrongQuestions.slice().sort(function (a, b) {
      return new Date(b.createdAt) - new Date(a.createdAt);
    }).slice(0, 4);

    return '' +
      '<div class="page-head">' +
        '<div><h1 class="page-title">学习工作台</h1><p class="page-desc">聚焦易错知识点，让每一次复习都有针对性。</p></div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-light" data-action="nav-tab" data-tab="mistakes">查看错题本</button>' +
          '<button type="button" class="btn" data-action="go-review">生成复习题</button>' +
        '</div>' +
      '</div>' +
      '<div class="grid grid-4">' +
        statCard('错题总数', stats.total, '已录入 ' + stats.total + ' 道', 'stat-blue') +
        statCard('待复习', stats.review, '重点突破中', 'stat-orange') +
        statCard('已掌握', stats.mastered, '连续答对 2 次', 'stat-green') +
        statCard('复习正确率', stats.accuracy + '%', '累计 ' + stats.attempted + ' 次作答', 'stat-purple') +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:18px">' +
        '<section class="card"><div class="card-head"><h2 class="card-title">易错知识点</h2><span class="card-sub">按未掌握错题数排序</span></div>' +
          (weak.length ? '<div class="tag-bar">' + weak.map(function (item) {
            return '<div class="tag-row"><div class="tag-name" title="' + esc(item.name) + '">' + esc(item.name) + '</div>' +
              '<div class="bar-track"><div class="bar-fill" style="width:' + Math.round(item.open / max * 100) + '%"></div></div>' +
              '<div class="bar-value">' + item.open + ' 题</div></div>';
          }).join('') + '</div>' : '<div class="empty">暂无错题数据</div>') +
        '</section>' +
        '<section class="card"><div class="card-head"><h2 class="card-title">复习建议</h2><span class="card-sub">根据当前错题生成</span></div>' +
          weak.slice(0, 3).map(function (item, index) {
            return '<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)">' +
              '<span class="badge badge-blue">' + (index + 1) + '</span>' +
              '<div><strong>' + esc(item.name) + '</strong><div class="card-sub" style="margin-top:3px">' + esc(tagTip(item.id)) + '</div></div></div>';
          }).join('') +
          (weak.length ? '' : '<div class="empty">先录入错题，系统会给出建议。</div>') +
        '</section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><h2 class="card-title">最近错题</h2><button type="button" class="btn btn-ghost btn-sm" data-action="nav-tab" data-tab="mistakes">全部错题</button></div>' +
        (recent.length ? '<div class="question-list">' + recent.map(function (q) {
          return '<div class="question-item"><div class="question-top"><div>' +
            '<div class="question-prompt">' + escMulti(q.prompt) + '</div>' +
            '<div class="question-meta"><span>正确答案：<strong>' + esc(q.correctAnswer) + '</strong></span>' +
            '<span>' + esc(q.tags.map(tagName).join('、')) + '</span><span>' + formatDate(q.createdAt) + '</span></div></div>' +
            '<span class="badge ' + (q.status === 'mastered' ? 'badge-mastered' : 'badge-review') + '">' + (q.status === 'mastered' ? '已掌握' : '待复习') + '</span></div></div>';
        }).join('') + '</div>' : '<div class="empty">还没有错题，去拍照录入吧。</div>') +
      '</section>';
  }

  function statCard(label, value, foot, cls) {
    return '<div class="card stat-card ' + cls + '"><div class="stat-accent"></div>' +
      '<div class="stat-label">' + esc(label) + '</div><div class="stat-value">' + esc(value) + '</div>' +
      '<div class="stat-foot">' + esc(foot) + '</div></div>';
  }

  function renderCapture() {
    var draft = ui.draft;
    var tagChips = XMR.KNOWLEDGE_POINTS.map(function (point) {
      return '<button type="button" class="chip ' + isActive(point.id, draft.tags.indexOf(point.id) >= 0 ? point.id : '') + '" data-action="toggle-tag" data-tag="' + point.id + '">' + esc(point.name) + '</button>';
    }).join('');

    return '' +
      '<div class="page-head"><div><h1 class="page-title">拍照录入错题</h1><p class="page-desc">上传错题照片，识别后核对题干、答案和知识点。</p></div></div>' +
      (draft.demo ? '<div class="notice notice-demo">当前为演示识别：已填入示例错题，请按真实题目修改后再保存。</div>' : '') +
      (ui.recognitionError ? '<div class="notice notice-error">' + esc(ui.recognitionError) + '</div>' : '') +
      (ui.recognitionStatus ? '<div class="notice notice-info">' + esc(ui.recognitionStatus) + '</div>' : '') +
      '<div class="grid grid-2">' +
        '<section class="card"><div class="card-head"><h2 class="card-title">1. 上传错题图片</h2><span class="card-sub">支持 JPG / PNG</span></div>' +
          '<div class="upload-zone" data-action="open-image"><strong>点击选择错题照片</strong><span>识别后会填充右侧表单，仍可手动修改</span></div>' +
          '<div class="preview-wrap ' + (ui.imagePreview ? 'show' : '') + '"><img class="preview-img" src="' + esc(ui.imagePreview) + '" alt="错题图片预览"></div>' +
          '<div style="margin-top:14px"><button type="button" class="btn btn-block" data-action="recognize" ' + (ui.imageFile ? '' : 'disabled') + '>开始识别</button></div>' +
          '<div class="recommend"><h4>识别服务接入建议</h4><p>演示模式无需配置。正式使用时推荐百度智能云通用文字识别或腾讯云 OCR；在“数据与设置”中填写后端代理地址即可切换。</p></div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><h2 class="card-title">2. 核对并保存</h2><span class="card-sub">知识点标签用于生成复习题</span></div>' +
          '<div class="field"><label>题干</label><textarea class="textarea" data-field="prompt" placeholder="例如：He ___ my friend.">' + esc(draft.prompt) + '</textarea></div>' +
          '<div class="field-row">' +
            '<div class="field"><label>学生答案</label><input class="input" data-field="studentAnswer" value="' + esc(draft.studentAnswer) + '" placeholder="学生填写的答案"></div>' +
            '<div class="field"><label>正确答案</label><input class="input" data-field="correctAnswer" value="' + esc(draft.correctAnswer) + '" placeholder="标准答案"></div>' +
          '</div>' +
          '<div class="field-row">' +
            '<div class="field"><label>错误原因</label><select class="select" data-field="reason">' +
              ['语法句型', '词汇拼写', '句型理解', '阅读细节', '粗心审题'].map(function (r) { return '<option ' + isSelected(r, draft.reason) + '>' + r + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="field"><label>学期</label><select class="select" data-field="semester">' +
              '<option ' + isSelected('4A上', draft.semester) + '>4A上</option><option ' + isSelected('4A下', draft.semester) + '>4A下</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="field"><label>知识点标签（可多选）</label><div class="chip-list">' + tagChips + '</div></div>' +
          '<div class="field"><label>来源</label><input class="input" data-field="source" value="' + esc(draft.source) + '" placeholder="课堂练习 / 回家作业 / 小测"></div>' +
          '<div class="field"><label>备注</label><textarea class="textarea" data-field="note" placeholder="记录错误原因或讲评要点">' + esc(draft.note) + '</textarea></div>' +
          '<div style="display:flex;gap:10px;justify-content:flex-end">' +
            '<button type="button" class="btn btn-ghost" data-action="clear-draft">清空</button>' +
            '<button type="button" class="btn btn-green" data-action="save-wrong">保存到错题本</button>' +
          '</div>' +
        '</section>' +
      '</div>';
  }

  function filteredWrongQuestions() {
    var keyword = ui.filters.keyword.trim().toLowerCase();
    var list = state.wrongQuestions.filter(function (q) {
      if (ui.filters.tag !== 'all' && (q.tags || []).indexOf(ui.filters.tag) < 0) return false;
      if (ui.filters.status !== 'all' && q.status !== ui.filters.status) return false;
      if (!keyword) return true;
      var haystack = [q.prompt, q.studentAnswer, q.correctAnswer, q.note, q.source]
        .concat((q.tags || []).map(tagName)).join(' ').toLowerCase();
      return haystack.indexOf(keyword) >= 0;
    });
    list.sort(function (a, b) {
      if (ui.filters.sort === 'old') return new Date(a.createdAt) - new Date(b.createdAt);
      if (ui.filters.sort === 'tag') return tagName(a.tags[0] || '').localeCompare(tagName(b.tags[0] || ''));
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    return list;
  }

  function renderMistakes() {
    return '' +
      '<div class="page-head"><div><h1 class="page-title">错题本管理</h1><p class="page-desc">按知识点筛选错题，标记掌握情况，挑选题目生成复习。</p></div>' +
        '<button type="button" class="btn" data-action="batch-review" ' + (ui.selectedWrongIds.length ? '' : 'disabled') + '>用选中错题生成复习（' + ui.selectedWrongIds.length + '）</button>' +
      '</div>' +
      '<section class="card">' +
        '<div class="toolbar">' +
          '<input class="input search" data-filter="keyword" value="' + esc(ui.filters.keyword) + '" placeholder="搜索题干、答案或备注">' +
          '<select class="select" data-filter="tag"><option value="all">全部知识点</option>' +
            XMR.KNOWLEDGE_POINTS.map(function (p) { return '<option value="' + p.id + '" ' + isSelected(p.id, ui.filters.tag) + '>' + esc(p.name) + '</option>'; }).join('') +
          '</select>' +
          '<select class="select" data-filter="status"><option value="all">全部状态</option>' +
            '<option value="review" ' + isSelected('review', ui.filters.status) + '>待复习</option>' +
            '<option value="mastered" ' + isSelected('mastered', ui.filters.status) + '>已掌握</option>' +
          '</select>' +
          '<select class="select" data-filter="sort"><option value="new">最近录入</option>' +
            '<option value="old" ' + isSelected('old', ui.filters.sort) + '>最早录入</option>' +
            '<option value="tag" ' + isSelected('tag', ui.filters.sort) + '>按知识点</option>' +
          '</select>' +
        '</div>' +
        '<div id="mistakeList">' + renderMistakeList() + '</div>' +
      '</section>';
  }

  function renderMistakeList() {
    var list = filteredWrongQuestions();
    if (!list.length) {
      return '<div class="empty"><div class="empty-title">没有符合条件的错题</div><div>调整筛选条件，或去拍照录入新错题。</div></div>';
    }
    return '<div class="question-list">' + list.map(function (q) {
      var checked = ui.selectedWrongIds.indexOf(q.id) >= 0;
      return '<div class="question-item">' +
        '<div class="question-top"><div style="flex:1">' +
          '<div style="display:flex;gap:10px;align-items:flex-start">' +
            '<input type="checkbox" data-action="toggle-select-wrong" data-id="' + q.id + '" ' + (checked ? 'checked' : '') + ' style="margin-top:5px">' +
            '<div><div class="question-prompt">' + escMulti(q.prompt) + '</div>' +
            '<div class="question-meta"><span>' + esc(q.semester) + '</span><span>' + esc(q.source || '未标注来源') + '</span><span>' + formatDate(q.createdAt) + '</span></div></div>' +
          '</div>' +
          '<div class="question-answer">' +
            '<div class="answer-block answer-wrong"><span class="answer-label">学生答案</span><div class="answer-value">' + esc(q.studentAnswer || '-') + '</div></div>' +
            '<div class="answer-block answer-right"><span class="answer-label">正确答案</span><div class="answer-value">' + esc(q.correctAnswer || '-') + '</div></div>' +
          '</div>' +
          '<div class="chip-list">' + (q.tags || []).map(function (tag) { return '<span class="chip chip-plain">' + esc(tagName(tag)) + '</span>'; }).join('') + '</div>' +
          (q.note ? '<div class="card-sub" style="margin-top:10px">' + esc(q.note) + '</div>' : '') +
          '<div class="question-actions">' +
            (q.status === 'mastered'
              ? '<button type="button" class="btn btn-ghost btn-sm" data-action="reopen-wrong" data-id="' + q.id + '">重新复习</button>'
              : '<button type="button" class="btn btn-green btn-sm" data-action="mark-mastered" data-id="' + q.id + '">标记掌握</button>') +
            '<button type="button" class="btn btn-light btn-sm" data-action="single-review" data-id="' + q.id + '">针对练习</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-action="delete-wrong" data-id="' + q.id + '">删除</button>' +
          '</div>' +
        '</div>' +
        '<span class="badge ' + (q.status === 'mastered' ? 'badge-mastered' : 'badge-review') + '">' + (q.status === 'mastered' ? '已掌握' : '待复习') + '</span>' +
        '</div></div>';
    }).join('') + '</div>';
  }

  function renderReview() {
    if (!ui.review) return renderReviewSetup();
    if (ui.review.finished) return renderReviewResult();
    return renderReviewStage();
  }

  function renderReviewSetup() {
    var selectedText = ui.selectedWrongIds.length
      ? '已选择 ' + ui.selectedWrongIds.length + ' 道错题，将围绕这些错题的知识点出题。'
      : '不指定错题时，系统优先从最易错的知识点出题。';
    return '' +
      '<div class="page-head"><div><h1 class="page-title">针对性复习</h1><p class="page-desc">规则匹配内置题库，配置 AI 服务后可自动补充新题。</p></div></div>' +
      '<div class="grid grid-2">' +
        '<section class="card request-card"><div class="card-head"><h2 class="card-title">设置本次复习</h2></div>' +
          '<div class="field"><label>知识点范围</label><select class="select" data-review="tag"><option value="all">智能选择薄弱知识点</option>' +
            XMR.KNOWLEDGE_POINTS.map(function (p) { return '<option value="' + p.id + '" ' + isSelected(p.id, ui.reviewTag) + '>' + esc(p.name) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="field"><label>题目数量</label><select class="select" data-review="count">' +
            [3, 5, 8, 10].map(function (n) { return '<option value="' + n + '" ' + isSelected(String(n), String(ui.reviewCount)) + '>' + n + ' 题</option>'; }).join('') +
          '</select></div>' +
          '<div class="notice notice-info">' + esc(selectedText) + '</div>' +
          '<button type="button" class="btn btn-block" data-action="generate-review" ' + (ui.reviewLoading ? 'disabled' : '') + '>' +
            (ui.reviewLoading ? '正在生成…' : '生成复习题') + '</button>' +
        '</section>' +
        '<section class="card"><div class="card-head"><h2 class="card-title">复习说明</h2></div>' +
          '<div class="recommend"><h4>规则 + AI 结合</h4><p>先用错题标签匹配内置题库；题量不足时，可调用已配置的 AI 服务生成同知识点新题。未配置服务时自动补充演示题。</p></div>' +
          '<div class="recommend"><h4>掌握判定</h4><p>同一错题连续答对 2 次会标记为“已掌握”；答错会重新进入待复习。</p></div>' +
          '<div class="recommend"><h4>贴合教材</h4><p>题目按《义务教育教科书（五·四学制）英语 四年级上册》Starter 与 Unit 1—10 编排，解析用中文说明。</p></div>' +
        '</section>' +
      '</div>';
  }

  function renderReviewStage() {
    var review = ui.review;
    var question = review.questions[review.index];
    var progress = Math.round(review.index / review.questions.length * 100);
    var feedback = review.feedback;

    var optionsHtml = '';
    if (question.type === 'choice') {
      optionsHtml = '<div class="option-list">' + question.options.map(function (option, index) {
        var cls = '';
        if (feedback) {
          if (index === question.answer) cls = 'correct';
          else if (index === review.selected) cls = 'wrong';
        } else if (index === review.selected) {
          cls = 'selected';
        }
        return '<button type="button" class="option ' + cls + '" data-action="select-option" data-index="' + index + '" ' + (feedback ? 'disabled' : '') + '>' +
          String.fromCharCode(65 + index) + '. ' + esc(option) + '</button>';
      }).join('') + '</div>' +
        (feedback ? '' : '<div style="margin-top:14px"><button type="button" class="btn" data-action="submit-fill" ' + (review.selected == null ? 'disabled' : '') + '>提交答案</button></div>');
    } else {
      optionsHtml = '<input class="input" data-review-field="fillValue" value="' + esc(review.fillValue || '') + '" placeholder="输入你的答案" ' + (feedback ? 'disabled' : '') + '>' +
        '<div style="margin-top:10px"><button type="button" class="btn" data-action="submit-fill" ' + (feedback ? 'disabled' : '') + '>提交答案</button></div>';
    }

    var feedbackHtml = '';
    if (feedback) {
      feedbackHtml = '<div class="feedback ' + (feedback.correct ? 'feedback-right' : 'feedback-wrong') + '">' +
        '<strong>' + (feedback.correct ? '回答正确' : '再想一想') + '</strong>' +
        '<div>正确答案：' + esc(feedback.correctAnswer) + '</div>' +
        '<div style="margin-top:4px">' + esc(feedback.explanation) + '</div></div>';
    }

    return '' +
      '<div class="review-stage">' +
        '<div class="page-head"><div><h1 class="page-title">复习练习</h1><p class="page-desc">第 ' + (review.index + 1) + ' / ' + review.questions.length + ' 题 · ' + esc(question.source) + '</p></div>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="finish-review">结束本次复习</button></div>' +
        '<div class="progress-line"><div class="progress-track"><div class="progress-fill" style="width:' + progress + '%"></div></div><strong>' + progress + '%</strong></div>' +
        '<section class="card question-card">' +
          '<div class="chip-list" style="margin-bottom:14px">' + (question.tags || []).map(function (tag) { return '<span class="badge badge-blue">' + esc(tagName(tag)) + '</span>'; }).join('') + '</div>' +
          '<div class="stem">' + escMulti(question.prompt) + '</div>' +
          optionsHtml + feedbackHtml +
          '<div class="review-actions">' +
            (feedback ? '<button type="button" class="btn" data-action="next-question">' + (review.index === review.questions.length - 1 ? '查看结果' : '下一题') + '</button>' : '') +
          '</div>' +
        '</section>' +
      '</div>';
  }

  function renderReviewResult() {
    var review = ui.review;
    var correct = review.results.filter(function (result) { return result.correct; }).length;
    var total = review.results.length;
    var accuracy = total ? Math.round(correct / total * 100) : 0;
    return '' +
      '<div class="page-head"><div><h1 class="page-title">复习完成</h1><p class="page-desc">错题掌握状态已更新，可继续巩固薄弱知识点。</p></div></div>' +
      '<section class="card result-hero"><div class="result-score">' + accuracy + '%</div>' +
        '<div class="result-label">答对 ' + correct + ' / ' + total + ' 题</div>' +
        '<div style="margin-top:18px;display:flex;gap:10px;justify-content:center">' +
          '<button type="button" class="btn" data-action="go-review">再练一组</button>' +
          '<button type="button" class="btn btn-light" data-action="nav-tab" data-tab="report">查看学习报告</button>' +
        '</div></section>' +
      '<section class="card"><div class="card-head"><h2 class="card-title">本次作答明细</h2></div>' +
        '<div class="question-list">' + review.results.map(function (result, index) {
          return '<div class="question-item"><div class="question-top"><div>' +
            '<div class="question-prompt">' + (index + 1) + '. ' + escMulti(result.prompt) + '</div>' +
            '<div class="question-meta"><span>你的答案：<strong>' + esc(result.userAnswer) + '</strong></span>' +
            '<span>正确答案：<strong>' + esc(result.correctAnswer) + '</strong></span></div></div>' +
            '<span class="badge ' + (result.correct ? 'badge-mastered' : 'badge-review') + '">' + (result.correct ? '正确' : '需复习') + '</span></div></div>';
        }).join('') + '</div></section>';
  }

  function renderReport() {
    var stats = getStats();
    var weak = getWeakTagStats().slice(0, 6);
    var max = Math.max.apply(null, weak.map(function (item) { return item.open; }).concat([1]));
    var records = state.practiceRecords.slice().reverse().slice(0, 6);

    return '' +
      '<div class="page-head"><div><h1 class="page-title">学习报告</h1><p class="page-desc">用数据看薄弱点，把复习重点放在最需要的地方。</p></div></div>' +
      '<div class="grid grid-4">' +
        statCard('累计错题', stats.total, '全部录入题目', 'stat-blue') +
        statCard('待复习', stats.review, '尚未标记掌握', 'stat-orange') +
        statCard('已掌握', stats.mastered, '连续答对 2 次', 'stat-green') +
        statCard('正确率', stats.accuracy + '%', stats.attempted + ' 次作答', 'stat-purple') +
      '</div>' +
      '<div class="grid grid-2" style="margin-top:18px">' +
        '<section class="card"><div class="card-head"><h2 class="card-title">薄弱知识点</h2><span class="card-sub">未掌握错题数</span></div>' +
          (weak.length ? '<div class="tag-bar">' + weak.map(function (item) {
            return '<div class="tag-row"><div class="tag-name" title="' + esc(item.name) + '">' + esc(item.name) + '</div>' +
              '<div class="bar-track"><div class="bar-fill" style="width:' + Math.round(item.open / max * 100) + '%"></div></div>' +
              '<div class="bar-value">' + item.open + '</div></div>';
          }).join('') + '</div>' : '<div class="empty">暂无薄弱知识点数据</div>') +
        '</section>' +
        '<section class="card"><div class="card-head"><h2 class="card-title">复习建议</h2></div>' +
          (weak.length ? weak.slice(0, 4).map(function (item) {
            return '<div style="padding:9px 0;border-bottom:1px solid var(--line)"><strong>' + esc(item.name) + '</strong>' +
              '<div class="card-sub">' + esc(tagTip(item.id)) + '</div></div>';
          }).join('') : '<div class="empty">录入错题后自动生成建议。</div>') +
        '</section>' +
      '</div>' +
      '<section class="card"><div class="card-head"><h2 class="card-title">最近复习记录</h2><span class="card-sub">最近 ' + records.length + ' 次</span></div>' +
        (records.length ? '<div class="trend-list">' + records.map(function (record) {
          return '<div class="trend-item"><span>' + formatDate(record.date) + '</span>' +
            '<div class="bar-track"><div class="bar-fill green" style="width:' + record.accuracy + '%"></div></div>' +
            '<span>' + record.accuracy + '%</span></div>';
        }).join('') + '</div>' : '<div class="empty">还没有复习记录，先完成一组练习吧。</div>') +
      '</section>';
  }

  function renderSettings() {
    var s = state.settings;
    return '' +
      '<div class="page-head"><div><h1 class="page-title">数据与设置</h1><p class="page-desc">数据保存在本机浏览器；支持备份导出和导入恢复。</p></div></div>' +
      '<div class="settings-section">' +
        '<section class="card"><div class="card-head"><h2 class="card-title">数据管理</h2></div>' +
          '<div class="grid grid-2">' +
            '<button type="button" class="btn btn-light" data-action="export-json">导出完整备份（JSON）</button>' +
            '<button type="button" class="btn btn-light" data-action="open-import" data-kind="json">导入备份（JSON）</button>' +
            '<button type="button" class="btn btn-ghost" data-action="export-csv">导出错题表（CSV）</button>' +
            '<button type="button" class="btn btn-ghost" data-action="open-import" data-kind="csv">导入错题表（CSV）</button>' +
          '</div>' +
          '<div class="recommend"><h4>导入说明</h4><p>JSON 会恢复错题、练习记录和设置；CSV 只追加错题。导入前建议先导出备份。</p></div>' +
          '<div style="margin-top:14px"><button type="button" class="btn btn-danger" data-action="reset-data">清空并恢复示例数据</button></div>' +
        '</section>' +
        '<section class="card"><div class="card-head"><h2 class="card-title">OCR 与 AI 服务</h2></div>' +
          '<div class="field"><label>图片识别模式</label><select class="select" data-setting="ocrMode">' +
            '<option value="demo" ' + isSelected('demo', s.ocrMode) + '>演示模式（无需 Key）</option>' +
            '<option value="custom" ' + isSelected('custom', s.ocrMode) + '>自定义后端代理</option>' +
          '</select></div>' +
          '<div class="field"><label>OCR 服务偏好</label><select class="select" data-setting="ocrProvider">' +
            '<option value="baidu" ' + isSelected('baidu', s.ocrProvider) + '>百度智能云 OCR（推荐）</option>' +
            '<option value="tencent" ' + isSelected('tencent', s.ocrProvider) + '>腾讯云 OCR</option>' +
            '<option value="custom" ' + isSelected('custom', s.ocrProvider) + '>其他服务</option>' +
          '</select></div>' +
          '<div class="field"><label>OCR 代理地址</label><input class="input" data-setting="ocrEndpoint" value="' + esc(s.ocrEndpoint) + '" placeholder="例如 /api/ocr"></div>' +
          '<div class="field"><label>出题模式</label><select class="select" data-setting="aiMode">' +
            '<option value="rules" ' + isSelected('rules', s.aiMode) + '>仅规则 + 内置题库</option>' +
            '<option value="custom" ' + isSelected('custom', s.aiMode) + '>规则 + AI 代理</option>' +
          '</select></div>' +
          '<div class="field"><label>AI 模型偏好</label><select class="select" data-setting="aiProvider">' +
            '<option value="qwen" ' + isSelected('qwen', s.aiProvider) + '>通义千问（推荐）</option>' +
            '<option value="deepseek" ' + isSelected('deepseek', s.aiProvider) + '>DeepSeek</option>' +
            '<option value="custom" ' + isSelected('custom', s.aiProvider) + '>其他模型</option>' +
          '</select></div>' +
          '<div class="field"><label>AI 代理地址</label><input class="input" data-setting="aiEndpoint" value="' + esc(s.aiEndpoint) + '" placeholder="例如 /api/generate"></div>' +
          '<button type="button" class="btn" data-action="save-settings">保存设置</button>' +
          '<div class="recommend"><h4>安全建议</h4><p>不要在网页前端保存 API Key。正式部署请用后端代理转发请求，由服务器保管密钥；当前代理地址留空时应用会自动使用演示模式。</p></div>' +
        '</section>' +
      '</div>';
  }

  function download(filename, content, type) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function handleImportFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var text = String(reader.result);
        if (ui.importKind === 'json') {
          var next = XMR.Store.importJSON(text);
          if (!window.confirm('导入将覆盖当前所有数据，确定继续吗？')) return;
          state = next;
          ui.role = state.settings.role || 'teacher';
          ui.review = null;
          ui.selectedWrongIds = [];
          ui.tab = 'dashboard';
          saveState();
          render();
          toast('导入成功：' + state.wrongQuestions.length + ' 道错题');
        } else {
          var imported = XMR.Store.importWrongCSV(text);
          state.wrongQuestions = imported.concat(state.wrongQuestions);
          saveState();
          render();
          toast('已追加 ' + imported.length + ' 道错题');
        }
      } catch (error) {
        toast('导入失败：' + error.message, true);
      }
    };
    reader.readAsText(file, 'UTF-8');
  }

  function submitAnswer() {
    var review = ui.review;
    if (!review || review.feedback) return;
    var question = review.questions[review.index];
    var userAnswer;
    if (question.type === 'choice') {
      if (review.selected == null) return toast('请先选择一个答案。', true);
      userAnswer = question.options[review.selected];
    } else {
      userAnswer = (review.fillValue || '').trim();
      if (!userAnswer) return toast('请输入答案。', true);
    }
    var correct = question.type === 'choice'
      ? review.selected === question.answer
      : normalizeAnswer(userAnswer) === normalizeAnswer(question.answer);
    var correctAnswer = question.type === 'choice' ? question.options[question.answer] : question.answer;
    review.results.push({
      questionId: question.id,
      prompt: question.prompt,
      tags: question.tags || [],
      userAnswer: userAnswer,
      correctAnswer: correctAnswer,
      correct: correct,
      sourceWrongIds: question.sourceWrongIds || []
    });
    review.feedback = { correct: correct, correctAnswer: correctAnswer, explanation: question.explanation || '' };
    render();
  }

  function completeReview() {
    var review = ui.review;
    var updates = {};
    review.results.forEach(function (result) {
      (result.sourceWrongIds || []).forEach(function (id) {
        if (!updates[id]) updates[id] = { correct: 0, wrong: 0 };
        if (result.correct) updates[id].correct += 1;
        else updates[id].wrong += 1;
      });
    });

    state.wrongQuestions.forEach(function (q) {
      var update = updates[q.id];
      if (!update) return;
      if (update.wrong > 0) {
        q.status = 'review';
        q.correctStreak = 0;
      } else {
        q.correctStreak = (q.correctStreak || 0) + update.correct;
        if (q.correctStreak >= 2) q.status = 'mastered';
      }
    });

    var correct = review.results.filter(function (result) { return result.correct; }).length;
    state.practiceRecords.push({
      id: XMR.Store.uid('p'),
      date: new Date().toISOString(),
      tag: review.tag,
      total: review.results.length,
      correct: correct,
      accuracy: review.results.length ? Math.round(correct / review.results.length * 100) : 0,
      results: review.results
    });
    review.finished = true;
    saveState();
    render();
  }

  async function generateReview() {
    ui.reviewLoading = true;
    render();
    try {
      var questions = await XMR.Services.buildReviewSet(state.wrongQuestions, state.settings, {
        tag: ui.reviewTag,
        count: ui.reviewCount,
        onlyWrongIds: ui.selectedWrongIds.slice()
      });
      questions.forEach(function (question) {
        question.sourceWrongIds = state.wrongQuestions.filter(function (wrong) {
          if (wrong.status === 'mastered') return false;
          return (wrong.tags || []).some(function (tag) { return (question.tags || []).indexOf(tag) >= 0; });
        }).slice(0, 4).map(function (wrong) { return wrong.id; });
      });
      ui.review = {
        questions: questions,
        index: 0,
        selected: null,
        fillValue: '',
        feedback: null,
        results: [],
        tag: ui.reviewTag,
        startedAt: new Date().toISOString(),
        finished: false
      };
      ui.selectedWrongIds = [];
      toast('已生成 ' + questions.length + ' 道复习题');
    } catch (error) {
      toast('生成失败：' + error.message, true);
    } finally {
      ui.reviewLoading = false;
      render();
    }
  }

  async function recognizeImage() {
    if (!ui.imageFile) return toast('请先选择图片。', true);
    ui.recognitionStatus = '正在识别图片，请稍候…';
    ui.recognitionError = '';
    render();
    try {
      var result = await XMR.Services.recognizeQuestion(ui.imageFile, state.settings);
      Object.keys(result).forEach(function (key) {
        if (key !== 'demo') ui.draft[key] = result[key];
      });
      ui.draft.demo = Boolean(result.demo);
      ui.recognitionStatus = result.demo ? '演示识别完成，请核对并修改内容。' : '识别完成，请核对内容。';
      toast('识别完成');
    } catch (error) {
      ui.recognitionError = '识别失败：' + error.message;
      toast('识别失败', true);
    }
    render();
  }

  function saveWrongQuestion() {
    if (!ui.draft.prompt.trim()) return toast('请填写题干。', true);
    if (!ui.draft.tags.length) return toast('请至少选择一个知识点标签。', true);
    var question = XMR.Store.normalizeQuestion(Object.assign({}, ui.draft, {
      id: XMR.Store.uid('w'),
      source: ui.draft.source || '手动录入',
      createdAt: new Date().toISOString(),
      status: 'review',
      correctStreak: 0
    }));
    state.wrongQuestions.unshift(question);
    saveState();
    ui.draft = newDraft();
    ui.imageFile = null;
    ui.imagePreview = '';
    ui.recognitionStatus = '';
    ui.recognitionError = '';
    ui.tab = 'mistakes';
    render();
    toast('错题已保存');
  }

  document.addEventListener('click', async function (event) {
    var target = event.target.closest('[data-action]');
    if (!target) return;
    var action = target.getAttribute('data-action');
    var id = target.getAttribute('data-id');

    if (action === 'nav-tab') {
      ui.tab = target.getAttribute('data-tab');
      render();
    } else if (action === 'go-review') {
      ui.tab = 'review';
      ui.review = null;
      render();
    } else if (action === 'switch-role') {
      ui.role = target.getAttribute('data-role');
      state.settings.role = ui.role;
      ui.tab = ui.role === 'student' ? 'review' : 'dashboard';
      ui.review = null;
      saveState();
      render();
    } else if (action === 'open-image') {
      document.getElementById('imageInput').click();
    } else if (action === 'recognize') {
      await recognizeImage();
    } else if (action === 'clear-draft') {
      ui.draft = newDraft();
      ui.imageFile = null;
      ui.imagePreview = '';
      ui.recognitionStatus = '';
      ui.recognitionError = '';
      render();
    } else if (action === 'toggle-tag') {
      var tag = target.getAttribute('data-tag');
      var index = ui.draft.tags.indexOf(tag);
      if (index >= 0) ui.draft.tags.splice(index, 1);
      else ui.draft.tags.push(tag);
      render();
    } else if (action === 'save-wrong') {
      saveWrongQuestion();
    } else if (action === 'toggle-select-wrong') {
      var selectedIndex = ui.selectedWrongIds.indexOf(id);
      if (selectedIndex >= 0) ui.selectedWrongIds.splice(selectedIndex, 1);
      else ui.selectedWrongIds.push(id);
      render();
    } else if (action === 'mark-mastered') {
      var q1 = state.wrongQuestions.find(function (q) { return q.id === id; });
      if (q1) { q1.status = 'mastered'; q1.correctStreak = 2; }
      saveState(); render(); toast('已标记为掌握');
    } else if (action === 'reopen-wrong') {
      var q2 = state.wrongQuestions.find(function (q) { return q.id === id; });
      if (q2) { q2.status = 'review'; q2.correctStreak = 0; }
      saveState(); render(); toast('已移入待复习');
    } else if (action === 'delete-wrong') {
      if (!window.confirm('确定删除这道错题吗？')) return;
      state.wrongQuestions = state.wrongQuestions.filter(function (q) { return q.id !== id; });
      ui.selectedWrongIds = ui.selectedWrongIds.filter(function (item) { return item !== id; });
      saveState(); render(); toast('错题已删除');
    } else if (action === 'single-review') {
      ui.selectedWrongIds = [id];
      ui.tab = 'review';
      render();
      toast('已选择 1 道错题，点击生成复习题');
    } else if (action === 'batch-review') {
      ui.tab = 'review';
      render();
    } else if (action === 'generate-review') {
      await generateReview();
    } else if (action === 'select-option') {
      ui.review.selected = Number(target.getAttribute('data-index'));
      ui.review.feedback = null;
      render();
    } else if (action === 'submit-fill') {
      submitAnswer();
    } else if (action === 'next-question') {
      if (!ui.review.feedback) return;
      ui.review.index += 1;
      if (ui.review.index >= ui.review.questions.length) completeReview();
      else {
        ui.review.selected = null;
        ui.review.fillValue = '';
        ui.review.feedback = null;
        render();
      }
    } else if (action === 'finish-review') {
      if (ui.review.results.length < ui.review.questions.length) {
        var startIndex = ui.review.results.length;
        var remaining = ui.review.questions.length - startIndex;
        for (var i = 0; i < remaining; i++) {
          var q = ui.review.questions[startIndex + i];
          ui.review.results.push({
            questionId: q.id, prompt: q.prompt, tags: q.tags || [],
            userAnswer: '未作答',
            correctAnswer: q.type === 'choice' ? q.options[q.answer] : q.answer,
            correct: false,
            sourceWrongIds: q.sourceWrongIds || []
          });
        }
      }
      completeReview();
    } else if (action === 'export-json') {
      download('英语错题巩固站-备份-' + Date.now() + '.json', XMR.Store.exportJSON(state), 'application/json');
      toast('已导出 JSON 备份');
    } else if (action === 'export-csv') {
      download('英语错题表-' + Date.now() + '.csv', XMR.Store.exportWrongCSV(state), 'text/csv;charset=utf-8');
      toast('已导出错题 CSV');
    } else if (action === 'open-import') {
      ui.importKind = target.getAttribute('data-kind') || 'json';
      document.getElementById('importInput').click();
    } else if (action === 'reset-data') {
      if (!window.confirm('确定清空当前数据并恢复示例数据吗？')) return;
      state = XMR.Store.reset();
      saveState();
      ui.role = state.settings.role;
      ui.tab = 'dashboard';
      ui.draft = newDraft();
      ui.review = null;
      ui.selectedWrongIds = [];
      render();
      toast('已恢复示例数据');
    } else if (action === 'save-settings') {
      document.querySelectorAll('[data-setting]').forEach(function (input) {
        state.settings[input.getAttribute('data-setting')] = input.value;
      });
      saveState();
      render();
      toast('设置已保存');
    }
  });

  document.addEventListener('input', function (event) {
    var field = event.target.getAttribute('data-field');
    if (field) {
      ui.draft[field] = event.target.value;
      return;
    }
    var filter = event.target.getAttribute('data-filter');
    if (filter) {
      ui.filters[filter] = event.target.value;
      var list = document.getElementById('mistakeList');
      if (list) list.innerHTML = renderMistakeList();
      return;
    }
    var reviewField = event.target.getAttribute('data-review-field');
    if (reviewField && ui.review) {
      ui.review[reviewField] = event.target.value;
    }
  });

  document.addEventListener('change', function (event) {
    var target = event.target;
    if (target.id === 'imageInput') {
      var file = target.files && target.files[0];
      if (!file) return;
      ui.imageFile = file;
      ui.recognitionError = '';
      var reader = new FileReader();
      reader.onload = function () {
        ui.imagePreview = String(reader.result);
        render();
      };
      reader.readAsDataURL(file);
      return;
    }
    if (target.id === 'importInput') {
      handleImportFile(target.files && target.files[0]);
      target.value = '';
      return;
    }
    var filter = target.getAttribute('data-filter');
    if (filter) {
      ui.filters[filter] = target.value;
      var list = document.getElementById('mistakeList');
      if (list) list.innerHTML = renderMistakeList();
      return;
    }
    var reviewOption = target.getAttribute('data-review');
    if (reviewOption) {
      if (reviewOption === 'count') ui.reviewCount = Number(target.value);
      else ui.reviewTag = target.value;
      return;
    }
    var setting = target.getAttribute('data-setting');
    if (setting) {
      state.settings[setting] = target.value;
      saveState();
    }
  });

  render();
})();
