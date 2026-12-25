/* Starts the app and switches between the teacher and student screens.
   The address decides the screen (#play, #preview), so the browser's Back button works. */
(function () {
  'use strict';
  const { store, audio, teacher, game } = window.FLH;
  const app = { project: store.load(), imageUrl: null, unsaved: false };

  window.FLH.fullscreen = function (on) {
    const root = document.documentElement;
    const active = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      const enter = root.requestFullscreen || root.webkitRequestFullscreen;
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      const result = on ? !active && enter && enter.call(root) : active && exit && exit.call(document);
      if (result && result.catch) result.catch(() => {});
    } catch (_) { /* iPhones have no full screen: the game still fills the page */ }
  };

  function route() {
    const preview = location.hash === '#preview';
    const wanted = preview || location.hash === '#play';
    if (wanted && app.imageUrl && store.readyWords(app.project).length) {
      teacher.close();
      game.open({ project: app.project, imageUrl: app.imageUrl, preview, onExit: () => { location.hash = ''; } });
    } else {
      game.close();
      window.FLH.fullscreen(false);
      teacher.open();
    }
  }

  async function restore() {
    const { project } = app;
    if (project.image) {
      const blob = await store.getMedia(project.image.id);
      if (blob) app.imageUrl = URL.createObjectURL(blob);
      else project.image = null;
    }
    await Promise.all(project.words.map(async (word) => {
      if (!word.audio) return;
      try {
        await audio.prepare(word.audio.id, await store.getMedia(word.audio.id));
      } catch (_) {
        word.audio = null; // falls back to Text-to-Speech
      }
    }));
    store.sweep(project);
  }

  document.getElementById('play').addEventListener('click', () => { window.FLH.fullscreen(true); location.hash = 'play'; });
  document.getElementById('preview').addEventListener('click', () => { location.hash = 'preview'; });
  window.addEventListener('hashchange', route);

  restore().then(() => {
    teacher.init(app);
    game.init();
    route();
  });
})();
