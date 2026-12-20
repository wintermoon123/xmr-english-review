window.XMR = window.XMR || {};

(function () {
  function delay(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function readFileAsDataURL(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result)); };
      reader.onerror = function () { reject(new Error('读取图片失败。')); };
      reader.readAsDataURL(file);
    });
  }

  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
    return arr;
  }

  function unique(list) {
    return Array.from(new Set(list.filter(Boolean)));
  }

  function firstValue(obj, keys) {
    for (var i = 0; i < keys.length; i++) {
      if (obj && obj[keys[i]] !== undefined && obj[keys[i]] !== null && obj[keys[i]] !== '') {
        return obj[keys[i]];
      }
    }
    return '';
  }

  function normalizeOcrResult(data) {
    if (!data || typeof data !== 'object') return null;
    var prompt = String(firstValue(data, ['prompt', 'question', 'text', 'content', '题干', '题目']) || '').trim();
    if (!prompt) return null;
    var tags = data.tags || data.tag || data.knowledgePoints || [];
    if (typeof tags === 'string') tags = tags.split(/[|、,，\s]+/);
    return {
      prompt: prompt,
      studentAnswer: String(firstValue(data, ['studentAnswer', 'student_answer', 'wrongAnswer', '学生答案', '错误答案']) || '').trim(),
      correctAnswer: String(firstValue(data, ['correctAnswer', 'correct_answer', 'rightAnswer', '正确答案']) || '').trim(),
      reason: String(firstValue(data, ['reason', '错误原因', '原因']) || '语法句型').trim(),
      tags: unique(Array.isArray(tags) ? tags.map(String) : []),
      semester: String(firstValue(data, ['semester', '学期']) || '4A上').indexOf('下') >= 0 ? '4A下' : '4A上',
      source: String(firstValue(data, ['source', '来源']) || '拍照识别'),
      note: String(firstValue(data, ['note', '备注']) || ''),
      demo: Boolean(data.demo)
    };
  }

  async function recognizeQuestion(file, settings) {
    if (!file) throw new Error('请先选择一张错题图片。');
    if (settings.ocrMode === 'custom' && settings.ocrEndpoint) {
      var image = await readFileAsDataURL(file);
      var response = await fetch(settings.ocrEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: image,
          grade: '四年级',
          textbook: '义务教育教科书（五·四学制）英语四年级上册'
        })
      });
      var payload = await response.json().catch(function () { return {}; });
      if (!response.ok) throw new Error(payload.error || ('OCR 服务返回 ' + response.status));
      var result = normalizeOcrResult(payload);
      if (!result) throw new Error('OCR 服务未返回可识别的题干。');
      return result;
    }

    await delay(900);
    var samples = XMR.DEMO_OCR_SAMPLES;
    var index = Math.floor(Math.random() * samples.length);
    return Object.assign({}, samples[index], { demo: true });
  }

  function normalizeGeneratedQuestion(item, index) {
    if (!item || typeof item !== 'object') return null;
    var type = item.type === 'fill' ? 'fill' : 'choice';
    var prompt = String(firstValue(item, ['prompt', 'question', '题干', '题目']) || '').trim();
    if (!prompt) return null;
    var options = Array.isArray(item.options) ? item.options.map(String) : [];
    var answer = firstValue(item, ['answer', 'correctAnswer', '答案']);
    if (type === 'choice') {
      if (options.length < 2) return null;
      if (typeof answer === 'string' && /^[A-Da-d]$/.test(answer.trim())) {
        answer = answer.toUpperCase().charCodeAt(0) - 65;
      } else {
        answer = Number(answer);
      }
      if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
    } else {
      answer = String(answer || '').trim();
      if (!answer) return null;
    }
    var tags = item.tags || item.tag || [];
    if (typeof tags === 'string') tags = tags.split(/[|、,，\s]+/);
    return {
      id: item.id || ('ai-' + Date.now() + '-' + index),
      tags: unique(Array.isArray(tags) ? tags.map(String) : []),
      type: type,
      prompt: prompt,
      options: options,
      answer: answer,
      explanation: String(firstValue(item, ['explanation', '解析', '说明']) || 'AI 生成题，请结合知识点核对。'),
      difficulty: Number(item.difficulty || 2),
      source: 'AI生成'
    };
  }

  async function requestAiQuestions(payload, settings) {
    if (settings.aiMode !== 'custom' || !settings.aiEndpoint) return [];
    var response = await fetch(settings.aiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('AI 服务返回 ' + response.status);
    var data = await response.json();
    var list = Array.isArray(data) ? data : (data.questions || data.items || data.data || []);
    if (!Array.isArray(list)) return [];
    return list.map(normalizeGeneratedQuestion).filter(Boolean);
  }

  function weakTagsFrom(wrongQuestions, limit) {
    var counts = {};
    wrongQuestions.forEach(function (q) {
      if (q.status === 'mastered') return;
      (q.tags || []).forEach(function (tag) { counts[tag] = (counts[tag] || 0) + 1; });
    });
    return Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, limit || 3);
  }

  async function buildReviewSet(wrongQuestions, settings, options) {
    var count = options.count || 5;
    var onlyWrongIds = options.onlyWrongIds || [];
    var selectedTag = options.tag || 'all';
    var targetTags = [];

    if (onlyWrongIds.length) {
      var selected = wrongQuestions.filter(function (q) { return onlyWrongIds.indexOf(q.id) >= 0; });
      targetTags = unique(selected.reduce(function (acc, q) { return acc.concat(q.tags || []); }, []));
    } else if (selectedTag !== 'all') {
      targetTags = [selectedTag];
    } else {
      targetTags = weakTagsFrom(wrongQuestions, 2);
    }
    if (!targetTags.length) targetTags = [XMR.KNOWLEDGE_POINTS[0].id];

    var matched = XMR.QUESTION_BANK.filter(function (q) {
      return q.tags.some(function (tag) { return targetTags.indexOf(tag) >= 0; });
    });
    var other = XMR.QUESTION_BANK.filter(function (q) {
      return matched.indexOf(q) < 0;
    });

    var questions = shuffle(matched).slice(0, count).map(function (q) {
      return Object.assign({}, q, { source: '内置题库', sourceTags: targetTags });
    });

    var missing = count - questions.length;
    if (missing > 0 && settings.aiMode === 'custom' && settings.aiEndpoint) {
      try {
        var generated = await requestAiQuestions({
          grade: '四年级',
          textbook: '义务教育教科书（五·四学制）英语四年级上册',
          knowledgePoints: targetTags,
          wrongQuestions: wrongQuestions.filter(function (q) {
            return (q.tags || []).some(function (tag) { return targetTags.indexOf(tag) >= 0; });
          }).slice(0, 5),
          count: missing,
          requirements: '生成适合上海四年级学生的选择题或填空题，附简短中文解析。'
        }, settings);
        questions = questions.concat(generated.slice(0, missing));
      } catch (error) {
        console.warn('AI 出题失败，已回退内置题库。', error);
      }
    }

    missing = count - questions.length;
    if (missing > 0) {
      questions = questions.concat(shuffle(other).slice(0, missing).map(function (q) {
        return Object.assign({}, q, { source: '演示补充', sourceTags: targetTags });
      }));
    }

    return shuffle(questions).slice(0, count);
  }

  XMR.Services = {
    delay: delay,
    shuffle: shuffle,
    unique: unique,
    recognizeQuestion: recognizeQuestion,
    buildReviewSet: buildReviewSet,
    weakTagsFrom: weakTagsFrom
  };
})();
