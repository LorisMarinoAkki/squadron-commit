const fr = (navigator.language || '').toLowerCase().startsWith('fr')

const T = fr
  ? {
      changes: 'Modifications',
      history: 'Historique',
      stashes: 'Stashes',
      worktrees: 'Worktrees',
      unversioned: 'Fichiers non versionnés',
      conflicts: 'Conflits',
      checked: (n, total) => `${n} sur ${total}`,
      rollback: 'Annuler les modifications',
      rollbackAsk: (n) => `Annuler ${n} fichier${n > 1 ? 's' : ''} ?`,
      rollbackYes: 'Annuler',
      rollbackNo: 'Garder',
      message: 'Message de commit',
      amend: 'Modifier le dernier commit',
      commit: 'Commiter',
      commitPush: 'Commiter et pousser',
      committing: 'Commit en cours…',
      pushing: 'Push en cours…',
      push: (n) => (n ? `Pousser ${n}` : 'Pousser'),
      pull: (n) => (n ? `Tirer ${n}` : 'Tirer'),
      fetch: 'Récupérer',
      fetching: 'Récupération…',
      pulling: 'Mise à jour…',
      refresh: 'Actualiser',
      generate: 'Générer',
      generating: 'Rédaction…',
      generateHint: 'Rédiger le message à partir des fichiers cochés, avec Claude',
      open: 'Ouvrir',
      openHint: 'Ouvrir dans l’éditeur de Squadron',
      unified: 'Unifié',
      split: 'Côte à côte',
      clean: 'Aucune modification. L’arbre de travail est propre.',
      pick: 'Choisissez un fichier pour voir son diff.',
      loading: 'Chargement…',
      binary: 'Fichier binaire : pas de diff texte.',
      noDiff: 'Pas de différence de contenu (mode ou droits modifiés).',
      truncated: 'Diff tronqué : le fichier est trop gros pour être affiché en entier.',
      committed: (s) => `Commit créé : ${s}`,
      pushed: 'Poussé.',
      pulled: 'Branche mise à jour.',
      fetched: 'Récupéré.',
      pushFailed: 'Le commit est fait, mais le push a échoué :',
      pushError: 'Le push a échoué :',
      noUpstream: 'pas de branche distante',
      detached: 'HEAD détachée',
      filter: 'Filtrer les branches',
      newBranch: 'Nouvelle branche depuis un ticket',
      local: 'Locales',
      remote: 'Distantes',
      current: 'actuelle',
      inWorktree: 'dans un worktree',
      noMatch: 'Aucune branche ne correspond.',
      ticketKey: 'Clé du ticket',
      base: 'Branche de base',
      branchName: 'Branche',
      from: (s) => `depuis ${s}`,
      cancel: 'Annuler',
      create: 'Créer et basculer',
      noBases: 'Aucune branche main, master ou prod trouvée.',
      switched: (b) => `Basculé sur ${b}.`,
      created: (b, s) => `${b} créée depuis ${s}. Rien n’a été poussé.`,
      checkedOutIn: (b, p) => `${b} est déjà ouverte dans ${p}. Rapatriez-la depuis l’onglet Worktrees.`,
      sinceBase: (b) => `Depuis ${b}`,
      allHistory: 'Derniers commits',
      notPushed: 'non poussé',
      pushedWord: 'poussé',
      noCommits: 'Aucun commit depuis la base.',
      undo: 'Annuler le commit',
      undone: (h) => `Commit ${h} annulé : ses modifications et son message sont revenus.`,
      files: 'Fichiers',
      stashNote: 'Appliquer garde le stash, Récupérer le supprime une fois appliqué. Les deux remettent les fichiers en modifications non commitées.',
      apply: 'Appliquer',
      pop: 'Récupérer',
      drop: 'Supprimer',
      dropYes: 'Supprimer définitivement',
      noStash: 'Aucun stash.',
      applied: (r) => `${r} appliqué.`,
      popped: (r) => `${r} récupéré.`,
      dropped: 'Stash supprimé.',
      nFiles: (n) => `${n} fichier${n > 1 ? 's' : ''}`,
      wtNote: 'Rapatrier déplace les modifications non commitées d’un worktree sur sa branche dans le dossier principal, puis supprime le worktree. Le dossier principal doit être propre.',
      mainCheckout: 'dossier principal',
      thisPanel: 'ce panneau',
      nChanges: (n) => (n ? `${n} modification${n > 1 ? 's' : ''}` : 'propre'),
      missing: 'dossier absent',
      agent: (name, status) => `agent « ${name} », ${status}`,
      statuses: { working: 'au travail', waiting: 'en attente', done: 'a fini', interrupted: 'interrompu', error: 'en erreur' },
      showAgent: 'Voir l’agent',
      bringBack: 'Rapatrier',
      remove: 'Supprimer',
      removeYes: (n) => `Supprimer avec ${n} modification${n > 1 ? 's' : ''}`,
      broughtBack: (b) => `${b} est dans le dossier principal avec ses modifications, non commitées. Worktree supprimé.`,
      removed: 'Worktree supprimé. Sa branche est gardée.',
      'no-agent': 'Aucun agent n’est associé à ce panneau.',
      'not-repo': 'Le dossier de cet agent n’est pas un dépôt Git.',
      'empty-message': 'Écrivez un message de commit.',
      'no-files': 'Cochez au moins un fichier.',
      'no-remote': 'Ce dépôt n’a aucun remote où pousser.',
      'no-upstream': 'Cette branche n’a pas de branche distante à tirer.',
      'bad-name': 'Ce nom de branche n’est pas valide.',
      exists: 'Cette branche existe déjà.',
      'no-base': 'Cette branche de base n’existe plus.',
      'not-head': 'Seul le dernier commit peut être annulé.',
      pushed_: 'Ce commit est déjà poussé.',
      'first-commit': 'Le premier commit du dépôt ne peut pas être annulé.',
      'stash-moved': 'La liste des stashes a changé. Actualisez.',
      'no-worktree': 'Ce worktree n’existe plus.',
      'agent-working': 'L’agent de ce worktree travaille encore.',
      'main-dirty': 'Le dossier principal a des modifications non commitées. Commitez-les d’abord.',
      'kept-in-stash': 'Le worktree est supprimé, mais ses modifications sont restées dans l’onglet Stashes.',
      'generate-failed': 'Claude n’a pas pu rédiger le message.',
      'no-diff': 'Rien à décrire dans les fichiers cochés.',
      'bad-hash': 'Commit inconnu.',
      branches: 'Branches',
      newBranchShort: 'Nouvelle branche',
      switchTo: 'Basculer',
      more: 'Plus d’actions',
      mergeInto: (c) => `Fusionner dans ${c}`,
      rebaseOnto: (c) => `Rebaser ${c} dessus`,
      pushBranch: 'Pousser',
      rename: 'Renommer',
      deleteBranch: 'Supprimer',
      deleteYes: 'Supprimer la branche',
      deleteForce: 'Supprimer quand même',
      deleteRemote: 'Supprimer sur le serveur',
      deleteRemoteYes: 'Supprimer sur le serveur',
      save: 'Enregistrer',
      merged: (b) => `${b} fusionnée.`,
      rebased: (b) => `Rebasée sur ${b}.`,
      renamed: (b) => `Renommée en ${b}.`,
      deleted: (b) => `${b} supprimée.`,
      pushedBranch: (b) => `${b} poussée.`,
      deletedRemote: (b) => `${b} supprimée sur le serveur.`,
      noRemoteBranch: 'pas de branche distante',
      gone: 'branche distante supprimée',
      mergeBar: (b) => `Fusion de ${b} en cours : résolvez les conflits, cochez les fichiers et commitez.`,
      mergeBarAny: 'Fusion en cours : résolvez les conflits, cochez les fichiers et commitez.',
      rebaseBar: 'Rebase en cours : résolvez les conflits, puis continuez.',
      abortMerge: 'Annuler la fusion',
      abortRebase: 'Annuler le rebase',
      continueRebase: 'Continuer',
      aborted: 'Annulé.',
      continued: 'Rebase poursuivi.',
      currentShort: 'actuelle',
      'no-branch': 'Cette branche n’existe plus.',
      'current-branch': 'La branche actuelle ne peut pas être supprimée.',
      'not-merged': 'Cette branche n’est pas fusionnée : ses commits seraient perdus.',
      'no-operation': 'Aucune fusion ni rebase en cours.',
      pushTitle: (n) => (n ? `Pousser ${n} commit${n > 1 ? 's' : ''}` : 'Pousser la branche'),
      pushTo: (t, isNew) => (isNew ? `Vers ${t}, une nouvelle branche sur le serveur.` : `Vers ${t}.`),
      nothingNew: 'Aucun nouveau commit : la branche sera créée sur le serveur.',
      pushNow: 'Pousser',
      notPushedYet: 'Non poussé.',
      filesOf: (h) => `Fichiers de ${h}`,
      updateBranch: 'Mettre à jour',
      updateBehind: (n) => `Mettre à jour ↓${n}`,
      updated: (b, n) => `${b} mise à jour : ${n} commit${n > 1 ? 's' : ''} récupéré${n > 1 ? 's' : ''}.`,
      upToDate: (b) => `${b} est déjà à jour.`,
      diverged: 'Cette branche a des commits absents du serveur : basculez dessus pour la fusionner ou la rebaser.',
      'in-worktree': 'Cette branche est ouverte dans un worktree : mettez-la à jour depuis ce worktree.',
    }
  : {
      changes: 'Changes',
      history: 'History',
      stashes: 'Stashes',
      worktrees: 'Worktrees',
      unversioned: 'Unversioned files',
      conflicts: 'Conflicts',
      checked: (n, total) => `${n} of ${total}`,
      rollback: 'Rollback',
      rollbackAsk: (n) => `Roll back ${n} file${n > 1 ? 's' : ''}?`,
      rollbackYes: 'Roll back',
      rollbackNo: 'Keep',
      message: 'Commit message',
      amend: 'Amend the last commit',
      commit: 'Commit',
      commitPush: 'Commit and Push',
      committing: 'Committing…',
      pushing: 'Pushing…',
      push: (n) => (n ? `Push ${n}` : 'Push'),
      pull: (n) => (n ? `Pull ${n}` : 'Pull'),
      fetch: 'Fetch',
      fetching: 'Fetching…',
      pulling: 'Pulling…',
      refresh: 'Refresh',
      generate: 'Generate',
      generating: 'Writing…',
      generateHint: 'Write the message from the ticked files, with Claude',
      open: 'Open',
      openHint: 'Open in Squadron’s editor',
      unified: 'Unified',
      split: 'Side by side',
      clean: 'No changes. The working tree is clean.',
      pick: 'Pick a file to see its diff.',
      loading: 'Loading…',
      binary: 'Binary file: no text diff.',
      noDiff: 'No content change (mode or permissions changed).',
      truncated: 'Diff cut: the file is too large to show in full.',
      committed: (s) => `Committed: ${s}`,
      pushed: 'Pushed.',
      pulled: 'Branch updated.',
      fetched: 'Fetched.',
      pushFailed: 'The commit is done, but the push failed:',
      pushError: 'The push failed:',
      noUpstream: 'no remote branch',
      detached: 'detached HEAD',
      filter: 'Filter branches',
      newBranch: 'New branch from a ticket',
      local: 'Local',
      remote: 'Remote',
      current: 'current',
      inWorktree: 'in a worktree',
      noMatch: 'No branch matches.',
      ticketKey: 'Ticket key',
      base: 'Base branch',
      branchName: 'Branch',
      from: (s) => `from ${s}`,
      cancel: 'Cancel',
      create: 'Create and switch',
      noBases: 'No main, master or prod branch found.',
      switched: (b) => `Switched to ${b}.`,
      created: (b, s) => `Created ${b} from ${s}. Nothing pushed.`,
      checkedOutIn: (b, p) => `${b} is already checked out in ${p}. Bring it back from the Worktrees tab.`,
      sinceBase: (b) => `Since ${b}`,
      allHistory: 'Latest commits',
      notPushed: 'not pushed',
      pushedWord: 'pushed',
      noCommits: 'No commits since the base.',
      undo: 'Undo commit',
      undone: (h) => `Undid ${h}: its changes and message are back.`,
      files: 'Files',
      stashNote: 'Apply keeps the stash, Pop removes it once applied. Both put the files back as uncommitted changes.',
      apply: 'Apply',
      pop: 'Pop',
      drop: 'Drop',
      dropYes: 'Drop for good',
      noStash: 'No stash.',
      applied: (r) => `Applied ${r}.`,
      popped: (r) => `Popped ${r}.`,
      dropped: 'Stash dropped.',
      nFiles: (n) => `${n} file${n > 1 ? 's' : ''}`,
      wtNote: 'Bring back moves a worktree’s uncommitted changes onto its branch in the main checkout, then removes the worktree. The main checkout must be clean.',
      mainCheckout: 'main checkout',
      thisPanel: 'this panel',
      nChanges: (n) => (n ? `${n} change${n > 1 ? 's' : ''}` : 'clean'),
      missing: 'folder missing',
      agent: (name, status) => `agent “${name}”, ${status}`,
      statuses: { working: 'working', waiting: 'waiting', done: 'done', interrupted: 'interrupted', error: 'in error' },
      showAgent: 'Show agent',
      bringBack: 'Bring back',
      remove: 'Remove',
      removeYes: (n) => `Remove with ${n} change${n > 1 ? 's' : ''}`,
      broughtBack: (b) => `${b} is in the main checkout with its changes, uncommitted. Worktree removed.`,
      removed: 'Worktree removed. Its branch is kept.',
      'no-agent': 'No agent goes with this panel.',
      'not-repo': 'This agent’s folder is not a Git repository.',
      'empty-message': 'Write a commit message.',
      'no-files': 'Tick at least one file.',
      'no-remote': 'This repository has no remote to push to.',
      'no-upstream': 'This branch has no remote branch to pull from.',
      'bad-name': 'This branch name is not valid.',
      exists: 'This branch already exists.',
      'no-base': 'This base branch no longer exists.',
      'not-head': 'Only the last commit can be undone.',
      pushed_: 'This commit is already pushed.',
      'first-commit': 'The first commit of the repository cannot be undone.',
      'stash-moved': 'The stash list changed. Refresh.',
      'no-worktree': 'This worktree no longer exists.',
      'agent-working': 'The agent of this worktree is still working.',
      'main-dirty': 'The main checkout has uncommitted changes. Commit them first.',
      'kept-in-stash': 'The worktree is removed, but its changes stayed in the Stashes tab.',
      'generate-failed': 'Claude could not write the message.',
      'no-diff': 'Nothing to describe in the ticked files.',
      'bad-hash': 'Unknown commit.',
      branches: 'Branches',
      newBranchShort: 'New branch',
      switchTo: 'Switch',
      more: 'More actions',
      mergeInto: (c) => `Merge into ${c}`,
      rebaseOnto: (c) => `Rebase ${c} onto it`,
      pushBranch: 'Push',
      rename: 'Rename',
      deleteBranch: 'Delete',
      deleteYes: 'Delete the branch',
      deleteForce: 'Delete anyway',
      deleteRemote: 'Delete on the remote',
      deleteRemoteYes: 'Delete on the remote',
      save: 'Save',
      merged: (b) => `Merged ${b}.`,
      rebased: (b) => `Rebased onto ${b}.`,
      renamed: (b) => `Renamed to ${b}.`,
      deleted: (b) => `Deleted ${b}.`,
      pushedBranch: (b) => `Pushed ${b}.`,
      deletedRemote: (b) => `Deleted ${b} on the remote.`,
      noRemoteBranch: 'no remote branch',
      gone: 'remote branch deleted',
      mergeBar: (b) => `Merging ${b}: resolve the conflicts, tick the files and commit.`,
      mergeBarAny: 'Merge in progress: resolve the conflicts, tick the files and commit.',
      rebaseBar: 'Rebase in progress: resolve the conflicts, then continue.',
      abortMerge: 'Abort merge',
      abortRebase: 'Abort rebase',
      continueRebase: 'Continue',
      aborted: 'Aborted.',
      continued: 'Rebase continued.',
      currentShort: 'current',
      'no-branch': 'This branch no longer exists.',
      'current-branch': 'The current branch cannot be deleted.',
      'not-merged': 'This branch is not merged: its commits would be lost.',
      'no-operation': 'No merge or rebase in progress.',
      pushTitle: (n) => (n ? `Push ${n} commit${n > 1 ? 's' : ''}` : 'Push the branch'),
      pushTo: (t, isNew) => (isNew ? `To ${t}, a new branch on the remote.` : `To ${t}.`),
      nothingNew: 'No new commit: the branch will be created on the remote.',
      pushNow: 'Push',
      notPushedYet: 'Not pushed.',
      filesOf: (h) => `Files of ${h}`,
      updateBranch: 'Update',
      updateBehind: (n) => `Update ↓${n}`,
      updated: (b, n) => `Updated ${b}: ${n} commit${n > 1 ? 's' : ''} pulled.`,
      upToDate: (b) => `${b} is already up to date.`,
      diverged: 'This branch has commits the remote does not: switch to it to merge or rebase it.',
      'in-worktree': 'This branch is checked out in a worktree: update it from there.',
    }

