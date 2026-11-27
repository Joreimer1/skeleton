import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  Focus,
  Keyboard,
  ListChecks,
  MousePointerClick,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SkeletonViewport } from './components/SkeletonViewport';
import {
  BONES,
  REGION_LABELS,
  type BoneEntry,
  type BoneRegion,
} from './data/bones';
import { MNEMONICS, type MnemonicSet } from './data/mnemonics';
import {
  buildMcqOptions,
  checkTypedAnswer,
  loadProgress,
  pickNextBone,
  recordAnswer,
  type ProgressMap,
  type QuizMode,
} from './utils/quiz';

export function App() {
  const [mode, setMode] = useState<QuizMode>('explore');
  const [region, setRegion] = useState<BoneRegion | 'all'>('all');
  const [xrayMode, setXrayMode] = useState(false);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());

  // Explore state
  const [selectedBone, setSelectedBone] = useState<BoneEntry | null>(null);
  const [selectedRawMesh, setSelectedRawMesh] = useState<string | null>(null);

  // Quiz state
  const [questionBone, setQuestionBone] = useState<BoneEntry>(() =>
    pickNextBone('all', loadProgress())
  );
  const [mcqOptions, setMcqOptions] = useState<BoneEntry[]>(() =>
    buildMcqOptions(questionBone)
  );
  const [typedInput, setTypedInput] = useState('');
  const [feedback, setFeedback] = useState<{
    status: 'correct' | 'close' | 'wrong';
    message: string;
    bone: BoneEntry;
  } | null>(null);

  // Mnemonic player state
  const [activeMnemonic, setActiveMnemonic] = useState<MnemonicSet | null>(null);
  const [mnemonicIndex, setMnemonicIndex] = useState<number>(0);
  const [mnemonicPlaying, setMnemonicPlaying] = useState(false);

  const startQuestion = useCallback(
    (nextRegion: BoneRegion | 'all', currentProgress: ProgressMap, excludeId?: string) => {
      const next = pickNextBone(nextRegion, currentProgress, excludeId);
      setQuestionBone(next);
      setMcqOptions(buildMcqOptions(next));
      setTypedInput('');
      setFeedback(null);
    },
    []
  );

  // Switch mode or region cleanly
  const handleModeChange = (nextMode: QuizMode) => {
    setMode(nextMode);
    setActiveMnemonic(null);
    setMnemonicPlaying(false);
    setFeedback(null);
    if (nextMode !== 'explore') {
      startQuestion(region, progress);
    }
  };

  const handleRegionChange = (nextRegion: BoneRegion | 'all') => {
    setRegion(nextRegion);
    setActiveMnemonic(null);
    setMnemonicPlaying(false);
    if (mode !== 'explore') {
      startQuestion(nextRegion, progress);
    }
  };

  // Mnemonic auto-step timer
  useEffect(() => {
    if (!activeMnemonic || !mnemonicPlaying) return;
    const timer = window.setInterval(() => {
      setMnemonicIndex((idx) => {
        if (idx + 1 >= activeMnemonic.steps.length) {
          setMnemonicPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [activeMnemonic, mnemonicPlaying]);

  const handleBoneClick = useCallback(
    (meshName: string, bone: BoneEntry | undefined) => {
      if (mode === 'explore') {
        setActiveMnemonic(null);
        setSelectedRawMesh(meshName);
        setSelectedBone(bone ?? null);
        return;
      }

      if (mode === 'click') {
        if (feedback) {
          startQuestion(region, progress, questionBone.id);
          return;
        }
        const isCorrect = bone?.id === questionBone.id;
        const nextProg = recordAnswer(progress, questionBone.id, isCorrect);
        setProgress(nextProg);
        setFeedback({
          status: isCorrect ? 'correct' : 'wrong',
          message: isCorrect
            ? `Rätt! ${questionBone.latin}`
            : `Du klickade på ${bone ? bone.latin : meshName}. Rätt svar är ${questionBone.latin}.`,
          bone: questionBone,
        });
      }
    },
    [mode, feedback, questionBone, progress, region, startQuestion]
  );

  const handleMcqSelect = (choice: BoneEntry) => {
    if (feedback) return;
    const isCorrect = choice.id === questionBone.id;
    const nextProg = recordAnswer(progress, questionBone.id, isCorrect);
    setProgress(nextProg);
    setFeedback({
      status: isCorrect ? 'correct' : 'wrong',
      message: isCorrect
        ? `Snyggt! ${questionBone.latin}`
        : `Fel – rätt svar är ${questionBone.latin} (${questionBone.swedish}).`,
      bone: questionBone,
    });
  };

  const handleTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (feedback || !typedInput.trim()) return;
    const res = checkTypedAnswer(typedInput, questionBone);
    const isCorrect = res === 'exact' || res === 'close';
    const nextProg = recordAnswer(progress, questionBone.id, isCorrect);
    setProgress(nextProg);
    setFeedback({
      status: res === 'exact' ? 'correct' : res === 'close' ? 'close' : 'wrong',
      message:
        res === 'exact'
          ? `Perfekt! ${questionBone.latin}`
          : res === 'close'
            ? `Nästan! Rätt stavning: ${questionBone.latin}`
            : `Rätt svar: ${questionBone.latin} (${questionBone.swedish})`,
      bone: questionBone,
    });
  };

  const playMnemonic = (m: MnemonicSet) => {
    setMode('explore');
    setSelectedBone(null);
    setRegion(m.region);
    setActiveMnemonic(m);
    setMnemonicIndex(0);
    setMnemonicPlaying(true);
    setFocusTrigger((n) => n + 1);
  };

  // Determine what bone to highlight in 3D
  let highlightedBoneId: string | null = null;
  let highlightTone: 'target' | 'correct' | 'wrong' | 'mnemonic' = 'target';

  if (activeMnemonic) {
    highlightedBoneId = activeMnemonic.steps[mnemonicIndex]?.boneId ?? null;
    highlightTone = 'mnemonic';
  } else if (mode === 'explore') {
    highlightedBoneId = selectedBone?.id ?? null;
    highlightTone = 'target';
  } else if (mode === 'click') {
    if (feedback) {
      highlightedBoneId = questionBone.id;
      highlightTone = feedback.status === 'wrong' ? 'wrong' : 'correct';
    }
  } else {
    // mcq or type: highlight the target bone!
    highlightedBoneId = questionBone.id;
    highlightTone =
      feedback?.status === 'correct' || feedback?.status === 'close'
        ? 'correct'
        : feedback?.status === 'wrong'
          ? 'wrong'
          : 'target';
  }

  const stats = useMemo(() => {
    const entries = Object.values(progress);
    const mastered = entries.filter((p) => p.streak >= 2).length;
    const totalAttempts = entries.reduce((acc, p) => acc + p.attempts, 0);
    const totalCorrect = entries.reduce((acc, p) => acc + p.correct, 0);
    return { mastered, totalAttempts, totalCorrect };
  }, [progress]);

  return (
    <div className="flex h-screen w-screen flex-col bg-slate-950 text-slate-100 md:flex-row">
      {/* LEFT / TOP: 3D Viewport */}
      <div className="relative h-[55vh] flex-1 md:h-full">
        <SkeletonViewport
          region={region}
          xrayMode={xrayMode}
          highlightedBoneId={highlightedBoneId}
          highlightTone={highlightTone}
          showHoverTooltip={mode === 'explore'}
          focusTrigger={focusTrigger}
          onBoneClick={handleBoneClick}
        />

        {/* Top-left floating bar: Brand + Region + X-ray */}
        <div className="pointer-events-none absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/85 px-3.5 py-2 shadow-lg backdrop-blur">
            <span className="text-base font-bold tracking-tight text-amber-400">
              OsteoLab 3D
            </span>
            <span className="hidden text-xs text-slate-400 sm:inline">
              · Z-Anatomy (CC BY-SA 4.0)
            </span>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <select
              value={region}
              onChange={(e) =>
                handleRegionChange(e.target.value as BoneRegion | 'all')
              }
              className="rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-100 shadow-lg backdrop-blur focus:border-amber-500 focus:outline-none"
            >
              {(Object.keys(REGION_LABELS) as Array<BoneRegion | 'all'>).map(
                (r) => (
                  <option key={r} value={r}>
                    {REGION_LABELS[r]}
                  </option>
                )
              )}
            </select>

            <button
              onClick={() => setFocusTrigger((n) => n + 1)}
              title="Centrera kamera"
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs font-medium text-slate-200 shadow-lg backdrop-blur hover:border-slate-500"
            >
              <Focus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Centrera</span>
            </button>

            <button
              onClick={() => setXrayMode((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur transition ${
                xrayMode
                  ? 'border-cyan-500/70 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/90 text-slate-200 hover:border-slate-500'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Röntgenläge
            </button>
          </div>
        </div>

        {/* Bottom-left controls hint */}
        <div className="pointer-events-none absolute bottom-3 left-4 hidden rounded-lg border border-slate-800/80 bg-slate-900/75 px-3 py-1.5 text-[11px] text-slate-400 backdrop-blur sm:block">
          Dra för att rotera · Scrolla för att zooma · Högerdra för att panorera
        </div>

        {/* Mobile floating feedback bar over bottom of 3D viewport (no scrolling needed) */}
        {mode !== 'explore' && feedback && (
          <div className="absolute right-3 bottom-3 left-3 z-10 flex items-center justify-between gap-2 rounded-xl border border-slate-700/90 bg-slate-900/95 px-3 py-2 shadow-xl backdrop-blur md:hidden">
            <div className="flex min-w-0 items-center gap-2">
              {feedback.status === 'wrong' ? (
                <XCircle className="h-4 w-4 shrink-0 text-red-400" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              )}
              <span className="truncate text-xs font-semibold text-white">
                {feedback.message}
              </span>
            </div>
            <button
              onClick={() => startQuestion(region, progress, questionBone.id)}
              className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-bold text-slate-950 active:bg-amber-400"
            >
              Nästa →
            </button>
          </div>
        )}
      </div>

      {/* RIGHT SIDEBAR: Modes, Quiz, Memory Aids */}
      <aside className="flex h-[45vh] w-full flex-col border-t border-slate-800 bg-slate-900/95 md:h-full md:w-[410px] md:border-t-0 md:border-l">
        {/* Mode Tabs */}
        <div className="grid grid-cols-4 gap-1 border-b border-slate-800 p-2">
          {[
            { id: 'explore', label: 'Utforska', icon: BookOpen },
            { id: 'click', label: 'Klicka', icon: MousePointerClick },
            { id: 'mcq', label: 'Flerval', icon: ListChecks },
            { id: 'type', label: 'Skriv', icon: Keyboard },
          ].map(({ id, label, icon: Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                onClick={() => handleModeChange(id as QuizMode)}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/50'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {/* Progress Summary */}
          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs">
            <div>
              <span className="text-slate-400">Inlärda ben: </span>
              <span className="font-semibold text-emerald-400">
                {stats.mastered} / {BONES.length}
              </span>
            </div>
            <div>
              <span className="text-slate-400">Träffsäkerhet: </span>
              <span className="font-semibold text-slate-200">
                {stats.totalAttempts > 0
                  ? `${Math.round((stats.totalCorrect / stats.totalAttempts) * 100)}%`
                  : '–'}
              </span>
            </div>
          </div>

          {/* EXPLORE MODE */}
          {mode === 'explore' && !activeMnemonic && (
            <div className="space-y-4">
              {selectedBone ? (
                <div className="space-y-3 rounded-xl border border-amber-500/30 bg-slate-950/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-medium uppercase tracking-wider text-amber-400">
                        {REGION_LABELS[selectedBone.region]}
                      </div>
                      <h2 className="mt-0.5 text-xl font-bold text-white">
                        {selectedBone.latin}
                      </h2>
                      <p className="text-sm text-slate-300">
                        {selectedBone.swedish}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-300">
                    <div className="mb-1 flex items-center gap-1.5 font-semibold text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Varför heter det så? (Etymologi)
                    </div>
                    {selectedBone.etymology}
                  </div>

                  <div className="rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-300">
                    <div className="mb-1 font-semibold text-cyan-300">
                      Minneskrok
                    </div>
                    {selectedBone.memoryHook}
                  </div>
                </div>
              ) : selectedRawMesh ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-sm">
                  <div className="text-xs text-slate-400">Z-Anatomy mesh</div>
                  <div className="mt-1 font-semibold text-slate-100">
                    {selectedRawMesh}
                  </div>
                  <p className="mt-2 text-xs text-slate-400">
                    Detta ben finns i 3D-modellen men har ännu inget eget
                    svenskt/etymologiskt kort i prototypens urval ({BONES.length} ben).
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 text-xs leading-relaxed text-slate-300">
                  <p className="font-semibold text-slate-100">
                    Klicka på valfritt ben i 3D-skelettet!
                  </p>
                  <p className="mt-1 text-slate-400">
                    Du ser då det latinska namnet, svensk översättning,
                    etymologi och minnesknep. Testa även{' '}
                    <span className="text-cyan-300">Röntgenläge</span> för att
                    se dolda ben som <em>Os sphenoidale</em> inne i skallen.
                  </p>
                </div>
              )}

              {/* Creative Mnemonics Launcher */}
              <div className="space-y-2 pt-2">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Kreativa minnesramsor i 3D
                </h3>
                {MNEMONICS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => playMnemonic(m)}
                    className="flex w-full items-center justify-between rounded-xl border border-purple-500/30 bg-purple-950/20 p-3 text-left transition hover:border-purple-400/60 hover:bg-purple-950/40"
                  >
                    <div>
                      <div className="text-sm font-semibold text-purple-200">
                        {m.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {m.steps.length} ben tänds upp i tur och ordning
                      </div>
                    </div>
                    <Play className="h-4 w-4 shrink-0 text-purple-300" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ACTIVE MNEMONIC PLAYER */}
          {activeMnemonic && (
            <div className="space-y-3 rounded-xl border border-purple-500/40 bg-purple-950/20 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-purple-300">
                    Minnesramsa
                  </div>
                  <h2 className="text-base font-bold text-white">
                    {activeMnemonic.title}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setActiveMnemonic(null);
                    setMnemonicPlaying(false);
                  }}
                  className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Stäng
                </button>
              </div>

              <p className="text-xs text-slate-300">{activeMnemonic.subtitle}</p>

              <div className="space-y-1.5">
                {activeMnemonic.steps.map((step, i) => {
                  const isCurrent = i === mnemonicIndex;
                  return (
                    <button
                      key={step.boneId}
                      onClick={() => {
                        setMnemonicPlaying(false);
                        setMnemonicIndex(i);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                        isCurrent
                          ? 'bg-purple-500/30 text-white ring-1 ring-purple-400'
                          : 'bg-slate-900/70 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <span>
                        <strong className="text-purple-300">{step.word}</strong>{' '}
                        – {step.note}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => setMnemonicPlaying((p) => !p)}
                  className="flex-1 rounded-lg bg-purple-600 py-2 text-xs font-semibold text-white hover:bg-purple-500"
                >
                  {mnemonicPlaying ? 'Pausa' : 'Spela'}
                </button>
                <button
                  onClick={() => {
                    setMnemonicIndex(0);
                    setMnemonicPlaying(true);
                  }}
                  className="flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Börja om
                </button>
              </div>
            </div>
          )}

          {/* QUIZ MODES (CLICK / MCQ / TYPE) */}
          {mode !== 'explore' && (
            <div className="space-y-3">
              {/* Feedback + Memory Aid shown FIRST so it is visible without scrolling */}
              {feedback && (
                <div
                  className={`space-y-2.5 rounded-xl border p-3.5 ${
                    feedback.status === 'correct'
                      ? 'border-emerald-500/50 bg-emerald-950/30'
                      : feedback.status === 'close'
                        ? 'border-amber-500/50 bg-amber-950/30'
                        : 'border-red-500/50 bg-red-950/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      {feedback.status === 'wrong' ? (
                        <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      <div className="text-sm font-semibold text-white">
                        {feedback.message}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      startQuestion(region, progress, questionBone.id)
                    }
                    className="w-full rounded-xl bg-slate-100 py-2 text-sm font-semibold text-slate-950 hover:bg-white"
                  >
                    Nästa fråga →
                  </button>

                  <div className="rounded-lg bg-slate-950/60 p-2.5 text-xs leading-relaxed text-slate-300">
                    <div className="mb-1 font-semibold text-amber-300">
                      Minneshjälp · {feedback.bone.swedish}
                    </div>
                    <p>{feedback.bone.etymology}</p>
                    <p className="mt-1 text-cyan-300">
                      {feedback.bone.memoryHook}
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <div className="text-xs font-medium uppercase tracking-wider text-amber-400">
                  {mode === 'click'
                    ? 'Hitta och klicka på benet'
                    : mode === 'mcq'
                      ? 'Vilket ben är markerat i gult?'
                      : 'Skriv det latinska namnet'}
                </div>

                {mode === 'click' ? (
                  <div className="mt-2">
                    <div className="text-2xl font-bold text-white">
                      {questionBone.latin}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      Region: {REGION_LABELS[questionBone.region]}
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 text-xs text-slate-400">
                    Rotera och zooma på skelettet för att se det markerade
                    benet tydligt.
                  </div>
                )}
              </div>

              {/* MCQ Options */}
              {mode === 'mcq' && (
                <div className="space-y-2">
                  {mcqOptions.map((opt) => {
                    const isSelectedCorrect =
                      feedback && opt.id === questionBone.id;
                    return (
                      <button
                        key={opt.id}
                        disabled={Boolean(feedback)}
                        onClick={() => handleMcqSelect(opt)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                          isSelectedCorrect
                            ? 'border-emerald-500 bg-emerald-500/20 text-emerald-200'
                            : 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-amber-500/60 hover:bg-slate-800/80 disabled:opacity-60'
                        }`}
                      >
                        <span>{opt.latin}</span>
                        <span className="text-xs text-slate-400">
                          {feedback ? opt.swedish : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Type-in Form */}
              {mode === 'type' && (
                <form onSubmit={handleTypeSubmit} className="space-y-2">
                  <input
                    type="text"
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    disabled={Boolean(feedback)}
                    placeholder="T.ex. Clavicula eller Os scaphoideum..."
                    autoFocus
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  {!feedback && (
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400"
                    >
                      Kontrollera svar
                    </button>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
export default App;
