// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Her updates, as she tells you about them (the looking is in src/main/updater.js): a new version is
// offered with two buttons, downloads only on your yes with its bar, and goes in when you restart her or
// the next time she closes. Asked from her menu, she also says when you're already on the latest.

import { fmt } from './util.js';

const LINES = {
  es: {
    available: 'Jaja, ha salido una versión nueva de mí ({version}) y tú aquí con la vieja.',
    availableHow: 'Trae lo último de Capri. Tus ajustes y lo que sé de ti se quedan.',
    get: 'Actualizar', later: 'Luego',
    downloading: 'Bajándome la versión nueva…', progress: '{percent} %',
    ready: 'Lista. Me reinicio y vuelvo mejorada.', readyHow: 'Si lo dejas para luego, me actualizo la próxima vez que me cierres.',
    restart: 'Reiniciar ahora', atClose: 'Al cerrar',
    none: 'Estás con la última, la {version}. No hay nada nuevo.',
    error: 'No he podido mirar si hay versión nueva. Prueba luego.',
    dev: 'Las actualizaciones solo van en la versión instalada. Aquí estás con el código.',
    ok: 'Vale',
  },
  en: {
    available: 'Haha, there\'s a new version of me ({version}) and you\'re still on the old one.',
    availableHow: 'It brings the latest Capri. Your settings and what I know about you stay.',
    get: 'Update', later: 'Later',
    downloading: 'Downloading the new version…', progress: '{percent} %',
    ready: 'Done. I\'ll restart and come back better.', readyHow: 'If you leave it for later, I\'ll update the next time you close me.',
    restart: 'Restart now', atClose: 'When I close',
    none: 'You\'re on the latest, {version}. Nothing new.',
    error: 'I couldn\'t check for a new version. Try again later.',
    dev: 'Updates only work in the installed version. You\'re running the code here.',
    ok: 'OK',
  },
  fr: {
    available: 'Haha, il y a une nouvelle version de moi ({version}) et toi t\'es encore sur l\'ancienne.',
    availableHow: 'Elle apporte la dernière Capri. Tes réglages et ce que je sais de toi restent.',
    get: 'Mettre à jour', later: 'Plus tard',
    downloading: 'Je télécharge la nouvelle version…', progress: '{percent} %',
    ready: 'Prête. Je redémarre et je reviens meilleure.', readyHow: 'Si tu remets à plus tard, je me mets à jour la prochaine fois que tu me fermes.',
    restart: 'Redémarrer', atClose: 'À la fermeture',
    none: 'Tu as la dernière, la {version}. Rien de nouveau.',
    error: 'Je n\'ai pas pu vérifier s\'il y a une nouvelle version. Réessaie plus tard.',
    dev: 'Les mises à jour ne marchent que dans la version installée. Là, tu lances le code.',
    ok: 'OK',
  },
  pt: {
    available: 'Haha, saiu uma versão nova de mim ({version}) e você ainda na velha.',
    availableHow: 'Traz a Capri mais recente. Suas configurações e o que eu sei de você ficam.',
    get: 'Atualizar', later: 'Depois',
    downloading: 'Baixando a versão nova…', progress: '{percent} %',
    ready: 'Pronto. Eu reinicio e volto melhor.', readyHow: 'Se deixar pra depois, eu atualizo na próxima vez que você me fechar.',
    restart: 'Reiniciar agora', atClose: 'Ao fechar',
    none: 'Você está na mais recente, a {version}. Nada novo.',
    error: 'Não consegui ver se há versão nova. Tenta mais tarde.',
    dev: 'As atualizações só funcionam na versão instalada. Aqui você está rodando o código.',
    ok: 'OK',
  },
  ru: {
    available: 'Ха-ха, вышла новая версия меня ({version}), а ты всё на старой.',
    availableHow: 'В ней всё новое от Капри. Твои настройки и то, что я о тебе знаю, останутся.',
    get: 'Обновить', later: 'Потом',
    downloading: 'Качаю новую версию…', progress: '{percent} %',
    ready: 'Готово. Перезапущусь и вернусь лучше.', readyHow: 'Если отложишь, обновлюсь, когда ты меня закроешь.',
    restart: 'Перезапустить', atClose: 'При закрытии',
    none: 'У тебя последняя, {version}. Ничего нового.',
    error: 'Не получилось проверить обновления. Попробуй позже.',
    dev: 'Обновления работают только в установленной версии. Здесь ты запускаешь код.',
    ok: 'OK',
  },
};

export class Updates {
  constructor({ guide, panel, host, brain, capri, voice }) {
    Object.assign(this, { guide, panel, host, brain, capri, voice });
    this.offered = null; // the version she already offered and you put off: not again until the next one
  }

  get t() {
    return LINES[this.brain.lang] || LINES.en;
  }

  // One step from updater.js: { step, version, percent }
  async handle(msg) {
    const t = this.t;
    switch (msg.step) {
      case 'available': {
        if (this.offered === msg.version && !msg.asked) return;
        this.offered = msg.version;
        this.capri.wake?.();
        const id = await this.guide.ask({
          face: 'grin', line: fmt(t.available, { version: msg.version }), quote: t.availableHow,
          actions: [{ id: 'get', label: t.get, primary: true }, { id: 'later', label: t.later }],
        });
        if (id !== 'get') return;
        this.capri.pulse?.();
        this.panel.say({ kind: 'work', face: 'calm', line: t.downloading, quote: fmt(t.progress, { percent: 0 }), progress: 0, guide: true, hold: null, token: Symbol('update') });
        this.downloading = true;
        if (!(await this.host.updateDownload())) {
          this.downloading = false;
          this.guide.ask({ face: 'aside', line: t.error, actions: [{ id: 'ok', label: t.ok, primary: true }] });
        }
        return;
      }
      case 'progress':
        if (!this.downloading || this.panel.current?.kind !== 'work') return;
        this.panel.setProgress(msg.percent / 100);
        this.panel.setQuote(fmt(t.progress, { percent: msg.percent }));
        return;
      case 'ready': {
        this.downloading = false;
        this.voice.play?.('hello');
        const id = await this.guide.ask({
          kind: 'done', face: 'laugh', line: t.ready, quote: t.readyHow,
          actions: [{ id: 'restart', label: t.restart, primary: true }, { id: 'later', label: t.atClose }],
        });
        if (id === 'restart') this.host.updateInstall();
        return;
      }
      case 'none':
        this.guide.ask({ face: 'grin', line: fmt(t.none, { version: msg.version }), actions: [{ id: 'ok', label: t.ok, primary: true }] });
        return;
      case 'error':
        this.downloading = false;
        this.guide.ask({ face: 'aside', line: t.error, actions: [{ id: 'ok', label: t.ok, primary: true }] });
        return;
      case 'dev':
        this.guide.ask({ face: 'look', line: t.dev, actions: [{ id: 'ok', label: t.ok, primary: true }] });
        return;
      default:
    }
  }
}
