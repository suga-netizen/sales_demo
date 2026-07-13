/*
 * GrowthPoint 商談デモ ストーリー台本（第2段階）
 * ============================================================
 * 【このファイルだけを編集すれば商談の中身を変えられます】
 * エンジニア以外（CS担当）が触ることを想定しています。
 * 順序・トーク文言・ヒアリング設問はすべてここに集約されています。
 * 画面のロジック（story-layer/engine.js 等）やGP側の画面コードには、
 * 台本の文言を直書きしないでください。
 *
 * 各ステップのフィールド:
 *   id              : ステップの一意なID
 *   actId           : 所属する「幕」のID（下の acts 配列に対応）
 *   stepLabel       : パネル上部に出す短いラベル
 *   screen          : このステップで表示するGP画面のルート名
 *                      （"__closing__" は特別値＝クロージング専用画面）
 *   highlightDemoId : ハイライトする要素の data-demo-id。null なら
 *                      ハイライトなし（解説のみのステップ）
 *   seeing          : 【この画面で見せているもの】（省略可）
 *   talk            : 【伝えること（トーク）】顧客に話す内容
 *   ask             : 【聞くこと（ヒアリング）】質問文。無ければ null
 *   dont            : 【やってはいけない】地雷。無ければ null
 *   advanceOn       : "click-highlight" | "next-button"
 *                      → ヒントの見せ方だけを左右する（進行はどちらでも
 *                        パネルの「次へ」で必ず可能）
 *
 * 【重要な注意】
 * ステップ[6]「結果が勝手に集まっている（テスト・アンケート結果画面）」は、
 * 第1段階のモックで該当画面（本番の ContentResult/Test 相当）を作らなかった
 * ため、今回は実装していません。将来 11画面目として当該画面を追加した際は、
 * act3-step5f の直後あたりにこの幕を復活させる想定です（仮文言はこの
 * ファイルの末尾コメントに残してあります）。
 * ============================================================
 */
