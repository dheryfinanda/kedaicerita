const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const js=fs.readFileSync("client-journaling.js","utf8"),app=fs.readFileSync("app.js","utf8"),html=fs.readFileSync("jurnal/index.html","utf8"),legacyHtml=fs.readFileSync("jurnal.html","utf8"),journalSw=fs.readFileSync("jurnal/sw.js","utf8"),journalManifest=JSON.parse(fs.readFileSync("jurnal/journal.webmanifest","utf8")),dash=fs.readFileSync("dashboard-ui.js","utf8"),worker=fs.readFileSync("worker.js","utf8"),records=fs.readFileSync("client-records.js","utf8");
test("journaling module has valid JavaScript syntax",()=>{assert.doesNotThrow(()=>new Function(js))});
test("jurnaling examiner panel is mounted in its dedicated dashboard workspace",()=>{assert.match(dash,/id:"overview"[\s\S]*?nodes:\[summary\]/);assert.match(dash,/id:"client-journaling",label:"Jurnaling Klien"[\s\S]*?nodes:\[journalPanel\]/);assert.match(dash,/id:"psych-tests"[\s\S]*?nodes:\[sessionTools\]/);assert.match(dash,/createExaminerPanel\(\)/);assert.match(dash,/nodes:\[integratedResultsHost\]/);assert.doesNotMatch(dash,/affirmativeTools\.hidden = true/)});
test("client link uses existing share token and device claim",()=>{assert.match(js,/X-Client-Share-Token/);assert.match(js,/X-Client-Device-ID/);assert.match(js,/\/api\/client-access\/claim/)});
test("journal API endpoints are routed and protected",()=>{assert.match(worker,/\/api\/journal\/30days/);assert.match(worker,/authorizeClientRequest/);});
test("standalone client journal does not load questionnaire app",()=>{assert.match(html,/client-journal-root/);assert.doesNotMatch(html,/app\.js/)});
test("client journal PWA is isolated from the counselor root service worker",()=>{
 assert.equal(journalManifest.id,"/jurnal/");
 assert.equal(journalManifest.start_url,"/jurnal/");
 assert.equal(journalManifest.scope,"/jurnal/");
 assert.match(html,/\/jurnal\/journal\.webmanifest/);
 assert.match(html,/\/client-journaling-v20261210\.js/);
 assert.match(js,/register\("\/jurnal\/sw\.js",\{scope:"\/jurnal\/"/);
 assert.doesNotMatch(js,/register\("\/sw\.js"/);
 assert.match(journalSw,/jurnaling-harianku-shell-v1-/);
 assert.match(journalSw,/self\.registration\.showNotification/);
 assert.match(legacyHtml,/location\.replace\("\/jurnal\/" \+ window\.location\.search \+ window\.location\.hash\)/);
});
test("client invite handoff supports Home Screen cookie and manual recovery",()=>{
 assert.match(js,/j30_access=/);
 assert.match(js,/Path=\/jurnal\//);
 assert.match(js,/SameSite=Lax; Secure/);
 assert.match(js,/readJournalCookie/);
 assert.match(js,/j30-invite-url/);
 assert.match(js,/if\(standaloneMode\)activateClientAccess\(\)/);
 assert.match(js,/register\("\/jurnal\/sw\.js"/);
});
test("client push permission is user-initiated and protected by the active share token",()=>{
 assert.match(js,/Notification\.requestPermission\(\)/);
 assert.match(js,/applicationServerKey:decodeJournalPushKey/);
 assert.match(js,/\/api\/journal\/push-subscription/);
 assert.match(worker,/\/api\/journal\/push-public-key/);
 assert.match(worker,/\/api\/journal\/push-subscription/);
 assert.match(worker,/authorizeClientRequest\(request, clientId, env\)/);
 const lockStart=worker.indexOf('if (body.type === "journal_notification_state_mutation")');
 const lockEnd=worker.indexOf('if (body.type === "journal_messages_mutation")',lockStart);
 assert.ok(lockStart>=0&&lockEnd>lockStart,"journal notification mutations are handled by ClientAccessLock");
 const lockOperation=worker.slice(lockStart,lockEnd);
 assert.match(lockOperation,/active\.tokenHash!==tokenHash/);
 assert.match(lockOperation,/claim\.tokenHash!==tokenHash/);
 assert.match(worker,/type:"journal_notification_state_mutation"/);
 assert.match(worker,/notifyClientOfJournalReply\(env, clientId\)/);
 assert.match(journalSw,/Konselormu telah mengirim pembaruan/);
});
test("journal push endpoint rejects untrusted HTTPS destinations",()=>{
 const start=worker.indexOf("function isAllowedJournalPushEndpoint");
 const end=worker.indexOf("async function handleJournalPushPublicKey",start);
 assert.ok(start>=0&&end>start);
 const checker=new Function(worker.slice(start,end)+"; return isAllowedJournalPushEndpoint;")();
 assert.equal(checker("https://fcm.googleapis.com/fcm/send/example"),true);
 assert.equal(checker("https://web.push.apple.com/example"),true);
 assert.equal(checker("https://updates.push.services.mozilla.com/example"),true);
 assert.equal(checker("https://evil.example/path"),false);
 assert.equal(checker("http://fcm.googleapis.com/path"),false);
 assert.equal(checker("https://127.0.0.1/path"),false);
});



test("PDF report includes a 30-day SVG trend visualization",()=>{assert.match(js,/Grafik tren harian/);assert.match(js,/polyline/)});

test("client journal presents the refreshed client-only mood and responsive reflection UI",()=>{
 assert.match(js,/Mood Kamu Hari Ini/);
 for(const emotion of ["happiness","sadness","anger","fear","disgust","anxiety"]) assert.ok(js.includes('"'+emotion+'"'),"emotion key "+emotion+" is present");
 assert.match(js,/data-emotion=/);
 assert.match(js,/Bahagia\/Senang/);assert.match(js,/Sedih/);assert.match(js,/Marah/);assert.match(js,/Takut/);assert.match(js,/Jijik/);assert.match(js,/Cemas/);
 assert.match(js,/data-sleep=/);
 assert.match(js,/sleepEmojis/);
 assert.match(js,/Apa yang paling mempengaruhi perasaanku hari ini/);
 assert.match(js,/Apa yang aku sadari tentang diriku/);
 assert.match(js,/Cara yang kupakai untuk menenangkan diri/);
 assert.match(js,/function grow\(node\)/);
 assert.match(js,/emotionIntensityScores/);
 assert.doesNotMatch(js,/id="j30-t"[^>]*maxlength/);
 assert.doesNotMatch(js,/id="j30-f"[^>]*maxlength/);
 assert.doesNotMatch(js,/id="j30-x"[^>]*maxlength/);
 assert.match(js,/@media\(max-width:640px\)/);
 assert.match(html,/client-journaling-v20261210\.js/);
});
test("journal API retains counselor-compatible field meanings and permits long client text",()=>{
 assert.ok(worker.includes('String(obs.mainEventOrTrigger||"").trim().slice(0,20000)'));
 assert.ok(worker.includes('String(ref.reflectionText||"").trim().slice(0,20000)'));
 assert.ok(worker.includes('String(ref.helpfulStrategyOrExercise||"").trim().slice(0,20000)'));
 assert.match(worker,/readJson\(request, 65000\)/);
});

test("standalone client journal does not render an unnecessary desktop sidebar menu",()=>{
 assert.doesNotMatch(js,/<nav class="side">/);
 assert.match(js,/#client-journal-root \.layout\{display:block;max-width:1120px;margin:0 auto\}/);
 assert.doesNotMatch(js,/#client-journal-root \.side\{/);
});

test("client journal requires full name and sends it with each authenticated entry",()=>{
 assert.match(js,/id="j30-client-name" type="text"[^>]*required/);
 assert.match(js,/Nama lengkap/i);
 assert.match(js,/color:#dc2626/);
 assert.match(js,/clientName:fullName/);
 assert.match(js,/store\.client_name\|\|""/);
});
test("journal-only clients appear in counselor registry and questionnaire names are indexed",()=>{
 assert.match(worker,/journalEntries > 0/);
 assert.match(worker,/hasJournal: journalEntries > 0/);
 assert.match(worker,/registerClientIdentityGuarded\(env, clientId, record.clientName, "questionnaire"\)/);
 assert.match(worker,/client-identity-name:/);
});

test("counselor client list labels journal-only clients and their progress",()=>{
 assert.match(dash,/Belum ada kuesioner/);
 assert.match(dash,/Jurnal "\+client\.journalEntries\+"\/30/);
});

test("clinical client registry shows journaling progress",()=>{
 assert.match(records,/Jurnal "\+c\.journalEntries\+"\/30/);
});

test("client-facing journal uses the existing application logo and requested title",()=>{
 assert.ok(js.includes("assets/logo-asesmen-klinis.png"));
 assert.match(js,/Jurnaling Harianku/);
 assert.doesNotMatch(js,/Pendampingan Psikologis Profesional/);
 assert.match(js,/name-hint/);
 assert.match(js,/min-height:50px/);
});
test("counselor journal panel lists clients by name before displaying their entries",()=>{
 assert.match(js,/id="j30-client-select"/);
 assert.match(js,/async function refreshClients\(\)/);
 assert.match(js,/\/api\/clients/);
 assert.match(js,/hasJournal/);
 assert.match(js,/clientName\|\|"Klien tanpa nama"/);
 assert.match(js,/Hari "\+x\.day_number/);
});
test("client journal refreshes counselor replies while the page remains open",()=>{
 assert.match(js,/async function refreshClientReply\(\)/);
 assert.match(js,/setInterval\(refreshClientReply,10000\)/);
 assert.match(js,/document\.addEventListener\("visibilitychange",\(\)=>\{if\(document\.visibilityState==="visible"\)refreshClientReply\(\)\}\)/);
 assert.match(js,/client_reply_note/);
});
test("counselor feedback endpoint stores replies for the same client journal record",()=>{
 assert.match(worker,/url\.pathname\.endsWith\("\/feedback"\)/);
 assert.match(worker,/client_reply_note:reply/);
 assert.match(worker,/store\.entries\[String\(day\)\]=old/);
 assert.match(worker,/return jsonResponse\(\{ok:true,client_id:clientId,client_name:clientName/);
});

test("client full-name field has isolated vertical layout and full-width input styles",()=>{
 assert.match(js,/#client-journal-root \.name-field\{display:flex;flex-direction:column/);
 assert.match(js,/#client-journal-root \.name-field label\{display:block/);
 assert.match(js,/#client-journal-root \.name-field input\{display:block;width:100%/);
 assert.match(js,/name-hint/);
});
test("client can see counselor reply in a dedicated live message panel",()=>{
 assert.match(js,/Balasan dari Konselor/);
 assert.match(js,/id="j30-reply-meta"/);
 assert.match(js,/function renderClientReply\(entry\)/);
 assert.match(js,/responded_at/);
 assert.match(js,/setInterval\(refreshClientReply,10000\)/);
 assert.match(js,/cache:"no-store"/);
});
test("changing journal day refreshes the matching counselor reply",()=>{
 assert.match(js,/j30-day"\)\.onchange=\(\)=>\{fill\(\);refreshClientReply\(\)\}/);
});

test("client safe mode offers three non-blocking quick actions and saves partial progress",()=>{
 assert.match(js,/Aku lagi kewalahan — butuh langkah aman/);
 assert.match(js,/Ruang Jeda & Aman/);
 assert.match(js,/Ambil jeda 90 detik sekarang/);
 assert.match(js,/Tandai butuh perhatian pendamping/);
 assert.match(js,/Keluar dulu, simpan aman/);
 assert.match(worker,/formCompletionStatus:"saved_partial_no_force"/);
 assert.match(js,/partialJournalDraft/);
 assert.match(js,/jeda_90_detik/);
 assert.match(js,/minta_dukungan/);
 assert.match(js,/keluar_simpan_aman/);
});
test("safe-mode signals use the existing authenticated journal access and preserve human review",()=>{
 assert.match(worker,/\/api\/journal\/30days\/signal/);
 assert.match(worker,/authorizeClientRequest\(request, clientId, env\)/);
 assert.match(worker,/reviewStatus:"pending_review"/);
 assert.match(worker,/aiAutoDiagnosis:false/);
 assert.match(worker,/reviewedByExaminerId/);
 assert.match(worker,/examinerFollowUpNote/);
 assert.match(worker,/hasOverwhelmSignal: overwhelmSignalCount > 0/);
});
test("examiner panel filters, reads and reviews safe-mode signals",()=>{
 assert.match(js,/data-signal-filter="pending_review"/);
 assert.match(js,/data-signal-filter="reviewed"/);
 assert.match(js,/j30-signal-detail/);
 assert.match(js,/j30-signal-reviewer/);
 assert.match(js,/method:"PUT"/);
 assert.match(js,/Tinjauan Sinyal Kewalahan/);
});
test("safe-mode feature keeps existing journal design and increments only its script cache key",()=>{
 assert.match(js,/#client-journal-root \.card\{/);
 assert.match(js,/id="j30-emotions"/);
 assert.match(js,/id="j30-safe-modal"/);
 assert.match(html,/client-journaling-v20261210\.js/);
});

test("standalone journal PWA restores saved client ID and access token",()=>{
 assert.match(js,/asesmen_journal_last_link/);
 assert.match(js,/localStorage\.setItem\("asesmen_journal_last_link"/);
 assert.match(js,/saved\.clientId/);
 assert.match(js,/saved\.share/);
 assert.match(js,/j30-install-pwa/);
});

test("journal access recovery explains server-side data retention and supports fresh-link re-entry",()=>{
 assert.match(js,/recoveryMode/);
 assert.match(js,/recover=1/);
 assert.match(js,/Pulihkan akses dengan tautan baru/);
 assert.match(js,/Tautan lama mungkin sudah terikat pada perangkat sebelumnya/);
 assert.match(js,/Catatan jurnal yang sudah dikirim tetap tersimpan aman di server/);
 assert.match(js,/error\.status===401\|\|error\.status===409/);
 assert.match(js,/gunakan tombol Reset akses pada Manajemen Klien/);
});

test("journal notification health checks detect missing local push subscriptions and offer repair",()=>{
 assert.match(js,/async function getLocalJournalPushSubscription\(\)/);
 assert.match(js,/journalPushNeedsRepair/);
 assert.match(js,/saved\.pushEnabled===true&&!localSubscription/);
 assert.match(js,/saved\.enabled&&!localSubscription/);
 assert.match(js,/Pulihkan/);
 assert.match(js,/applicationServerKey:decodeJournalPushKey/);
});
test("journal server emits notifications on saved entries and urgent signals",()=>{
 assert.match(worker,/journal_entry_completed/);
 assert.match(worker,/journal_urgent_signal/);
 assert.match(worker,/severity:"urgent"/);
});

test("questionnaire link survives same-client background refresh and clears only on client switch",()=>{
 const block=app.slice(app.indexOf("function updateShareLinkUI"),app.indexOf("function applyServerRecordToState"));
 assert.match(block,/displayedClientId !== currentClientId/);
 assert.match(app,/dataset\.clientId = state\.clientId/);
});
test("first journal link remains available for the active client before the first journal entry",()=>{
 assert.match(js,/const activeId=String\(context\.clientId\|\|""\)\.trim\(\)/);
 assert.match(js,/activeContext:true/);
 assert.match(js,/Belum mulai jurnal/);
 assert.doesNotMatch(js,/selectedClientId="";el\("j30-stats"\)/);
 assert.match(js,/Tautan aman berhasil diterbitkan/);
});


test("client PWA hides already accepted privacy guidance without auto-checking fresh consent",()=>{
 assert.ok(js.includes('<input type="checkbox" id="j30-consent" required'));
 assert.ok(js.includes("Saya telah membaca, memahami, dan menyetujui"));
 assert.match(js,/function hasPersistedJournalConsent\(\)/);
 assert.match(js,/return standaloneMode&&!!\(consent&&consent\.accepted===true/);
 assert.match(js,/consentPanel\.hidden=hasPersistedJournalConsent\(\)/);
 assert.match(js,/!el\("j30-consent"\)\.checked&&!hasPersistedJournalConsent\(\)/);
 assert.match(js,/function journalPrivacyConsentPayload\(\)/);
 assert.match(js,/acknowledgedAt:consent\.acknowledgedAt/);
 assert.ok(worker.includes("consent.accepted !== true"));
 assert.ok(worker.includes('consent.version !== "journal30-privacy-2026-12-v1"'));
});
test("installed PWA header hides install prompt and aligns client room with version",()=>{
 assert.match(js,/if\(standaloneMode&&installButton\)installButton\.hidden=true/);
 assert.match(js,/<div class="pill"><span>⌂ &nbsp; Ruang Jurnal Klien<\/span>/);
 assert.match(js,/#client-journal-root \.pill\{display:flex;align-items:center/);
});
test("active reminder card is hidden while missing push subscription remains recoverable",()=>{
 assert.match(js,/journalNotificationPanel\.hidden=journalReminderEnabled&&!journalPushNeedsRepair/);
 assert.match(js,/journalPushNeedsRepair\?"Pulihkan"/);
});
test("counselor message card is spaced from save controls and hidden in preview mode",()=>{
 assert.match(js,/card\.style\.cssText="margin:22px 0 18px/);
 assert.match(js,/card\.hidden=journalPreviewEnabled/);
 assert.match(js,/card\.hidden=journalPreviewEnabled/);
});
test("journal server rejects client saves and safe-mode signals without a valid privacy consent payload",()=>{
 assert.ok(worker.includes("consent.accepted !== true"));
 assert.ok(worker.includes('consent.version !== "journal30-privacy-2026-12-v1"'));
 assert.ok(worker.split("const consentError = applyJournalPrivacyConsent(store)").length-1>=1);
 assert.ok(worker.includes('reason:"privacy_consent_required"'));
 assert.ok(worker.includes('type:"journal_safe_signal_mutation"'));
});

test("journal summary import remains an unsaved draft after loading the form",()=>{
 const start=app.indexOf("window.importJournal30Summary = async function");
 const end=app.indexOf("async function saveClientSummary",start);
 assert.ok(start>=0 && end>start,"journal summary importer must exist");
 const importer=app.slice(start,end);
 assert.match(importer,/String\(journalStore\.client_id \|\| ""\) !== clientId/);
 assert.match(importer,/item\.instrument_code !== "JURNAL-30"/);
 assert.match(importer,/release_status: "draft", reviewed_by_practitioner: false, released_at: null/);
 assert.match(importer,/clientSummaryLoadIntoForm\(summary\);\s*\/\/ Loading the generated draft populates the form and resets dirty; restore the unsaved state afterwards\.\s*clientSummaryState\.dirty = true;/);
 assert.match(importer,/indexOf\("partisipasi jurnaling:"\) !== 0/);
});
test("re-importing journal summary replaces the previous participation line instead of duplicating it",()=>{
 const start=app.indexOf("window.importJournal30Summary = async function");
 const end=app.indexOf("async function saveClientSummary",start);
 const importer=app.slice(start,end);
 assert.match(importer,/priorEngagementNotes/);
 assert.match(importer,/indexOf\("partisipasi jurnaling:"\) !== 0/);
});

test("counselor feedback preserves legacy journal entries when store metadata is missing",()=>{
 assert.match(worker,/if \(!store\.client_id\) \{/);
 assert.match(worker,/Add missing metadata without replacing or discarding the legacy journal data/);
 assert.match(worker,/Object\.assign\(\{schema_version:"1\.1\.0"[\s\S]*?\},store,\{client_id:clientId\}\)/);
 assert.match(worker,/const existingEntry = store\.entries\[String\(day\)\]/);
 assert.match(worker,/isFeedbackWrite && \(!existingEntry \|\| typeof existingEntry !== "object" \|\| Array\.isArray\(existingEntry\)\)/);
 assert.match(worker,/old\.day_number = day/);
 assert.match(worker,/JOURNAL_FEEDBACK_SAVE_FAILED/);
 assert.match(js,/result\.client_id!==clientId/);
 assert.match(js,/Number\(result\.day_number\)!==dayNumber/);
 assert.match(js,/Balasan sudah tersimpan di server, tetapi daftar jurnal gagal dimuat ulang/);
 assert.match(js,/Server memberi respons yang tidak dapat dibaca \(HTTP /);
 assert.match(js,/finally\s*\{\s*button\.disabled=false;\s*button\.textContent="Simpan Balasan & Observasi"/);
});


test("overwhelm signal review resets stale selection across clients and selects only a signal belonging to the current client",()=>{
 assert.match(js,/selectedClientId=el\("j30-client-select"\)\.value;activeJournalRequest\+\+;selectedSignalId=""/);
 assert.match(js,/currentSignals\.some\(signal=>signal\.signalId===selectedSignalId\)/);
 assert.match(js,/currentSignals\.length\?currentSignals\[0\]\.signalId:""/);
 assert.match(js,/Belum ada sinyal kewalahan untuk klien ini/);
});

test("overwhelm signal review requires server confirmation and does not misreport a saved review when refresh fails",()=>{
 assert.match(js,/result\.signal\.signalId!==signalId/);
 assert.match(js,/result\.signal\.examinerReview\.reviewStatus!=="reviewed"/);
 assert.match(js,/Tinjauan berhasil disimpan dan dikonfirmasi server/);
 assert.match(js,/Tinjauan sudah tersimpan di server, tetapi daftar terbaru gagal dimuat/);
});


test("legacy journal metadata migration preserves entries, feedback, and overwhelm signals",()=>{
 const init=worker.slice(worker.indexOf("if (!store.client_id)"),worker.indexOf("if (role !== \"counselor\") {",worker.indexOf("if (!store.client_id)")));
 assert.match(init,/Object\.assign\(/);
 assert.match(init,/store,\{client_id:clientId\}/);
 assert.doesNotMatch(init,/entries:\{\}\s*\};/);
});

 
test("examiner journal list and entries ignore stale responses after client or session changes",()=>{
 assert.match(js,/activeClientListRequest=0,activeJournalRequest=0/);
 assert.match(js,/requestId!==activeClientListRequest\|\|token\(\)!==requestToken/);
 assert.match(js,/requestId!==activeJournalRequest\|\|id\(\)!==requestClientId\|\|token\(\)!==requestToken/);
 assert.match(js,/payload\.client_id&&String\(payload\.client_id\)!==requestClientId/);
 assert.match(js,/activeJournalRequest\+\+;\s*await refreshClients\(\)/);
});

 
test("counselor session expiry invalidates pending journal loads and clears private examiner fields",()=>{
 assert.match(js,/window\.addEventListener\("asesmen:counselor-session-expired"/);
 assert.match(js,/activeClientListRequest\+\+;activeJournalRequest\+\+/);
 assert.match(js,/data=\{entries:\{\},overwhelm_signals:\[\]\}/);
 assert.match(js,/p\.hidden=true/);
 assert.match(js,/j30-private/);
});

 
test("client journal asset cache is synchronized across standalone page and service worker",()=>{
 assert.ok(html.includes("client-journaling-v20261210.js"));
 const sw=fs.readFileSync("sw-v10.js","utf8");
 assert.ok(sw.includes("/client-journaling-v20261210.js"));
});

 
test("journal counselor API authentication failures trigger the shared session lock",()=>{
 assert.match(js,/r\.status===401&&opt&&opt\.headers&&opt\.headers\.Authorization/);
 assert.match(js,/asesmen:counselor-session-expired/);
});

test("journal load selects the latest saved day and preserves the current day after save",()=>{
 assert.ok(js.includes("async function load(preferredDay)"));
 assert.ok(js.includes("savedDays[savedDays.length-1]"));
 assert.ok(js.includes("• Tersimpan"));
 assert.ok(js.includes('await load(Number(el("j30-day").value))'));
});
test("client deletion removes journal after notification cleanup and before registry removal",()=>{
 const start=worker.indexOf("async function handleDeleteClient");
 const end=worker.indexOf("async function handleClientRetention",start);
 const handler=worker.slice(start,end);
 const journal=handler.indexOf('await env.ASESMEN_KV.delete("journal30:" + clientId)');
 const notifications=handler.indexOf('type:"counselor_notification_remove_client"');
 const registry=handler.indexOf('await env.ASESMEN_KV.delete("client:" + clientId)');
 assert.ok(notifications>=0 && journal>notifications && registry>journal);
});
