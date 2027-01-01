/* رسومات المارشميلو (SVG مولّد) — كل صنف له شكل حسب art_key */
(function () {
  'use strict';
  let n = 0;

  function cream(id) {
    return '<linearGradient id="cg' + id + '" x1="0" y1="0" x2="0.3" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F3DFD8"/></linearGradient>';
  }
  function shadow() {
    return '<ellipse cx="100" cy="176" rx="54" ry="9" fill="#3A1622" opacity=".10"/>';
  }
  function gloss(x, y, h) {
    return '<rect x="' + x + '" y="' + y + '" width="15" height="' + h + '" rx="7.5" fill="#FFFFFF" opacity=".7"/>';
  }

  const builders = {
    classic: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="54" y="50" width="92" height="116" rx="32" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        gloss(66, 62, 54) +
        '<rect x="54" y="92" width="92" height="30" fill="#F9EAE5" opacity=".55"/>';
    },
    twist: function (id) {
      return '<defs><linearGradient id="tg' + id + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#FFF6F8"/><stop offset=".55" stop-color="#FBD3DD"/><stop offset="1" stop-color="#F5A9BE"/></linearGradient></defs>' +
        shadow() +
        '<rect x="54" y="50" width="92" height="116" rx="32" fill="url(#tg' + id + ')" stroke="#EFBFCC" stroke-width="2"/>' +
        gloss(66, 62, 48) +
        '<path d="M54 132c22-16 34 6 56-10s22 4 36-6v50H54z" fill="#F08FAA" opacity=".45"/>';
    },
    sandwich: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="54" y="44" width="92" height="42" rx="20" fill="#6B4436"/>' +
        '<rect x="50" y="86" width="100" height="32" rx="15" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        '<rect x="54" y="118" width="92" height="42" rx="20" fill="#6B4436"/>' +
        gloss(64, 52, 26);
    },
    filled: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="54" y="50" width="92" height="116" rx="32" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        '<path d="M54 96c14 12 26-8 42 4s26-8 50 2v18c-20-8-30 8-48 0s-28 8-44 0z" fill="#E0A24A" opacity=".9"/>' +
        gloss(66, 62, 34);
    },
    confetti: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="54" y="50" width="92" height="116" rx="32" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        '<circle cx="76" cy="76" r="4" fill="#E8556F"/><circle cx="104" cy="66" r="3.5" fill="#56BFA0"/>' +
        '<circle cx="126" cy="88" r="4" fill="#E9A93F"/><circle cx="86" cy="106" r="3.5" fill="#7B4B6B"/>' +
        '<circle cx="116" cy="118" r="4" fill="#E8556F"/><circle cx="94" cy="140" r="3.5" fill="#56BFA0"/>' +
        '<circle cx="124" cy="146" r="3" fill="#E9A93F"/><circle cx="70" cy="130" r="3" fill="#E8556F"/>';
    },
    stick: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="96" y="96" width="8" height="72" rx="4" fill="#C89A6A"/>' +
        '<rect x="60" y="38" width="80" height="72" rx="26" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        gloss(72, 50, 34);
    },
    gift: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="46" y="88" width="108" height="70" rx="14" fill="#E8556F"/>' +
        '<rect x="38" y="70" width="124" height="26" rx="12" fill="#C93A57"/>' +
        '<rect x="94" y="70" width="12" height="88" fill="#FFF6EE" opacity=".92"/>' +
        '<circle cx="86" cy="60" r="11" fill="#FFF6EE"/><circle cx="114" cy="60" r="11" fill="#FFF6EE"/>' +
        '<circle cx="100" cy="58" r="6" fill="#E8556F"/>';
    },
    mini: function (id) {
      return '<defs>' + cream(id) + '</defs>' + shadow() +
        '<rect x="52" y="58" width="44" height="44" rx="14" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>' +
        '<rect x="104" y="58" width="44" height="44" rx="14" fill="#FBD3DD" stroke="#EFBFCC" stroke-width="2"/>' +
        '<rect x="52" y="112" width="44" height="44" rx="14" fill="#FDEBD2" stroke="#EBD3B4" stroke-width="2"/>' +
        '<rect x="104" y="112" width="44" height="44" rx="14" fill="url(#cg' + id + ')" stroke="#EAD3CC" stroke-width="2"/>';
    }
  };

  function svg(key) {
    const id = ++n;
    const b = builders[key] || builders.classic;
    return '<svg class="art-svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' + b(id) + '</svg>';
  }

  window.App = window.App || {};
  window.App.art = { svg: svg, keys: Object.keys(builders) };
})();
