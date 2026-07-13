/*
 * GrowthPoint 商談デモ ストーリーレイヤー - 進行エンジン
 * story-script.js のステップ配列を進行させ、
 * ・GP画面のルーターへの遷移指示
 * ・スポットライトの表示
 * ・トークパネル/クロージング画面の描画
 * ・「対象要素以外はクリックできない」制御
 * を束ねる。GP側の既存ファイルは一切変更しない。
 */
(function () {
  "use strict";

  var STEPS = window.STORY_SCRIPT.steps;
  var ACTS_BY_ID = {};
  window.STORY_SCRIPT.acts.forEach(function (a) {
    ACTS_BY_ID[a.id] = a;
  });

  var awaitingStep = null; // 画面遷移待ちのステップ（MutationObserverが解決する）
  var fallbackTimer = null;
  var active = false;

  function getCurrentRoute() {
    var hash = window.location.hash || "";
    var m = hash.match(/^#\/([a-z0-9-]+)/i);
    return m ? m[1] : "";
  }

  function getStepIndex() {
    return window.GPStoryState.get().currentIndex;
  }

  function getCurrentStep() {
    return STEPS[getStepIndex()];
  }

  function resolveHighlightEl(step) {
    if (!step || !step.highlightDemoId) return null;
    return document.querySelector('[data-demo-id="' + step.highlightDemoId + '"]');
  }

  // ------------------------------------------------------------------
  // 画面再描画の検知（MutationObserver。router.js には一切手を入れない）
  // ------------------------------------------------------------------
  var mainContentEl = null;
  var observer = null;

  function setupObserver() {
    mainContentEl = document.getElementById("gp-main-content");
    if (!mainContentEl || !window.MutationObserver) return;
    observer = new MutationObserver(function () {
      if (!awaitingStep) return;
      var step = awaitingStep;
      awaitingStep = null;
      window.clearTimeout(fallbackTimer);
      window.requestAnimationFrame(function () {
        activateStepVisuals(step);
      });
    });
    observer.observe(mainContentEl, { childList: true, subtree: false });
  }

  // ------------------------------------------------------------------
  // ステップの表示反映
  // ------------------------------------------------------------------
  function activateStepVisuals(step) {
    var index = STEPS.indexOf(step);
    var act = ACTS_BY_ID[step.actId];
    var hotLeadActIndex = actIndexOf(window.STORY_SCRIPT.meta.hotLeadFromActId);
    var currentActIndex = actIndexOf(step.actId);

    if (step.screen === "__closing__") {
      window.GPSpotlight.hide();
      window.GPStoryClosing.render(step, { onRestart: restart });
      window.GPStoryPanel.render(step, {
        index: index + 1,
        total: STEPS.length,
        actLabel: act ? act.label : "",
        isFirst: index === 0,
        isClosing: true,
        showHotLead: false,
        hotLeadText: ""
      });
      return;
    }
    window.GPStoryClosing.hide();

    window.GPStoryPanel.render(step, {
      index: index + 1,
      total: STEPS.length,
      actLabel: act ? act.label : "",
      isFirst: index === 0,
      isLast: index === STEPS.length - 1,
      showHotLead: currentActIndex >= hotLeadActIndex && hotLeadActIndex >= 0,
      hotLeadText: window.STORY_SCRIPT.meta.hotLeadHint
    });

    var el = resolveHighlightEl(step);
    if (el) {
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      window.GPSpotlight.show(el, {
        label: step.advanceOn === "click-highlight" ? "ここをクリック" : null
      });
      if (step.advanceOn === "click-highlight") {
        el.addEventListener("click", onHighlightClicked, { once: true });
      }
    } else {
      if (step.highlightDemoId) {
        // 想定していた要素が見つからない場合は警告のみ出し、パネル進行は止めない
        window.console && window.console.warn && window.console.warn("story-layer: highlight要素が見つかりません: " + step.highlightDemoId);
      }
      window.GPSpotlight.hide();
    }
  }

  function actIndexOf(actId) {
    for (var i = 0; i < window.STORY_SCRIPT.acts.length; i++) {
      if (window.STORY_SCRIPT.acts[i].id === actId) return i;
    }
    return -1;
  }

  function onHighlightClicked() {
    // 実際のクリック動作（画面遷移・モーダル開閉等）が先に走るのを待ってから進める
    window.setTimeout(function () {
      next();
    }, 60);
  }

  // ------------------------------------------------------------------
  // ステップ遷移
  // ------------------------------------------------------------------
  function goToStep(index) {
    if (index < 0 || index >= STEPS.length) return;
    var step = STEPS[index];
    window.GPStoryState.setIndex(index);

    if (step.screen === "__closing__") {
      window.clearTimeout(fallbackTimer);
      awaitingStep = null;
      activateStepVisuals(step);
      return;
    }

    var currentRoute = getCurrentRoute();
    if (step.screen !== currentRoute) {
      awaitingStep = step;
      window.GPMock.router.go(step.screen);
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(function () {
        if (awaitingStep === step) {
          awaitingStep = null;
          activateStepVisuals(step);
        }
      }, 300);
    } else {
      activateStepVisuals(step);
    }
  }

  function next() {
    var idx = getStepIndex();
    if (idx < STEPS.length - 1) {
      goToStep(idx + 1);
    }
  }

  function prev() {
    var idx = getStepIndex();
    if (idx > 0) {
      goToStep(idx - 1);
    }
  }

  function restart() {
    window.GPStoryState.reset();
    window.GPStoryClosing.hide();
    goToStep(0);
  }

  function addFreeNote(text) {
    window.GPStoryState.addFreeNote(text);
  }

  // ------------------------------------------------------------------
  // クリック制御: ハイライト対象とパネル以外のクリックは全てブロックする
  // 「営業が迷子にならないこと」を最優先するための安全側の実装。
  // ------------------------------------------------------------------
  function onDocumentClickCapture(e) {
    if (!active) return;
    if (e.target.closest("#story-panel")) return;
    if (e.target.closest("#story-note-modal")) return;
    if (e.target.closest("#story-closing-overlay")) return;

    var step = getCurrentStep();
    if (!step || step.screen === "__closing__") return;

    var highlightEl = resolveHighlightEl(step);
    if (highlightEl && (highlightEl === e.target || highlightEl.contains(e.target))) {
      return; // 許可
    }

    // それ以外は全てブロック（誤クリックで壊れないことを最優先）
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (highlightEl) {
      window.GPSpotlight.nudge();
    }
  }

  // ------------------------------------------------------------------
  // 起動
  // ------------------------------------------------------------------
  function start() {
    setupObserver();
    window.GPStoryPanel.init({
      onNext: next,
      onPrev: prev,
      onRestart: restart,
      onAddNote: addFreeNote
    });
    document.addEventListener("click", onDocumentClickCapture, true);
    document.body.classList.add("story-active");
    active = true;
    goToStep(getStepIndex());
  }

  window.GPStoryEngine = {
    start: start,
    next: next,
    prev: prev,
    restart: restart
  };
})();
