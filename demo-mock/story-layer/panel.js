/*
 * GrowthPoint 商談デモ ストーリーレイヤー - トークパネル
 * 画面右側に固定表示する、営業だけが見るカンペ。
 * 顧客の画面共有にも映る前提のため、自然な言葉遣いを保つ。
 */
(function () {
  "use strict";

  var util = window.GPMock.util;
  var panelEl = null;
  var callbacks = {};
  var minimized = false;

  function esc(s) {
    return util ? util.escapeHtml(s) : String(s || "");
  }

  function ensureEl() {
    if (panelEl) return;
    panelEl = document.createElement("div");
    panelEl.id = "story-panel";
    panelEl.innerHTML =
      '<div id="story-panel-header">' +
      '  <div id="story-panel-progress">' +
      '    <span id="story-panel-act"></span>' +
      '    <span id="story-panel-step-count"></span>' +
      "  </div>" +
      '  <button type="button" id="story-panel-minimize" title="パネルを小さくする" aria-label="パネルを小さくする">‹</button>' +
      "</div>" +
      '<div id="story-panel-body"></div>' +
      '<div id="story-panel-footer">' +
      '  <button type="button" id="story-panel-note-btn">📝 持ち帰りメモ</button>' +
      '  <div id="story-panel-nav">' +
      '    <button type="button" id="story-panel-prev">← 戻る</button>' +
      '    <button type="button" id="story-panel-next">次へ →</button>' +
      "  </div>" +
      '  <button type="button" id="story-panel-restart">中断して最初に戻る</button>' +
      "</div>" +
      '<div id="story-note-modal">' +
      '  <div id="story-note-modal-box">' +
      '    <p id="story-note-modal-title">持ち帰りメモ</p>' +
      '    <p id="story-note-modal-hint">台本にない質問が出たときの自由記述。クロージング画面の一覧に合流します。</p>' +
      '    <textarea id="story-note-modal-input" rows="4" placeholder="例）来期は研修予算が倍増予定とのこと"></textarea>' +
      '    <div id="story-note-modal-actions">' +
      '      <button type="button" id="story-note-modal-cancel">閉じる</button>' +
      '      <button type="button" id="story-note-modal-save">保存する</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(panelEl);

    panelEl.querySelector("#story-panel-minimize").addEventListener("click", toggleMinimize);
    panelEl.querySelector("#story-panel-prev").addEventListener("click", function () {
      if (callbacks.onPrev) callbacks.onPrev();
    });
    panelEl.querySelector("#story-panel-next").addEventListener("click", function () {
      if (callbacks.onNext) callbacks.onNext();
    });
    panelEl.querySelector("#story-panel-restart").addEventListener("click", function () {
      if (window.confirm("進行中の内容をリセットして最初の画面に戻ります。よろしいですか？")) {
        if (callbacks.onRestart) callbacks.onRestart();
      }
    });

    var noteModal = panelEl.querySelector("#story-note-modal");
    var noteInput = panelEl.querySelector("#story-note-modal-input");
    panelEl.querySelector("#story-panel-note-btn").addEventListener("click", function () {
      noteModal.classList.add("is-open");
      noteInput.value = "";
      noteInput.focus();
    });
    panelEl.querySelector("#story-note-modal-cancel").addEventListener("click", function () {
      noteModal.classList.remove("is-open");
    });
    panelEl.querySelector("#story-note-modal-save").addEventListener("click", function () {
      if (callbacks.onAddNote) callbacks.onAddNote(noteInput.value);
      noteModal.classList.remove("is-open");
    });
  }

  function toggleMinimize() {
    minimized = !minimized;
    panelEl.classList.toggle("story-panel--minimized", minimized);
    document.body.classList.toggle("story-panel-minimized", minimized);
    panelEl.querySelector("#story-panel-minimize").textContent = minimized ? "›" : "‹";
    window.GPSpotlight && window.GPSpotlight.reposition();
  }

  function init(cb) {
    callbacks = cb || {};
    ensureEl();
  }

  function render(step, meta) {
    ensureEl();
    panelEl.querySelector("#story-panel-act").textContent = meta.actLabel;
    panelEl.querySelector("#story-panel-step-count").textContent = "ステップ " + meta.index + " / " + meta.total;

    var bodyHtml = "";

    if (meta.isClosing) {
      bodyHtml =
        '<div class="story-panel-block story-panel-block--seeing">' +
        '<p class="story-panel-block-title">クロージング画面を表示中</p>' +
        '<p class="story-panel-block-text">左側の画面でヒアリング回答の確認・コピーができます。前のステップに戻る場合は「戻る」を押してください。</p>' +
        "</div>";
      panelEl.querySelector("#story-panel-body").innerHTML = bodyHtml;
      var prevBtnC = panelEl.querySelector("#story-panel-prev");
      prevBtnC.disabled = false;
      var nextBtnC = panelEl.querySelector("#story-panel-next");
      nextBtnC.textContent = "クロージング中";
      nextBtnC.disabled = true;
      return;
    }

    if (step.seeing) {
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--seeing">' +
        '<p class="story-panel-block-title">この画面で見せているもの</p>' +
        '<p class="story-panel-block-text">' + esc(step.seeing) + "</p>" +
        "</div>";
    }

    bodyHtml +=
      '<div class="story-panel-block story-panel-block--talk">' +
      '<p class="story-panel-block-title">伝えること（トーク）</p>' +
      '<p class="story-panel-block-text">' + esc(step.talk) + "</p>" +
      "</div>";

    if (step.ask) {
      var savedAnswer = window.GPStoryState.getAnswer(step.id);
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--ask">' +
        '<p class="story-panel-block-title">聞くこと（ヒアリング）</p>' +
        '<p class="story-panel-block-text">' + esc(step.ask) + "</p>" +
        '<textarea class="story-panel-answer-input" id="story-answer-' + esc(step.id) + '" rows="3" placeholder="回答をメモ...">' + esc(savedAnswer) + "</textarea>" +
        "</div>";
    }

    if (step.dont) {
      bodyHtml +=
        '<div class="story-panel-block story-panel-block--dont">' +
        '<p class="story-panel-block-title">やってはいけない</p>' +
        '<p class="story-panel-block-text">' + esc(step.dont) + "</p>" +
        "</div>";
    }

    if (meta.showHotLead) {
      bodyHtml += '<div class="story-panel-hotlead">' + esc(meta.hotLeadText) + "</div>";
    }

    panelEl.querySelector("#story-panel-body").innerHTML = bodyHtml;

    if (step.ask) {
      var inputEl = panelEl.querySelector("#story-answer-" + cssEscape(step.id));
      if (inputEl) {
        inputEl.addEventListener("input", function () {
          window.GPStoryState.setAnswer(step.id, inputEl.value);
        });
      }
    }

    var prevBtn = panelEl.querySelector("#story-panel-prev");
    prevBtn.disabled = !!meta.isFirst;
    var nextBtn = panelEl.querySelector("#story-panel-next");
    nextBtn.textContent = meta.isLast ? "クロージングへ →" : "次へ →";
  }

  // data-demo-id等に使う文字列はCSS的に問題ない範囲だが、念のため簡易エスケープ
  function cssEscape(s) {
    return String(s).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  window.GPStoryPanel = {
    init: init,
    render: render,
    getEl: function () {
      ensureEl();
      return panelEl;
    }
  };
})();
