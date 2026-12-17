// ==UserScript==
// @name         eproc-favoritos-historico
// @name:pt-BR   eproc - favoritos e histórico
// @namespace    http://nadameu.com.br
// @version      2.0.0
// @author       nadameu
// @description  Permite definir processos favoritos e visualizar o histórico de processos acessados
// @match        https://eproc.jfpr.jus.br/eprocV2/controlador.php?acao=*
// @match        https://eproc.jfrs.jus.br/eprocV2/controlador.php?acao=*
// @match        https://eproc.jfsc.jus.br/eprocV2/controlador.php?acao=*
// @match        https://eproc.trf4.jus.br/eproc2trf4/controlador.php?acao=*
// @grant        GM_addStyle
// @grant        GM_info
// ==/UserScript==

(function () {
  'use strict';
  var s = new Set();
  var _css = async t => {
    if (s.has(t)) return;
    s.add(t);
    (c => {
      if (typeof GM_addStyle === 'function') GM_addStyle(c);
      else
        (document.head || document.documentElement)
          .appendChild(document.createElement('style'))
          .append(c);
    })(t);
  };
  _css(
    ' .bootstrap-styles #divCapaProcesso .row{align-items:center}.bootstrap-styles #divCapaProcesso ._div_ecv0l_4 a._link_ecv0l_4{--cor:#70103b}.bootstrap-styles #divCapaProcesso ._div_ecv0l_4 a._link_ecv0l_4._added_ecv0l_7{--cor:#9c1653}.bootstrap-styles #divCapaProcesso ._div_ecv0l_4 a._link_ecv0l_4._wait_ecv0l_10{--cor:#674c58}.bootstrap-styles #divCapaProcesso ._div_ecv0l_4 a._link_ecv0l_4 ._icon_ecv0l_13{color:var(--cor)}.bootstrap-styles .navbar ._link_ecv0l_4 .navbar-icons._icon_ecv0l_13{color:#eed8e2}.bootstrap-styles .navbar ._link_ecv0l_4 .navbar-icons._icon_ecv0l_13:hover{background-color:#ff80b980!important}.bootstrap-styles ._dialogo_ecv0l_22{background:#fbf4f7;border-radius:7px;min-width:35%;height:90%;box-shadow:10px 20px 30px #2c212680}.bootstrap-styles ._dialogo_ecv0l_22::backdrop{background-color:#2c2126cc}.bootstrap-styles ._dialogo_ecv0l_22 h1{text-align:center}.bootstrap-styles ._dialogo_ecv0l_22 q{font-style:italic}.bootstrap-styles ._dialogo_ecv0l_22 button{color:#290012;background:#e2cfd8;border:1px outset #df9fbc;border-radius:4px;padding:.1em 1ch}.bootstrap-styles ._dialogo_ecv0l_22 table thead tr,.bootstrap-styles ._dialogo_ecv0l_22 table tbody tr:nth-child(2n){background:#ebe0e5}.bootstrap-styles ._dialogo_ecv0l_22 table th,.bootstrap-styles ._dialogo_ecv0l_22 table td{text-align:center;border:0 solid #000;padding:2px 6px}.bootstrap-styles ._dialogo_ecv0l_22 table th{border-bottom-width:2px}.bootstrap-styles ._dialogo_ecv0l_22 table th+th,.bootstrap-styles ._dialogo_ecv0l_22 table td+td{border-left-width:1px}.bootstrap-styles ._dialogo_ecv0l_22 ._div_download_ecv0l_62,.bootstrap-styles ._dialogo_ecv0l_22 ._div_upload_ecv0l_63{background:0 0;padding:1em 3ch;transition:background 1s 2s}.bootstrap-styles ._dialogo_ecv0l_22 ._div_download_ecv0l_62._hidden_ecv0l_68,.bootstrap-styles ._dialogo_ecv0l_22 ._div_upload_ecv0l_63._hidden_ecv0l_68{background:#ffeedb;width:1px;height:1px;transition:none;position:absolute;top:-3em;left:-7ch;overflow:hidden}.bootstrap-styles ._dialogo_ecv0l_22 ._barra_ecv0l_79{text-align:right}.bootstrap-styles ._dialogo_ecv0l_22 ._aviso_ecv0l_82{background:#ffeedb;border:1px solid #cfc0af;margin-block:1em;padding-inline:2ex;font-size:90%}.bootstrap-styles ._dialogo_ecv0l_22 ._aviso_ecv0l_82 p{margin-block:.5em}\n/*$vite$:1*/ '
  );
  var _GM_info = (() => (typeof GM_info != 'undefined' ? GM_info : void 0))();
  function log_error(error) {
    console.group(_GM_info.script.name);
    console.error(error);
    console.groupEnd();
  }
  var AssertionError = class extends Error {
    name = 'AssertionError';
    constructor(message) {
      super(message);
    }
  };
  function assert(condition, message) {
    if (!condition) throw new AssertionError(message);
  }
  function check(predicate, value, message) {
    assert(predicate(value), message);
    return value;
  }
  function isOfType(typeRepresentation) {
    return value => typeof value === typeRepresentation;
  }
  var isOfTypeObject = isOfType('object');
  var isString = isOfType('string');
  function isLiteral(literal) {
    return value => value === literal;
  }
  var isUndefined = isLiteral(void 0);
  function negate(predicate) {
    return value => !predicate(value);
  }
  var isNotNull = negate(isLiteral(null));
  var isDefined = negate(isUndefined);
  function refine(...predicates) {
    return value => predicates.every(p => p(value));
  }
  var isObject = refine(isOfTypeObject, isNotNull);
  var isInteger = x => Number.isInteger(x);
  var isNonNegativeInteger = refine(isInteger, x => x > -1);
  var isNonEmptyString = refine(isString, x => x.trim().length > 0);
  function isAnyOf(...predicates) {
    return value => predicates.some(p => p(value));
  }
  var isArray = x => Array.isArray(x);
  function isTypedArray(predicate) {
    return refine(isArray, xs => xs.every(predicate));
  }
  function hasShape(predicates) {
    return refine(isObject, obj =>
      Object.entries(predicates).every(([key, predicate]) =>
        key in obj ? predicate(obj[key]) : predicate.optional === true
      )
    );
  }
  function promisifyRequest(request) {
    return new Promise((resolve, reject) => {
      request.oncomplete = request.onsuccess = () => resolve(request.result);
      request.onabort = request.onerror = () => reject(request.error);
    });
  }
  function createStore$1(dbName, storeName) {
    const request = indexedDB.open(dbName);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    const dbp = promisifyRequest(request);
    return (txMode, callback) =>
      dbp.then(db =>
        callback(db.transaction(storeName, txMode).objectStore(storeName))
      );
  }
  var defaultGetStoreFunc;
  function defaultGetStore() {
    if (!defaultGetStoreFunc)
      defaultGetStoreFunc = createStore$1('keyval-store', 'keyval');
    return defaultGetStoreFunc;
  }
  function get(key, customStore = defaultGetStore()) {
    return customStore('readonly', store => promisifyRequest(store.get(key)));
  }
  function set(key, value, customStore = defaultGetStore()) {
    return customStore('readwrite', store => {
      store.put(value, key);
      return promisifyRequest(store.transaction);
    });
  }
  function update(key, updater, customStore = defaultGetStore()) {
    return customStore(
      'readwrite',
      store =>
        new Promise((resolve, reject) => {
          store.get(key).onsuccess = function () {
            try {
              store.put(updater(this.result), key);
              resolve(promisifyRequest(store.transaction));
            } catch (err) {
              reject(err);
            }
          };
        })
    );
  }
  function eachCursor(store, callback) {
    store.openCursor().onsuccess = function () {
      if (!this.result) return;
      callback(this.result);
      this.result.continue();
    };
    return promisifyRequest(store.transaction);
  }
  function entries(customStore = defaultGetStore()) {
    return customStore('readonly', store => {
      if (store.getAll && store.getAllKeys)
        return Promise.all([
          promisifyRequest(store.getAllKeys()),
          promisifyRequest(store.getAll()),
        ]).then(([keys, values]) => keys.map((key, i) => [key, values[i]]));
      const items = [];
      return customStore('readonly', store =>
        eachCursor(store, cursor =>
          items.push([cursor.key, cursor.value])
        ).then(() => items)
      );
    });
  }
  var DB_NAME = 'eproc-favoritos-historico';
  var STORE_NAME = 'itens';
  var Store = class Store {
    _store = null;
    constructor() {}
    _getStore() {
      if (this._store) return this._store;
      const request = indexedDB.open(DB_NAME, 2);
      request.onupgradeneeded = ({ oldVersion }) => {
        if (oldVersion < 1) request.result.createObjectStore(STORE_NAME);
        const store = request.transaction.objectStore(STORE_NAME);
        if (oldVersion < 2) store.createIndex('acesso', ['acesso']);
      };
      const dbp = promisifyRequest(request);
      return (this._store = (txMode, callback) =>
        dbp.then(db =>
          callback(db.transaction(STORE_NAME, txMode).objectStore(STORE_NAME))
        ));
    }
    get(numproc) {
      return get(numproc, this._getStore());
    }
    getAll() {
      return entries(this._getStore());
    }
    prune(max_records_to_keep) {
      return this._getStore()('readwrite', async store => {
        const results = [];
        const index = store.index('acesso').openCursor(null, 'prev');
        let count = 0;
        const deletions = [];
        index.onsuccess = () => {
          const cursor = index.result;
          if (cursor !== null) {
            count += 1;
            const numproc = cursor.primaryKey;
            const item = cursor.value;
            if (count <= max_records_to_keep) results.push([numproc, item]);
            else if (item.favorito !== void 0) {
            } else deletions.push(store.delete(numproc));
            cursor.continue();
          }
        };
        await Promise.all(deletions.map(promisifyRequest));
        await promisifyRequest(index.transaction);
        return results;
      });
    }
    set(numproc, item) {
      return set(numproc, item, this._getStore());
    }
    update(numproc, update$1) {
      return update(numproc, update$1, this._getStore());
    }
    static _instance;
    static getInstance() {
      return (this._instance ??= new Store());
    }
  };
  async function verificar_favorito(numproc) {
    return (await Store.getInstance().get(numproc))?.favorito;
  }
  async function salvar_favorito({ motivo, numproc, prioridade }) {
    const timestamp = new Date().getTime();
    await Store.getInstance().set(numproc, {
      favorito: {
        motivo,
        prioridade,
        timestamp,
      },
      acesso: timestamp,
    });
  }
  async function importar_favorito({ numproc, ...favorito }) {
    Store.getInstance().update(numproc, item => {
      return {
        acesso: item === void 0 ? favorito.timestamp : item.acesso,
        favorito,
      };
    });
  }
  async function remover_favorito(numproc) {
    await Store.getInstance().set(numproc, {
      favorito: void 0,
      acesso: new Date().getTime(),
    });
  }
  async function acrescentar_historico(numproc) {
    await Store.getInstance().update(numproc, dados => {
      const { favorito } = dados ?? {};
      return {
        favorito,
        acesso: new Date().getTime(),
      };
    });
  }
  async function obter_historico(max_records_to_keep) {
    await Store.getInstance().prune(max_records_to_keep);
    return (await Store.getInstance().getAll())
      .map(([numproc, item]) => ({
        numproc,
        ...item,
      }))
      .sort((a, b) => b.acesso - a.acesso);
  }
  async function obter_favoritos() {
    return (await Store.getInstance().getAll())
      .filter(dados => dados[1].favorito !== void 0)
      .map(([numproc, { favorito }]) => ({
        numproc,
        ...favorito,
      }))
      .sort((a, b) => {
        if (a.prioridade !== b.prioridade) return b.prioridade - a.prioridade;
        return b.timestamp - a.timestamp;
      });
  }
  function isNumProc(x) {
    return /^\d{20}$/.test(x);
  }
  function h(tag, props = null, ...children) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(props ?? {}))
      if (key === 'style' || key === 'dataset')
        for (const [k, v] of Object.entries(value)) element[key][k] = v;
      else if (key === 'classList') {
        let classes;
        if (Array.isArray(value)) classes = value.filter(x => x !== null);
        else
          classes = Object.entries(value).flatMap(([k, v]) => {
            if (!v) return [];
            return [k];
          });
        for (const className of classes) element.classList.add(className);
      } else element[key] = value;
    element.append(...children);
    return element;
  }
  function criar_dialogo(titulo, classes) {
    const aviso = h(
      'div',
      { classList: [classes.aviso] },
      h('p', { style: { textAlign: 'center' } }, h('strong', {}, 'ATENÇÃO'))
    );
    const output = h('output');
    const barra_topo = h(
      'div',
      { classList: [classes.barra] },
      h('button', { type: 'button' }, 'Fechar')
    );
    const barra_rodape = barra_topo.cloneNode(true);
    const barras = [barra_topo, barra_rodape];
    const botoes = barras.map(b => b.querySelector('button'));
    botoes.forEach(botao => {
      botao.onclick = onclick;
    });
    const h1 = h('h1', {}, titulo);
    const dialogo = h(
      'dialog',
      { classList: [classes.dialogo] },
      aviso,
      h1,
      barra_topo,
      output,
      barra_rodape
    );
    return {
      dialogo,
      aviso,
      barras,
      botoes,
      output,
      titulo: h1,
    };
    function onclick(evt) {
      evt.preventDefault();
      dialogo.close();
    }
  }
  function criar_icone_material(symbol, title) {
    return h(
      'i',
      {
        classList: ['material-icons'],
        title,
      },
      symbol
    );
  }
  function criar_tabela(cabecalhos, linhas) {
    const campos = cabecalhos.map(([nome]) => nome);
    return h(
      'table',
      null,
      h(
        'thead',
        null,
        h('tr', null, ...cabecalhos.map(([, child]) => h('th', null, child)))
      ),
      h(
        'tbody',
        null,
        ...Array.from(linhas, linha =>
          h('tr', null, ...campos.map(campo => h('td', null, linha[campo])))
        )
      )
    );
  }
  var estilos_module_default = {
    div: '_div_ecv0l_4',
    link: '_link_ecv0l_4',
    added: '_added_ecv0l_7',
    wait: '_wait_ecv0l_10',
    icon: '_icon_ecv0l_13',
    dialogo: '_dialogo_ecv0l_22',
    div_download: '_div_download_ecv0l_62',
    div_upload: '_div_upload_ecv0l_63',
    hidden: '_hidden_ecv0l_68',
    barra: '_barra_ecv0l_79',
    aviso: '_aviso_ecv0l_82',
  };
  var unidades = [
    {
      max_exclusive: 1e3,
      format: _ms => 'Agora',
    },
    {
      max_exclusive: 60,
      format: s => `Há ${formatar_plural(s, 'segundo')}`,
    },
    {
      max_exclusive: 60,
      format: s => `Há ${formatar_plural(s, 'minuto')}`,
    },
    {
      max_exclusive: 24,
      format: s => `Há ${formatar_plural(s, 'hora')}`,
    },
    {
      max_exclusive: 365,
      format: s => `Há ${formatar_plural(s, 'dia')}`,
    },
    {
      max_exclusive: Number.POSITIVE_INFINITY,
      format: (_, d) => d.toLocaleDateString(),
    },
  ];
  function formatar_intervalo(inicio, fim) {
    let current = fim.getTime() - inicio.getTime();
    for (const unidade of unidades)
      if (current < unidade.max_exclusive)
        return unidade.format(current, inicio);
      else current = Math.floor(current / unidade.max_exclusive);
    throw new Error('Erro inesperado.');
  }
  function formatar_plural(n, singular) {
    return `${n.toString()} ${singular}${n > 1 ? 's' : ''}`;
  }
  function formatar_numproc(numproc) {
    let index = 0;
    return '#######-##.####.#.##.####'.replace(/#/g, () => numproc[index++]);
  }
  function createDriveConnectionControls(drive) {
    const element = document.createElement('section');
    const status = document.createElement('p');
    const button = document.createElement('button');
    let ready = false;
    let busy = false;
    let error;
    let notice;
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    button.type = 'button';
    button.disabled = true;
    button.addEventListener('click', onClick);
    element.append(status, button);
    update();
    return {
      element,
      preparation: drive.prepare().then(
        () => {
          ready = true;
          update();
        },
        reason => {
          error = describeError(reason);
          button.disabled = false;
          update();
        }
      ),
      refresh: update,
    };
    async function onClick(event) {
      event.preventDefault();
      if (busy) return;
      error = void 0;
      if (!ready) {
        busy = true;
        button.disabled = true;
        update();
        try {
          await drive.prepare();
          ready = true;
          notice =
            'Conexão Google pronta. Clique novamente para autorizar o acesso ao Drive.';
        } catch (reason) {
          error = describeError(reason);
        } finally {
          busy = false;
          update();
        }
        return;
      }
      busy = true;
      notice = void 0;
      button.disabled = true;
      update();
      try {
        await drive.connect();
        error = void 0;
      } catch (reason) {
        error = describeError(reason);
      } finally {
        busy = false;
        update();
      }
    }
    function update() {
      if (busy) {
        status.textContent = 'Aguardando autorização Google…';
        button.textContent = 'Aguarde…';
        button.disabled = true;
        return;
      }
      if (error) {
        status.textContent = `Não foi possível autorizar o acesso ao Google Drive: ${error}`;
        if (drive.isConnected())
          status.textContent += ' A autorização existente continua válida.';
      } else if (drive.isConnected())
        status.textContent =
          'Conta Google vinculada ao armazenamento privado do Drive.';
      else if (notice) status.textContent = notice;
      else if (!ready)
        status.textContent = 'Carregando o serviço de autorização Google…';
      else status.textContent = 'Nenhuma conta Google vinculada.';
      button.textContent = ready
        ? drive.isConnected()
          ? 'Renovar autorização'
          : 'Conectar conta Google'
        : 'Tentar carregar Google';
      button.disabled = false;
    }
  }
  function describeError(reason) {
    return reason instanceof Error ? reason.message : 'erro desconhecido.';
  }
  var GOOGLE_CLIENT_ID =
    '431353915314-l3ppq7ggbsbose38u9e9ac5musl3hk8o.apps.googleusercontent.com';
  var GOOGLE_DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  var DRIVE_API = 'https://www.googleapis.com/drive/v3';
  var DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
  var GIS_URL = 'https://accounts.google.com/gsi/client';
  var defaultDependencies = {
    loadIdentity: loadGoogleIdentity,
    fetch: (...args) => fetch(...args),
    clientId: GOOGLE_CLIENT_ID,
  };
  function createGoogleDrive(dependencies = defaultDependencies) {
    let tokenClient;
    let accessToken;
    let tokenExpiresAt = 0;
    let pending;
    let preparePromise;
    return {
      prepare,
      isConnected,
      connect,
      read,
      write,
    };
    function prepare() {
      if (tokenClient) return Promise.resolve();
      if (!preparePromise) {
        preparePromise = dependencies.loadIdentity().then(identity => {
          tokenClient = identity.accounts.oauth2.initTokenClient({
            client_id: dependencies.clientId,
            scope: GOOGLE_DRIVE_SCOPE,
            callback: onTokenResponse,
          });
        });
        preparePromise.catch(() => {
          preparePromise = void 0;
        });
      }
      return preparePromise;
    }
    function isConnected() {
      return accessToken !== void 0 && Date.now() < tokenExpiresAt;
    }
    function connect() {
      if (!tokenClient)
        return Promise.reject(
          new Error('A autorização Google ainda não está disponível.')
        );
      if (pending)
        return Promise.reject(
          new Error('Já existe uma autorização em andamento.')
        );
      return new Promise((resolve, reject) => {
        pending = {
          resolve,
          reject,
        };
        try {
          tokenClient.requestAccessToken({ prompt: 'consent' });
        } catch (error) {
          pending = void 0;
          reject(
            toError(error, 'Não foi possível abrir a autorização Google.')
          );
        }
      });
    }
    function onTokenResponse(response) {
      const request = pending;
      pending = void 0;
      if (!request) return;
      if (response.error) {
        const message =
          response.error === 'popup_closed'
            ? 'A autorização foi cancelada.'
            : (response.error_description ?? response.error);
        request.reject(new Error(message));
        return;
      }
      if (!response.access_token) {
        request.reject(new Error('O Google não retornou um token de acesso.'));
        return;
      }
      const expiresIn = Number(response.expires_in);
      if (!Number.isFinite(expiresIn) || expiresIn <= 0) {
        request.reject(
          new Error('O Google retornou um prazo de autorização inválido.')
        );
        return;
      }
      accessToken = response.access_token;
      tokenExpiresAt = Date.now() + expiresIn * 1e3;
      request.resolve();
    }
    async function read(name) {
      const file = await findFile(name);
      if (!file) return void 0;
      return (
        await apiRequest(
          `${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`
        )
      ).text();
    }
    async function write(name, contents) {
      const existing = await findFile(name);
      if (existing) {
        await apiRequest(
          `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existing.id)}?uploadType=media`,
          {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: contents,
          }
        );
        return;
      }
      const boundary = `gm_${crypto.randomUUID().replaceAll('-', '')}`;
      const body = [
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        JSON.stringify({
          name,
          parents: ['appDataFolder'],
        }),
        `--${boundary}`,
        'Content-Type: application/json; charset=UTF-8',
        '',
        contents,
        `--${boundary}--`,
        '',
      ].join('\r\n');
      await apiRequest(
        `${DRIVE_UPLOAD_API}/files?uploadType=multipart&fields=id`,
        {
          method: 'POST',
          headers: {
            'Content-Type': `multipart/related; boundary=${boundary}`,
          },
          body,
        }
      );
    }
    async function findFile(name) {
      return (
        await (
          await apiRequest(
            `${DRIVE_API}/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name)`
          )
        ).json()
      ).files?.find(file => file.name === name);
    }
    async function apiRequest(url, init = {}) {
      if (!isConnected()) {
        accessToken = void 0;
        throw new Error(
          'A autorização Google expirou. Vincule a conta novamente.'
        );
      }
      const response = await dependencies.fetch(url, {
        ...init,
        headers: {
          ...init.headers,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (response.status === 401 || response.status === 403) {
        accessToken = void 0;
        tokenExpiresAt = 0;
      }
      if (!response.ok) {
        const detail = await response.text().catch(() => '');
        throw new Error(
          `Falha ao acessar o armazenamento privado do Google Drive (${response.status})${detail ? `: ${detail}` : ''}.`
        );
      }
      return response;
    }
  }
  var identityScript;
  function loadGoogleIdentity() {
    const identity = getGoogleIdentity();
    if (identity) return Promise.resolve(identity);
    if (!identityScript) {
      identityScript = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = GIS_URL;
        script.async = true;
        script.onload = () => {
          const loadedIdentity = getGoogleIdentity();
          if (loadedIdentity) resolve(loadedIdentity);
          else
            reject(new Error('O serviço de autorização Google não iniciou.'));
        };
        script.onerror = () =>
          reject(
            new Error(
              'Não foi possível carregar o serviço de autorização Google.'
            )
          );
        document.head.append(script);
      });
      identityScript.catch(() => {
        identityScript = void 0;
      });
    }
    return identityScript;
  }
  function getGoogleIdentity() {
    return window.google;
  }
  function toError(error, fallback) {
    return error instanceof Error ? error : new Error(fallback);
  }
  var googleDrive = createGoogleDrive();
  var mensagem_aviso_favoritos = [
    'Os favoritos são salvos apenas neste navegador e computador.',
    'Cabe ao navegador determinar por quanto tempo estes dados serão mantidos e quando precisam ser excluídos.',
    'Para evitar perda de dados, adicione processos importantes a um localizador destinado a este fim ou exporte regularmente os favoritos para um arquivo e salve-o em local seguro.',
  ];
  var Prioridade = {
    BAIXA: 1,
    MEDIA: 2,
    ALTA: 3,
  };
  var isPrioridade = isAnyOf(
    isLiteral(Prioridade.BAIXA),
    isLiteral(Prioridade.MEDIA),
    isLiteral(Prioridade.ALTA)
  );
  async function query_first(selector, parentNode = document) {
    const element = parentNode.querySelector(selector);
    if (element === null)
      throw new Error(`Não foi possível obter elemento: \`${selector}\`.`);
    return element;
  }
  async function tela_com_barra_superior() {
    const icones_casa = document
      .querySelectorAll('#navbar i.navbar-icons')
      .values()
      .filter(x => x.textContent === 'home')
      .toArray();
    if (icones_casa.length > 1) throw new Error('Mais de um ícone encontrado.');
    const [icone_casa] = icones_casa;
    if (!icone_casa) return;
    const link_casa = check(
      isNotNull,
      icone_casa.closest('a[href]'),
      'Erro ao definir localização dos ícones.'
    );
    const pesquisa_rapida = await query_first(
      'input[id="txtNumProcessoPesquisaRapida"]'
    );
    const botao_mesma_aba = await query_first(
      'button[name="btnPesquisaRapidaSubmit"]'
    );
    const botao_nova_aba = await query_first(
      'button[name="btnPesquisaRapidaSubmitNovaAba"]'
    );
    const abrir_processo = (numproc, aba) => {
      const valor_antigo = pesquisa_rapida.value;
      pesquisa_rapida.value = numproc;
      if (aba === 'MESMA_ABA') botao_mesma_aba.click();
      else botao_nova_aba.click();
      pesquisa_rapida.value = valor_antigo;
    };
    const link_historico = criar_link_barra({
      symbol: 'history',
      title: 'Histórico de processos',
    });
    const link_favoritos = criar_link_barra({
      symbol: 'bookmark_border',
      title: 'Favoritos',
    });
    const div = h(
      'div',
      { classList: ['px-2'] },
      link_historico,
      link_favoritos
    );
    link_casa.parentNode.insertBefore(div, link_casa);
    const dialogo_historico = criar_dialogo_historico(abrir_processo);
    const dialogo_favoritos = criar_dialogo_favoritos(abrir_processo);
    document.body.append(
      h(
        'div',
        { className: 'bootstrap-styles' },
        dialogo_historico.dialogo,
        dialogo_favoritos.dialogo
      )
    );
    const criar_handler_abertura =
      ({ dialogo, update }, obter_dados) =>
      evt => {
        evt.preventDefault();
        update([]);
        dialogo.showModal();
        obter_dados()
          .then(update)
          .catch(err => {
            log_error(err);
            window.alert('Não foi possível obter os dados.');
            dialogo.close();
          });
      };
    link_historico.addEventListener(
      'click',
      criar_handler_abertura(dialogo_historico, () => obter_historico(250))
    );
    link_favoritos.addEventListener(
      'click',
      criar_handler_abertura(dialogo_favoritos, obter_favoritos)
    );
  }
  function criar_link_barra({ symbol, title }) {
    const icone = criar_icone_material(symbol, title);
    icone.classList.add(estilos_module_default.icon, 'navbar-icons');
    icone.style.padding = '0';
    return h(
      'a',
      {
        classList: [estilos_module_default.link],
        href: '#',
      },
      icone
    );
  }
  function criar_dialogo_historico(abrir_processo) {
    const { aviso, dialogo, output } = criar_dialogo(
      'Histórico de processos',
      estilos_module_default
    );
    aviso.append(
      ...[
        'Aparecerão aqui apenas os processos acessados neste navegador e computador.',
        'Para cada processo é exibido apenas o acesso mais recente. Serão exibidos apenas os 250 (duzentos e cinquenta) processos acessados mais recentemente.',
        'Usuários com perfil de Diretor de Secretaria conseguem obter a relação completa de processos acessados.',
      ].map(x => h('p', {}, x))
    );
    const criar_links_numproc = criar_links_dialogo(dialogo, abrir_processo);
    return {
      dialogo,
      update(dados) {
        if (dados.length === 0) {
          output.textContent = 'Não há dados relativos a processos acessados.';
          return;
        }
        output.textContent = '';
        const data_agora = new Date();
        output.append(
          criar_tabela(
            [
              ['favorito', 'Favorito?'],
              ['processo', 'Processo'],
              ['acesso', 'Último acesso'],
            ],
            dados
              .values()
              .map(({ numproc, favorito, acesso }) => {
                const icone_favorito =
                  favorito === void 0
                    ? ''
                    : criar_icone_material('star', favorito.motivo);
                const processo = criar_links_numproc(numproc);
                const data_acesso = new Date(acesso);
                return {
                  favorito: icone_favorito,
                  processo,
                  acesso: h(
                    'time',
                    {
                      dateTime: data_acesso.toISOString(),
                      title: data_acesso.toLocaleString('pt-BR'),
                    },
                    formatar_intervalo(data_acesso, data_agora)
                  ),
                };
              })
              .take(250)
          )
        );
      },
    };
  }
  function criar_dialogo_favoritos(abrir_processo) {
    const { dialogo, aviso, output, barras } = criar_dialogo(
      'Favoritos',
      estilos_module_default
    );
    aviso.append(...mensagem_aviso_favoritos.map(x => h('p', {}, x)));
    const driveConnection = createDriveConnectionControls(googleDrive);
    aviso.append(driveConnection.element);
    const criar_links_numproc = criar_links_dialogo(dialogo, abrir_processo);
    const botoes_exportar = [];
    barras.forEach(barra => {
      const botao_exportar = h(
        'button',
        {
          type: 'button',
          onclick: function exportar(evt) {
            evt.preventDefault();
            div_upload.classList.toggle(estilos_module_default.hidden, true);
            const new_hidden_state = !div_download.classList.contains(
              estilos_module_default.hidden
            );
            div_download.classList.toggle(
              estilos_module_default.hidden,
              new_hidden_state
            );
          },
        },
        'Exportar...'
      );
      botoes_exportar.push(botao_exportar);
      const botao_importar = h(
        'button',
        {
          type: 'button',
          onclick: function importar(evt) {
            evt.preventDefault();
            div_download.classList.toggle(estilos_module_default.hidden, true);
            const new_hidden_state = !div_upload.classList.contains(
              estilos_module_default.hidden
            );
            div_upload.classList.toggle(
              estilos_module_default.hidden,
              new_hidden_state
            );
          },
        },
        'Importar...'
      );
      barra.prepend(botao_importar, ' ', botao_exportar, ' ');
    });
    const link_download = h(
      'a',
      {
        href: `data:application/json,${window.encodeURIComponent('[]')}`,
        download: 'processos_favoritos.json',
      },
      'Clique aqui com o botão direito do mouse'
    );
    obter_favoritos()
      .then(favoritos => {
        link_download.href = `data:application/json,${window.encodeURIComponent(JSON.stringify(favoritos))}`;
      })
      .catch(err => {
        div_download.classList.toggle(estilos_module_default.hidden, true);
        botoes_exportar.forEach(botao_exportar => {
          botao_exportar.onclick = evt => {
            evt.preventDefault();
            log_error(err);
            window.alert('Erro ao obter os favoritos.');
          };
        });
      });
    const div_download = h(
      'div',
      {
        classList: [
          estilos_module_default.div_download,
          estilos_module_default.hidden,
        ],
      },
      h(
        'p',
        {},
        link_download,
        ' e selecione “',
        h('samp', {}, 'Salvar link como...'),
        '” para salvar os favoritos em um arquivo.'
      ),
      h(
        'p',
        {},
        'Posteriormente você poderá usar o botão “',
        h('samp', {}, 'Importar...'),
        '” para utilizá-lo em outro computador ou navegador.'
      )
    );
    const arquivo = h('input', {
      type: 'file',
      accept: 'application/json',
      async onchange(evt) {
        try {
          evt.preventDefault();
          if (arquivo.files?.length === 1) {
            const file = arquivo.files.item(0);
            console.log({ file });
            const text = await file.text();
            const novos_favoritos = check(
              isTypedArray(
                hasShape({
                  numproc: refine(isString, isNumProc),
                  prioridade: isPrioridade,
                  motivo: isString,
                  timestamp: isNonNegativeInteger,
                })
              ),
              JSON.parse(text)
            );
            if (
              window.confirm(
                'ATENÇÃO: TODOS OS FAVORITOS SERÃO EXCLUÍDOS E SUBSTITUÍDOS PELO ARQUIVO IMPORTADO. DESEJA CONTINUAR?'
              ) === true
            ) {
              for (const { numproc } of await obter_favoritos())
                await remover_favorito(numproc);
              for (const fav of novos_favoritos) await importar_favorito(fav);
              window.alert(
                'Favoritos importados. Atualize a página para que as alterações tenham efeito.'
              );
              div_upload.classList.add(estilos_module_default.hidden);
              dialogo.close();
            }
          }
        } catch (err) {
          log_error(err);
          window.alert('Erro ao abrir arquivo.');
        }
      },
    });
    const div_upload = h(
      'div',
      {
        classList: [
          estilos_module_default.div_upload,
          estilos_module_default.hidden,
        ],
      },
      h('p', {}, 'Selecione abaixo o arquivo a importar.'),
      arquivo
    );
    barras[0].after(div_download, div_upload);
    return {
      dialogo,
      update(dados) {
        driveConnection.refresh();
        link_download.href = `data:application/json,${window.encodeURIComponent(JSON.stringify(dados, void 0, 2))}`;
        if (dados.length === 0) {
          output.textContent = 'Não há favoritos cadastrados.';
          return;
        }
        output.textContent = '';
        const tabela = criar_tabela(
          [
            ['prioridade', 'Prioridade'],
            ['processo', 'Processo'],
            ['motivo', 'Motivo'],
          ],
          dados.map(({ numproc, motivo, prioridade }) => {
            return {
              prioridade: {
                [Prioridade.ALTA]: 'Alta',
                [Prioridade.MEDIA]: 'Média',
                [Prioridade.BAIXA]: 'Baixa',
              }[prioridade],
              processo: criar_links_numproc(numproc),
              motivo,
            };
          })
        );
        const linhas = check(isDefined, tabela.tBodies[0]?.rows);
        for (const linha of linhas)
          check(isDefined, linha.cells[2]).style.textAlign = 'start';
        output.append(tabela);
      },
    };
  }
  function criar_links_dialogo(dialogo, abrir_processo) {
    return numproc => {
      const criar_onclick = aba => evt => {
        evt.preventDefault();
        if (aba === 'MESMA_ABA') dialogo.close();
        try {
          abrir_processo(numproc, aba);
        } catch (err) {
          log_error(err);
          window.alert('Não foi possível abrir o processo selecionado.');
        }
      };
      const link_mesma = h(
        'a',
        {
          href: '#',
          onclick: criar_onclick('MESMA_ABA'),
        },
        formatar_numproc(numproc)
      );
      const link_nova = h(
        'small',
        {},
        h(
          'a',
          {
            href: '#',
            onclick: criar_onclick('NOVA_ABA'),
          },
          (x => ((x.style.fontSize = '17px'), x))(
            criar_icone_material('open_in_new', 'Abrir em nova aba')
          )
        )
      );
      const frag = document.createDocumentFragment();
      frag.append(link_mesma, ' ', link_nova);
      return frag;
    };
  }
  function createPubSub() {
    const listeners = new Set();
    return {
      publish(event) {
        for (const l of listeners) l(event);
      },
      subscribe(listener) {
        listeners.add(listener);
        return {
          unsubscribe() {
            listeners.delete(listener);
          },
        };
      },
    };
  }
  function createStore(getInitialState, reducer) {
    const pubsub = createPubSub();
    let state = getInitialState();
    return {
      dispatch(action) {
        state = reducer(state, action);
        pubsub.publish(state);
      },
      getState() {
        return state;
      },
      subscribe(listener) {
        const subscription = pubsub.subscribe(listener);
        listener(state);
        return subscription;
      },
    };
  }
  async function tela_processo() {
    const elemento_numero = check(
      isNotNull,
      document.getElementById('txtNumProcesso'),
      'Erro ao obter o número do processo.'
    );
    const numero = check(
      isNumProc,
      check(
        isNonEmptyString,
        elemento_numero.textContent.trim(),
        'Erro ao obter o número do processo.'
      ).replace(/[.-]/g, ''),
      'Erro ao obter número do processo'
    );
    const estado = createStore(
      () => ({ status: 'PENDING' }),
      (_, x) => x
    );
    try {
      const resultado = await verificar_favorito(numero);
      estado.dispatch(
        resultado !== void 0
          ? {
              status: 'ACTIVE',
              motivo: resultado.motivo,
            }
          : { status: 'INACTIVE' }
      );
    } catch (err) {
      estado.dispatch({ status: 'ERROR' });
      throw err;
    }
    const { dialogo, aviso, barras, output, titulo } = criar_dialogo(
      'TITULO_DIALOGO',
      estilos_module_default
    );
    aviso.append(...mensagem_aviso_favoritos.map(x => h('p', {}, x)));
    const salvar_e_fechar = async evt => {
      try {
        evt.preventDefault();
        const motivo = input.value;
        const valor_prioridade = Number(select.value);
        const prioridade = check(
          p => Object.values(Prioridade).includes(p),
          Number(select.value),
          `Prioridade desconhecida: ${valor_prioridade}`
        );
        await salvar_favorito({
          numproc: numero,
          motivo,
          prioridade,
        });
        estado.dispatch({
          status: 'ACTIVE',
          motivo,
        });
        dialogo.close();
      } catch (err) {
        estado.dispatch({ status: 'ERROR' });
        log_error(err);
        window.alert('Erro ao salvar favorito.');
      }
    };
    const fechar_sem_salvar = async evt => {
      try {
        evt.preventDefault();
        dialogo.close();
        const favorito = await verificar_favorito(numero);
        if (favorito !== void 0)
          estado.dispatch({
            status: 'ACTIVE',
            motivo: favorito.motivo,
          });
        else estado.dispatch({ status: 'INACTIVE' });
      } catch (err) {
        estado.dispatch({ status: 'ERROR' });
        log_error(err);
      }
    };
    const remover_clicado = async evt => {
      try {
        evt.preventDefault();
        if (
          window.confirm(
            `Remover processo ${formatar_numproc(numero)} dos favoritos?`
          ) === true
        ) {
          await remover_favorito(numero);
          dialogo.close();
          estado.dispatch({ status: 'INACTIVE' });
        }
      } catch (err) {
        estado.dispatch({ status: 'ERROR' });
        log_error(err);
        window.alert('Erro ao remover dos favoritos.');
      }
    };
    const remover = barras.map(barra => {
      const fechar = barra.firstChild;
      fechar.onclick = fechar_sem_salvar;
      const frag = document.createDocumentFragment();
      const remover = h(
        'span',
        {},
        h(
          'button',
          {
            type: 'button',
            onclick: remover_clicado,
          },
          'Remover'
        ),
        ' '
      );
      frag.append(
        h(
          'button',
          {
            type: 'button',
            onclick: salvar_e_fechar,
          },
          'Salvar'
        ),
        ' ',
        remover
      );
      barra.insertBefore(frag, barra.firstChild);
      return remover;
    });
    const update_dialogo = atual => {
      if (atual === void 0) {
        titulo.textContent = 'Adicionar aos favoritos';
        input.value = '';
        select.value = Prioridade.MEDIA.toString();
        remover.forEach(r => (r.hidden = true));
      } else {
        titulo.textContent = 'Alterar dados do favorito';
        input.value = atual.motivo;
        select.value = atual.prioridade.toString();
        remover.forEach(r => (r.hidden = false));
      }
    };
    document.body.append(dialogo);
    const textoPrioridades = {
      [Prioridade.BAIXA]: 'Baixa',
      [Prioridade.MEDIA]: 'Média',
      [Prioridade.ALTA]: 'Alta',
    };
    const select = h(
      'select',
      {},
      ...Object.values(Prioridade)
        .sort((x, y) => y - x)
        .map(valor =>
          h('option', { value: valor.toString() }, textoPrioridades[valor])
        )
    );
    const input = h('input', {
      autofocus: true,
      size: 50,
    });
    output.append(
      h('label', {}, 'Motivo: ', input),
      h('br'),
      h('label', {}, 'Prioridade: ', select)
    );
    const estrela = render_estrela(elemento_numero);
    estado.subscribe(estrela.update);
    estrela.link.addEventListener('click', async evt => {
      try {
        evt.preventDefault();
        const current = estado.getState();
        if (current.status === 'ERROR' || current.status === 'PENDING') return;
        estado.dispatch({ status: 'PENDING' });
        const dados = await verificar_favorito(numero);
        if (current.status === 'ACTIVE' && dados === void 0) {
          estado.dispatch({ status: 'INACTIVE' });
          window.alert(
            'Dados não encontrados. Possivelmente desativado em outra aba.'
          );
        } else {
          update_dialogo(dados);
          dialogo.showModal();
        }
      } catch (err) {
        estado.dispatch({ status: 'ERROR' });
        log_error(err);
        window.alert('Erro ao realizar a operação.');
      }
    });
  }
  function render_estrela(elemento_numero) {
    const parent = elemento_numero.parentNode;
    const icon = h('i', {
      classList: ['material-icons', estilos_module_default.icon],
    });
    const link = h(
      'a',
      {
        classList: [
          estilos_module_default.link,
          estilos_module_default.wait,
          'col-auto',
          'px-1',
        ],
        href: '#',
      },
      icon
    );
    const div = h(
      'div',
      { classList: [estilos_module_default.div, 'row'] },
      elemento_numero,
      link
    );
    parent.append(div);
    elemento_numero.classList.add('col-auto', 'pr-0');
    const info = {
      PENDING: {
        symbol: 'hourglass_top',
        title: 'Aguarde',
      },
      ACTIVE: {
        symbol: 'star',
        title: 'Remover dos favoritos',
      },
      INACTIVE: {
        symbol: 'star_outline',
        title: 'Adicionar aos favoritos',
      },
      ERROR: {
        symbol: 'error_outline',
        title: 'Erro ao carregar dados',
      },
    };
    return {
      link,
      update: estado => {
        const { symbol, title } = info[estado.status];
        icon.textContent = symbol;
        if (estado.status === 'ACTIVE') {
          link.classList.add(estilos_module_default.added);
          link.title = estado.motivo.trim() || title;
        } else {
          link.classList.remove(estilos_module_default.added);
          link.title = title;
        }
        if (estado.status === 'PENDING')
          link.classList.add(estilos_module_default.wait);
        else link.classList.remove(estilos_module_default.wait);
      },
    };
  }
  async function main() {
    const actions = [];
    const url = new URL(document.location.href);
    if (url.searchParams.get('acao') === 'processo_selecionar') {
      await acrescentar_historico(
        check(
          refine(isString, isNumProc),
          url.searchParams.get('num_processo'),
          'Erro ao obter o número do processo.'
        )
      );
      actions.push(tela_processo);
    }
    actions.push(tela_com_barra_superior);
    await Promise.all(actions.map(action => action()));
  }
  main().catch(log_error);
})();
