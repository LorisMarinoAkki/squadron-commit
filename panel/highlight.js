const Highlight = (() => {
  const words = (s) => new Set(s.split(/\s+/).filter(Boolean))

  const LIT = words('true false null nil None True False undefined NaN Infinity')
  const JS = words(
    'as async await break case catch class const continue debugger default delete do else enum export extends finally for from function get if implements import in instanceof interface let new of package private protected public readonly return set static super switch this throw try type typeof var void while with yield abstract declare keyof namespace satisfies infer is',
  )
  const RUST = words(
    'as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while macro_rules',
  )
  const GO = words(
    'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var',
  )
  const CLIKE = words(
    'abstract assert auto bool boolean break byte case catch char class const constexpr continue default delete do double else enum explicit export extends extern final finally float for friend fun func goto guard if implements import in inline instanceof int interface internal is let long namespace native new nullptr object open operator override package private protected public register return sealed short signed sizeof static struct super switch synchronized template this throw throws transient try typedef typename union unsigned using val var virtual void volatile when where while yield protocol extension mutating init deinit self Self data companion lateinit suspend echo function require require_once include use fn match readonly',
  )
  const PY = words(
    'and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield self cls',
  )
  const RUBY = words(
    'alias and begin break case class def defined? do else elsif end ensure for if in module next not or redo rescue retry return self super then undef unless until when while yield require require_relative attr_accessor attr_reader attr_writer private protected public lambda proc raise',
  )
  const SH = words(
    'if then else elif fi for while until do done case esac in function return local export source alias echo exit set unset readonly shift trap eval exec cd test',
  )
  const SQL = words(
    'select from where and or not insert into values update set delete create table alter drop index join left right inner outer full cross on as group by order having limit offset distinct union all is in exists between like ilike case when then else end primary key foreign references default unique view begin commit rollback with returning asc desc column add constraint check cascade if replace function trigger procedure returns declare',
  )
  const CSS_AT = words('media import supports keyframes font-face layer container page charset namespace')

  const c = (kw, more = {}) => ({ line: ['//'], block: [['/*', '*/']], quotes: ['"', "'"], kw, types: true, ...more })
  const LANGS = {
    js: c(JS, { quotes: ['"', "'"], multi: ['`'], meta: /^@[\w.]+/ }),
    rust: c(RUST, { quotes: ['"'], char: true, meta: /^#!?\[[^\]]*\]?/, macro: true }),
    go: c(GO, { quotes: ['"', "'"], multi: ['`'] }),
    clike: c(CLIKE, { meta: /^(@[\w.]+|#\s*\w+)/ }),
    py: { line: ['#'], quotes: ['"', "'"], multi: ['"""', "'''"], kw: PY, types: true, meta: /^@[\w.]+/ },
    ruby: { line: ['#'], quotes: ['"', "'"], kw: RUBY, types: true, sym: true },
    sh: { line: ['#'], quotes: ['"', "'"], kw: SH, vars: true },
    sql: { line: ['--'], block: [['/*', '*/']], quotes: ["'", '"'], kw: SQL, nocase: true },
    css: { block: [['/*', '*/']], quotes: ['"', "'"], css: true },
    scss: { line: ['//'], block: [['/*', '*/']], quotes: ['"', "'"], css: true, vars: true },
    markup: { markup: true },
    json: { quotes: ['"'], keys: 'json' },
    yaml: { line: ['#'], quotes: ['"', "'"], keys: 'yaml' },
    toml: { line: ['#'], quotes: ['"', "'"], multi: ['"""', "'''"], keys: 'toml' },
    md: { md: true },
  }

  const EXT = {
    js: 'js', mjs: 'js', cjs: 'js', jsx: 'js', ts: 'js', tsx: 'js', mts: 'js', cts: 'js', svelte: 'markup', vue: 'markup',
    rs: 'rust', go: 'go',
    c: 'clike', h: 'clike', cc: 'clike', cpp: 'clike', cxx: 'clike', hpp: 'clike', hh: 'clike', m: 'clike', mm: 'clike',
    java: 'clike', kt: 'clike', kts: 'clike', scala: 'clike', groovy: 'clike', gradle: 'clike', cs: 'clike', swift: 'clike', dart: 'clike', php: 'clike',
    py: 'py', pyi: 'py', rb: 'ruby', rake: 'ruby', gemspec: 'ruby',
    sh: 'sh', bash: 'sh', zsh: 'sh', fish: 'sh', ksh: 'sh', env: 'sh',
    sql: 'sql', css: 'css', scss: 'scss', sass: 'scss', less: 'scss',
    html: 'markup', htm: 'markup', xml: 'markup', svg: 'markup', xsd: 'markup', xsl: 'markup', plist: 'markup', twig: 'markup',
    json: 'json', jsonc: 'json', json5: 'json', webmanifest: 'json', lock: 'json',
    yml: 'yaml', yaml: 'yaml', toml: 'toml', md: 'md', markdown: 'md',
  }
  const NAMES = { Dockerfile: 'sh', Makefile: 'sh', Gemfile: 'ruby', Rakefile: 'ruby', 'Cargo.lock': 'toml', '.bashrc': 'sh', '.zshrc': 'sh' }

  function langOf(path) {
    const name = (path || '').split('/').pop()
    if (NAMES[name]) return LANGS[NAMES[name]]
    const at = name.lastIndexOf('.')
    const ext = at > 0 ? name.slice(at + 1).toLowerCase() : ''
    return EXT[ext] ? LANGS[EXT[ext]] : null
  }

  const NUM = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?)[a-zA-Z\d]*/
  const WORD = /^[A-Za-z_$][\w$]*[?!]?/

  function line(text, lang, st) {
    const out = []
    const push = (cls, s) => {
      if (!s) return
      const last = out[out.length - 1]
      if (last && last[0] === cls) last[1] += s
      else out.push([cls, s])
    }
    let i = 0
    let start = true
    while (i < text.length) {
      if (st.end) {
        const j = text.indexOf(st.end, i)
        if (j < 0) {
          push(st.cls, text.slice(i))
          return out
        }
        push(st.cls, text.slice(i, j + st.end.length))
        i = j + st.end.length
        st.end = null
        continue
      }
      const rest = text.slice(i)
      const ch = text[i]
      const prev = i > 0 ? text[i - 1] : ''
      if (lang.md) {
        if (i === 0 && /^\s{0,3}#{1,6}\s/.test(text)) {
          push('kw', text)
          return out
        }
        if (ch === '`') {
          const j = text.indexOf('`', i + 1)
          const end = j < 0 ? text.length : j + 1
          push('str', text.slice(i, end))
          i = end
          continue
        }
        push('', ch)
        i++
        continue
      }
      if (lang.markup) {
        if (rest.startsWith('<!--')) {
          st.end = '-->'
          st.cls = 'com'
          push('com', '<!--')
          i += 4
          continue
        }
        const tag = /^<\/?[A-Za-z][\w:.-]*/.exec(rest)
        if (tag) {
          push('tag', tag[0])
          i += tag[0].length
          st.inTag = true
          continue
        }
        if (st.inTag) {
          if (ch === '>' || rest.startsWith('/>')) {
            const t = ch === '>' ? '>' : '/>'
            push('tag', t)
            i += t.length
            st.inTag = false
            continue
          }
          const attr = /^[A-Za-z_:@#][\w:.@#-]*/.exec(rest)
          if (attr) {
            push('attr', attr[0])
            i += attr[0].length
            continue
          }
          if (ch === '"' || ch === "'") {
            const j = text.indexOf(ch, i + 1)
            const end = j < 0 ? text.length : j + 1
            push('str', text.slice(i, end))
            i = end
            continue
          }
        }
        const ent = /^&[#\w]+;/.exec(rest)
        if (ent) {
          push('num', ent[0])
          i += ent[0].length
          continue
        }
        push('', ch)
        i++
        continue
      }
      if (lang.line && lang.line.some((l) => rest.startsWith(l)) && !(lang.line[0] === '#' && prev && !/\s/.test(prev) && !lang.keys) && !(rest.startsWith('//') && prev === ':')) {
        push('com', rest)
        return out
      }
      const block = lang.block && lang.block.find(([a]) => rest.startsWith(a))
      if (block) {
        st.end = block[1]
        st.cls = 'com'
        push('com', block[0])
        i += block[0].length
        continue
      }
      const multi = lang.multi && lang.multi.find((q) => rest.startsWith(q))
      if (multi) {
        st.end = multi
        st.cls = 'str'
        push('str', multi)
        i += multi.length
        continue
      }
      if (lang.meta && (start || lang.meta.source.startsWith('^@'))) {
        const m = lang.meta.exec(rest)
        if (m && (ch !== '#' || start)) {
          push('meta', m[0])
          i += m[0].length
          continue
        }
      }
      if (lang.char && ch === "'") {
        const m = /^'(\\.[^']*|[^\\'])'/.exec(rest)
        if (m) {
          push('str', m[0])
          i += m[0].length
          continue
        }
      }
      if (lang.quotes && lang.quotes.includes(ch)) {
        let j = i + 1
        while (j < text.length && text[j] !== ch) j += text[j] === '\\' ? 2 : 1
        const s = text.slice(i, Math.min(j + 1, text.length))
        const isKey =
          (lang.keys === 'json' && /^\s*:/.test(text.slice(j + 1))) || (lang.keys === 'yaml' && start && /^\s*:(\s|$)/.test(text.slice(j + 1)))
        push(isKey ? 'key' : 'str', s)
        i += s.length
        start = false
        continue
      }
      if (lang.keys === 'toml' && start && ch === '[') {
        const j = text.lastIndexOf(']')
        const end = j < i ? text.length : j + 1
        push('type', text.slice(i, end))
        i = end
        continue
      }
      if (lang.keys && start && lang.keys !== 'json') {
        const k = (lang.keys === 'yaml' ? /^-?\s*[\w./-]+(?=\s*:(\s|$))/ : /^[\w.-]+(?=\s*=)/).exec(rest)
        if (k) {
          push('key', k[0])
          i += k[0].length
          start = false
          continue
        }
      }
      if (lang.css) {
        const at = /^@[\w-]+/.exec(rest)
        if (at && CSS_AT.has(at[0].slice(1))) {
          push('kw', at[0])
          i += at[0].length
          continue
        }
        const hex = /^#[\da-fA-F]{3,8}\b/.exec(rest)
        if (hex) {
          push('num', hex[0])
          i += hex[0].length
          continue
        }
        const prop = /^-{0,2}[a-zA-Z][\w-]*(?=\s*:[^:])/.exec(rest)
        if (prop && /(^|[{;])\s*$/.test(text.slice(0, i))) {
          push('key', prop[0])
          i += prop[0].length
          continue
        }
        const v = /^var\(--[\w-]+\)/.exec(rest)
        if (v) {
          push('type', v[0])
          i += v[0].length
          continue
        }
      }
      if (lang.vars && ch === '$') {
        const m = /^\$(\{[^}]*\}|[\w@#?*!$-]+)/.exec(rest)
        if (m) {
          push('type', m[0])
          i += m[0].length
          continue
        }
      }
      if (lang.sym && ch === ':' && /[\s(,[{]|^/.test(prev || ' ')) {
        const m = /^:[A-Za-z_]\w*[?!]?/.exec(rest)
        if (m) {
          push('lit', m[0])
          i += m[0].length
          continue
        }
      }
      if (/\d/.test(ch) && !/[\w$]/.test(prev)) {
        const m = NUM.exec(rest)
        push('num', m[0])
        i += m[0].length
        start = false
        continue
      }
      const w = /[A-Za-z_$]/.test(ch) && !/[\w$-]/.test(prev) ? (lang.css ? /^[A-Za-z_][\w-]*/ : WORD).exec(rest) : null
      if (w) {
        const word = w[0]
        const key = lang.nocase ? word.toLowerCase() : word
        let cls = ''
        if (lang.kw && lang.kw.has(key)) cls = 'kw'
        else if (LIT.has(word) || (lang.keys && /^(yes|no|on|off)$/.test(word))) cls = 'lit'
        else if (lang.macro && text[i + word.length] === '!') cls = 'fn'
        else if (/^\s*\(/.test(text.slice(i + word.length))) cls = 'fn'
        else if (lang.types && /^[A-Z][a-z0-9]\w*$/.test(word)) cls = 'type'
        push(cls, word)
        i += word.length
        start = false
        continue
      }
      if (!/\s/.test(ch)) start = false
      push('', ch)
      i++
    }
    return out
  }

  return { langOf, line }
})()