const svg = (body, size = 16) =>
  `<svg viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

const ICONS = {
  branch: svg('<circle cx="4.5" cy="3.5" r="1.75"/><circle cx="4.5" cy="12.5" r="1.75"/><circle cx="11.5" cy="5" r="1.75"/><path d="M4.5 5.25v5.5M11.5 6.75c0 3-7 2.5-7 4"/>'),
  refresh: svg('<path d="M13 8a5 5 0 1 1-1.6-3.7"/><path d="M13 2.5v3h-3"/>'),
  push: svg('<path d="M8 13V3.5M4 7.5l4-4 4 4"/>'),
  pull: svg('<path d="M8 3v9.5M4 8.5l4 4 4-4"/>'),
  fetch: svg('<path d="M2.5 8a5.5 5.5 0 0 1 9.6-3.6M13.5 8a5.5 5.5 0 0 1-9.6 3.6M12.5 1.5v3h-3M3.5 14.5v-3h3"/>'),
  undo: svg('<path d="M5.5 3.5 2.5 6.5l3 3"/><path d="M2.5 6.5H10a3.5 3.5 0 0 1 0 7H7"/>'),
  caret: svg('<path d="M4 6l4 4 4-4"/>'),
  check: svg('<path d="M3 8.5l3.5 3.5L13 4.5"/>'),
  search: svg('<circle cx="7" cy="7" r="4.5"/><path d="M13.5 13.5l-3.3-3.3"/>'),
  plus: svg('<path d="M8 3v10M3 8h10"/>'),
  spark: svg('<path d="M8 1.5l1.3 3.7L13 6.5 9.3 7.8 8 11.5 6.7 7.8 3 6.5l3.7-1.3z"/><path d="M12.5 11v3M11 12.5h3"/>'),
  editor: svg('<path d="M3 13h3l7-7-3-3-7 7z"/><path d="M8.5 4.5l3 3"/>'),
  stash: svg('<path d="M2.5 6h11v7.5h-11zM2.5 6l1.5-3h8l1.5 3M6 9h4"/>'),
  folder: svg('<path d="M2 4h4.5L8 5.5h6v7.5H2z"/>'),
  agent: svg('<circle cx="8" cy="5.5" r="2.75"/><path d="M2.5 14c1-3 3.2-4 5.5-4s4.5 1 5.5 4"/>'),
  back: svg('<path d="M6.5 4L2.5 8l4 4M2.5 8h11"/>'),
  dots: svg('<circle cx="3.5" cy="8" r=".9" fill="currentColor"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="12.5" cy="8" r=".9" fill="currentColor"/>'),
  merge: svg('<circle cx="4.5" cy="3.5" r="1.75"/><circle cx="4.5" cy="12.5" r="1.75"/><circle cx="11.5" cy="12.5" r="1.75"/><path d="M4.5 5.25v5.5M4.5 5.5c0 4 7 3 7 5.25"/>'),
  rebase: svg('<circle cx="4.5" cy="12.5" r="1.75"/><circle cx="11.5" cy="3.5" r="1.75"/><path d="M4.5 10.75V7a3.5 3.5 0 0 1 3.5-3.5h1.75"/>'),
  trash: svg('<path d="M2.5 4.5h11M6.5 7.5v4M9.5 7.5v4M4 4.5l.8 9h6.4l.8-9M6 4.5v-2h4v2"/>'),
}

const LETTER = { modified: 'M', added: 'A', deleted: 'D', renamed: 'R', copied: 'C', untracked: 'U', conflict: '!' }
const KIND = { M: 'modified', A: 'added', D: 'deleted', R: 'renamed', C: 'copied', U: 'conflict', T: 'modified' }

const $ = (id) => document.getElementById(id)
const el = (tag, cls, text) => {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (text !== undefined) node.textContent = text
  return node
}
const button = (cls, text, icon, onclick) => {
  const b = el('button', cls)
  b.type = 'button'
  if (icon) b.innerHTML = ICONS[icon]
  if (text) b.append(document.createTextNode(text))
  if (onclick) b.onclick = onclick
  return b
}

const state = {
  dir: null,
  root: '',
  branch: null,
  changes: [],
  last: null,
  counts: {},
  key: '',
  checked: new Map(),
  active: null,
  mode: 'unified',
  tab: 'changes',
  busy: false,
  op: null,
  generating: false,
  confirming: false,
  draftSent: '',
  diff: null,
  menu: { open: false },
  history: { data: null, active: null, files: null, error: '' },
  stashes: { list: null, error: '', dropping: null },
  worktrees: { data: null, error: '', removing: null },
  branchTab: { data: null, error: '', filter: '', renaming: null, deleting: null, force: false, dropping: null },
  operation: null,
  merging: null,
}

const prefix = Math.random().toString(36).slice(2, 8)
let seq = 0
const waiting = new Map()

function ask(type, extra = {}) {
  const rid = `${prefix}-${++seq}`
  return new Promise((resolve) => {
    waiting.set(rid, resolve)
    squadron.send({ ...extra, type, rid })
  })
}

squadron.on((msg) => {
  if (msg && msg.type === 'changed') {
    if (!state.dir || msg.dir === state.dir) refresh()
    return
  }
  if (!msg || !waiting.has(msg.rid)) return
  const resolve = waiting.get(msg.rid)
  waiting.delete(msg.rid)
  resolve(msg)
})

function explain(error) {
  const text = String(error || '')
  const at = text.indexOf('\n')
  const code = at < 0 ? text : text.slice(0, at)
  const known = code === 'pushed' ? T.pushed_ : code === 'diverged' ? T.diverged : T[code]
  if (typeof known === 'string') return [known, at < 0 ? '' : text.slice(at + 1)]
  const lines = text.split('\n')
  return [lines[0], lines.length > 1 ? text : '']
}

const say = (code) => explain(code)[0]
const keyOf = (c) => c.path
const ticketOf = (name) => (/([A-Z][A-Z0-9]+-\d+)/.exec(name || '') || [])[1] || ''

function note(kind, text, detail) {
  const box = $('note')
  box.hidden = !text
  box.className = `note ${kind || ''}`
  box.textContent = text || ''
  if (detail) box.append(el('pre', '', detail))
}

let toastTimer = 0
function toast(kind, text, detail) {
  const box = $('toast')
  clearTimeout(toastTimer)
  box.hidden = !text
  box.className = `toast ${kind || ''}`
  box.textContent = text || ''
  if (detail) box.append(el('pre', '', detail))
  if (text) toastTimer = setTimeout(() => (box.hidden = true), kind === 'err' ? 9000 : 3500)
}

function fail(reply) {
  const [text, detail] = explain(reply.error)
  toast('err', text, detail)
}

function splitPath(path) {
  const at = path.lastIndexOf('/')
  return at < 0 ? ['', path] : [path.slice(0, at), path.slice(at + 1)]
}

const prefixOf = (key) => (key ? `feat: [${key}] ` : '')

function hasMessage() {
  const text = $('message').value.trim()
  return !!text && text !== prefixOf(state.key).trim() && text !== state.key
}

async function refresh() {
  const reply = await ask('status')
  if (!reply.ok) {
    state.changes = []
    state.branch = null
    state.counts = {}
    state.operation = null
    renderOpbar()
    renderTop()
    renderTabs()
    renderList(say(reply.error))
    renderDiff()
    return
  }
  const data = reply.data
  const moved = state.dir && state.dir !== data.dir
  state.dir = data.dir
  state.root = data.root
  state.branch = data.branch
  state.last = data.last
  state.changes = data.changes
  state.counts = data.counts || {}
  state.operation = data.operation || null
  state.merging = data.merging || null
  const seen = new Set()
  for (const c of state.changes) {
    seen.add(keyOf(c))
    if (!state.checked.has(keyOf(c))) state.checked.set(keyOf(c), c.kind !== 'untracked')
  }
  for (const k of [...state.checked.keys()]) if (!seen.has(k)) state.checked.delete(k)
  const message = $('message')
  if ((!message.value || moved) && data.draft && document.activeElement !== message) {
    message.value = data.draft
    state.draftSent = data.draft
  }
  const key = ticketOf(state.branch && state.branch.name)
  const bare = !message.value.trim() || message.value.trim() === prefixOf(state.key).trim() || message.value.trim() === state.key
  state.key = key
  if (bare && document.activeElement !== message) {
    message.value = state.operation === 'merge' && state.merging ? `Merge branch '${state.merging}'` : prefixOf(key)
  }
  $('amend').disabled = state.operation === 'merge'
  renderOpbar()
  if (!state.changes.some((c) => keyOf(c) === state.active)) state.active = state.changes[0] ? keyOf(state.changes[0]) : null
  renderTop()
  renderTabs()
  renderList()
  loadDiff()
  if (state.tab !== 'changes') loadTab()
}

function branchName() {
  const b = state.branch
  if (!b) return ''
  return b.name === 'HEAD (no branch)' ? T.detached : b.name
}

function renderTop() {
  const b = state.branch
  const btn = $('branch-btn')
  btn.innerHTML = ICONS.branch
  btn.append(el('span', 'name', branchName()))
  btn.insertAdjacentHTML('beforeend', ICONS.caret)
  btn.lastElementChild.classList.add('caret')
  btn.disabled = !b
  btn.classList.toggle('open', !!state.menu.open)
  const chip = $('ticket')
  chip.hidden = !state.key
  chip.textContent = state.key
  let sync = ''
  if (b && b.upstream) {
    sync = b.upstream
    if (b.ahead) sync += ` ↑${b.ahead}`
    if (b.behind) sync += ` ↓${b.behind}`
  } else if (b && state.last !== null) {
    sync = T.noUpstream
  }
  $('sync').textContent = sync
  const real = b && b.name !== 'HEAD (no branch)'
  const set = (id, icon, text, enabled) => {
    const node = $(id)
    node.innerHTML = ICONS[icon]
    if (text) node.append(document.createTextNode(text))
    node.disabled = !enabled || state.busy || !!state.op
  }
  set('fetch', 'fetch', state.op === 'fetch' ? T.fetching : T.fetch, !!b)
  set('pull', 'pull', state.op === 'pull' ? T.pulling : T.pull(b && b.behind), real && b.upstream && b.behind > 0)
  set('push', 'push', state.op === 'push' ? T.pushing : T.push(b && b.upstream ? b.ahead : 0), real && state.last !== null && (b.ahead > 0 || !b.upstream))
  set('refresh', 'refresh', '', true)
  $('refresh').title = T.refresh
}

function renderTabs() {
  const n = {
    changes: state.changes.length,
    branches: state.counts.branches || 0,
    history: state.counts.unpushed || 0,
    stashes: state.counts.stashes || 0,
    worktrees: state.counts.worktrees > 1 ? state.counts.worktrees : 0,
  }
  for (const b of $('tabs').querySelectorAll('button')) {
    const tab = b.dataset.tab
    b.textContent = T[tab]
    if (n[tab]) b.append(el('span', 'n', String(n[tab])))
    b.classList.toggle('on', tab === state.tab)
  }
}

function setTab(tab) {
  state.tab = tab
  closeMenu()
  closeRowMenu()
  for (const t of ['changes', 'branches', 'history', 'stashes', 'worktrees']) $(`view-${t}`).hidden = t !== tab
  renderTabs()
  if (tab === 'changes') {
    renderList()
    loadDiff()
  } else loadTab()
}

function loadTab() {
  if (state.tab === 'branches') loadBranches()
  else if (state.tab === 'history') loadHistory()
  else if (state.tab === 'stashes') loadStashes()
  else if (state.tab === 'worktrees') loadWorktrees()
}

async function topAction(op, type, done) {
  state.op = op
  renderTop()
  const reply = await ask(type)
  state.op = null
  if (reply.ok) toast('ok', done)
  else fail(reply)
  await refresh()
}

function openMenu() {
  state.menu = { open: true, mode: 'list', filter: '', ticket: '', base: '', data: null, error: '' }
  renderMenu()
  ask('branches').then((reply) => {
    if (!state.menu.open) return
    if (reply.ok) {
      state.menu.data = reply.data
      state.menu.base = (reply.data.bases[0] || {}).name || ''
    } else state.menu.error = say(reply.error)
    renderMenu()
  })
}

function closeMenu() {
  if (!state.menu.open) return
  state.menu = { open: false }
  renderMenu()
}

function renderMenu() {
  const box = $('menu')
  const m = state.menu
  box.hidden = !m.open
  $('branch-btn').classList.toggle('open', !!m.open)
  box.textContent = ''
  if (!m.open) return
  if (m.mode === 'new') return renderNewBranch(box)
  const search = el('label', 'search')
  search.innerHTML = ICONS.search
  const input = el('input')
  input.placeholder = T.filter
  input.value = m.filter
  input.oninput = () => {
    m.filter = input.value
    renderBranchList(list)
  }
  input.onkeydown = (e) => {
    if (e.key === 'Enter') {
      const first = list.querySelector('.m-item')
      if (first) first.click()
    }
  }
  search.append(input)
  const create = button('ghost m-new', T.newBranch, 'plus', () => {
    m.mode = 'new'
    renderMenu()
  })
  create.disabled = !m.data
  const list = el('div', 'm-list')
  box.append(search, create, el('div', 'm-sep'), list)
  renderBranchList(list)
  input.focus()
}

function renderBranchList(list) {
  const m = state.menu
  list.textContent = ''
  if (m.error) return list.append(el('div', 'm-empty', m.error))
  if (!m.data) return list.append(el('div', 'm-empty', T.loading))
  const f = m.filter.toLowerCase()
  const item = (name, remote, tree) => {
    const b = el('button', 'm-item')
    b.type = 'button'
    const tick = el('span', 'tick')
    if (!remote && name === m.data.current) tick.innerHTML = ICONS.check
    const meta = !remote && name === m.data.current ? T.current : tree ? T.inWorktree : ''
    b.append(tick, el('span', 'label', name), el('span', 'meta', meta))
    b.onclick = () => {
      if (!remote && name === m.data.current) return closeMenu()
      if (tree) return toast('', T.checkedOutIn(name, tree))
      switchTo(name, remote)
    }
    return b
  }
  const local = m.data.local.filter((b) => b.name.toLowerCase().includes(f))
  const remote = m.data.remote.filter((b) => b.name.toLowerCase().includes(f))
  if (local.length) {
    list.append(el('div', 'm-group', T.local))
    for (const b of local) list.append(item(b.name, false, b.worktree))
  }
  if (remote.length) {
    list.append(el('div', 'm-group', T.remote))
    for (const b of remote) list.append(item(b.name, true, null))
  }
  if (!local.length && !remote.length) list.append(el('div', 'm-empty', T.noMatch))
}

function newBranchName(ticket) {
  const t = ticket.trim()
  if (!t) return ''
  return `feature/${/^[a-z][a-z0-9]+-\d+$/i.test(t) ? t.toUpperCase() : t}`
}

function renderNewBranch(box) {
  const m = state.menu
  const form = el('form', 'form')
  const field = el('label', 'input')
  const input = el('input')
  input.placeholder = 'REC-123'
  input.value = m.ticket
  field.append(el('span', '', 'feature/'), input)
  const preview = el('div', 'preview')
  const error = el('div', 'form-error', m.error || '')
  error.hidden = !m.error
  const bases = m.data.current && !m.data.bases.some((b) => b.name === m.data.current) ? [...m.data.bases, { name: m.data.current, start: m.data.current }] : m.data.bases
  const create = el('button', 'primary', T.create)
  create.type = 'submit'
  const update = () => {
    const name = newBranchName(m.ticket)
    const base = bases.find((b) => b.name === m.base)
    preview.textContent = name || 'feature/…'
    if (base) preview.append(el('span', 'sync', T.from(base.start)))
    create.disabled = !name || !base || /\s/.test(m.ticket.trim())
  }
  input.oninput = () => {
    m.ticket = input.value
    update()
  }
  const segs = el('div', 'segments')
  for (const b of bases) {
    const s = button(b.name === m.base ? 'on' : '', b.name, null, () => {
      m.base = b.name
      for (const x of segs.children) x.classList.toggle('on', x === s)
      update()
    })
    segs.append(s)
  }
  const cancel = button('ghost', T.cancel, null, () => {
    m.mode = 'list'
    m.error = ''
    renderMenu()
  })
  const actions = el('div', 'form-actions')
  actions.append(cancel, create)
  form.append(el('div', 'label', T.ticketKey), field, el('div', 'label', T.base))
  form.append(bases.length ? segs : el('div', 'form-error', T.noBases))
  form.append(el('div', 'label', T.branchName), preview, error, actions)
  form.onsubmit = async (e) => {
    e.preventDefault()
    if (create.disabled) return
    const name = newBranchName(m.ticket)
    create.disabled = true
    const reply = await ask('create', { name, base: m.base })
    if (!reply.ok) {
      m.error = say(reply.error)
      return renderMenu()
    }
    closeMenu()
    toast('ok', T.created(reply.data.branch, reply.data.start))
    await refresh()
  }
  box.append(form)
  update()
  input.focus()
}

async function switchTo(name, remote) {
  closeMenu()
  const reply = await ask('switch', { branch: name, remote })
  if (reply.ok) toast('ok', T.switched(reply.data.branch || name))
  else fail(reply)
  await refresh()
}

function groups() {
  const conflict = state.changes.filter((c) => c.kind === 'conflict')
  const tracked = state.changes.filter((c) => c.kind !== 'untracked' && c.kind !== 'conflict')
  const untracked = state.changes.filter((c) => c.kind === 'untracked')
  return [
    [T.conflicts, conflict],
    [T.changes, tracked],
    [T.unversioned, untracked],
  ].filter(([, list]) => list.length)
}

function renderList(error) {
  const list = $('list')
  list.textContent = ''
  if (error) {
    list.append(el('div', 'empty', error))
  } else if (!state.changes.length) {
    list.append(el('div', 'empty', T.clean))
  }
  for (const [title, items] of groups()) {
    const head = el('div', 'group')
    const box = el('input')
    box.type = 'checkbox'
    const on = items.filter((c) => state.checked.get(keyOf(c))).length
    box.checked = on === items.length
    box.indeterminate = on > 0 && on < items.length
    box.onchange = () => {
      for (const c of items) state.checked.set(keyOf(c), box.checked)
      renderList()
    }
    head.append(box, el('span', '', title), el('span', 'n', String(items.length)))
    list.append(head)
    for (const c of items) list.append(row(c))
  }
  const total = state.changes.length
  const checked = state.changes.filter((c) => state.checked.get(keyOf(c))).length
  $('count').textContent = total ? T.checked(checked, total) : T.changes
  const all = $('all')
  all.checked = total > 0 && checked === total
  all.indeterminate = checked > 0 && checked < total
  all.disabled = !total
  renderRollback()
  updateButtons()
}

function row(c) {
  const r = el('div', `row k-${c.kind}${keyOf(c) === state.active ? ' active' : ''}`)
  r.dataset.key = keyOf(c)
  r.title = c.orig ? `${c.orig} → ${c.path}` : c.path
  const box = el('input')
  box.type = 'checkbox'
  box.checked = !!state.checked.get(keyOf(c))
  box.onclick = (e) => e.stopPropagation()
  box.onchange = () => {
    state.checked.set(keyOf(c), box.checked)
    renderList()
  }
  const [dir, base] = splitPath(c.path)
  const file = el('span', 'file')
  file.append(el('span', 'base', base))
  if (dir) file.append(el('span', 'dir', dir))
  r.append(box, el('span', 'letter', LETTER[c.kind] || '?'), file)
  r.onclick = () => select(keyOf(c))
  return r
}

function select(key) {
  if (key === state.active) return
  state.active = key
  for (const r of $('list').querySelectorAll('.row')) r.classList.toggle('active', r.dataset.key === key)
  const active = $('list').querySelector('.row.active')
  if (active) active.scrollIntoView({ block: 'nearest' })
  loadDiff()
}

function checkedChanges() {
  return state.changes.filter((c) => state.checked.get(keyOf(c)))
}

function renderRollback() {
  const box = $('rollback-box')
  box.textContent = ''
  const targets = checkedChanges().filter((c) => c.kind !== 'untracked')
  if (state.confirming && targets.length) {
    const yes = el('button', 'danger', T.rollbackYes)
    const no = el('button', 'ghost', T.rollbackNo)
    yes.onclick = doRollback
    no.onclick = () => {
      state.confirming = false
      renderRollback()
    }
    box.append(el('span', '', T.rollbackAsk(targets.length)), yes, no)
    return
  }
  state.confirming = false
  const btn = el('button', 'ghost')
  btn.innerHTML = ICONS.undo
  btn.append(document.createTextNode(T.rollback))
  btn.disabled = !targets.length || state.busy
  btn.onclick = () => {
    state.confirming = true
    renderRollback()
  }
  box.append(btn)
}

async function doRollback() {
  const files = checkedChanges()
    .filter((c) => c.kind !== 'untracked')
    .map((c) => ({ path: c.path, orig: c.orig, kind: c.kind }))
  state.confirming = false
  setBusy(true)
  const reply = await ask('rollback', { files })
  setBusy(false)
  if (!reply.ok) note('err', say(reply.error))
  else note('', '')
  await refresh()
}

let diffToken = 0

async function loadDiff() {
  const change = state.changes.find((c) => keyOf(c) === state.active)
  const token = ++diffToken
  if (!change) {
    state.diff = null
    renderDiff()
    return
  }
  $('diff-path').textContent = change.orig ? `${change.orig} → ${change.path}` : change.path
  $('diff-stats').textContent = ''
  const reply = await ask('diff', { path: change.path, orig: change.orig, kind: change.kind })
  if (token !== diffToken) return
  state.diff = reply.ok ? { change, ...reply.data } : { change, error: say(reply.error) }
  renderDiff()
}

function parse(text) {
  const hunks = []
  let hunk = null
  let binary = false
  const all = text.split('\n')
  if (all[all.length - 1] === '') all.pop()
  for (const line of all) {
    if (line.startsWith('@@')) {
      const m = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/.exec(line)
      hunk = { head: line, old: m ? +m[1] : 0, new: m ? +m[2] : 0, lines: [] }
      hunks.push(hunk)
      continue
    }
    if (!hunk) {
      if (line.startsWith('Binary files') || line.startsWith('GIT binary patch')) binary = true
      continue
    }
    if (line.startsWith('\\')) continue
    const sign = line[0]
    if (sign === '+' || sign === '-' || sign === ' ') hunk.lines.push([sign, line.slice(1)])
  }
  return { hunks, binary }
}

function renderDiff() {
  const body = $('diff')
  body.textContent = ''
  for (const b of $('modes').querySelectorAll('button')) {
    b.textContent = T[b.dataset.mode]
    b.classList.toggle('on', b.dataset.mode === state.mode)
  }
  const d = state.diff
  renderOpen()
  if (!d) {
    $('diff-path').textContent = ''
    $('diff-stats').textContent = ''
    body.append(el('div', 'diff-note', state.changes.length ? T.pick : ''))
    return
  }
  if (d.error) {
    body.append(el('div', 'diff-note', d.error))
    return
  }
  const { hunks, binary } = parse(d.diff)
  let plus = 0
  let minus = 0
  for (const h of hunks) for (const [s] of h.lines) s === '+' ? plus++ : s === '-' && minus++
  const stats = $('diff-stats')
  stats.textContent = ''
  if (plus || minus) stats.append(el('span', 'plus', `+${plus}`), el('span', 'minus', `−${minus}`))
  if (binary) return body.append(el('div', 'diff-note', T.binary))
  if (!hunks.length) return body.append(el('div', 'diff-note', T.noDiff))
  body.append(state.mode === 'split' ? splitView(hunks) : unifiedView(hunks))
  if (d.truncated) body.append(el('div', 'diff-note', T.truncated))
}

const HIGHLIGHT_LIMIT = 20000

function langFor(hunks) {
  const d = state.diff
  const total = hunks.reduce((n, h) => n + h.lines.length, 0)
  return d && d.change && total <= HIGHLIGHT_LIMIT ? Highlight.langOf(d.change.path) : null
}

function codeCell(cls, text, tokens) {
  const cell = el('div', cls)
  if (!tokens) {
    cell.textContent = text
    return cell
  }
  for (const [kind, part] of tokens) {
    if (kind) cell.append(el('span', `tk-${kind}`, part))
    else cell.append(document.createTextNode(part))
  }
  return cell
}

function unifiedView(hunks) {
  const grid = el('div', 'lines')
  const frag = document.createDocumentFragment()
  const lang = langFor(hunks)
  for (const h of hunks) {
    frag.append(el('div', 'hunk', h.head))
    let o = h.old
    let n = h.new
    const before = {}
    const after = {}
    for (const [s, text] of h.lines) {
      const tone = s === '+' ? 'add' : s === '-' ? 'del' : ''
      let tokens = null
      if (lang) {
        tokens = Highlight.line(text, lang, s === '-' ? before : after)
        if (s === ' ') Highlight.line(text, lang, before)
      }
      frag.append(
        el('div', `num ${tone}`, s === '+' ? '' : String(o)),
        el('div', `num ${tone}`, s === '-' ? '' : String(n)),
        el('div', `sign ${tone}`, s === ' ' ? '' : s === '-' ? '−' : '+'),
        codeCell(`code ${tone}`, text, tokens),
      )
      if (s !== '+') o++
      if (s !== '-') n++
    }
  }
  grid.append(frag)
  return grid
}

function splitView(hunks) {
  const grid = el('div', 'lines split')
  const frag = document.createDocumentFragment()
  const lang = langFor(hunks)
  const side = (num, sign, text, tone, gap, st) => {
    frag.append(
      el('div', `num ${tone}${gap ? ' gap' : ''}`, num),
      el('div', `sign ${tone}`, sign),
      codeCell(`code ${tone}`, text, lang && st ? Highlight.line(text, lang, st) : null),
    )
  }
  for (const h of hunks) {
    frag.append(el('div', 'hunk', h.head))
    let o = h.old
    let n = h.new
    const before = {}
    const after = {}
    let i = 0
    while (i < h.lines.length) {
      const [s, text] = h.lines[i]
      if (s === ' ') {
        side(String(o++), '', text, '', false, before)
        side(String(n++), '', text, '', true, after)
        i++
        continue
      }
      const dels = []
      const adds = []
      while (i < h.lines.length && h.lines[i][0] === '-') dels.push(h.lines[i++][1])
      while (i < h.lines.length && h.lines[i][0] === '+') adds.push(h.lines[i++][1])
      for (let k = 0; k < Math.max(dels.length, adds.length); k++) {
        if (k < dels.length) side(String(o++), '−', dels[k], 'del', false, before)
        else side('', '', '', 'blank', false, null)
        if (k < adds.length) side(String(n++), '+', adds[k], 'add', true, after)
        else side('', '', '', 'blank', true, null)
      }
    }
  }
  grid.append(frag)
  return grid
}

function renderOpen() {
  const b = $('open')
  const d = state.diff
  const c = d && d.change
  b.hidden = !c || c.kind === 'deleted' || !!d.error
  b.innerHTML = ICONS.editor
  b.append(document.createTextNode(T.open))
  b.title = T.openHint
}

async function doOpen() {
  const d = state.diff
  if (!d || !d.change) return
  const first = d.diff ? parse(d.diff).hunks[0] : null
  const reply = await ask('open', { path: d.change.path, line: first && first.new > 0 ? first.new : 1 })
  if (!reply.ok) fail(reply)
}

function setBusy(on, text) {
  state.busy = on
  if (on && text) note('', text)
  updateButtons()
  renderRollback()
  renderTop()
}

function updateButtons() {
  const amend = $('amend').checked
  const any = checkedChanges().length > 0
  const can = !state.busy && !state.generating && hasMessage() && (any || amend)
  $('commit').disabled = !can
  $('commit-push').disabled = !can
  const gen = $('generate')
  gen.innerHTML = ICONS.spark
  gen.append(document.createTextNode(state.generating ? T.generating : T.generate))
  gen.title = T.generateHint
  gen.disabled = state.busy || state.generating || !any
  $('message').disabled = state.generating
}

async function doCommit(push) {
  const message = $('message').value
  if (!hasMessage()) return note('err', T['empty-message'])
  const files = []
  const untracked = []
  for (const c of checkedChanges()) {
    if (c.orig) files.push(c.orig)
    files.push(c.path)
    if (c.kind === 'untracked') untracked.push(c.path)
  }
  setBusy(true, T.committing)
  const reply = await ask('commit', { message, files, untracked, amend: $('amend').checked, push: false })
  setBusy(false)
  if (!reply.ok) {
    const [text, detail] = explain(reply.error)
    note('err', text, detail)
    return
  }
  $('message').value = prefixOf(state.key)
  $('amend').checked = false
  state.draftSent = ''
  const done = T.committed(reply.data.summary)
  note('ok', done)
  await refresh()
  if (!push) return
  if (!(await confirmPush())) return note('ok', `${done} ${T.notPushedYet}`)
  setBusy(true, T.pushing)
  const pushed = await ask('push')
  setBusy(false)
  if (pushed.ok) note('ok', `${done} ${T.pushed}`)
  else note('err', `${done} ${T.pushFailed}`, say(pushed.error))
  await refresh()
}

function confirmPush(branch) {
  return new Promise((resolve) => {
    ask('outgoing', branch ? { branch } : {}).then((reply) => {
      if (!reply.ok) {
        fail(reply)
        return resolve(false)
      }
      const d = reply.data
      const back = $('modal')
      const before = document.activeElement
      let selected = d.commits[0] ? d.commits[0].hash : null
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          finish(false)
        }
      }
      const finish = (value) => {
        back.hidden = true
        back.textContent = ''
        document.removeEventListener('keydown', onKey, true)
        if (before && before.focus) before.focus()
        resolve(value)
      }
      document.addEventListener('keydown', onKey, true)
      back.onmousedown = (e) => e.target === back && finish(false)
      const dialog = el('div', 'modal')
      dialog.setAttribute('role', 'dialog')
      dialog.setAttribute('aria-modal', 'true')
      dialog.append(el('h2', '', T.pushTitle(d.commits.length)), el('div', 'sub', T.pushTo(d.target, d.new)))
      const body = el('div', 'm-body')
      const files = el('div', 'm-files')
      const showFiles = async (hash) => {
        files.textContent = ''
        const commit = d.commits.find((c) => c.hash === hash)
        if (!commit) return
        const reply = await ask('commit-files', { hash })
        if (selected !== hash) return
        const head = el('div', 'group', T.filesOf(commit.short))
        const list = reply.ok ? reply.data.files : []
        head.append(el('span', 'n', String(list.length)))
        files.append(head)
        for (const f of list) {
          const r = el('div', `row k-${KIND[f.letter] || 'modified'}`)
          const [dir, base] = splitPath(f.path)
          const file = el('span', 'file')
          file.append(el('span', 'base', base))
          if (dir) file.append(el('span', 'dir', dir))
          r.title = f.orig ? `${f.orig} → ${f.path}` : f.path
          r.append(el('span'), el('span', 'letter', f.letter), file)
          files.append(r)
        }
      }
      if (!d.commits.length) body.append(el('div', 'empty', T.nothingNew))
      for (const c of d.commits) {
        const r = el('div', `hist-row${c.hash === selected ? ' active' : ''}`)
        const text = el('span')
        text.append(el('div', 'subj', c.subject), el('div', 'sub2', `${c.author} · ${c.when}`))
        r.append(el('span', 'hash', c.short), text, el('span'))
        r.onclick = () => {
          selected = c.hash
          for (const x of body.querySelectorAll('.hist-row')) x.classList.toggle('active', x === r)
          showFiles(c.hash)
        }
        body.append(r)
      }
      body.append(files)
      const actions = el('div', 'm-actions')
      const go = el('button', 'primary', T.pushNow)
      go.type = 'button'
      go.onclick = () => finish(true)
      actions.append(button('ghost', T.cancel, null, () => finish(false)), go)
      dialog.append(body, actions)
      back.textContent = ''
      back.append(dialog)
      back.hidden = false
      go.focus()
      if (selected) showFiles(selected)
    })
  })
}

async function doGenerate() {
  const files = []
  const untracked = []
  for (const c of checkedChanges()) {
    if (c.orig) files.push(c.orig)
    files.push(c.path)
    if (c.kind === 'untracked') untracked.push(c.path)
  }
  if (!files.length) return
  state.generating = true
  note('', '')
  updateButtons()
  const reply = await ask('generate', { files, untracked, key: state.key })
  state.generating = false
  if (reply.ok) {
    $('message').value = reply.data.message
    saveDraft()
  } else {
    const [text, detail] = explain(reply.error)
    note('err', text, detail)
  }
  updateButtons()
}

let draftTimer = 0
function saveDraft() {
  clearTimeout(draftTimer)
  draftTimer = setTimeout(() => {
    const text = hasMessage() ? $('message').value : ''
    if (text === state.draftSent) return
    state.draftSent = text
    squadron.send({ type: 'draft', text })
  }, 400)
}

function moveActive(step) {
  const rows = [...$('list').querySelectorAll('.row')]
  if (!rows.length) return
  const at = rows.findIndex((r) => r.dataset.key === state.active)
  const next = rows[Math.max(0, Math.min(rows.length - 1, at + step))]
  select(next.dataset.key)
}

async function loadHistory() {
  const reply = await ask('history')
  const h = state.history
  if (!reply.ok) {
    h.data = null
    h.error = say(reply.error)
  } else {
    h.data = reply.data
    h.error = ''
    if (!h.data.commits.some((c) => c.hash === h.active)) {
      h.active = h.data.commits[0] ? h.data.commits[0].hash : null
      h.files = null
    }
  }
  renderHistory()
  loadCommitFiles()
}

async function loadCommitFiles() {
  const h = state.history
  if (!h.active) return
  if (h.files && h.files.hash === h.active) return
  const hash = h.active
  const reply = await ask('commit-files', { hash })
  if (h.active !== hash) return
  h.files = reply.ok ? reply.data : { hash, files: [] }
  renderHistoryDetail()
}

function renderHistory() {
  const h = state.history
  const list = $('hist-list')
  list.textContent = ''
  const base = $('hist-base')
  base.textContent = h.data ? (h.data.base ? T.sinceBase(h.data.base) : T.allHistory) : ''
  if (h.data) base.append(el('span', 'n', String(h.data.commits.length)))
  if (h.error) list.append(el('div', 'empty', h.error))
  else if (h.data && !h.data.commits.length) list.append(el('div', 'empty', T.noCommits))
  for (const c of h.data ? h.data.commits : []) {
    const r = el('div', `hist-row${c.hash === h.active ? ' active' : ''}`)
    const text = el('span')
    text.append(el('div', 'subj', c.subject), el('div', 'sub2', `${c.author} · ${c.when}`))
    r.append(el('span', 'hash', c.short), text, c.pushed ? el('span') : el('span', 'unpushed', T.notPushed))
    r.onclick = () => {
      h.active = c.hash
      for (const x of list.children) x.classList.toggle('active', x === r)
      renderHistoryDetail()
      loadCommitFiles()
    }
    list.append(r)
  }
  renderHistoryDetail()
}

function renderHistoryDetail() {
  const h = state.history
  const box = $('hist-detail')
  box.textContent = ''
  const commits = h.data ? h.data.commits : []
  const at = commits.findIndex((c) => c.hash === h.active)
  const c = commits[at]
  if (!c) return
  box.append(el('h3', '', c.subject))
  const meta = el('div', 'sub2')
  meta.append(el('span', 'hash', c.hash.slice(0, 12)), document.createTextNode(` · ${c.author} · ${c.when} · ${c.pushed ? T.pushedWord : T.notPushed}`))
  box.append(meta)
  if (c.body) box.append(el('pre', '', c.body))
  if (at === 0 && !c.pushed) {
    const actions = el('div', 'actions')
    actions.append(button('secondary', T.undo, 'undo', (e) => doUndo(e.currentTarget, c)))
    box.append(actions)
  } else box.append(el('div', 'actions'))
  if (!h.files || h.files.hash !== c.hash) return
  const head = el('div', 'group', T.files)
  head.append(el('span', 'n', String(h.files.files.length)))
  box.append(head)
  for (const f of h.files.files) {
    const r = el('div', `row k-${KIND[f.letter] || 'modified'}`)
    const [dir, base] = splitPath(f.path)
    const file = el('span', 'file')
    file.append(el('span', 'base', base))
    if (dir) file.append(el('span', 'dir', dir))
    r.title = f.orig ? `${f.orig} → ${f.path}` : f.path
    r.append(el('span'), el('span', 'letter', f.letter), file)
    box.append(r)
  }
}

async function doUndo(btn, c) {
  btn.disabled = true
  const reply = await ask('undo', { hash: c.hash })
  if (!reply.ok) {
    btn.disabled = false
    return fail(reply)
  }
  $('message').value = reply.data.message
  state.draftSent = reply.data.message
  toast('ok', T.undone(c.short))
  state.history.active = null
  setTab('changes')
  await refresh()
}

async function loadStashes() {
  const reply = await ask('stashes')
  const s = state.stashes
  s.list = reply.ok ? reply.data : null
  s.error = reply.ok ? '' : say(reply.error)
  renderStashes()
}

function renderStashes() {
  const s = state.stashes
  const box = $('view-stashes')
  box.textContent = ''
  box.append(el('p', 'section-note', T.stashNote))
  if (s.error) return box.append(el('div', 'empty', s.error))
  if (!s.list) return
  if (!s.list.length) return box.append(el('div', 'empty', T.noStash))
  for (const item of s.list) {
    const card = el('div', 'card')
    card.insertAdjacentHTML('beforeend', ICONS.stash)
    const text = el('div')
    const names = item.files.slice(0, 3).map((f) => f.path)
    const more = item.files.length > 3 ? ` +${item.files.length - 3}` : ''
    text.append(
      el('div', 't', `${item.ref} · ${item.subject}`),
      el('div', 'd', `${T.nFiles(item.files.length)} · ${item.when}${names.length ? ` · ${names.join(', ')}${more}` : ''}`),
    )
    const acts = el('div', 'acts')
    const go = (action, done) => async (e) => {
      e.currentTarget.disabled = true
      const reply = await ask('stash', { action, ref: item.ref, hash: item.hash })
      s.dropping = null
      if (reply.ok) toast('ok', done)
      else fail(reply)
      await refresh()
      loadStashes()
    }
    acts.append(button('secondary small', T.apply, null, go('apply', T.applied(item.ref))))
    acts.append(button('secondary small', T.pop, null, go('pop', T.popped(item.ref))))
    if (s.dropping === item.hash) {
      acts.append(button('danger small', T.dropYes, null, go('drop', T.dropped)))
      acts.append(
        button('ghost small', T.cancel, null, () => {
          s.dropping = null
          renderStashes()
        }),
      )
    } else {
      acts.append(
        button('ghost small', T.drop, 'trash', () => {
          s.dropping = item.hash
          renderStashes()
        }),
      )
    }
    card.append(text, acts)
    box.append(card)
  }
}

async function loadWorktrees() {
  const reply = await ask('worktrees')
  const w = state.worktrees
  w.data = reply.ok ? reply.data : null
  w.error = reply.ok ? '' : say(reply.error)
  renderWorktrees()
}

function shortPath(path, main) {
  return main && path.startsWith(`${main}/`) ? path.slice(main.length + 1) : path
}

function renderWorktrees() {
  const w = state.worktrees
  const box = $('view-worktrees')
  box.textContent = ''
  box.append(el('p', 'section-note', T.wtNote))
  if (w.error) return box.append(el('div', 'empty', w.error))
  if (!w.data) return
  for (const t of w.data.items) {
    const card = el('div', 'card')
    card.insertAdjacentHTML('beforeend', ICONS.folder)
    const text = el('div')
    const title = el('div', 't', t.main ? t.path : shortPath(t.path, w.data.main))
    if (t.main) title.append(el('span', 'here', T.mainCheckout))
    if (t.current) title.append(el('span', 'here', T.thisPanel))
    const parts = [t.branch || `${T.detached} ${t.head}`]
    parts.push(t.prunable ? T.missing : t.changes === null ? '?' : T.nChanges(t.changes))
    for (const a of t.agents) parts.push(T.agent(a.name || '…', T.statuses[a.status] || a.status))
    text.append(title, el('div', 'd', parts.join(' · ')))
    const acts = el('div', 'acts')
    const busy = t.agents.some((a) => a.status === 'working')
    if (t.agents.length) {
      acts.append(
        button('ghost small', T.showAgent, 'agent', async () => {
          const reply = await ask('show-agent', { id: t.agents[0].id })
          if (!reply.ok) fail(reply)
        }),
      )
    }
    if (!t.main) {
      if (w.removing === t.path) {
        acts.append(button('danger small', T.removeYes(t.changes || 0), null, (e) => removeTree(e.currentTarget, t, true)))
        acts.append(
          button('ghost small', T.cancel, null, () => {
            w.removing = null
            renderWorktrees()
          }),
        )
      } else {
        const back = button('secondary small', T.bringBack, 'back', (e) => bringBack(e.currentTarget, t))
        back.disabled = busy || t.prunable || !t.branch
        if (busy) back.title = T['agent-working']
        const rm = button('ghost small', T.remove, 'trash', (e) => {
          if (t.changes > 0) {
            w.removing = t.path
            renderWorktrees()
          } else removeTree(e.currentTarget, t, false)
        })
        rm.disabled = busy
        if (busy) rm.title = T['agent-working']
        acts.append(back, rm)
      }
    }
    card.append(text, acts)
    box.append(card)
  }
}

async function bringBack(btn, t) {
  btn.disabled = true
  const reply = await ask('bring-back', { path: t.path })
  if (reply.ok) {
    toast('ok', T.broughtBack(reply.data.branch))
    setTab('changes')
  } else {
    fail(reply)
    loadWorktrees()
  }
  await refresh()
}

async function removeTree(btn, t, force) {
  btn.disabled = true
  const reply = await ask('remove-worktree', { path: t.path, force })
  state.worktrees.removing = null
  if (reply.ok) toast('ok', T.removed)
  else fail(reply)
  await refresh()
  loadWorktrees()
}

function renderOpbar() {
  const bar = $('opbar')
  bar.textContent = ''
  bar.hidden = !state.operation
  if (!state.operation) return
  const merge = state.operation === 'merge'
  bar.append(el('span', 'text', merge ? (state.merging ? T.mergeBar(state.merging) : T.mergeBarAny) : T.rebaseBar))
  if (!merge) bar.append(button('secondary small', T.continueRebase, null, (e) => opAction(e.currentTarget, 'continue', T.continued)))
  bar.append(button('ghost small', merge ? T.abortMerge : T.abortRebase, 'undo', (e) => opAction(e.currentTarget, 'abort', T.aborted)))
}

async function opAction(btn, type, done) {
  btn.disabled = true
  const reply = await ask(type)
  if (reply.ok) toast('ok', done)
  else fail(reply)
  await refresh()
}

async function loadBranches() {
  const reply = await ask('branch-list')
  const b = state.branchTab
  b.data = reply.ok ? reply.data : null
  b.error = reply.ok ? '' : say(reply.error)
  renderBranches()
}

let rowMenu = null

function closeRowMenu() {
  if (rowMenu) rowMenu.remove()
  rowMenu = null
}

function openRowMenu(anchor, items) {
  closeRowMenu()
  const menu = el('div', 'menu row-menu')
  for (const [label, icon, run, danger] of items) {
    const item = button(`m-item${danger ? ' danger-text' : ''}`, '', icon, () => {
      closeRowMenu()
      run()
    })
    item.append(el('span', 'label', label))
    menu.append(item)
  }
  document.body.append(menu)
  const r = anchor.getBoundingClientRect()
  const w = menu.offsetWidth
  const h = menu.offsetHeight
  menu.style.left = `${Math.max(6, Math.min(r.right - w, window.innerWidth - w - 6))}px`
  menu.style.top = `${r.bottom + h + 4 > window.innerHeight ? Math.max(6, r.top - h - 4) : r.bottom + 4}px`
  rowMenu = menu
}

async function branchAction(type, extra, done) {
  closeRowMenu()
  const reply = await ask(type, extra)
  const b = state.branchTab
  if (reply.ok) {
    b.renaming = null
    b.deleting = null
    b.dropping = null
    b.force = false
    toast('ok', done(reply.data))
  } else if (reply.error === 'not-merged') {
    b.force = true
    toast('err', T['not-merged'])
  } else fail(reply)
  await refresh()
  if (!reply.ok && (type === 'merge' || type === 'rebase') && state.operation) setTab('changes')
  return reply.ok
}

function branchCard(info, remote) {
  const b = state.branchTab
  const current = !remote && info.current
  const card = el('div', `card${current ? ' current' : ''}`)
  card.insertAdjacentHTML('beforeend', ICONS.branch)
  const text = el('div')
  const title = el('div', 't', info.name)
  if (current) title.append(el('span', 'here', T.currentShort))
  if (info.worktree) title.append(el('span', 'here', T.inWorktree))
  const parts = []
  if (!remote) {
    if (info.gone) parts.push(T.gone)
    else if (info.upstream) {
      let sync = info.upstream
      if (info.ahead) sync += ` ↑${info.ahead}`
      if (info.behind) sync += ` ↓${info.behind}`
      parts.push(sync)
    } else parts.push(T.noRemoteBranch)
  }
  if (info.subject) parts.push(info.subject)
  if (info.when) parts.push(info.when)
  text.append(title, el('div', 'd', parts.join(' · ')))
  const acts = el('div', 'acts')
  const cur = b.data.current
  if (!remote && b.renaming === info.name) {
    const form = el('form', 'edit')
    const field = el('label', 'input')
    const input = el('input')
    input.value = info.name
    field.append(input)
    const save = el('button', 'primary', T.save)
    save.type = 'submit'
    form.append(field, save, button('ghost small', T.cancel, null, () => {
      b.renaming = null
      renderBranches()
    }))
    form.onsubmit = (e) => {
      e.preventDefault()
      const to = input.value.trim()
      if (!to || to === info.name) return
      save.disabled = true
      branchAction('rename', { from: info.name, to }, (d) => T.renamed(d.branch))
    }
    text.append(form)
    setTimeout(() => input.select(), 0)
  } else if (!remote && b.deleting === info.name) {
    if (b.force) text.append(el('div', 'warn', T['not-merged']))
    acts.append(
      button('danger small', b.force ? T.deleteForce : T.deleteYes, 'trash', (e) => {
        e.currentTarget.disabled = true
        branchAction('delete-branch', { branch: info.name, force: b.force }, () => T.deleted(info.name))
      }),
      button('ghost small', T.cancel, null, () => {
        b.deleting = null
        b.force = false
        renderBranches()
      }),
    )
  } else if (remote && b.dropping === info.name) {
    acts.append(
      button('danger small', T.deleteRemoteYes, 'trash', (e) => {
        e.currentTarget.disabled = true
        branchAction('delete-remote', { branch: info.name }, () => T.deletedRemote(info.name))
      }),
      button('ghost small', T.cancel, null, () => {
        b.dropping = null
        renderBranches()
      }),
    )
  } else {
    const canUpdate = !remote && !info.worktree && !!info.upstream && !info.gone
    const update = () =>
      branchAction('update-branch', { branch: info.name }, (d) => (d.current ? T.pulled : d.updated ? T.updated(info.name, d.updated) : T.upToDate(info.name)))
    if (canUpdate && info.behind > 0) {
      acts.append(
        button('secondary small', T.updateBehind(info.behind), 'pull', (e) => {
          e.currentTarget.disabled = true
          update()
        }),
      )
    }
    if (!current) {
      const sw = button('secondary small', T.switchTo, null, () => switchTo(info.name, remote))
      if (info.worktree) {
        sw.onclick = () => toast('', T.checkedOutIn(info.name, info.worktree))
      }
      acts.append(sw)
    }
    const items = []
    if (!current && cur) {
      items.push([T.mergeInto(cur), 'merge', () => branchAction('merge', { branch: info.name }, () => T.merged(info.name))])
      items.push([T.rebaseOnto(cur), 'rebase', () => branchAction('rebase', { branch: info.name }, () => T.rebased(info.name))])
    }
    if (canUpdate) items.push([T.updateBranch, 'pull', update])
    if (!remote) {
      items.push([
        T.pushBranch,
        'push',
        async () => {
          if (await confirmPush(info.name)) branchAction('push-branch', { branch: info.name }, () => T.pushedBranch(info.name))
        },
      ])
      items.push([T.rename, 'editor', () => {
        b.renaming = info.name
        renderBranches()
      }])
      if (!current) {
        items.push([T.deleteBranch, 'trash', () => {
          b.deleting = info.name
          b.force = false
          renderBranches()
        }, true])
      }
    } else {
      items.push([T.deleteRemote, 'trash', () => {
        b.dropping = info.name
        renderBranches()
      }, true])
    }
    if (items.length) {
      const more = button('icon', '', 'dots', (e) => {
        e.stopPropagation()
        if (rowMenu && rowMenu.dataset.for === info.name) return closeRowMenu()
        openRowMenu(e.currentTarget, items)
        rowMenu.dataset.for = info.name
      })
      more.title = T.more
      acts.append(more)
    }
  }
  card.append(text, acts)
  return card
}

function renderBranches() {
  const b = state.branchTab
  const box = $('view-branches')
  const keepFocus = document.activeElement && document.activeElement.id === 'branch-filter'
  box.textContent = ''
  const tools = el('div', 'pane-tools')
  const search = el('label', 'search')
  search.innerHTML = ICONS.search
  const input = el('input')
  input.id = 'branch-filter'
  input.placeholder = T.filter
  input.value = b.filter
  input.oninput = () => {
    b.filter = input.value
    renderBranches()
  }
  search.append(input)
  const create = button('secondary', T.newBranchShort, 'plus', () => {
    openMenu()
    state.menu.mode = 'new'
  })
  tools.append(search, create)
  box.append(tools)
  if (keepFocus) {
    input.focus()
    input.setSelectionRange(input.value.length, input.value.length)
  }
  if (b.error) return box.append(el('div', 'empty', b.error))
  if (!b.data) return
  const f = b.filter.toLowerCase()
  const local = b.data.local.filter((x) => x.name.toLowerCase().includes(f))
  const remote = b.data.remote.filter((x) => x.name.toLowerCase().includes(f))
  if (local.length) {
    const head = el('div', 'group', T.local)
    head.append(el('span', 'n', String(local.length)))
    box.append(head)
    for (const x of local) box.append(branchCard(x, false))
  }
  if (remote.length) {
    const head = el('div', 'group', T.remote)
    head.append(el('span', 'n', String(remote.length)))
    box.append(head)
    for (const x of remote) box.append(branchCard(x, true))
  }
  if (!local.length && !remote.length) box.append(el('div', 'empty', T.noMatch))
}

function init() {
  $('refresh').onclick = () => {
    note('', '')
    refresh()
  }
  $('fetch').onclick = () => topAction('fetch', 'fetch', T.fetched)
  $('pull').onclick = () => topAction('pull', 'pull', T.pulled)
  $('push').onclick = async () => {
    if (await confirmPush()) topAction('push', 'push', T.pushed)
  }
  $('branch-btn').onclick = () => (state.menu.open ? closeMenu() : openMenu())
  $('open').onclick = doOpen
  $('generate').onclick = doGenerate
  $('toast').onclick = () => ($('toast').hidden = true)
  for (const b of $('tabs').querySelectorAll('button')) b.onclick = () => setTab(b.dataset.tab)
  document.addEventListener('mousedown', (e) => {
    if (rowMenu && !rowMenu.contains(e.target) && !e.target.closest('.card .icon')) closeRowMenu()
    if (!state.menu.open) return
    if ($('menu').contains(e.target) || $('branch-btn').contains(e.target)) return
    closeMenu()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeRowMenu()
    if (e.key === 'Escape' && state.menu.open) closeMenu()
  })
  $('message').placeholder = T.message
  $('amend-label').textContent = T.amend
  $('commit').textContent = T.commit
  $('commit-push').textContent = T.commitPush
  $('message').addEventListener('input', () => {
    updateButtons()
    saveDraft()
  })
  $('message').addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!$('commit').disabled) doCommit(e.shiftKey)
    }
  })
  $('amend').onchange = () => {
    const message = $('message')
    if ($('amend').checked && !hasMessage() && state.last) message.value = state.last
    else if (!$('amend').checked && message.value === state.last) message.value = prefixOf(state.key)
    updateButtons()
    saveDraft()
  }
  $('commit-form').onsubmit = (e) => {
    e.preventDefault()
    doCommit(false)
  }
  $('commit-push').onclick = () => doCommit(true)
  $('all').onchange = () => {
    for (const c of state.changes) state.checked.set(keyOf(c), $('all').checked)
    renderList()
  }
  for (const b of $('modes').querySelectorAll('button')) {
    b.onclick = () => {
      state.mode = b.dataset.mode
      renderDiff()
    }
  }
  $('list').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      moveActive(e.key === 'ArrowDown' ? 1 : -1)
    } else if (e.key === ' ' && state.active) {
      e.preventDefault()
      state.checked.set(state.active, !state.checked.get(state.active))
      renderList()
    }
  })
  for (const id of ['view-branches', 'view-stashes', 'view-worktrees']) $(id).addEventListener('scroll', closeRowMenu)
  window.addEventListener('resize', closeRowMenu)
  window.addEventListener('focus', () => state.dir && !state.busy && refresh())
  document.addEventListener('visibilitychange', () => !document.hidden && state.dir && !state.busy && refresh())
  renderTop()
  renderTabs()
  renderDiff()
  refresh()
}

init()