(function () {
  "use strict";

  var acts = [
    { id: "act0", label: "導入" },
    { id: "act1", label: "第1幕 結果から見せる" },
    { id: "act2", label: "第2幕 裏側を見せる" },
    { id: "act3", label: "第3幕 資産を見せる" },
    { id: "closing", label: "クロージング" }
  ];

  var steps = [
    // ---------------------------------------------------------- 導入
    {
      id: "intro",
      actId: "act0",
      stepLabel: "導入",
      screen: "learning-top",
      highlightDemoId: null,
      seeing: "受講者トップ画面",
      talk: "資料でご説明した内容を、実際の画面でお見せします。これは架空の会社ですが、実際に研修を1本回し終えた後のデータが入っています。",
      ask: null,
      dont: "「御社の事例ですか」と聞かれたら、架空だと即答する。",
      advanceOn: "next-button"
    },

    // ---------------------------------------------------- 第1幕 結果から見せる
    {
      id: "act1-step1",
      actId: "act1",
      stepLabel: "受講者に届いた画面",
      screen: "course-detail",
      highlightDemoId: "course-detail-contents",
      seeing: "学習中のコース詳細（事前課題・研修・アンケートの並び）",
      talk: "まず社員さんにはこう届きます。メールのリンクを開くとこの画面。上から順にやるだけです。事前課題の動画、テスト、当日の集合研修、その後のアンケート。研修の「前後」がひとつながりで届くのがGPの一番の特徴です。前が終わらないと次に進めないので「事前課題やってない人がいる」が起きません。期限を過ぎると赤くなって本人に自動でリマインドが飛びます。",
      ask: "今、事前課題の催促って誰がやってますか？",
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act1-step2",
      actId: "act1",
      stepLabel: "受講者の学習履歴",
      screen: "learning-history",
      highlightDemoId: "learning-history-keywords",
      seeing: "あなたの学習履歴",
      talk: "受けた本人には、学んだことが「学習ワード」として残っていきます。研修は受けて終わりになりがちですが、自分が何を学んだかがキャリアの記録として残る。ここは後でもう一度出てきます。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },

    // ---------------------------------------------------- 第2幕 裏側を見せる
    {
      id: "act2-step3a",
      actId: "act2",
      stepLabel: "3ステップで配信（①基本情報）",
      screen: "studyplan-step1",
      highlightDemoId: "studyplan-step1-panel",
      seeing: "配信計画を作成 STEP1 基本情報",
      talk: "では、今の画面を社員に届けるために人事がやったのは、この3ステップだけです。まず①配信グループ名を入力します。",
      ask: null,
      dont: null,
      advanceOn: "click-highlight"
    },
    {
      id: "act2-step3b",
      actId: "act2",
      stepLabel: "3ステップで配信（②コース登録）",
      screen: "studyplan-step2",
      highlightDemoId: "step2-open-modal",
      seeing: "配信計画を作成 STEP2 コース登録",
      talk: "②配るコースを選びます。弊社の研修はマーケットから選ぶだけです。",
      ask: null,
      dont: "コンテンツ作成画面には迷い込まない。IEC研修はSTEP3から始められる。作る手間は今日は見せない。",
      advanceOn: "click-highlight"
    },
    {
      id: "act2-step3c",
      actId: "act2",
      stepLabel: "3ステップで配信（③配信設定）",
      screen: "studyplan-step3",
      highlightDemoId: "step3-section-1007",
      seeing: "配信計画を作成 STEP3 配信設定",
      talk: "③期日と、研修当日の日時・会場・講師を入れます。以上です。期日を入れておけば案内もリマインドも自動で飛びます。手動のメール作業はゼロになります。",
      ask: "今、研修1本あたりの案内メールや出欠の取りまとめって、どのくらい時間かかってますか？",
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act2-step4a",
      actId: "act2",
      stepLabel: "対象者を選ぶ（ユーザーを選択）",
      screen: "member-setting",
      highlightDemoId: "member-setting-open-modal",
      seeing: "配信対象ユーザーを設定",
      talk: "対象者は登録済みの社員から選ぶだけです。",
      ask: null,
      dont: null,
      advanceOn: "click-highlight"
    },
    {
      id: "act2-step4b",
      actId: "act2",
      stepLabel: "対象者を選ぶ（部門で絞る）",
      screen: "member-setting",
      highlightDemoId: "member-setting-search-dept",
      seeing: "配信対象ユーザーを設定（ユーザー選択モーダル）",
      talk: "部門や入社年で絞れます。Excelで名簿を作り直す必要はありません。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act2-step4c",
      actId: "act2",
      stepLabel: "対象者を選ぶ（一括選択）",
      screen: "member-setting",
      highlightDemoId: "member-setting-bulk-toggle",
      seeing: "配信対象ユーザーを設定（ユーザー選択モーダル）",
      talk: "最初に一度社員リストを入れていただければ、あとはずっとここから選ぶだけです。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },

    // ---------------------------------------------------- 第3幕 資産を見せる
    {
      id: "act3-step5a",
      actId: "act3",
      stepLabel: "配信を管理する（研修予定）",
      screen: "delivery-history-top",
      highlightDemoId: "delivery-history-top-seminar-schedule",
      seeing: "配信を管理する（ダッシュボード）",
      talk: "配信したあとはこの画面がすべてです。直近の研修予定がここに一覧で出てきます。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act3-step5b",
      actId: "act3",
      stepLabel: "配信を管理する（グループ詳細へ）",
      screen: "delivery-history-top",
      highlightDemoId: "delivery-history-top-group-row",
      seeing: "配信を管理する（ダッシュボード）",
      talk: "配信グループをクリックすると詳細が見られます。",
      ask: null,
      dont: null,
      advanceOn: "click-highlight"
    },
    {
      id: "act3-step5c",
      actId: "act3",
      stepLabel: "配信を管理する（コンテンツ詳細へ）",
      screen: "delivery-history-detail",
      highlightDemoId: "delivery-history-detail-section-action",
      seeing: "配信グループ詳細",
      talk: "コンテンツごとの詳細もワンクリックで確認できます。",
      ask: null,
      dont: null,
      advanceOn: "click-highlight"
    },
    {
      id: "act3-step5d",
      actId: "act3",
      stepLabel: "受講状況が一目でわかる",
      screen: "content-status-detail",
      highlightDemoId: "content-status-detail-ring",
      seeing: "コンテンツ受講状況",
      talk: "誰が終わって誰が終わってないか、ここで一目でわかります。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act3-step5e",
      actId: "act3",
      stepLabel: "遅延者だけ抽出",
      screen: "content-status-detail",
      highlightDemoId: "content-status-detail-only-delayed",
      seeing: "コンテンツ受講状況",
      talk: "遅延者だけを抽出して表示することもできます。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act3-step5f",
      actId: "act3",
      stepLabel: "当日の出欠",
      screen: "content-status-detail",
      highlightDemoId: null,
      seeing: "コンテンツ受講状況",
      talk: "当日の出欠は、この出席コードを会場で伝えるだけで完了します。紙の名簿も受付の行列もなくなります。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act3-step7a",
      actId: "act3",
      stepLabel: "組織の資産になる学習ワード",
      screen: "org-learning-history",
      highlightDemoId: "org-history-keyword-list",
      seeing: "組織の学習履歴",
      talk: "さっき個人に溜まっていた学習ワードが、会社全体でこう見えるようになります。どの部署が何を学んでいるか、組織にどんな力が溜まってきているか。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },
    {
      id: "act3-step7b",
      actId: "act3",
      stepLabel: "研修が会社の資産になる ★クライマックス",
      screen: "org-learning-history",
      highlightDemoId: "org-history-donut",
      seeing: "組織の学習履歴",
      talk: "研修はやった瞬間が一番盛り上がって半年後には何も残らないことが多いですが、GPを使うと研修が点で終わらず、線になって、会社の資産として残ります。上司も部下が何を学んだか見えるので支援や評価がしやすくなる。これが「管理の時間をゼロに、教育効果を最大に」の意味です。",
      ask: null,
      dont: null,
      advanceOn: "next-button"
    },

    // ---------------------------------------------------- クロージング
    {
      id: "closing",
      actId: "closing",
      stepLabel: "クロージング",
      screen: "__closing__",
      highlightDemoId: null,
      seeing: null,
      talk: "今日お見せしたのは架空の会社の画面です。次は御社の実際の研修で、この画面を一緒に作ってみませんか。弊社のCS担当と30〜60分いただければ、御社の運用イメージまで具体化できます。",
      ask: null,
      dont: null,
      advanceOn: "next-button",
      closingQuestions: [
        { id: "q1", label: "研修の「前・当日・後」で一番困っているのはどれですか？" },
        { id: "q2", label: "年間の研修は何本くらいですか？" },
        { id: "q3", label: "今回の意思決定は、どなたと進める形になりそうですか？" }
      ]
    }
  ];

  window.STORY_SCRIPT = {
    meta: {
      title: "GrowthPoint 商談デモ台本",
      estimatedMinutes: "12〜15分",
      // 第3幕（act3）に入ったらパネルに常時表示する一言
      hotLeadHint: "温度が高いと感じたら: 「次の研修、いつですか？」",
      hotLeadFromActId: "act3"
    },
    acts: acts,
    steps: steps
  };
})();

/*
 * ---------------------------------------------------------------
 * 【将来の11画面目候補：コンテンツ受講状況（テスト・アンケート結果）】
 * 該当画面ができたら act3-step5f の後ろに以下のようなステップを追加する想定。
 *
 * {
 *   id: "act3-step6",
 *   actId: "act3",
 *   stepLabel: "結果が勝手に集まっている",
 *   screen: "content-result-test",  // 画面ができたらルート名を実装に合わせる
 *   highlightDemoId: "content-result-test-average",
 *   seeing: "コンテンツ受講状況（テスト・アンケート結果）",
 *   talk: "テストは自動採点、平均点も問題ごとの正解率も出ています。アンケートも同じで集計作業はもう発生しません。報告用にCSVで落とせます。",
 *   ask: "研修後の報告資料って、今どなたが作ってますか？",
 *   dont: null,
 *   advanceOn: "next-button"
 * }
 * ---------------------------------------------------------------
 */
